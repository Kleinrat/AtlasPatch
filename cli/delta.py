"""Read and write AtlasPatch Studio v1 delta archives, one page at a time."""
from binascii import crc32
from contextlib import ExitStack
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shutil
from struct import pack
from tempfile import SpooledTemporaryFile, TemporaryDirectory
from zipfile import BadZipFile, ZIP_STORED, ZipFile, ZipInfo
from zlib import error as ZlibError

from atlas_io import FORMAT as ATLAS_FORMAT
from atlas_io import decode_json, diff_layout, engine_session, load_manifest, new_directory, read_page, read_rgba, write_manifest
from pixels import changed_mask, patches

FORMAT = "atlaspatch-delta/1"


def compact_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def canonical_layout(layout):
    result = {key: layout[key] for key in ("width", "height", "pages")}
    # Studio sorts IDs by JavaScript UTF-16 code units, including supplementary characters.
    items = sorted(layout["placements"], key=lambda p: p["id"].encode("utf-16-be"))
    result["placements"] = [{k: p[k] for k in ("id", "page", "x", "y", "w", "h")} for p in items]
    return result


def digest(data):
    return hashlib.sha256(data).hexdigest()


def identity(layout, pages):
    return digest(compact_json([canonical_layout(layout), pages]))


def write_entry(archive, name, data):
    # Fixed headers make repeated builds independent of wall clock time.
    archive.writestr(ZipInfo(name, date_time=(2000, 1, 1, 12, 0, 0)), data)


TILES = (8, 16, 32)


class SeekableSpool(SpooledTemporaryFile):
    """Bounded candidate buffer that always reports itself as seekable.

    zipfile opens a member through ``_SharedFile``, which reads ``fp.seekable``
    on Python 3.9 and 3.10; ``SpooledTemporaryFile`` only gained that method in
    3.11. The buffer still keeps at most ``max_size`` bytes in memory and spills
    the rest to a temporary file, so candidate selection stays bounded.
    """

    def seekable(self):
        return True


def png_bytes(image):
    stream = BytesIO()
    image.save(stream, format="PNG")
    return stream.getvalue()


def write_rectangles(archive, page, after, boxes, whole_png):
    rects = []
    whole = (0, 0, *after.size)
    for index, box in enumerate(boxes):
        x, y, right, bottom = box
        name = f"p{page}-{index}.png"
        if box == whole:
            data = whole_png if whole_png is not None else png_bytes(after)
        else:
            data = png_bytes(after.crop(box))
        write_entry(archive, name, data)
        rects.append(dict(x=x, y=y, w=right-x, h=bottom-y, file=name))
    return dict(page=page, rects=rects)


def auto_boxes(mask, bounds, request):
    """Compare fixed grids, the dirty extent and pixel-trimmed slices."""
    yield ((0, 0, *mask.size),)
    yield (bounds,)
    for tile in TILES:
        boxes = tuple(patches(mask, tile, bounds=bounds, request=request))
        yield boxes
        if len(boxes) > 1:
            trimmed = []
            for box in boxes:
                x, y = box[:2]
                left, top, right, bottom = mask.crop(box).getbbox()
                trimmed.append((x + left, y + top, x + right, y + bottom))
            yield tuple(trimmed)


def select_page(archive, page, before, after, policy, whole_png, request):
    mask = changed_mask(before, after)
    bounds = mask.getbbox()
    if bounds is None:
        return None
    whole = [(0, 0, *after.size)]
    if policy != "auto":
        boxes = whole if policy == "full" else patches(mask, policy, bounds=bounds, request=request)
        return write_rectangles(archive, page, after, boxes, whole_png)

    # Each candidate contains the same single metadata member. Its differing
    # byte length is exactly this page's compact JSON record. ZIP STORE also
    # accounts for local headers, directory entries, names and PNG payloads.
    seen = set()
    best_size = None
    with ExitStack() as candidates:
        for boxes in auto_boxes(mask, bounds, request):
            # Even a zero-payload PNG needs signature, IHDR, IDAT and IEND.
            # Together with STORE headers alone this exceeds 128 bytes.
            if best_size is not None and 128 * len(boxes) >= best_size:
                continue
            if boxes in seen:
                continue
            seen.add(boxes)
            stream = candidates.enter_context(SeekableSpool(max_size=1024*1024))
            with ZipFile(stream, "w") as candidate:
                record = write_rectangles(candidate, page, after, boxes, whole_png)
                write_entry(candidate, "page.json", compact_json(record))
            size = stream.tell()
            if best_size is None or size < best_size:
                if best_size is not None:
                    best_stream.close()
                best_size, best_stream, best_record = size, stream, record
            else:
                stream.close()
        with ZipFile(best_stream) as selected:
            for rect in best_record["rects"]:
                name = rect["file"]
                write_entry(archive, name, selected.read(name))
        return best_record


