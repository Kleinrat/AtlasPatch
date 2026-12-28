"""Build reproducible PNG fixtures, compare packing policies, and write an offline viewer."""
import argparse
import base64
from contextlib import ExitStack
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "cli"))
try:
    from PIL import Image, ImageDraw
except ModuleNotFoundError as exc:
    if __name__ != "__main__" or exc.name != "PIL":
        raise
    Image = None
else:
    from atlas_io import new_directory, node_executable
    from atlaspatch import bake, changed_mask, compare, read_page

COLORS = ["#f6b457", "#5dd6c3", "#f37986", "#97bbff", "#c6a0f6", "#8ad68c", "#ffc4ae"]
CASES = [
    ("double", "双搬整理", "16 个方块中只留下对角线上的 4 个，再加入半页宽的长条。试试把旧图标搬动预算从 1 调到 2。", 32),
    ("game", "游戏道具", "100 件素材，删除 2 件、同尺寸换图 1 件，再增加 2 件大小不同的道具。", 128),
    ("map", "地图标记", "36 个标记的坐标与尺寸保持一致，只修改两个标记的外观，检查像素统计能否捕捉变化。", 96),
    ("holes", "空间碎片", "留下对角的两个方块，再加入一块长条。旧位置全部锁住时，空白面积足够，形状却放不下。", 32),
]


def icon(index, w, h, accent=False):
    im = Image.new("RGBA", (w, h))
    draw = ImageDraw.Draw(im)
    color = COLORS[(index + (3 if accent else 0)) % len(COLORS)]
    shade = tuple(int(color[i:i+2], 16) // 3 for i in (1, 3, 5))
    draw.rounded_rectangle((0, 0, w-1, h-1), radius=max(1, min(w,h)//5), fill=shade, outline=color)
    def points(coords):
        return [(round(x*(w-1)/10), round(y*(h-1)/10)) for x,y in coords]
    forms = [
        [(5,1),(8,4),(6,8),(4,9),(2,5)],
        [(3,2),(7,2),(6,4),(8,7),(7,9),(3,9),(2,7),(4,4)],
        [(2,3),(5,2),(8,3),(7,7),(5,9),(3,7)],
        [(5,1),(6,4),(9,4),(7,6),(8,9),(5,7),(2,9),(3,6),(1,4),(4,4)],
        [(2,6),(5,2),(8,6),(6,6),(6,8),(4,8),(4,6)],
        [(2,3),(4,2),(6,3),(6,5),(9,7),(8,8),(5,6),(3,6)],
    ]
    draw.polygon(points(forms[index % len(forms)]), fill=color)
    draw.point(points([(4,3),(5,4)]), fill="white")
    return im


def save_assets(target, specs):
    target.mkdir(parents=True)
    for name, index, w, h, accent in specs:
        icon(index, w, h, accent).save(target / name)


def create_case(base, key, page):
    v1, v2 = base / "v1", base / "v2"
    if key == "holes":
        specs = [(f"{i}.png", i, 16, 16, False) for i in range(4)]
    elif key == "double":
        specs = [(f"tile-{i:02}.png", i, 8, 8, False) for i in range(16)]
    elif key == "game":
        specs = [(f"item-{i:03}.png", i, 8+(i*7)%13, 8+(i*11)%13, False) for i in range(100)]
    else:
        specs = [(f"pin-{i:02}.png", i, 16, 16, False) for i in range(36)]
    save_assets(v1, specs)
    first = bake(v1, base / "old", (page, page))
    if key in ("holes", "double"):
        keep = {p["id"] for p in first["placements"] if p["x"] == p["y"]}
        new = [s for s in specs if s[0] in keep] + [("strip.png", 5, 16, 32, False)]
    elif key == "game":
        new = [(name,i,w,h,i == 13) for name,i,w,h,_ in specs if i not in (2,59)]
        new += [("coin.png", 108, 11, 12, False), ("orb.png", 121, 20, 20, False)]
    else:
        new = [(name,i,w,h,i in (9,17)) for name,i,w,h,_ in specs]
    save_assets(v2, new)
    inc = bake(v2, base / "stable", (page, page), first)
    full = bake(v2, base / "rebuild", (page, page))
    plans = {"old": first, "stable": inc, "rebuild": full}
    for n in (1, 2):
        plans[f"budget{n}"] = bake(v2, base / f"budget{n}", (page, page), first, move_budget=n)
    return plans


def data_url(image):
    buf = BytesIO()
    image.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def export(root):
    node_executable()
    if not root.exists():
        with new_directory(root) as tmp:
            _write_demo(tmp)
        return

    # Preserve a caller's empty directory, including its permissions.
    if root.is_symlink() or not root.is_dir() or any(root.iterdir()):
        raise ValueError(f"output already exists, use a new or empty directory: {root}")
    with TemporaryDirectory(dir=root) as stage, ExitStack() as rollback:
        tmp = Path(stage)
        _write_demo(tmp)
        if any(p.name != tmp.name for p in root.iterdir()):
            raise ValueError(f"output is no longer empty: {root}")
        for item in list(tmp.iterdir()):
            dest = item.rename(root / item.name)
            rollback.callback(dest.rename, item)
        rollback.pop_all()


def _write_demo(root):
    cases, record = [], {}
    for key, title, description, page in CASES:
        base = root / key
        plans = create_case(base, key, page)
        old = plans["old"]
        stats = {kind: compare(base / "old", base / kind) for kind in plans if kind != "old"}
        record[key] = stats
        slides = []
        for n in range(max(p["pages"] for p in plans.values())):
            old_im = read_page(base / "old", old, n)
            tiles = {}
            for kind, plan in plans.items():
                im = read_page(base / kind, plan, n)
                mask = changed_mask(old_im, im)
                overlay = Image.composite(Image.new("RGBA", im.size, "#ff637d"), im, mask)
                tiles[kind] = dict(art=data_url(im), diff=data_url(overlay), exists=n < plan["pages"])
            slides.append(tiles)
        cases.append(dict(name=title, desc=description, size=page, stats=stats, slides=slides,
                          prior=len(old["placements"]), oldpages=old["pages"]))
    (root / "results.json").write_text(json.dumps(record, indent=2), encoding="utf-8")
    template = Path(__file__).with_name("viewer.template.html").read_text(encoding="utf-8")
    case = cases[0]
    labels = (("old", "旧版布局"), ("stable", "锁定旧位置"), ("budget2", "允许搬动 2 件"), ("rebuild", "全量重排"))
    fallback = "".join(
        f'<section class="card"><h2>{label}</h2><div class="pane"><img alt="{label}" src="{case["slides"][0][key]["art"]}"></div></section>'
        for key, label in labels)
    rows = ""
    for label, key in (("搬动的旧素材", "moved"), ("变化像素", "changed_pixels"), ("总页数", "pages")):
        cells = "".join(f'<td>{case["stats"][mode][key]:,}</td>' for mode in ("stable", "budget2", "rebuild"))
        rows += f"<tr><td>{label}</td>{cells}</tr>"
    html = (template.replace("/*CASE_DATA*/null", json.dumps(cases, ensure_ascii=False))
            .replace("<!--INITIAL_CARDS-->", fallback)
            .replace("<!--INITIAL_METRICS-->", rows)
            .replace("<!--INITIAL_DESC-->", case["desc"]))
    (root / "AtlasPatch-Demo.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new or empty output directory")
    args = parser.parse_args()
    if Image is None:
        parser.error("Pillow is required. Run python3 -m pip install -r requirements.txt in the project root.")
    try:
        export(args.output)
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit(f"AtlasPatch: {exc}")
