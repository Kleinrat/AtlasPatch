"""Compile in a temporary MoonBit workspace and check every canvas PNG with Pillow."""
import argparse
from base64 import b64decode
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image

HERE = Path(__file__).resolve().parent
MODULES = {
    "mizchi/canvas": ("0.9.2", "Apache-2.0"),
    "mizchi/image": ("0.5.0", "Apache-2.0"),
    "mizchi/atlas": ("0.7.2", "Apache-2.0"),
}
STAGES = ["before", "compact", "inflight", "cancel", "retry", "repeat", "restore"]


def reference(sources, icons):
    """Direct source images, no atlas pages, transforms or handles from the renderer."""
    output = Image.new("RGBA", (144, 44), (13, 23, 35, 255))
    for icon in icons:
        pixels = b64decode(sources[icon["id"]], validate=True)
        assert len(pixels) == 256
        src = Image.frombytes("RGBA", (8, 8), pixels)
        scaled = src.resize((8 * icon["zoom"],) * 2, Image.Resampling.NEAREST)
        output.alpha_composite(scaled, (icon["x"], icon["y"]))
    return output.tobytes()


def audit(data, dest):
    before, after = data["before"], data["after"]
    assert set(before) - set(after) == {"spare"}
    assert {name for name in after if before[name] != after[name]} == {"battery"}
    old, new = (reference(s, data["icons"]) for s in (before, after))
    changed = [i // 4 for i in range(0, len(old), 4) if old[i:i+4] != new[i:i+4]]
    assert any(x % 144 < 132 for x in changed) and any(x % 144 >= 136 for x in changed)
    receipts = {}
    for name, values in {
        "compact": (1024, 0, 1024), "cancel": (512, 256, 1024),
        "retry": (768, 256, 1024), "repeat": (0, 0, 0), "restore": (0, 1024, 1024),
    }.items():
        receipt = data[name]
        assert receipt["committed"] == (name != "cancel")
        assert tuple(int(receipt[k]) for k in ("copy_bytes", "upload_bytes", "staging_bytes")) == values
        assert receipt["frames"] == receipt["calls"] == sum(values[:2]) // 256
        receipts[name] = receipt
    assert [f["name"] for f in data["frames"]] == STAGES
    frames = {}
    for frame, rev in zip(data["frames"], [0, 1, 1, 1, 2, 3, 5]):
        name = frame["name"]
        assert int(frame["revision"]) == rev
        assert frame["ids"] == ([100, 101] if name == "before" else [100])
        png = b64decode(frame["png"], validate=True)
        with Image.open(BytesIO(png), formats=["PNG"]) as image:
            assert image.size == (144, 44)
            pixels = image.convert("RGBA").tobytes()
        assert pixels == (old if rev < 2 else new), name
        frames[name] = dict(revision=rev, pages=frame["ids"], rgbaSha256=sha256(pixels).hexdigest())
        (dest / (name + ".png")).write_bytes(png)
    return dict(changedPixels=len(changed), frames=frames, receipts=receipts)


def modules(work, local):
    resolved = {}
    for name in [*MODULES, "Kleinrat/atlaspatch"]:
        project = local and name == "Kleinrat/atlaspatch"
        base = work.parent / "core" if project else work / ".mooncakes" / name
        text = (base / "moon.mod").read_text(encoding="utf-8")
        meta = dict(re.findall(r'^(name|version|license|repository)\s*=\s*"([^"]+)"', text, re.M))
        assert meta["name"] == name
        if project:
            assert meta["license"] == "MIT"
        else:
            assert (meta["version"], meta["license"]) == MODULES.get(name, ("0.8.4", "MIT"))
        meta["source"] = "checkout" if project else "Mooncakes"
        resolved[name] = meta
    return resolved


def run(output, registry):
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="atlas-canvas-") as root:
        work = Path(root) / "example"
        (work / "adapter").mkdir(parents=True)
        for filename in ("moon.mod", "moon.pkg", "main.mbt", "render.mbt"):
            shutil.copyfile(HERE / filename, work / filename)
        for filename in ("moon.pkg", "capture.mbt", "view.mbt"):
            shutil.copyfile(HERE.parent / "interop" / "consumer" / filename, work / "adapter" / filename)
        if not registry:
            repo, core = HERE.parents[1], Path(root) / "core"
            shutil.copytree(repo / "src" / "atlas", core / "src" / "atlas")
            shutil.copyfile(repo / "moon.mod", core / "moon.mod")
            (work / "moon.work").write_text('members = [".", "../core"]\n', encoding="utf-8")
        reports = {}
        for target in ("js", "native"):
            subprocess.run(["moon", "check", "--target", target], cwd=work, check=True)
            raw = subprocess.check_output(["moon", "run", ".", "--target", target, "--release"], cwd=work)
            dest = output / target
            dest.mkdir(exist_ok=True)
            (dest / "report.json").write_bytes(raw)
            reports[target] = audit(json.loads(raw), dest)
        assert reports["js"] == reports["native"], "rendered bytes or receipts differ"
        summary = dict(targets=list(reports), modules=modules(work, not registry), **reports["js"])
    (output / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without Python -O to enable pixel checks")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--registry", action="store_true", help="use published AtlasPatch 0.8.4")
    args = parser.parse_args()
    run(args.output, args.registry)