def build_archives(old_dir, new_dir, patch_path, policy, full_path=None, *, request=None):
    if policy not in (*TILES, "full", "auto"):
        raise ValueError("tile must be 8, 16, 32, full or auto")
    old, new = load_manifest(old_dir), load_manifest(new_dir)
    old_hashes, new_hashes, pages = [], [], []
    with ExitStack() as files:
        if request is None:
            request = files.enter_context(engine_session())
        diff_layout(old, new, request)
        target_layout = canonical_layout(new)
        archive = files.enter_context(ZipFile(patch_path, "w"))
        full = files.enter_context(ZipFile(full_path, "w")) if full_path is not None else None
        if full is not None:
            write_entry(full, "atlas.json", compact_json(dict(format=ATLAS_FORMAT, layout=target_layout)))
        for page in range(max(old["pages"], new["pages"])):
            before = read_page(old_dir, old, page)
            if page < old["pages"]:
                old_hashes.append(digest(before.tobytes()))
            if page >= new["pages"]:
                continue
            after = read_page(new_dir, new, page)
            new_hashes.append(digest(after.tobytes()))
            whole_png = None
            if full is not None:
                whole_png = png_bytes(after)
                write_entry(full, f"page-{page}.png", whole_png)
            record = select_page(archive, page, before, after, policy, whole_png, request)
            if record:
                pages.append(record)
        meta = dict(format=FORMAT, base=identity(old, old_hashes), target=identity(new, new_hashes),
                    layout=target_layout, pages=pages)
        write_entry(archive, "patch.json", compact_json(meta))
    return dict(bytes=patch_path.stat().st_size, rectangles=sum(len(p["rects"]) for p in pages),
                base=meta["base"], target=meta["target"])


