"""Build an isolated public-package consumer, check both targets and render the replay."""
import argparse
import base64
from hashlib import sha256
import html
from itertools import product
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BUDGETS = [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 15, 16, 17, 20, 24, 28, 30, 32]


def inspect_frame(frame):
    """Independently extract 8x8 glyphs and prove the rest of every page is zero."""
    layout, ids = frame["layout"], frame["ids"]
    assert layout["width"] == layout["height"] == 32
    assert len(ids) == len(set(ids)) == layout["pages"] == len(frame["rgba"])
    pages = [bytearray(base64.b64decode(raw, validate=True)) for raw in frame["rgba"]]
    assert all(len(p) == 4096 for p in pages)
    cells, locations = {}, {}
    for item in layout["placements"]:
        name, page, x, y = (item[k] for k in ("id", "page", "x", "y"))
        assert 0 <= page < len(ids) and item["w"] == item["h"] == 8
        assert 0 <= x <= 24 and 0 <= y <= 24 and x % 8 == y % 8 == 0
        assert name not in cells and (ids[page], x, y) not in locations.values()
        locations[name] = (ids[page], x, y)
        data = bytearray()
        for row in range(y, y + 8):
            start = (row * 32 + x) * 4
            data.extend(pages[page][start:start + 32])
            pages[page][start:start + 32] = bytes(32)
        assert any(data[3::4])
        cells[name] = data
    assert all(not any(page) for page in pages)
    return cells, locations


def verify_demo(d):
    full, initial = inspect_frame(d["initial"])
    cells, before = inspect_frame(d["filtered"])
    assert len(full) == 64 and len(cells) == 32
    assert [sum(p == i for p, _, _ in before.values()) for i in range(100, 104)] == [1, 1, 15, 15]
    assert all(cells[k] == full[k] and before[k] == initial[k] for k in cells)
    for stage, budget in [("one", 1), ("compact", 2)]:
        pixels, after = inspect_frame(d[stage])
        assert pixels == cells and len(d[stage]["ids"]) == 4 - budget
        moved = sorted(k for k in cells if after[k] != before[k])
        assert len(moved) == budget and d["selected"] not in moved
    assert moved == sorted(d["moved"]) and d["handles_retained"] == len(cells) - len(moved)
    # Decode the deletion ranges and physical relocations against sorted IDs.
    delta = d["delta"]
    keys = sorted(initial)
    dropped = {keys[i] for start, n in delta["removed"] for i in range(start, start + n)}
    replay = {k: initial[k] for k in keys if k not in dropped}
    for i, page, x, y in delta["moves"]:
        replay[keys[i]] = (delta["page_ids"][page], x, y)
    assert replay == after and delta["page_ids"] == d["compact"]["ids"]
    restored, locations = inspect_frame(d["restored"])
    assert locations == after and [k for k in cells if restored[k] != cells[k]] == [d["selected"]]
    assert d["cancel"]["committed"] is False and d["cancel"]["frames"] == 1
    assert all(int(d["repeat"][k]) == 0 for k in ("copy_bytes", "upload_bytes", "staging_bytes", "calls"))
    assert int(d["repaint"]["upload_bytes"]) == 256 and int(d["restore"]["upload_bytes"]) == 8192
    regrown_pixels, regrown_slots = inspect_frame(d["regrown"])
    assert d["regrown"]["ids"] == [102, 103, 104, 105] and regrown_pixels == full
    assert len(regrown_slots) - len(locations) == 32
    assert all(regrown_slots[k] == slot for k, slot in locations.items())
    assert [k for k in restored if restored[k] != regrown_pixels[k]] == [d["selected"]]
    assert d["grow"]["committed"]


