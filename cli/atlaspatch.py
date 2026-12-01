#!/usr/bin/env python3
"""Bake real PNG atlases using the compiled MoonBit layout engine."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from PIL import Image
from pixels import changed_mask, patches

FORMAT = "atlaspatch/1"
ENGINE = Path(__file__).with_name("layout.mjs")


def layout(width, height, sprites, previous=None, move_budget=0):
    request = dict(width=width, height=height, sprites=sprites, previous=previous, move_budget=move_budget)
    node = os.environ.get("ATLASPATCH_NODE", "node")
    response = subprocess.run([node, str(ENGINE)], input=json.dumps(request),
                              capture_output=True, text=True, check=True)
    result = json.loads(response.stdout)
    if "error" in result:
        raise ValueError(result["error"])
    return result


def load_manifest(folder):
    data = json.loads((folder / "atlas.json").read_text(encoding="utf-8"))
    if data.get("format") != FORMAT:
        raise ValueError("unsupported atlas.json format")
    return data["layout"]


def get_assets(folder):
    if not folder.is_dir():
        raise ValueError(f"missing input folder: {folder}")
    paths = sorted(p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() == ".png")
    sizes = []
    files = {}
    for path in paths:
        name = path.relative_to(folder).as_posix()
        with Image.open(path) as im:
            if im.format != "PNG" or getattr(im, "n_frames", 1) != 1:
                raise ValueError(f"expected a single-frame PNG: {name}")
            sizes.append(dict(id=name, w=im.width, h=im.height))
        files[name] = path
    return sizes, files


def bake(assets, dest, page=None, previous=None, move_budget=0):
    assets, dest = assets.resolve(), dest.resolve()
    if dest == assets or assets in dest.parents:
        raise ValueError("output must be outside the input asset folder")
    if dest.exists():
        raise ValueError(f"output already exists: {dest}")
    if page is None:
        page = (previous["width"], previous["height"]) if previous else (256, 256)
    sizes, files = get_assets(assets)
    plan = layout(*page, sizes, previous, move_budget)
    dest.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(tempfile.mkdtemp(prefix=".atlaspatch-", dir=dest.parent))
    try:
        by_page = [[] for _ in range(plan["pages"])]
        for p in plan["placements"]:
            by_page[p["page"]].append(p)
        for index, placements in enumerate(by_page):
            canvas = Image.new("RGBA", page)
            for p in placements:
                with Image.open(files[p["id"]]) as source:
                    if source.size != (p["w"], p["h"]):
                        raise ValueError(f"source size changed while packing: {p['id']}")
                    canvas.paste(source.convert("RGBA"), (p["x"], p["y"]))
            canvas.save(temporary / f"page-{index}.png")
        data = dict(format=FORMAT, layout=plan)
        (temporary / "atlas.json").write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        temporary.rename(dest)
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)
    return plan


def read_page(folder, plan, index):
    size = (plan["width"], plan["height"])
    if index >= plan["pages"]:
        return Image.new("RGBA", size)
    with Image.open(folder / f"page-{index}.png") as im:
        if im.size != size:
            raise ValueError("page PNG size differs from manifest")
        return im.convert("RGBA")


def compare(old_dir, new_dir, with_rectangles=False):
    old, new = load_manifest(old_dir), load_manifest(new_dir)
    if (old["width"], old["height"]) != (new["width"], new["height"]):
        raise ValueError("comparison requires matching page sizes")
    old_ids = {p["id"]: p for p in old["placements"]}
    new_ids = {p["id"]: p for p in new["placements"]}
    moved = []
    for name in sorted(old_ids.keys() & new_ids.keys()):
        if any(old_ids[name][key] != new_ids[name][key] for key in ("page", "x", "y")):
            moved.append(name)
    moved_anchors = [name for name in moved if all(old_ids[name][k] == new_ids[name][k] for k in ("w", "h"))]
    counts = []
    updates = []
    for page in range(max(old["pages"], new["pages"])):
        a, b = read_page(old_dir, old, page), read_page(new_dir, new, page)
        mask = changed_mask(a, b)
        counts.append(mask.histogram()[255])
        if with_rectangles and page < new["pages"]:
            updates.extend(dict(page=page, x=x, y=y, w=x1-x, h=y1-y)
                           for x,y,x1,y1 in patches(mask))
    result = dict(pages=new["pages"], retained=len(old_ids.keys() & new_ids.keys()),
                moved=len(moved), moved_ids=moved, anchor_moves=len(moved_anchors),
                resized_moves=len(moved) - len(moved_anchors), changed_pixels=sum(counts),
                changed_pixels_per_page=counts)
    if with_rectangles:
        result.update(tile_size=16, copy_rectangles=updates,
                      drop_pages=list(range(new["pages"], old["pages"])))
    return result


def page_size(value):
    try:
        parts = tuple(map(int, value.lower().split("x")))
        if len(parts) == 2 and all(0 < n <= 16384 for n in parts):
            return parts
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("use WIDTHxHEIGHT (1..16384 per side)")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    pack = commands.add_parser("pack", help="write a new atlas folder")
    pack.add_argument("assets", type=Path)
    pack.add_argument("output", type=Path)
    pack.add_argument("--previous", type=Path, help="previous output folder")
    pack.add_argument("--page", type=page_size, help="default 256x256, or previous page size")
    pack.add_argument("--move-budget", type=int, default=0, metavar="N",
                      help="move at most N same-sized surviving sprites to save pages (default: 0)")
    diff = commands.add_parser("diff", help="compare actual PNG pixels and coordinates")
    diff.add_argument("old", type=Path)
    diff.add_argument("new", type=Path)
    diff.add_argument("--rectangles", action="store_true", help="include regions to copy from new pages and old pages to drop")
    args = parser.parse_args()
    if args.command == "pack":
        previous = load_manifest(args.previous) if args.previous else None
        plan = bake(args.assets, args.output, args.page, previous, args.move_budget)
        print(f"{len(plan['placements'])} sprites, {plan['pages']} pages -> {args.output}")
    else:
        print(json.dumps(compare(args.old, args.new, args.rectangles), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit(f"AtlasPatch: {exc}")
