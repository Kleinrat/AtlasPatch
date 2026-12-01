"""Read and write AtlasPatch Studio v1 delta archives, one page at a time."""
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from zipfile import BadZipFile, ZipFile, ZipInfo

from PIL import Image
from atlas_io import decode_json, diff_layout, load_manifest, new_directory, read_page, write_manifest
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


def create_patch(old_dir, new_dir, dest, tile=16):
    if tile not in (8, 16, 32):
        raise ValueError("tile must be 8, 16 or 32")
    if os.path.lexists(dest):
        raise ValueError(f"output already exists: {dest}")
    old, new = load_manifest(old_dir), load_manifest(new_dir)
    diff_layout(old, new)  # Reject invalid layouts before using their geometry.
    dest.parent.mkdir(parents=True, exist_ok=True)
    old_hashes, new_hashes, pages = [], [], []
    with TemporaryDirectory(dir=dest.parent, prefix=".atlaspatch-") as tmp:
        artifact = Path(tmp) / "update.atpatch"
        with ZipFile(artifact, "w") as archive:
            for page in range(max(old["pages"], new["pages"])):
                before = read_page(old_dir, old, page)
                if page < old["pages"]:
                    old_hashes.append(digest(before.tobytes()))
                if page >= new["pages"]:
                    continue
                after = read_page(new_dir, new, page)
                new_hashes.append(digest(after.tobytes()))
                rects = []
                for index, box in enumerate(patches(changed_mask(before, after), tile)):
                    x, y, right, bottom = box
                    name = f"p{page}-{index}.png"
                    payload = BytesIO()
                    after.crop(box).save(payload, format="PNG")
                    write_entry(archive, name, payload.getvalue())
                    rects.append(dict(x=x, y=y, w=right-x, h=bottom-y, file=name))
                if rects:
                    pages.append(dict(page=page, rects=rects))
            meta = dict(format=FORMAT, base=identity(old, old_hashes), target=identity(new, new_hashes),
                        layout=canonical_layout(new), pages=pages)
            write_entry(archive, "patch.json", compact_json(meta))
        os.link(artifact, dest)  # Atomic creation also rejects a racing writer.
    return dict(bytes=dest.stat().st_size, rectangles=sum(len(p["rects"]) for p in pages),
                base=meta["base"], target=meta["target"])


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


def apply_patch(old_dir, patch, dest):
    old = load_manifest(old_dir)
    try:
        with ZipFile(patch) as archive:
            names = archive.namelist()
            if len(set(names)) != len(names):
                raise ValueError("duplicate patch entry")
            meta = decode_json(archive.read("patch.json"))
            if not isinstance(meta, dict) or meta.get("format") != FORMAT:
                raise ValueError("unsupported patch format")
            if any(not isinstance(meta.get(k), str) or not re.fullmatch(r"[0-9a-f]{64}", meta[k]) for k in ("base", "target")):
                raise ValueError("invalid content digest")
            new = meta.get("layout")
            diff_layout(old, new)
            pages = patch_pages(meta.get("pages"), new)
            old_hashes, output_hashes = [], []
            with new_directory(dest) as tmp:
                for page in range(max(old["pages"], new["pages"])):
                    canvas = read_page(old_dir, old, page)
                    if page < old["pages"]:
                        old_hashes.append(digest(canvas.tobytes()))
                    if page >= new["pages"]:
                        continue
                    for rect in pages.get(page, []):
                        with archive.open(rect["file"]) as file, Image.open(file) as image:
                            if image.format != "PNG" or image.size != (rect["w"], rect["h"]) or getattr(image, "n_frames", 1) != 1:
                                raise ValueError("patch image size or format differs from manifest")
                            canvas.paste(image.convert("RGBA"), (rect["x"], rect["y"]))
                    output_hashes.append(digest(canvas.tobytes()))
                    canvas.save(tmp / f"page-{page}.png")
                if identity(old, old_hashes) != meta["base"]:
                    raise ValueError("base atlas digest mismatch")
                if identity(new, output_hashes) != meta["target"]:
                    raise ValueError("replayed atlas digest mismatch")
                write_manifest(tmp, new)
    except (BadZipFile, KeyError) as exc:
        raise ValueError(f"invalid or incomplete patch archive: {exc}") from exc
    return dict(pages=new["pages"], verified=True, target=meta["target"])
