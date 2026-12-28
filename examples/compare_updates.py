"""Rotate team colors and scroll a three-slot palette, then verify the actual archives with two readers."""
from io import BytesIO
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile

try:
    from PIL import Image
except ModuleNotFoundError as exc:
    if __name__ != "__main__" or exc.name != "PIL":
        raise
    sys.exit("AtlasPatch: Pillow is required. Run python3 -m pip install -r requirements.txt in the project root.")

ROOT = Path(__file__).resolve().parents[1]
CLI = ROOT / "cli/atlaspatch.py"


def cli(*args):
    return subprocess.check_output([sys.executable, CLI, *args])


def check(ok, message):
    if not ok:
        raise ValueError(message)


def run(root, rolling):
    root.mkdir()
    before, after, old = root / "before", root / "after", root / "old"
    before.mkdir()
    after.mkdir()
    with ZipFile(ROOT / "benchmarks/kenney-space-shooter-parts.zip") as archive:
        icons = [archive.read(f"PNG/Parts/cockpit{color}.png")
                 for color in ("Blue_1", "Green_1", "Red_1", "Yellow_0")]
    count = 3 if rolling else 4
    for team in range(count):
        (before / f"{team}.png").write_bytes(icons[team])
        (after / f"{team}.png").write_bytes(icons[(team + 1) % 4])
    cli("pack", before, old, "--page", "120x40" if rolling else "80x80")
    results = []
    for strategy, budget in (("stable", count), ("traffic", count - 1), ("traffic", count)):
        output = root / f"{strategy}-{budget}"
        report = json.loads(cli("plan", old, after, "--explore", "--strategy", strategy,
                                "--max-budget", str(budget), "--max-pages", "1", "--output", output))
        check(report["selected"] is not None, "no feasible single-page candidate")
        winner = next(c for c in report["candidates"] if c["id"] == report["selected"])
        folder = root / (output.name + "-files")
        sent = json.loads(cli("deliver", old, output, "--output", folder))
        file = folder / sent["artifact"]
        check(file.stat().st_size == sent["bytes"] == winner["transfer_bytes"], "wrong cost")
        replay = root / (output.name + "-replay")
        if sent["mode"] == "patch":
            with ZipFile(file) as z:
                pages = json.loads(z.read("patch.json"))["pages"]
            if rolling or winner["anchor_moves"] < count:
                check(pages, "an incomplete exchange must include actual pixels")
            elif winner["anchor_moves"] == 4:
                check(not pages, "a rotation should reuse all four textures")
            cli("apply", old, file, replay)
            subprocess.run([os.environ.get("ATLASPATCH_NODE", "node"),
                            ROOT / "studio/cli/atlas-delta.mjs", "verify", old, file, output],
                           check=True, stdout=subprocess.PIPE)
        else:
            with ZipFile(file) as z:
                z.extractall(replay)
        layout = json.loads((replay / "atlas.json").read_bytes())["layout"]
        check(layout["pages"] == 1 and len(layout["placements"]) == count, "wrong atlas")
        with Image.open(replay / "page-0.png") as sheet:
            for p in layout["placements"]:
                x, y = p["x"], p["y"]
                actual = sheet.crop((x, y, x + p["w"], y + p["h"])).convert("RGBA")
                with Image.open(BytesIO((after / p["id"]).read_bytes())) as icon:
                    check(actual.tobytes() == icon.convert("RGBA").tobytes(), "wrong team color")
        repeat = json.loads(cli("deliver", replay, output))
        check(repeat["mode"] == "skip" and repeat["bytes"] == 0, "nonempty repeat")
        results.append(dict(strategy=strategy, budget=budget, moves=winner["anchor_moves"],
                            pages=winner["pages"], delivery=sent["mode"], bytes=sent["bytes"],
                            repeat=repeat["bytes"], selected=winner["id"]))
    fixed, tight, swap = results
    if rolling:
        check(fixed["moves"] == 0 and tight["moves"] <= 2 and swap["moves"] == 3,
              "invalid movement budget for a scrolling palette")
        check(swap["bytes"] <= tight["bytes"] < fixed["bytes"], "expected lower rolling costs")
        return results
    check(fixed["moves"] == 0 and 2 <= tight["moves"] <= 3 and swap["moves"] == 4,
          "invalid movement budget for the four-way exchange")
    check(swap["bytes"] < tight["bytes"] < fixed["bytes"], "expected lower rotation costs")
    return results


if __name__ == "__main__":
    try:
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp)
            print(json.dumps({"rotation": run(base / "rotation", False),
                              "scroll": run(base / "scroll", True)}, indent=2))
    except subprocess.CalledProcessError as exc:
        # The CLI or Node has already written its diagnostic to stderr.
        sys.exit(exc.returncode)
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit(f"AtlasPatch: {exc}")
