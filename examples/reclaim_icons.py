"""Reproduce one page retirement from an unmodified atlas using only reclaim.json."""
import argparse
import json
import os
from pathlib import Path
from shutil import copyfile, which
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
try:
    from PIL import Image
except ModuleNotFoundError as exc:
    if __name__ != "__main__" or exc.name != "PIL":
        raise
    Image = None
else:
    from atlas_io import new_directory, read_page
    from atlaspatch import bake
    from benchmark_serve_index import verify_delivery
    from reclaim import reclaim, replay_pages


def generate(folder):
    """Small offline fixture. Transparent RGB is intentionally nonzero."""
    folder.mkdir()
    for i in range(90):
        tile = Image.new("RGBA", (16, 16), (i, 249 - i, 91, 0))
        for j in range(16):
            tile.putpixel((j, (i + j) % 16), (179, i, j * 15, 255))
        tile.save(folder / f"tile-{i:02}.png")


def check_pixels(folder, inputs):
    doc = json.loads((folder / "atlas.json").read_bytes())
    layout = doc["layout"]
    if doc.get("page_ids") != [2, 1] or layout["pages"] != 2:
        raise ValueError("unexpected physical page table")
    if sorted(p["id"] for p in layout["placements"]) != sorted(p.name for p in inputs):
        raise ValueError("unexpected retained IDs")
    sprites = {path.name: path for path in inputs}
    expected = [Image.new("RGBA", (96, 96)) for _ in range(2)]
    for p in layout["placements"]:
        with Image.open(sprites[p["id"]]) as image:
            expected[p["page"]].paste(image.convert("RGBA"), (p["x"], p["y"]))
    for i, target in enumerate(expected):
        if target.tobytes() != read_page(folder, layout, i).tobytes():
            raise ValueError("RGBA8 page does not match a direct bake")


def run(dest, module=None):
    # The offline fixture and the optional real corpus use the same survivor
    # counts. Only the latter reads icons from an unpacked external package.
    if module is None:
        icons = dest / "icons"
        generate(icons)
        source = "generated 16x16 RGBA8 fixture"
    else:
        meta = json.loads((module / "package.json").read_bytes())
        if meta.get("name") != "serve-index" or meta.get("version") != "1.9.2":
            raise ValueError("expected an unpacked serve-index@1.9.2")
        icons = module / "public" / "icons"
        source = "serve-index@1.9.2"
    files = sorted(icons.glob("*.png"))
    kept = [p for p in files if p.name.startswith("page_white_")] if module else files[33:88]
    old = dest / "old"
    before = bake(icons, old, (96, 96))
    keep = [p.name for p in kept]
    counts = [sum(p["id"] in keep and p["page"] == i for p in before["placements"])
              for i in range(before["pages"])]
    if len(files) != 90 or counts != [3, 36, 16]:
        raise ValueError("expected 90 icons with [3, 36, 16] survivors")
    ids = dest / "keep.json"
    ids.write_text(json.dumps(keep, indent=2), encoding="utf-8")
    result = dest / "result"
    info = reclaim(old, ids, result, move_budget=3, max_moved_area=768, max_staging_bytes=36864)
    wire = result / "reclaim.json"
    if info["transfer_bytes"] != wire.stat().st_size or info["moves"] != 3 or info["logical_changes"] != 19:
        raise ValueError("incorrect page plan or measured recipe size")
    # The receiver is handed only the original three pages and one file.
    replayed = dest / "replayed"
    applied = replay_pages(old, wire, replayed)
    if applied["target"] != info["target"]:
        raise ValueError("target mismatch")
    check_pixels(replayed, kept)
    again = replay_pages(replayed, wire, dest / "repeat")
    if (again["changed"] or (dest / "repeat").exists() or
            any(again[k] for k in ("copy_bytes", "upload_bytes", "staging_bytes"))):
        raise ValueError("repeated update had side effects")
    with TemporaryDirectory() as scratch:
        tmp = Path(scratch)
        assets = tmp / "retained"
        assets.mkdir()
        for p in kept:
            copyfile(p, assets / p.name)
        fixed = {}
        for budget in (3, 16):
            target = tmp / f"fixed-{budget}"
            plan = bake(assets, target, (96, 96), before, move_budget=budget)
            records = {p["id"]: p for p in before["placements"]}
            moved = sum(p != records[p["id"]] for p in plan["placements"])
            fixed[budget] = dict(pages=plan["pages"], moves=moved,
                                 bytes=verify_delivery(old, target, tmp / str(budget))["bytes"])
        # The legacy PNG protocol replays identical dense pages but does not
        # transport physical IDs. Keep its byte count separate.
        legacy = verify_delivery(old, replayed, tmp / "dense")["bytes"]
    if fixed[3]["pages"] != 3 or fixed[16]["pages"] != 2 or fixed[16]["moves"] != 16:
        raise ValueError("fixed-page control has changed")
    return dict(source=source, kept=counts, fixed=fixed, same_dense_target_without_ids=legacy,
                page_ids=info["page_ids"], moves=info["moves"], logical_changes=info["logical_changes"],
                recipe_bytes=wire.stat().st_size, planned_copy=applied["copy_bytes"],
                planned_upload=applied["upload_bytes"], staging=applied["staging_bytes"],
                target=applied["target"], verified_sprites=55, repeated_bytes=0)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new output directory")
    parser.add_argument("--serve-index", type=Path, help="unpacked serve-index@1.9.2 root")
    args = parser.parse_args()
    if Image is None:
        parser.error("Pillow is required. Run python3 -m pip install -r requirements.txt in the project root.")
    if not which(os.environ.get("ATLASPATCH_NODE", "node")):
        parser.error("Node.js is required. Install Node.js or set ATLASPATCH_NODE to its executable.")
    try:
        with new_directory(args.output) as folder:
            result = run(folder, args.serve_index)
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit(f"AtlasPatch: {exc}")
    print(json.dumps(result, indent=2))
