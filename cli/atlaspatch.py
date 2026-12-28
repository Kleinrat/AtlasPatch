#!/usr/bin/env python3
"""Bake real PNG atlases using the compiled MoonBit layout engine."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

try:
    from PIL import Image
except ModuleNotFoundError as exc:
    if __name__ != "__main__" or exc.name != "PIL":
        raise
    Image = None
else:
    from pixels import changed_mask, patches
    from atlas_io import (diff_layout, engine_request, engine_session, get_assets, layout, load_manifest,
                          read_page, render_layout)
    from delta import create_patch, apply_patch, deliver
    from planner import plan_update
    from reclaim import reclaim, replay_pages


def bake(assets, dest, page=None, previous=None, move_budget=0, *, report=False):
    assets = assets.resolve()
    dest = dest.parent.resolve() / dest.name
    if dest == assets or assets in dest.parents:
        raise ValueError("output must be outside the input asset folder")
    if dest.exists():
        raise ValueError(f"output already exists: {dest}")
    if page is None:
        page = (previous["width"], previous["height"]) if previous else (256, 256)
    sizes, files = get_assets(assets)
    if report:
        details = engine_request("report", dict(width=page[0], height=page[1], sprites=sizes,
                                                 previous=previous, move_budget=move_budget))
        plan = details["layout"]
    else:
        plan = layout(*page, sizes, previous, move_budget)
    render_layout(plan, files, dest)
    return details if report else plan


def comparable_sprites_by_page(plan, excluded_ids):
    by_page = defaultdict(list)
    for sprite in plan["placements"]:
        if sprite["id"] not in excluded_ids:
            by_page[sprite["page"]].append(sprite)
    return by_page


def record_sprite_pixels(image, sprites, digests):
    for sprite in sprites:
        x, y = sprite["x"], sprite["y"]
        box = (x, y, x + sprite["w"], y + sprite["h"])
        digests[sprite["id"]] = sha256(image.crop(box).tobytes()).digest()


def compare(old_dir, new_dir, with_rectangles=False, details=False):
    old, new = load_manifest(old_dir), load_manifest(new_dir)
    with engine_session() as request:
        geometry = diff_layout(old, new, request)
        # Preserve the MoonBit engine's UTF-16 order, including non-BMP IDs.
        moved = geometry["moved"]
        resized = set(geometry["resized"])
        if details:
            old_sprites = comparable_sprites_by_page(old, resized.union(geometry["removed"]))
            new_sprites = comparable_sprites_by_page(new, resized.union(geometry["added"]))
            old_pixels, new_pixels = {}, {}
        anchor_moves = sum(name not in resized for name in moved)
        counts = []
        updates = []
        for page in range(max(old["pages"], new["pages"])):
            a, b = read_page(old_dir, old, page), read_page(new_dir, new, page)
            if details:
                record_sprite_pixels(a, old_sprites[page], old_pixels)
                record_sprite_pixels(b, new_sprites[page], new_pixels)
            mask = changed_mask(a, b)
            counts.append(mask.histogram()[255])
            if with_rectangles and page < new["pages"]:
                updates.extend(dict(page=page, x=x, y=y, w=x1-x, h=y1-y)
                               for x,y,x1,y1 in patches(mask, request=request))
    result = dict(pages=new["pages"], retained=geometry["retained"],
                moved=len(moved), moved_ids=moved, anchor_moves=anchor_moves,
                resized_moves=len(moved) - anchor_moves, changed_pixels=sum(counts),
                changed_pixels_per_page=counts)
    if details:
        result["geometry"] = geometry
        result["pixel_changed_ids"] = sorted(
            (name for name in old_pixels if old_pixels[name] != new_pixels[name]),
            key=lambda name: name.encode("utf-16-be"),
        )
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
    pack.add_argument("--report", action="store_true", help="print the MoonBit layout and optimality report as JSON")
    pack.add_argument("--move-budget", type=int, default=0, metavar="N",
                      help="move at most N same-sized surviving sprites to save pages (default: 0)")
    plan = commands.add_parser("plan", help="compare measured update costs across movement budgets")
    plan.add_argument("old", type=Path, help="previous atlas folder")
    plan.add_argument("assets", type=Path, help="updated PNG asset folder")
    budgets = plan.add_mutually_exclusive_group()
    budgets.add_argument("--max-budget", type=int, metavar="N", help="measure budgets 0 through N (default: 4)")
    budgets.add_argument("--budgets", metavar="N,...", help="compare this set of movement budgets")
    plan.add_argument("--strategy", choices=("memory", "traffic", "stable", "balanced"), default="balanced")
    for flag in ("pages", "anchor-moves", "moved-area", "transfer-bytes"):
        plan.add_argument("--max-" + flag, type=int, metavar="N", help="inclusive cap on " + flag.replace("-", " "))
    plan.add_argument("--explore", action="store_true",
                      help="also encode alternative placements and match old slots by RGBA content")
    plan.add_argument("--include-layouts", action="store_true",
                      help="include each measured layout in the JSON report")
    plan.add_argument("--output", type=Path, metavar="NEW_DIR", help="write the selected atlas in a new directory")
    cut = commands.add_parser("reclaim", help="filter an atlas and write a pixel-free page recipe")
    cut.add_argument("old", type=Path)
    cut.add_argument("keep", type=Path, help="JSON array of retained sprite IDs")
    cut.add_argument("output", type=Path, help="new folder for reclaim.json and target/ unless unchanged")
    cut.add_argument("--move-budget", type=int, default=0, metavar="N")
    cut.add_argument("--max-moved-area", type=int, metavar="PIXELS")
    cut.add_argument("--max-trials", type=int, default=128, metavar="N", help="maximum mixed page cuts (0 to 1024)")
    cut.add_argument("--max-retries", type=int, default=8192, metavar="N", help="extra corner orderings (0 to 65536)")
    cut.add_argument("--pin", action="append", default=[], metavar="ID", help="pin a physical location (repeatable)")
    replay = commands.add_parser("replay-pages", help="verify and apply a page recipe to the original atlas")
    replay.add_argument("old", type=Path)
    replay.add_argument("recipe", type=Path, help="reclaim.json from the sender")
    replay.add_argument("output", type=Path, help="new atlas folder unless already at the target")
    for cmd in (cut, replay):
        cmd.add_argument("--max-staging-bytes", type=int, metavar="B", help="reject plans over this RGBA8 shadow-page cap")
    diff = commands.add_parser("diff", help="compare actual PNG pixels and coordinates")
    diff.add_argument("old", type=Path)
    diff.add_argument("new", type=Path)
    diff.add_argument("--rectangles", action="store_true", help="include regions to copy from new pages and old pages to drop")
    diff.add_argument("--details", action="store_true",
                      help="list geometry changes and same-sized sprites with changed RGBA pixels")
    patch = commands.add_parser("patch", help="write a verified-layout PNG update archive")
    patch.add_argument("old", type=Path)
    patch.add_argument("new", type=Path)
    patch.add_argument("output", type=Path)
    patch.add_argument("--tile", choices=("8", "16", "32", "full", "auto"), default="16",
                       help="grid size, entire changed page, or smallest encoded candidate per page")
    delivery = commands.add_parser("deliver", help="measure an adaptive patch and full ZIP; select the smaller transfer")
    delivery.add_argument("old", type=Path)
    delivery.add_argument("new", type=Path)
    delivery.add_argument("--output", type=Path, metavar="NEW_DIR",
                          help="save the selected archive in a new directory; identical versions produce no files")
    apply = commands.add_parser("apply", help="replay an archive against its exact base into a new folder")
    apply.add_argument("old", type=Path)
    apply.add_argument("patch", type=Path)
    apply.add_argument("output", type=Path)
    args = parser.parse_args()
    if Image is None:
        parser.error("Pillow is required. From the project root, run: python -m pip install -r requirements.txt")
    ascii_json = (sys.stdout.encoding or "").lower() != "utf-8"
    if args.command == "pack":
        previous = load_manifest(args.previous) if args.previous else None
        plan = bake(args.assets, args.output, args.page, previous, args.move_budget, report=args.report)
        if args.report:
            print(json.dumps(plan, ensure_ascii=ascii_json))
            return
        print(f"{len(plan['placements'])} sprites, {plan['pages']} pages -> {args.output}")
    elif args.command == "plan":
        caps = {key: value for key, value in vars(args).items()
                if key in ("max_pages", "max_anchor_moves", "max_moved_area", "max_transfer_bytes") and value is not None}
        result = plan_update(args.old, args.assets, args.strategy, args.max_budget, args.budgets, caps, args.output,
                             explore=args.explore, include_layouts=args.include_layouts)
        print(json.dumps(result, ensure_ascii=ascii_json, indent=2))
    elif args.command == "reclaim":
        result = reclaim(args.old, args.keep, args.output, move_budget=args.move_budget,
                         max_moved_area=args.max_moved_area, max_staging_bytes=args.max_staging_bytes,
                         pinned=args.pin, max_trials=args.max_trials, max_retries=args.max_retries)
        print(json.dumps(result, ensure_ascii=ascii_json))
    elif args.command == "replay-pages":
        result = replay_pages(args.old, args.recipe, args.output, max_staging_bytes=args.max_staging_bytes)
        print(json.dumps(result, ensure_ascii=ascii_json))
    elif args.command == "patch":
        tile = int(args.tile) if args.tile.isdigit() else args.tile
        print(json.dumps(create_patch(args.old, args.new, args.output, tile), ensure_ascii=ascii_json))
    elif args.command == "deliver":
        print(json.dumps(deliver(args.old, args.new, args.output), ensure_ascii=ascii_json))
    elif args.command == "apply":
        print(json.dumps(apply_patch(args.old, args.patch, args.output), ensure_ascii=ascii_json))
    else:
        print(json.dumps(compare(args.old, args.new, args.rectangles, args.details), ensure_ascii=ascii_json, indent=2))


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit(f"AtlasPatch: {exc}")
