"""Build reproducible PNG fixtures, compare both policies, and write an offline viewer."""
import argparse
import base64
from io import BytesIO
import json
from pathlib import Path
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "cli"))
from atlaspatch import bake, changed_mask, compare, read_page

COLORS = ["#f6b457", "#5dd6c3", "#f37986", "#97bbff", "#c6a0f6", "#8ad68c", "#ffc4ae"]
CASES = [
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
    elif key == "game":
        specs = [(f"item-{i:03}.png", i, 8+(i*7)%13, 8+(i*11)%13, False) for i in range(100)]
    else:
        specs = [(f"pin-{i:02}.png", i, 16, 16, False) for i in range(36)]
    save_assets(v1, specs)
    first = bake(v1, base / "old", (page, page))
    if key == "holes":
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
    return first, inc, full


def data_url(image):
    buf = BytesIO()
    image.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def export(root):
    root.mkdir(parents=True, exist_ok=True)
    cases, record = [], {}
    for key, title, description, page in CASES:
        base = root / key
        old, inc, full = create_case(base, key, page)
        stats = {kind: compare(base / "old", base / kind) for kind in ("stable","rebuild")}
        record[key] = stats
        slides = []
        for n in range(max(old["pages"], inc["pages"], full["pages"])):
            old_im = read_page(base / "old", old, n)
            tiles = {}
            for kind, plan in (("old", old), ("stable", inc), ("rebuild", full)):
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
    labels = (("old", "旧版布局"), ("stable", "增量更新"), ("rebuild", "全量重排"))
    fallback = "".join(
        f'<section class="card"><h2>{label}</h2><div class="pane"><img alt="{label}" src="{case["slides"][0][key]["art"]}"></div></section>'
        for key, label in labels)
    rows = "".join(f'<tr><td>{label}</td><td>{case["stats"]["stable"][key]:,}</td><td>{case["stats"]["rebuild"][key]:,}</td></tr>'
                   for label, key in (("同 ID 素材数", "retained"), ("搬动的旧素材", "moved"), ("变化像素", "changed_pixels"), ("总页数", "pages")))
    html = (template.replace("/*CASE_DATA*/null", json.dumps(cases, ensure_ascii=False))
            .replace("<!--INITIAL_CARDS-->", fallback)
            .replace("<!--INITIAL_METRICS-->", rows)
            .replace("<!--INITIAL_DESC-->", case["desc"]))
    (root / "AtlasPatch-Demo.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    export(parser.parse_args().output)
