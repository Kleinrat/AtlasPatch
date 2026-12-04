"""Compare static page counts with moon_binpack on fixed rectangle lists.

Both sides receive the same rectangles, the same page size, and the same
conditions: zero padding, zero border, no rotation, no power-of-two growth.
Only page counts are compared here; the two libraries solve different problems
beyond static packing (see benchmarks/README.md).
"""
import argparse
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "cli" / "atlaspatch.py"
BINPACK = ROOT / "benchmarks" / "binpack"
BASELINE = {"module": "zmjknn/moon_binpack", "version": "0.1.1", "license": "Apache-2.0"}
CONDITIONS = {
    "page": "per dataset",
    "padding": 0,
    "border_padding": 0,
    "allow_rotation": False,
    "auto_grow_pot": False,
    "heuristic": "MaxRects BestShortSideFit",
}
MIXED = [(24, 18), (32, 12), (8, 40), (16, 16), (48, 8), (12, 28), (20, 20), (6, 6)]
DATASETS = {
    "icons35": {"page": (64, 64), "rects": [(16, 16)] * 35},
    "icons90": {"page": (64, 64), "rects": [(16, 16)] * 90},
    "mixed40": {"page": (256, 256), "rects": [MIXED[i % len(MIXED)] for i in range(40)]},
    "single_page_fit": {"page": (64, 64), "rects": [(32, 32)] * 4},
}


def project_version():
    manifest = (ROOT / "moon.mod").read_text(encoding="utf-8")
    match = re.search(r'^version\s*=\s*"([^"]+)"$', manifest, re.MULTILINE)
    return match.group(1) if match else None


def atlas_pages(rects, page, work):
    assets = work / "assets"
    assets.mkdir()
    for index, (width, height) in enumerate(rects):
        Image.new("RGBA", (width, height), (index * 7 % 256, 40, 200, 255)).save(
            assets / f"r{index:03d}.png"
        )
    out = work / "atlas"
    subprocess.run(
        [sys.executable, str(CLI), "pack", str(assets), str(out), "--page", f"{page[0]}x{page[1]}"],
        check=True, capture_output=True, text=True,
    )
    layout = json.loads((out / "atlas.json").read_text(encoding="utf-8"))["layout"]
    return layout["pages"]


def binpack_pages(rects, page):
    spec = ";".join(f"{w},{h}" for w, h in rects)
    proc = subprocess.run(
        ["moon", "run", "cmd/main", "--", str(page[0]), str(page[1]), spec],
        cwd=BINPACK, capture_output=True, text=True,
    )
    if proc.returncode != 0:
        raise SystemExit(f"moon run failed in {BINPACK}:\n{proc.stdout}\n{proc.stderr}")
    line = [row for row in proc.stdout.splitlines() if row.startswith("pages=")][-1]
    fields = dict(part.split("=") for part in line.split() if "=" in part)
    return int(fields["pages"]), int(fields["packed"]), int(fields["unpacked"])


def lower_bound(rects, page):
    area = sum(w * h for w, h in rects)
    return math.ceil(area / (page[0] * page[1]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", type=Path, help="also write the record to this path")
    args = parser.parse_args()
    rows = []
    with tempfile.TemporaryDirectory(prefix="atlaspatch-binpack-") as tmp:
        root = Path(tmp)
        for name, spec in DATASETS.items():
            rects, page = spec["rects"], spec["page"]
            work = root / name
            work.mkdir()
            atlas = atlas_pages(rects, page, work)
            binpack, packed, unpacked = binpack_pages(rects, page)
            rows.append({
                "name": name,
                "page": list(page),
                "rectangles": len(rects),
                "shapes": sorted({f"{w}x{h}" for w, h in rects}),
                "atlaspatch_pages": atlas,
                "moon_binpack_pages": binpack,
                "moon_binpack_packed": packed,
                "moon_binpack_unpacked": unpacked,
                "area_lower_bound": lower_bound(rects, page),
            })
    record = {
        "atlaspatch": {"module": "Kleinrat/atlaspatch", "version": project_version()},
        "baseline": BASELINE,
        "conditions": CONDITIONS,
        "datasets": rows,
        "note": (
            "Page counts only. moon_binpack also offers rotation, four algorithm "
            "families, power-of-two growth, extrusion baking and exporters; "
            "AtlasPatch also offers locked layouts, a move budget and verified "
            "patches. Equal page counts on these inputs do not make the libraries "
            "equivalent, and no byte sizes are compared across libraries."
        ),
    }
    text = json.dumps(record, indent=2, ensure_ascii=False) + "\n"
    if args.json:
        args.json.write_text(text, encoding="utf-8")
    sys.stdout.write(text)


if __name__ == "__main__":
    main()
