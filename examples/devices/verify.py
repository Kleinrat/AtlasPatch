"""Recompute AtlasPatch WebGL pair reports using only the Python standard library."""
import argparse
from functools import lru_cache
import hashlib
import json
import math
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SCENARIOS = ["compact", "accent", "replay"]
MODES = ["copy", "upload"]
TIMES = ["planMs", "transferMs", "drawMs", "verifyMs", "totalMs"]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(actual, expected, path):
    # In Python True == 1 and False == 0. Neither is valid for a byte count.
    require(type(actual) is type(expected), path + ": wrong type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(), path + ": missing or unexpected field")
        for key, value in expected.items():
            check(actual[key], value, path + "." + key)
    elif isinstance(expected, list):
        require(len(actual) == len(expected), path + ": wrong length")
        for index, value in enumerate(expected):
            check(actual[index], value, f"{path}[{index}]")
    else:
        require(actual == expected, path + ": value mismatch")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def local_build():
    web = HERE.parent / "webgl"
    scripts = [web / f"{name}.mjs" for name in ("renderer", "migration", "migration-scene")]
    scripts += [HERE / "app.mjs", HERE / "index.template.html"]
    version = re.search(r'^version\s*=\s*"(\d+\.\d+\.\d+)"$', (ROOT / "moon.mod").read_text("utf-8"), re.M)
    require(version, "missing version in moon.mod")
    return {"schema": "atlaspatch-webgl-pairs-v1", "version": version[1],
            "engineSha256": digest((ROOT / "cli/engine.mjs").read_bytes()),
            "sourceSha256": digest(b"".join(path.read_bytes() for path in scripts))}


@lru_cache(maxsize=2)
def pixels(accent):
    """Repaint the two physical pages and the bottom-up framebuffer from glyph bits."""
    masks = bytes.fromhex("183c7eff7e3c1800 3c4299bdbd99423c 3c66ffdbdbff663c 18187effff7e1818 "
                          "246666ffff5a183c 183c7edbdb7e3c18 003c7edbff244200 005a7effa5ff7e00")
    colors = (0x61F6CF, 0xFF9359, 0x76D9FF, 0xF6AEEB, 0xFFCF53, 0xB2A0FF, 0xFF8177, 0xB1FA84)
    pages = bytearray(2 * 32 * 32 * 4)
    frame = bytearray(960 * 480 * 4)
    for i, code in enumerate([0, 16, *range(32, 47), *range(48, 63)]):
        cell = {0: 15, 16: 31}.get(code, code - 32)
        rgb = 0xFF458B if accent and code == 0 else colors[code // 8]
        for y in range(8):
            row = bytearray()
            for x in range(8):
                light = 0xFFF8DE if x + y < 5 else (rgb >> 1) & 0x7F7F7F if x + y > 8 else rgb
                rgba = (light << 8) | 255 if masks[8 * (code % 8) + y] & (128 >> x) else 0
                row.extend(rgba.to_bytes(4, "big"))
            pos = ((cell // 4 * 8 + y) * 32 + cell % 4 * 8) * 4
            pages[pos:pos + 32] = row
            enlarged = b"".join(row[x:x + 4] * 9 for x in range(0, 32, 4))
            for line in range(9):
                bottom = 479 - (i // 8 * 120 + 24 + y * 9 + line)
                pos = (bottom * 960 + i % 8 * 120 + 24) * 4
                frame[pos:pos + len(enlarged)] = enlarged
    return digest(pages), digest(frame)


def measurement(data, scenario, mode, path):
    replay = scenario == "replay"
    copying = mode == "copy" and not replay
    page_hash, frame_hash = pixels(scenario != "compact")
    written = 0 if replay else 2 * 32 * 32 * 4
    copied = written - (256 if scenario == "accent" else 0) if copying else 0
    require(isinstance(data, dict), path + ": expected measurement")
    counts = {k: v for k, v in data.items() if k not in TIMES}
    check(counts, {"copy": copied, "upload": written - copied, "staging": written,
                   "read": 8192, "drawRead": 960 * 480 * 4, "pages": 2, "frames": 1,
                   "moves": 0 if replay else 2, "calls": 2 if replay else 8 if copying else 4,
                   "verified": True, "layoutSha256": page_hash, "frameSha256": frame_hash}, path)
    times = [data.get(k) for k in TIMES]
    require(all(type(t) in (int, float) and 0 <= t <= 2**53 - 1 for t in times)
            and times[-1] > 0 and math.isclose(math.fsum(times[:-1]), times[-1], rel_tol=1e-12, abs_tol=1e-9),
            path + ": invalid or inconsistent elapsed time")
    return times[-1]


def percentiles(values):
    data = sorted(values)
    n = len(data)
    return {f"p{p}": data[(p * n - 1) // 100] if n >= minimum else None
            for p, minimum in [(50, 1), (95, 20), (99, 100)]}


def metadata(report, build):
    require(isinstance(report, dict), "expected an export object")
    header = {k: v for k, v in report.items() if k not in ("config", "device", "samples", "summary")}
    check(header, {**build, "scenarios": SCENARIOS, "ok": True, "failures": []}, "header")
    config = report.get("config")
    require(isinstance(config, dict), "missing config")
    options = {"frameBytes": 262144, "frameCalls": 32, "moveBudget": 2}
    for key, low, high in [("batches", 1, 10), ("pairs", 1, 200), ("warmup", 0, 10)]:
        value = config.get(key)
        require(type(value) is int and low <= value <= high, "config." + key)
        options[key] = value
    check(config, options, "config")
    device = report.get("device")
    require(isinstance(device, dict), "missing device")
    for key in ("vendor", "renderer", "browser"):
        value = device.get(key)
        require(isinstance(value, str) and value.strip() and value.isprintable(), "device." + key)
    require(re.fullmatch(r"unknown|(?:Edg|FxiOS|CriOS|Firefox|Chrome|Version)/[0-9]+", device["browser"]),
            "device.browser")
    require(type(device.get("unmasked")) is bool, "device.unmasked")
    label = device["vendor"] + " " + device["renderer"]
    known = re.search("swiftshader|llvmpipe|softpipe|software|lavapipe|microsoft basic render|warp", label, re.I)
    expected = {k: device[k] for k in ("vendor", "renderer", "browser", "unmasked")}
    expected["software"] = True if known else False if device["unmasked"] else None
    check(device, expected, "device")
    return config


def recompute(report, config):
    n = config["pairs"]
    samples = report.get("samples")
    count = len(SCENARIOS) * config["batches"] * n
    require(isinstance(samples, list) and len(samples) == count, "incomplete or excess pairs")
    require(isinstance(report.get("summary"), list)
            and len(report["summary"]) == count // n, "wrong summary count")
    rows = []
    for scenario in SCENARIOS:
        for batch in range(config["batches"]):
            left, right = [], []
            start = len(rows) * n
            label = f"{scenario} batch {batch}"
            for pair, item in enumerate(samples[start:start + n]):
                path = f"{label} pair {pair}"
                require(isinstance(item, dict), path + ": expected pair")
                order = MODES if (pair + batch) % 2 == 0 else MODES[::-1]
                check({k: v for k, v in item.items() if k not in MODES},
                      dict(scenario=scenario, batch=batch, pair=pair, order=order), path)
                left.append(measurement(item.get("copy"), scenario, "copy", path + ".copy"))
                right.append(measurement(item.get("upload"), scenario, "upload", path + ".upload"))
            deltas = [a - b for a, b in zip(left, right)]
            wins = sum(d < 0 for d in deltas)
            row = dict(scenario=scenario, batch=batch, n=n, wins=wins, ties=deltas.count(0),
                       copy=percentiles(left), upload=percentiles(right))
            check(report["summary"][len(rows)], row, label + ".summary")
            rows.append(dict(row, winRate=wins / n, pairedDeltaMs=percentiles(deltas)))
    return rows


def unique_fields(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "duplicate JSON key")
    return obj


def verify(paths, pins=()):
    require(paths and (not pins or len(pins) == len(paths)), "supply one --sha256 per file, in input order")
    build, reports, seen = local_build(), [], set()
    for index, path in enumerate(paths):
        try:
            data = path.read_bytes()
            sha = digest(data)
            require(not pins or sha == pins[index], "file SHA-256 mismatch")
            report = json.loads(data.decode("utf-8"), object_pairs_hook=unique_fields)
            config = metadata(report, build)
            if reports:
                check(config, reports[0]["config"], "mixed workload")
            rows = recompute(report, config)
            # Reformatting a file or changing the device label cannot create another run.
            series = tuple(float(s[mode][t]) for s in report["samples"] for mode in MODES for t in TIMES)
            require(series not in seen, "duplicate timing series")
            seen.add(series)
            reports.append(dict(file=str(path), sha256=sha, device=report["device"], config=config,
                                pairs=len(report["samples"]), batches=rows))
        except (ValueError, RecursionError) as error:
            raise ValueError(f"{path}: {error}") from error
    return {**build, "reports": reports, "physicalDeviceCount": None, "fileHashesPinned": bool(pins)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("reports", type=Path, nargs="+")
    parser.add_argument("--sha256", action="append", help="trusted SHA-256 per report, in input order")
    args = parser.parse_args()
    try:
        print(json.dumps(verify(args.reports, args.sha256), indent=2, allow_nan=False))
    except (OSError, ValueError) as error:
        parser.error(str(error))
