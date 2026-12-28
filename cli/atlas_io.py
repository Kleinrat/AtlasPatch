"""Shared layout bridge, manifest I/O and destination handling."""
from contextlib import contextmanager
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

from PIL import Image

FORMAT = "atlaspatch/1"
ENGINE = Path(__file__).with_name("layout.mjs")


def node_executable():
    node = shutil.which(os.environ.get("ATLASPATCH_NODE", "node"))
    if not node:
        raise FileNotFoundError("Node.js 18+ is required. Install Node.js or set ATLASPATCH_NODE to its executable.")
    return node


def engine_request(command, request):
    node = node_executable()
    result = subprocess.run([node, str(ENGINE), command], input=json.dumps(request),
                            capture_output=True, encoding="utf-8", check=True)
    return engine_result(result.stdout)


def engine_result(text):
    data = json.loads(text)
    if isinstance(data, dict) and "error" in data:
        raise ValueError(data["error"])
    return data


def layout(width, height, sprites, previous=None, move_budget=0):
    return engine_request("pack", dict(width=width, height=height, sprites=sprites,
                                       previous=previous, move_budget=move_budget))


@contextmanager
def engine_session():
    """Send independent JSON requests without restarting Node for every page."""
    node = node_executable()
    with subprocess.Popen([node, str(ENGINE), "stream"], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, text=True, encoding="utf-8") as process:
        def request(command, payload):
            process.stdin.write(json.dumps([command, payload], separators=(",", ":")) + "\n")
            process.stdin.flush()
            line = process.stdout.readline()
            if not line:
                raise ValueError("MoonBit engine closed before returning a result")
            return engine_result(line)
        try:
            yield request
        finally:
            process.stdin.close()


def diff_layout(before, after, request=engine_request):
    return request("diff", dict(before=before, after=after))


def decode_json(text):
    # JSON permits 8.0 and 8e0 where the MoonBit engine expects integer pixels.
    def integral_float(token):
        number = float(token)
        return int(number) if number.is_integer() else number
    return json.loads(text, parse_float=integral_float)


def load_manifest(folder):
    doc = decode_json((folder / "atlas.json").read_text(encoding="utf-8"))
    if not isinstance(doc, dict) or doc.get("format") != FORMAT or not isinstance(doc.get("layout"), dict):
        raise ValueError("expected atlaspatch/1 manifest with a layout object")
    plan = doc["layout"]
    if any(k not in plan for k in ("width", "height", "pages", "placements")):
        raise ValueError("incomplete atlas layout")
    return plan


def write_manifest(folder, plan, *, page_ids=None):
    data = dict(format=FORMAT, layout=plan)
    if page_ids is not None:
        data["page_ids"] = page_ids
    (folder / "atlas.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


@contextmanager
def new_directory(dest):
    if os.path.lexists(dest):
        raise ValueError(f"output already exists: {dest}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix=".atlaspatch-", dir=dest.parent))
    try:
        yield tmp
        if os.path.lexists(dest):
            raise ValueError(f"output already exists: {dest}")
        tmp.rename(dest)
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)


def check_page_size(size):
    # Image.new can create pages that Image.open will subsequently reject.
    # Match Pillow's hard error threshold, leaving its warning policy intact.
    limit = Image.MAX_IMAGE_PIXELS
    width, height = size
    if limit is not None and width * height > 2 * limit:
        raise ValueError(f"page {width}x{height} exceeds Pillow's {2 * limit} pixel limit, "
                         "use a smaller --page when packing")


@contextmanager
def open_png(source):
    try:
        with Image.open(source) as image:
            if image.format != "PNG" or getattr(image, "n_frames", 1) != 1:
                raise ValueError(f"expected a single-frame PNG: {getattr(source, 'name', source)}")
            yield image
    except Image.DecompressionBombError as exc:
        raise ValueError(f"image exceeds Pillow's pixel limit: {exc}") from exc


def read_rgba(stream, size):
    stream.seek(24)  # PNG IHDR bit depth, before Pillow converts to its image mode.
    bit_depth = int.from_bytes(stream.read(1), "big")
    stream.seek(0)
    with open_png(stream) as image:
        if image.size != size:
            raise ValueError(f"expected a single-frame PNG of size {size}")
        # Pillow clips 16-bit grayscale and truncates 16-bit RGB. A grayscale
        # transparency key below 8 bits also needs scaling along with the color.
        gray_key = bit_depth in (1, 2, 4) and image.mode != "P" and "transparency" in image.info
        if bit_depth == 16 or gray_key:
            stream.seek(0)
            node = node_executable()
            pixels = subprocess.check_output([node, str(ENGINE.with_name("decode_png.mjs"))],
                                             input=stream.read())
            return Image.frombytes("RGBA", size, pixels)
        return image.convert("RGBA")


def read_page(folder, plan, index):
    size = (plan["width"], plan["height"])
    check_page_size(size)
    if index >= plan["pages"]:
        return Image.new("RGBA", size)
    with (folder / f"page-{index}.png").open("rb") as stream:
        return read_rgba(stream, size)


def get_assets(folder):
    if not folder.is_dir():
        raise ValueError(f"missing input folder: {folder}")
    paths = sorted(p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() == ".png")
    sizes = []
    files = {}
    for path in paths:
        name = path.relative_to(folder).as_posix()
        with open_png(path) as im:
            sizes.append(dict(id=name, w=im.width, h=im.height))
        files[name] = path
    return sizes, files


def render_layout(plan, files, dest):
    page = (plan["width"], plan["height"])
    if plan["pages"]:
        check_page_size(page)
    with new_directory(dest) as temporary:
        by_page = [[] for _ in range(plan["pages"])]
        for p in plan["placements"]:
            by_page[p["page"]].append(p)
        for index, placements in enumerate(by_page):
            canvas = Image.new("RGBA", page)
            for p in placements:
                with files[p["id"]].open("rb") as stream:
                    canvas.paste(read_rgba(stream, (p["w"], p["h"])), (p["x"], p["y"]))
            canvas.save(temporary / f"page-{index}.png")
        write_manifest(temporary, plan)