def verify_renderer(demo):
    """Independently compose binary-alpha DemoFace tiles, including transparent padding."""
    stages = ["initial", "filtered", "filtered", "compact", "compact", "restored", "restored", "regrown"]
    frames = demo["renderer"]
    assert [r["reads"] for r in frames] == [64, 0, 0, 2, 0, 1, 0, 33]
    for stage, row in zip(stages, frames):
        glyphs, _ = inspect_frame(demo[stage])
        assert len(glyphs) == row["glyphs"]
        expected = bytearray(64 * 64 * 4)
        for index, name in enumerate(sorted(glyphs)):
            src = glyphs[name]
            assert set(src[3::4]) <= {0, 255}
            for line in range(8):
                offset = ((index // 8 * 8 + line) * 64 + index % 8 * 8) * 4
                expected[offset:offset + 32] = src[line * 32:(line + 1) * 32]
        assert expected == base64.b64decode(row["frame"], validate=True), stage
    return dict(frames=len(frames), coldCrops=sum(r["glyphs"] for r in frames),
                cachedCrops=sum(r["reads"] for r in frames), bytesPerCrop=256)


def verify_grid(rows):
    """Enumerate all physical survivors. A retained cell fits any freed slot."""
    cases = list(product(range(1, 16), range(1, 16), BUDGETS))
    assert len(rows) == len(cases)
    for case, row in zip(cases, rows):
        a, b, budget, fixed, anchors, pages, moves, invalidated, copied = row
        assert (a, b, budget) == case
        counts = [a, b, 16 - a, 16 - b]
        feasible = []
        for mask in range(16):
            surviving = [i for i in range(4) if mask & (1 << i)]
            moved = sum(n for i, n in enumerate(counts) if i not in surviving)
            if len(surviving) * 16 >= 32 and moved <= budget:
                feasible.append((len(surviving), moved))
        assert (pages, moves) == min(feasible), row
        assert (fixed, anchors) == min((n, sum(counts[n:])) for n in range(2, 5)
                                      if sum(counts[n:]) <= budget), row
        assert 0 <= invalidated <= 32 and 0 <= copied <= 8192


def totals(rows):
    return dict(cases=len(rows), fewer=sum(r[5] < r[3] for r in rows),
                equal=sum(r[5] == r[3] for r in rows), more=sum(r[5] > r[3] for r in rows),
                fixedPages=sum(r[3] for r in rows), freePages=sum(r[5] for r in rows),
                fixedMoves=sum(r[4] for r in rows), freeMoves=sum(r[6] for r in rows))


def run(output):
    with TemporaryDirectory(prefix="atlas-interop-") as temp:
        work = Path(temp)
        core = work / "core"
        shutil.copytree(ROOT / "src" / "atlas", core / "src" / "atlas")
        shutil.copytree(ROOT / "src" / "bridge", core / "src" / "bridge")
        shutil.copyfile(ROOT / "moon.mod", core / "moon.mod")
        shutil.copytree(HERE / "consumer", work / "consumer",
                        ignore=shutil.ignore_patterns("_build", ".mooncakes"))
        (work / "moon.work").write_text('members = ["core", "consumer"]\n', encoding="utf-8")
        results = []
        for target in ("js", "native"):
            print("Running", target, flush=True)
            subprocess.run(["moon", "test", "consumer", "--target", target, "--deny-warn"],
                           cwd=work, check=True)
            results.append(subprocess.check_output(
                ["moon", "run", "consumer/cmd", "--target", target, "--release"], cwd=work))
        assert results[0] == results[1], "JS and native output differ"
        # Build from the same checked out core as the consumer. A prebuilt CLI
        # may belong to a different revision during local development.
        subprocess.run(["moon", "build", "core/src/bridge", "--target", "js", "--release"],
                       cwd=work, check=True)
        bridge, = (work / "_build/js/release/build").glob("**/src/bridge/bridge.js")
        engine = bridge.read_bytes()
        packages = work / ".mooncakes"
        versions = {}
        for dep, path in [("Kleinrat/atlaspatch", core), ("mizchi/atlas", packages / "mizchi/atlas"),
                          ("moonbitstack/moongfx", packages / "moonbitstack/moongfx"),
                          ("moonbitstack/moonimage", packages / "moonbitstack/moonimage")]:
            manifest = (path / "moon.mod").read_text(encoding="utf-8")
            versions[dep] = re.search(r'^version\s*=\s*"([^"]+)"', manifest, re.M)[1]
        assert versions["mizchi/atlas"] == "0.7.2" and versions["moonbitstack/moongfx"] == "0.2.2"
        assert versions["moonbitstack/moonimage"] == "0.3.1"
        license_text = (packages / "moonbitstack/moongfx/LICENSE").read_text(encoding="utf-8")
    report = json.loads(results[0])
    verify_demo(report["demo"])
    verify_grid(report["sweep"])
    sparse = report["sparse"]
    assert sparse["ids"] == [100, 102, 103, 104] and sparse["removed"] == [101]
    assert sparse["retirement"]["calls"] == 0 and int(sparse["reinsert"]["upload_bytes"]) == 256
    summary = dict(renderer=verify_renderer(report["demo"]), versions=versions, targets=["js", "native"], reportSha256=sha256(results[0]).hexdigest(),
                   all=totals(report["sweep"]), budget2=totals([r for r in report["sweep"] if r[2] == 2]))
    screen = (HERE / "viewer.template.html").read_text(encoding="utf-8")
    data = json.dumps(report["demo"], separators=(",", ":")).replace("<", r"\u003c")
    notices = [license_text, (ROOT / "LICENSE").read_text(encoding="utf-8")]
    notices.extend(p.name + "\n" + p.read_text(encoding="utf-8") for p in sorted((ROOT / "licenses").glob("*")))
    webgl = HERE.parent / "webgl"
    scripts = [webgl / "renderer.mjs", webgl / "migration.mjs", HERE / "glyphs.mjs"]
    source = "\n".join(p.read_text(encoding="utf-8") for p in scripts)
    source = re.sub(r"</script", lambda m: r"<\/script", source, flags=re.IGNORECASE)
    embedded = 'const EMBEDDED_ENGINE="' + base64.b64encode(engine).decode("ascii") + '";\n'
    screen = screen.replace("<!--DEMO-->", data).replace("<!--LICENSE-->", html.escape("\n\n".join(notices)))
    screen = screen.replace("/*GPU*/", embedded + source)
    output.mkdir(parents=True, exist_ok=True)
    (output / "report.json").write_bytes(results[0])
    (output / "summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    (output / "glyphs.html").write_text(screen, encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without Python -O to enable independent checks")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    run(parser.parse_args().output)
