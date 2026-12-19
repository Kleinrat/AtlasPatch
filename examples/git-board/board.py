"""Publish Git change cards, deliver an atlas, then check the reader's actual PNG."""
import argparse
import base64
from functools import lru_cache
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from zipfile import ZipFile
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent


def history(repo, revisions):
    def git(*args):
        return subprocess.check_output(["git", "-C", repo, *args])

    def resolve(name):
        return git("rev-parse", "--verify", "--end-of-options", name + "^{commit}").decode().strip()

    base, *heads = map(resolve, revisions)
    frames = []
    for head in heads:
        stats = git("diff", "--no-ext-diff", "--no-textconv", "--no-renames", "--numstat",
                    "-z", base, head, "--")
        rows = []
        for entry in stats.split(b"\0"):
            if entry:
                plus, minus, path = entry.split(b"\t", 2)
                rows.append([path.decode("utf-8"), None if plus == b"-" else int(plus),
                             None if minus == b"-" else int(minus)])
        frames.append(dict(head=head, rows=rows))
    return dict(base=base, frames=frames)


def write(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def check(condition, message):
    if not condition:
        raise ValueError(message)


def paint_text():
    """Rasterize only the text in this example's own SVG templates."""
    @lru_cache(None)
    def font(size, bold):
        names = (["Arial Bold.ttf", "DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf", "arialbd.ttf"]
                 if bold else ["Arial.ttf", "DejaVuSans.ttf", "LiberationSans-Regular.ttf", "arial.ttf"])
        if os.environ.get("GIT_BOARD_FONT"):
            names = [os.environ["GIT_BOARD_FONT"]]
        for name in names:
            try:
                return ImageFont.truetype(name, size)
            except OSError:
                pass
        sys.exit("No usable font. Install Arial, DejaVu Sans or Liberation Sans, "
                 "or set GIT_BOARD_FONT to a readable .ttf file.")

    def visit(node, x, y, style):
        tag = node.tag.split("}")[-1]
        attrs = {**style, **node.attrib}
        if tag in ("svg", "text"):
            x += int(node.get("x", "0"))
            y += int(node.get("y", "0"))
        if tag == "text":
            face = font(int(attrs["font-size"]), attrs.get("font-weight") == "bold")
            draw.text((x, y), node.text or "", fill=attrs["fill"], font=face,
                      anchor="rs" if attrs.get("text-anchor") == "end" else "ls")
        for child in node:
            visit(child, x, y, attrs)

    layers = []
    for source in json.load(sys.stdin.buffer):
        root = ElementTree.fromstring(source)
        layer = Image.new("RGBA", (int(root.get("width")), int(root.get("height"))))
        draw = ImageDraw.Draw(layer)
        visit(root, 0, 0, {})
        stream = BytesIO()
        layer.save(stream, format="PNG")
        layers.append(base64.b64encode(stream.getvalue()).decode("ascii"))
    print(json.dumps(layers))


def check_text(image, count):
    # Check regions containing only labels, excluding icons, bars and backgrounds.
    gray = image.convert("L")
    check(sum(gray.crop((25, 50, 430, 98)).histogram()[180:]) > 100, "Missing board title. Check fonts.")
    for n in range(count):
        x, y = 28 + n % 3 * 332, 160 + n // 3 * 84
        for label, left, top, right, bottom in (("filename", 60, 10, 244, 35),
                                                 ("folder", 60, 37, 244, 55),
                                                 ("stats", 255, 8, 310, 47)):
            area = gray.crop((x + left, y + top, x + right, y + bottom))
            check(sum(area.histogram()[:200]) >= 2, f"Missing {label} on card {n + 1}. Check fonts.")


def test_labels(board):
    count = len(json.loads(board.with_name("view.json").read_bytes())["ids"])
    with Image.open(board) as image:
        check_text(image, count)
        cases = [("title", (25, 50, 430, 98), "#162c39")]
        if count:
            cases.extend([("filename", (88, 170, 272, 195), "white"),
                          ("stats", (283, 168, 338, 207), "white")])
        for label, box, color in cases:
            blank = image.convert("RGB")
            blank.paste(color, box)
            try:
                check_text(blank, count)
            except ValueError as exc:
                check(label in str(exc), str(exc))
            else:
                raise ValueError(f"Missing {label} was accepted")
    print(f"Checked {count} cards. Rejected {len(cases)} missing-label cases.")


def verify_png(expected, result, count):
    with Image.open(expected) as a, Image.open(result) as b:
        check_text(b, count)
        raw = b.convert("RGBA").tobytes()
        check(a.size == b.size and a.convert("RGBA").tobytes() == raw, "rendered pixels differ")
        return dict(width=b.width, height=b.height, rgba_sha256=hashlib.sha256(raw).hexdigest())


def run(cli, source, out):
    def atlas(*args):
        return json.loads(subprocess.check_output([sys.executable, "-B", cli, *args]))

    def draw(*args):
        subprocess.run(["node", HERE / "draw.cjs", *args], check=True,
                       env={**os.environ, "GIT_BOARD_PYTHON": sys.executable})

    out.mkdir(parents=True)
    write(out / "history.json", source)
    log = []
    published = previous = None
    for index, frame in enumerate(source["frames"], 1):
        # One publisher, one reader. The reader needs no Git checkout or source cards.
        src, dst = out / "publisher" / str(index), out / "reader" / str(index)
        src.mkdir(parents=True)
        dst.mkdir(parents=True)
        assets, target, cache = src / "cards", src / "atlas", dst / "atlas"
        write(src / "stats.json", dict(base=source["base"], **frame))
        draw("cards", src / "stats.json", assets, src / "view.json")
        shutil.copyfile(assets / "Lucide-LICENSE.txt", out / "Lucide-LICENSE.txt")
        view = src / "view.json"
        same_view = previous and (previous.parent / "view.json").read_bytes() == view.read_bytes()
        shutil.copyfile(previous.parent / "view.json" if same_view else view, dst / "view.json")
        record = dict(head=frame["head"], cards=len(frame["rows"]),
                      stats_json_bytes=(src / "stats.json").stat().st_size,
                      view_bytes=0 if same_view else (dst / "view.json").stat().st_size)
        if index == 1:
            atlas("pack", assets, target, "--page", "1280x432", "--report")
            shutil.copytree(target, cache)
            record.update(mode="bootstrap", atlas_bytes=sum(p.stat().st_size for p in cache.iterdir()))
        else:
            atlas("pack", assets, target, "--previous", published, "--report")
            channel = out / "shipments" / str(index)
            chosen = atlas("deliver", published, target, "--output", channel)
            mode = chosen["mode"]
            record.update(mode=mode, atlas_bytes=chosen["bytes"], full_bytes=chosen["full_bytes"],
                          patch_bytes=chosen["patch_bytes"])
            if mode != "skip":
                payload = channel / chosen["artifact"]
                check(payload.stat().st_size == chosen["bytes"], "delivery size differs")
            if mode == "patch":
                receipt = atlas("apply", previous, payload, cache)
                check(receipt["verified"] and receipt["target"] == chosen["target"], "unverified replay")
                # Replaying a stale patch is an error. Re-planning the same target below costs 0 B.
                rejected = dst / "stale"
                result = subprocess.run([sys.executable, "-B", cli, "apply", cache, payload, rejected],
                                        capture_output=True, text=True)
                check(result.returncode != 0 and "base atlas digest mismatch" in result.stderr
                      and not rejected.exists(), "stale patch was not rejected atomically")
                record["stale_rejected"] = True
            elif mode == "full":
                # Trusted producer's own ZIP, never an arbitrary download.
                with ZipFile(payload) as bundle:
                    bundle.extractall(cache)
            else:
                check(mode == "skip" and chosen["bytes"] == 0 and not channel.exists(), "invalid skip")
                shutil.copytree(previous, cache)
        unchanged = atlas("deliver", cache, target, "--output", dst / "repeat")
        check(unchanged["mode"] == "skip" and unchanged["bytes"] == 0
              and not (dst / "repeat").exists(), "repeated delivery was not empty")
        draw("render", dst / "view.json", cache, dst / "board.png")
        draw("reference", src / "view.json", assets, src / "reference.png")
        record.update(verify_png(src / "reference.png", dst / "board.png", record["cards"]))
        record.update(pages=json.loads((cache / "atlas.json").read_bytes())["layout"]["pages"],
                      total_bytes=record["view_bytes"] + record["atlas_bytes"], repeat_bytes=unchanged["bytes"])
        log.append(record)
        print(json.dumps(record), flush=True)
        published, previous = target, cache
    write(out / "audit.json", log)


if __name__ == "__main__":
    if sys.argv[1:] == ["--paint-text"]:
        paint_text()
        sys.exit(0)
    if len(sys.argv) == 3 and sys.argv[1] == "--test-labels":
        test_labels(Path(sys.argv[2]))
        sys.exit(0)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="a new directory")
    parser.add_argument("--cli", type=Path, default=HERE.parents[1] / "cli" / "atlaspatch.py")
    parser.add_argument("--repo", type=Path, help="a local Git repository")
    parser.add_argument("--revs", nargs="+", help="fixed base followed by one or more heads")
    args = parser.parse_args()
    if bool(args.repo) != bool(args.revs) or args.revs and len(args.revs) < 2:
        parser.error("use --repo PATH --revs BASE HEAD [HEAD ...]")
    data = history(args.repo, args.revs) if args.repo else json.loads((HERE / "sample.json").read_bytes())
    try:
        run(args.cli.resolve(), data, args.output.resolve())
    except (ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(str(exc))
