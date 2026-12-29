"""Run the registry consumer in a temporary workspace and audit the framebuffer."""
import argparse
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import re
import shutil
import subprocess
from statistics import median
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
MODULES = {
    "Kleinrat/atlaspatch": ("0.8.2", "MIT"),
    "mizchi/atlas": ("0.7.2", "Apache-2.0"),
    "moonbitstack/moongfx": ("0.2.2", "Apache-2.0"),
    "moonbitstack/moonimage": ("0.3.1", "Apache-2.0"),
}


def compose(frame, width, height):
    """Integer source-over in application order, without moongfx or atlas data."""
    pixels = bytearray(width * height * 4)
    sources = {k: b64decode(v, validate=True) for k, v in frame["sources"].items()}
    for layer in frame["layers"]:
        src = sources[layer["id"]]
        assert len(src) == 8 * 8 * 4
        for j in range(8):
            y = layer["y"] + j
            if not 0 <= y < height:
                continue
            for i in range(8):
                x = layer["x"] + i
                if not 0 <= x < width:
                    continue
                at = (y * width + x) * 4
                start = (j * 8 + i) * 4
                alpha = src[start + 3]
                for channel in range(4):
                    value = src[start + channel] if channel < 3 else 255
                    prior = pixels[at + channel]
                    pixels[at + channel] = (value * alpha + prior * (255 - alpha) + 127) // 255
    return pixels


def audit(report):
    w, h = report["width"], report["height"]
    assert (w, h) == (115, 67)
    assert report["ids"] == [100, 101, 102] and sorted(report["compact"]) == [101, 102]
    assert not report["cancel"]["committed"] and report["cancel"]["frames"] == 1
    assert int(report["cancel"]["copy_bytes"]) == 256
    for stage, expected in {
        "migration": (1024, 0, 1024), "repeat": (0, 0, 0), "edit": (768, 256, 1024),
        "restore": (0, 2048, 2048), "replace": (768, 256, 1024),
    }.items():
        receipt = report[stage]
        assert receipt["committed"]
        assert tuple(int(receipt[k]) for k in ("copy_bytes", "upload_bytes", "staging_bytes")) == expected
    assert report["repeat"]["calls"] == 0
    visible = bytearray(w * h * 4)
    rows = {}
    for frame in report["frames"]:
        name, result = frame["name"], frame["result"]
        assert name not in rows
        regions = result["regions"]
        assert len(regions) == len(frame["patches"])
        touched = set()
        draws = 0
        for rect, payload in zip(regions, frame["patches"]):
            x, y, rw, rh = (rect[k] for k in ("x", "y", "w", "h"))
            assert 0 <= x < x + rw <= w and 0 <= y < y + rh <= h
            patch = b64decode(payload, validate=True)
            assert len(patch) == rw * rh * 4
            for line in range(rh):
                first = (y + line) * w + x
                indices = range(first, first + rw)
                assert touched.isdisjoint(indices)
                touched.update(indices)
                visible[first * 4:(first + rw) * 4] = patch[line * rw * 4:(line + 1) * rw * 4]
            draws += sum(x < layer["x"] + 8 and layer["x"] < x + rw and
                         y < layer["y"] + 8 and layer["y"] < y + rh for layer in frame["layers"])
        assert result["bytes"] == len(touched) * 4 and result["draws"] == draws, name
        assert visible == b64decode(frame["direct"], validate=True) == compose(frame, w, h), name
        rows[name] = dict(layers=len(frame["layers"]), crops=result["crops"], full=result["full"],
                          regions=len(regions), bytes=result["bytes"], draws=draws,
                          sha256=sha256(visible).hexdigest())
    assert list(rows) == ["initial", "relocate", "replay", "move", "reorder", "repaint", "restored",
                          "replace", "hide", "clip", "resend", "clear", "empty"]
    for name in ("relocate", "replay", "restored", "empty"):
        assert rows[name]["bytes"] == rows[name]["draws"] == 0, name
    assert rows["relocate"]["crops"] == 1 and rows["replay"]["crops"] == 0
    for name in ("initial", "resend", "clear"):
        assert rows[name]["full"] and rows[name]["bytes"] == w * h * 4
    for name in ("move", "reorder", "repaint", "replace", "hide", "clip"):
        assert 0 < rows[name]["bytes"] < w * h * 4
        assert 0 < rows[name]["draws"] < rows[name]["layers"]
    assert not any(visible)
    return dict(frames=rows, directDraws=sum(row["layers"] for row in rows.values()),
                retainedDraws=sum(row["draws"] for row in rows.values()),
                fullFrameBytes=len(rows) * w * h * 4,
                regionBytes=sum(row["bytes"] for row in rows.values()))