def create_patch(old_dir, new_dir, dest, tile=16):
    if os.path.lexists(dest):
        raise ValueError(f"output already exists: {dest}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=dest.parent, prefix=".atlaspatch-") as tmp:
        artifact = Path(tmp) / "update.atpatch"
        result = build_archives(old_dir, new_dir, artifact, tile)
        os.link(artifact, dest)
        return result


def deliver(old_dir, new_dir, output=None, *, request=None):
    """Measure both complete files and optionally retain only the chosen one."""
    if output is not None and os.path.lexists(output):
        raise ValueError(f"output already exists: {output}")
    with TemporaryDirectory(prefix="atlaspatch-delivery-") as tmp:
        patch_path, full_path = Path(tmp) / "update.atpatch", Path(tmp) / "atlas.zip"
        patch = build_archives(old_dir, new_dir, patch_path, "auto", full_path, request=request)
        patch_bytes, full_bytes = patch["bytes"], full_path.stat().st_size
        if patch["base"] == patch["target"]:
            mode, selected, size = "skip", None, 0
        elif patch_bytes < full_bytes:
            mode, selected, size = "patch", patch_path, patch_bytes
        else:
            mode, selected, size = "full", full_path, full_bytes
        if output is not None and selected is not None:
            with new_directory(output) as staged:
                shutil.copyfile(selected, staged / selected.name)
        return dict(mode=mode, bytes=size, patch_bytes=patch_bytes, full_bytes=full_bytes,
                    artifact=selected.name if selected is not None else None,
                    base=patch["base"], target=patch["target"])


def patch_pages(records, layout):
    if not isinstance(records, list):
        raise ValueError("invalid patch page list")
    pages, filenames = {}, set()
    for entry in records:
        if not isinstance(entry, dict):
            raise ValueError("invalid patch page")
        page, rectangles = entry.get("page"), entry.get("rects")
        if type(page) is not int or not 0 <= page < layout["pages"] or page in pages or not isinstance(rectangles, list):
            raise ValueError("invalid or repeated patch page")
        for rect in rectangles:
            if not isinstance(rect, dict) or any(type(rect.get(k)) is not int for k in ("x", "y", "w", "h")):
                raise ValueError("invalid patch rectangle")
            x, y, w, h = (rect[k] for k in ("x", "y", "w", "h"))
            if min(x, y) < 0 or min(w, h) < 1 or x+w > layout["width"] or y+h > layout["height"]:
                raise ValueError("patch rectangle out of bounds")
            name = rect.get("file")
            if not isinstance(name, str) or not re.fullmatch(r"p[0-9]+-[0-9]+\.png", name) or name in filenames:
                raise ValueError("invalid or repeated patch image")
            filenames.add(name)
        pages[page] = rectangles
    return pages


def _patch_member_key(name):
    """Match JSZip's slash resolution for collision checks only, never for reads."""
    if "/" not in name and name not in (".", ".."):
        return name
    parts = name.split("/")
    path = []
    for index, part in enumerate(parts):
        if part == "." or (not part and 0 < index < len(parts) - 1):
            continue
        if part == "..":
            if path:
                path.pop()
        else:
            path.append(part)
    return "/".join(path)


def _check_member_path(name):
    # A directory can have one trailing slash. Do not fold case or Unicode.
    if ("\0" in name or "\\" in name or re.match(r"[A-Za-z]:", name)
            or any(p in ("", ".", "..") for p in name.removesuffix("/").split("/"))):
        raise ValueError("noncanonical patch entry")


def _check_member_crc(archive, info, header):
    # For streaming writers bit 3 moves the CRC to a descriptor immediately
    # after the compressed data. Its four-byte signature is optional.
    streaming = info.flag_bits & 8
    local = int.from_bytes(header[14:18], "little")
    if (header[6] & 8) != streaming or (local != info.CRC and not (streaming and local == 0)):
        raise BadZipFile("inconsistent ZIP member CRC")
    if info.compress_type == ZIP_STORED and info.compress_size != info.file_size:
        raise BadZipFile("inconsistent stored member size")
    if streaming:
        archive.fp.seek(int.from_bytes(header[28:30], "little") + info.compress_size, 1)
        # The CRC itself can equal the signature. Match the sizes too, for
        # both classic descriptors and writers reserving ZIP64 up front.
        record = archive.fp.read(24)
        fields = (info.CRC, info.compress_size, info.file_size)
        formats = ["<IQQ"]
        if max(fields[1:]) <= 0xffffffff:
            formats.append("<III")
        for fmt in formats:
            expected = pack(fmt, *fields)
            if record.startswith((expected, b"PK\x07\x08" + expected)):
                return
        raise BadZipFile("inconsistent ZIP descriptor CRC or size")


def _check_member_headers(archive):
    # zipfile versions differ on Unicode Path (0x7075). Validate both spellings
    # without allowing an attachment to become a manifest or a tile by alias.
    raw_seen, decoded_seen, keys = set(), set(), set()
    for info in archive.infolist():
        name = decoded = info.orig_filename
        _check_member_path(name)
        raw = name.encode("utf-8" if info.flag_bits & 0x800 else "cp437")
        # Check the local record as well as the central directory.
        archive.fp.seek(info.header_offset)
        header = archive.fp.read(30)
        length = int.from_bytes(header[26:28], "little")
        if (len(header) != 30 or header[:4] != b"PK\x03\x04" or length != len(raw)
                or archive.fp.read(length) != raw):
            raise ValueError("inconsistent ZIP member name")
        _check_member_crc(archive, info, header)
        if info.flag_bits & 1:
            raise ValueError("encrypted patch entries are not supported")
        extra = info.extra
        pos = 0
        while pos + 4 <= len(extra):
            tag = extra[pos:pos+2]
            size = int.from_bytes(extra[pos+2:pos+4], "little")
            pos += 4
            if tag == b"up":  # 0x7075, little endian
                field = extra[pos:pos+size]
                if len(field) < 5:
                    raise ValueError("invalid ZIP Unicode path")
                if field[0] == 1 and int.from_bytes(field[1:5], "little") == crc32(raw):
                    decoded = field[5:].decode("utf-8")
                    _check_member_path(decoded)
                    if name != decoded and any(re.fullmatch(r"patch\.json|p[0-9]+-[0-9]+\.png", v)
                                               for v in (name, decoded)):
                        raise ValueError("ambiguous patch entry")
            pos += size
        # JSZip also adds a slash when directory attributes are set.
        directory = (info.external_attr & 16 or
                     (info.create_system == 3 and (info.external_attr >> 16) & 0o40000))
        if directory and re.fullmatch(r"patch\.json|p[0-9]+-[0-9]+\.png", decoded):
            raise ValueError("patch file marked as directory")
        key = decoded + "/" if directory and not decoded.endswith("/") else decoded
        if name in raw_seen or decoded in decoded_seen or key in keys:
            raise ValueError("duplicate patch entry")
        raw_seen.add(name)
        decoded_seen.add(decoded)
        keys.add(key)


def _check_attachments(archive, pages):
    referenced = {rect["file"] for rects in pages.values() for rect in rects}
    referenced.add("patch.json")
    for info in archive.infolist():
        if info.filename not in referenced:
            # Read to EOF for zipfile's CRC check, without retaining attachments.
            with archive.open(info) as member:
                while member.read(64 * 1024):
                    pass


def _read_patch_tile(archive, rect):
    # Seeking on a stored ZipExtFile can disable its CRC check. Read the
    # member once in order, then let the PNG decoder seek on a bounded spool.
    with SeekableSpool(max_size=1024 * 1024) as tile:
        with archive.open(rect["file"]) as member:
            shutil.copyfileobj(member, tile, length=64 * 1024)
        tile.seek(0)
        return read_rgba(tile, (rect["w"], rect["h"]))


def apply_patch(old_dir, patch, dest):
    old = load_manifest(old_dir)
    try:
        with ZipFile(patch) as archive:
            names = archive.namelist()
            if len({_patch_member_key(name) for name in names}) != len(names):
                raise ValueError("duplicate patch entry")
            _check_member_headers(archive)
            meta = decode_json(archive.read("patch.json"))
            if not isinstance(meta, dict) or meta.get("format") != FORMAT:
                raise ValueError("unsupported patch format")
            if any(not isinstance(meta.get(k), str) or not re.fullmatch(r"[0-9a-f]{64}", meta[k]) for k in ("base", "target")):
                raise ValueError("invalid content digest")
            new = meta.get("layout")
            diff_layout(old, new)
            pages = patch_pages(meta.get("pages"), new)
            _check_attachments(archive, pages)
            old_hashes, output_hashes = [], []
            with new_directory(dest) as tmp:
                for page in range(max(old["pages"], new["pages"])):
                    canvas = read_page(old_dir, old, page)
                    if page < old["pages"]:
                        old_hashes.append(digest(canvas.tobytes()))
                    if page >= new["pages"]:
                        continue
                    for rect in pages.get(page, []):
                        canvas.paste(_read_patch_tile(archive, rect), (rect["x"], rect["y"]))
                    output_hashes.append(digest(canvas.tobytes()))
                    canvas.save(tmp / f"page-{page}.png")
                if identity(old, old_hashes) != meta["base"]:
                    raise ValueError("base atlas digest mismatch")
                if identity(new, output_hashes) != meta["target"]:
                    raise ValueError("replayed atlas digest mismatch")
                write_manifest(tmp, new)
    except (BadZipFile, KeyError, EOFError, ZlibError, NotImplementedError) as exc:
        raise ValueError(f"invalid or incomplete patch archive: {exc}") from exc
    return dict(pages=new["pages"], verified=True, target=meta["target"])