def inspect_modules(work, local):
    result = {}
    for name, (version, license_name) in MODULES.items():
        module = work / ".mooncakes" / name
        if local and name == "Kleinrat/atlaspatch":
            module = work.parent / "core"
        manifest = (module / "moon.mod").read_text(encoding="utf-8")
        metadata = dict(re.findall(r'^(name|version|license|repository)\s*=\s*"([^"]+)"', manifest, re.M))
        assert metadata["name"] == name and metadata["version"] == version
        assert metadata["license"] == license_name
        result[name] = metadata
    return result


def measure(work, target):
    result = json.loads(subprocess.check_output(
        ["moon", "run", "cmd", "--target", target, "--release", "--", "--timings"], cwd=work))
    for name in ("moving", "dense"):
        sample = result[name]
        count, pairs = sample["framesPerBatch"], sample["pairs"]
        assert count == 24 and len(pairs) == 9
        assert all(p["directUs"] > 0 and p["retainedUs"] > 0 for p in pairs)
        assert all(p["bytes"] == (40960 if name == "moving" else 739680) and
                   p["draws"] == (435 if name == "moving" else 3360) for p in pairs)
        sample["medianDirectUsPerFrame"] = median(p["directUs"] / count for p in pairs)
        sample["medianRetainedUsPerFrame"] = median(p["retainedUs"] / count for p in pairs)
        sample["pairedMedianRatio"] = median(p["retainedUs"] / p["directUs"] for p in pairs)
        sample["fasterBatches"] = sum(p["retainedUs"] < p["directUs"] for p in pairs)
    return result


def run(output, timings, local=False):
    with TemporaryDirectory(prefix="atlas-downstream-") as directory:
        work = Path(directory) / "downstream"
        # Copy just the two example modules. Resolve the core from Mooncakes.
        modules = {
            "interop/consumer": ["moon.mod", "moon.pkg", "capture.mbt", "view.mbt",
                                 "tiles/moon.pkg", "tiles/cache.mbt"],
            "downstream": ["moon.work", "moon.mod", "moon.pkg", "screen.mbt", "screen_test.mbt",
                           "cmd/moon.pkg", "cmd/main.mbt", "cmd/measure.mbt"],
        }
        for module, sources in modules.items():
            for source in sources:
                dest = Path(directory) / module / source
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(HERE.parent / module / source, dest)
        if local:
            core = work.parent / "core"
            shutil.copytree(HERE.parents[1] / "src" / "atlas", core / "src" / "atlas")
            shutil.copyfile(HERE.parents[1] / "moon.mod", core / "moon.mod")
            (work / "moon.work").write_text(
                'members = [".", "../interop/consumer", "../core"]\n', encoding="utf-8")
        outputs, measurements = [], {}
        for target in ("js", "native"):
            subprocess.run(["moon", "check", "cmd", "--target", target], cwd=work, check=True)
            subprocess.run(["moon", "test", ".", "--target", target], cwd=work, check=True)
            outputs.append(subprocess.check_output(
                ["moon", "run", "cmd", "--target", target, "--release"], cwd=work))
            if timings:
                measurements[target] = measure(work, target)
        assert outputs[0] == outputs[1], "JS and native frame reports differ"
        versions = inspect_modules(work, local)
    summary = audit(json.loads(outputs[0]))
    summary.update(modules=versions, targets=["js", "native"], reportSha256=sha256(outputs[0]).hexdigest())
    output.mkdir(parents=True, exist_ok=True)
    (output / "report.json").write_bytes(outputs[0])
    (output / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    if timings:
        (output / "timings.json").write_text(json.dumps(measurements, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without Python -O to enable independent checks")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--timings", action="store_true", help="measure alternating paired redraws")
    parser.add_argument("--local", action="store_true", help="test the checked-out core before publication")
    args = parser.parse_args()
    run(args.output, args.timings, args.local)
