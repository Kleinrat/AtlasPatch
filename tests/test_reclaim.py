"""Public CLI, immutable source, canonical IDs and negative recipe controls."""
from copy import deepcopy
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
from atlas_io import engine_request, engine_session, load_manifest, read_page
from atlaspatch import bake
from reclaim import reclaim, replay_pages


def data(path):
    return json.loads(path.read_bytes())


def write(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")


class EntryPointTests(unittest.TestCase):
    def test_grid_stream_preserves_the_engine_after_an_invalid_update(self):
        request = dict(before=dict(width=8, height=8, pages=0, placements=[]),
                       page_ids=[], desired=["飞船"], cell_width=8, cell_height=8, fresh_ids=[17])
        with engine_session() as send:
            initial = send("refresh-grid", request)
            self.assertEqual(initial["page_ids"], [17])
            with self.assertRaises(ValueError):
                send("refresh-grid", dict(request, desired=["飞船", "飞船"]))
            self.assertEqual(send("refresh-grid", request), initial)
        self.assertEqual(engine_request("refresh-grid", request), initial)

    def test_compare_updates_explains_missing_dependencies_once(self):
        script = ROOT / "examples/compare_updates.py"
        with tempfile.TemporaryDirectory() as temp:
            for flags, env, message in [
                (["-S"], {}, b"Pillow"),
                ([], {"ATLASPATCH_NODE": str(Path(temp) / "missing")}, b"ATLASPATCH_NODE"),
            ]:
                res = subprocess.run([sys.executable, *flags, script], cwd=temp, capture_output=True,
                                     env={**os.environ, **env})
                self.assertEqual(res.returncode, 1)
                self.assertEqual(res.stdout, b"")
                self.assertEqual(len(res.stderr.splitlines()), 1)
                self.assertIn(message, res.stderr)

    def test_cli_missing_node_is_actionable_for_pack_and_diff(self):
        script = ROOT / "cli/atlaspatch.py"
        old = ROOT / "studio/examples/before"
        with tempfile.TemporaryDirectory() as temp:
            dest = Path(temp) / "packed"
            for args in [("pack", old, dest), ("diff", old, old)]:
                res = subprocess.run([sys.executable, script, *args], capture_output=True,
                                     env={**os.environ, "ATLASPATCH_NODE": str(Path(temp) / "missing")})
                self.assertNotEqual(res.returncode, 0)
                self.assertIn(b"ATLASPATCH_NODE", res.stderr)
                self.assertNotIn(b"Traceback", res.stderr)
                self.assertFalse(dest.exists())
            subprocess.run([sys.executable, script, "pack", old, dest], capture_output=True, check=True)
            self.assertTrue((dest / "atlas.json").is_file())

    def test_demo_retries_on_same_path_and_protects_existing_files(self):
        script = ROOT / "examples/make_demo.py"
        with tempfile.TemporaryDirectory() as temp:
            parent = Path(temp)
            dest = parent / "新 demo"
            for flags, env, message in [
                (["-S"], {}, b"Pillow"),
                ([], {"ATLASPATCH_NODE": str(parent / "missing")}, b"ATLASPATCH_NODE"),
                ([], {"ATLASPATCH_NODE": sys.executable}, b"AtlasPatch:"),
            ]:
                res = subprocess.run([sys.executable, *flags, script, dest], cwd=parent,
                                     env={**os.environ, **env}, capture_output=True)
                self.assertNotEqual(res.returncode, 0)
                self.assertIn(message, res.stderr)
                self.assertNotIn(b"Traceback", res.stderr)
                self.assertEqual(list(parent.iterdir()), [])
            subprocess.run([sys.executable, script, dest], cwd=parent, check=True)
            self.assertTrue((dest / "AtlasPatch-Demo.html").is_file())
            existing = parent / "AtlasPatch-Demo.html"
            existing.write_bytes(b"keep me")
            res = subprocess.run([sys.executable, script, parent], cwd=parent, capture_output=True)
            self.assertNotEqual(res.returncode, 0)
            self.assertIn(b"already exists", res.stderr)
            self.assertEqual(existing.read_bytes(), b"keep me")
            self.assertEqual(set(parent.iterdir()), {dest, existing})

    def test_demo_preserves_empty_output_directory_on_failure_and_retry(self):
        script = ROOT / "examples/make_demo.py"
        with tempfile.TemporaryDirectory() as temp:
            dest = Path(temp)
            original = dest.stat().st_ino
            result = subprocess.run([sys.executable, script, "."], cwd=dest, capture_output=True,
                                    env={**os.environ, "ATLASPATCH_NODE": sys.executable})
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(list(dest.iterdir()), [])
            subprocess.run([sys.executable, script, "."], cwd=dest, check=True)
            self.assertEqual(dest.stat().st_ino, original)
            self.assertEqual(set(data(dest / "results.json")), {"double", "game", "holes", "map"})

    def test_icon_demo_explains_missing_tools_and_never_overwrites(self):
        script = ROOT / "examples/reclaim_icons.py"
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp)
            dest = base / "fresh"
            for flags, env, path, message in [
                (["-S"], {}, dest, b"Pillow"),
                ([], {"ATLASPATCH_NODE": str(base / "missing")}, dest, b"Node.js"),
                ([], {}, base, b"already exists"),
            ]:
                with self.subTest(message=message):
                    res = subprocess.run([sys.executable, *flags, script, path],
                                         env={**os.environ, **env}, capture_output=True)
                    self.assertNotEqual(res.returncode, 0)
                    self.assertIn(message, res.stderr)
                    self.assertNotIn(b"Traceback", res.stderr)
                    self.assertEqual(list(base.iterdir()), [])


class ReclaimTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.old = self.root / "old"
        self.keep = self.root / "retain.json"
        self.batch = self.root / "next"
        self.wire = self.batch / "reclaim.json"
        self.dest = self.root / "replayed"
        self.assets = self.root / "assets"
        self.assets.mkdir()
        for i in range(12):
            tile = Image.new("RGBA", (2, 2), (i * 19, 3, 241, 0))
            tile.putpixel((i % 2, 0), (39, i, 200, i + 1))
            name = ["北", "🚀", "é"][i] if i < 3 else f"a{i}"
            tile.save(self.assets / f"{name}.png")
        before = bake(self.assets, self.old, (4, 4))
        self.ids = [p["id"] for p in before["placements"]
                    if p["page"] == 1 or p["y"] == 0 and (p["page"] == 2 or p["x"] == 0)]
        self.assertEqual(len(self.ids), 7)
        write(self.keep, self.ids)
        doc = data(self.old / "atlas.json")
        doc["page_ids"] = [901, 2147483647, 10]
        doc["layout"]["placements"].reverse()
        write(self.old / "atlas.json", doc)

    def cli(self, *args):
        result = subprocess.run([sys.executable, ROOT / "cli/atlaspatch.py", *args], capture_output=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def build(self):
        return reclaim(self.old, self.keep, self.batch, move_budget=1)

    def test_public_commands_and_second_generation(self):
        files = {p.name: p.read_bytes() for p in self.old.iterdir()}
        first = self.cli("reclaim", self.old, self.keep, self.batch, "--move-budget", "1",
                         "--max-moved-area", "4", "--max-staging-bytes", "64")
        self.assertEqual(first["page_ids"], [10, 2147483647])
        self.assertEqual(first["moves"], 1)
        self.assertEqual(first["logical_changes"], 3)
        self.assertEqual(first["transfer_bytes"], self.wire.stat().st_size)
        self.assertEqual((first["copy_bytes"], first["upload_bytes"], first["staging_bytes"]), (48, 0, 64))
        self.assertEqual(len(data(self.wire)["delta"]["moves"]), 1)
        self.assertEqual(self.cli("replay-pages", self.old, self.wire, self.dest)["target"], first["target"])
        self.assertEqual({p.name: p.read_bytes() for p in self.old.iterdir()}, files)
        plan = load_manifest(self.dest)
        expected = [Image.new("RGBA", (4, 4)) for _ in range(2)]
        for p in plan["placements"]:
            with Image.open(self.assets / p["id"]) as im:
                expected[p["page"]].paste(im, (p["x"], p["y"]))
        for i, im in enumerate(expected):
            self.assertEqual(read_page(self.dest, plan, i).tobytes(), im.tobytes())
        repeat = self.root / "unused"
        same = self.cli("replay-pages", self.dest, self.wire, repeat)
        self.assertFalse(same["changed"])
        self.assertEqual(same["copy_bytes"] + same["upload_bytes"] + same["staging_bytes"], 0)
        self.assertFalse(reclaim(self.dest, self.keep, repeat)["changed"])
        self.assertFalse(repeat.exists())
        write(self.keep, [p["id"] for p in plan["placements"] if p["page"] == 1])
        second = self.root / "again"
        r = reclaim(self.dest, self.keep, second)
        self.assertEqual(r["page_ids"], [2147483647])
        self.assertEqual(r["status"], "empty_pages")
        self.assertEqual(r["staging_bytes"] + r["moves"], 0)
        self.assertEqual(replay_pages(self.dest, second / "reclaim.json", repeat)["target"], r["target"])
        write(self.keep, [])
        clear = reclaim(repeat, self.keep, self.root / "clear")
        self.assertEqual(clear["page_ids"], [])
        replay_pages(repeat, self.root / "clear/reclaim.json", self.root / "blank")
        self.assertEqual(load_manifest(self.root / "blank")["placements"], [])

    def test_target_retry_checks_schema_before_skipping_obsolete_indices(self):
        self.build()
        doc = data(self.wire)
        delta = doc["delta"]
        target = self.batch / "target"
        for broken in [dict(delta, moves=True), dict(delta, extra=[]), dict(delta, removed=[[]]),
                       dict(delta, moves=[[False, 0, 0, 0]]), dict(delta, moves=[[2147483648, 0, 0, 0]]),
                       {k: v for k, v in delta.items() if k != "removed"}]:
            write(self.wire, dict(doc, delta=broken))
            with self.assertRaisesRegex(ValueError, "recipe"):
                replay_pages(target, self.wire, self.dest)
            self.assertFalse(self.dest.exists())
        # The old base is no longer available. Don't index the new generation.
        write(self.wire, dict(doc, delta=dict(delta, moves=[[999999, 0, 0, 0]])))
        self.assertFalse(replay_pages(target, self.wire, self.dest)["changed"])
        self.assertFalse(self.dest.exists())

    def test_inclusive_caps_and_atomic_outputs(self):
        with self.assertRaisesRegex(ValueError, "staging"):
            reclaim(self.old, self.keep, self.batch, move_budget=1, max_staging_bytes=63)
        self.assertFalse(self.batch.exists())
        result = self.build()
        with self.assertRaisesRegex(ValueError, "staging"):
            replay_pages(self.old, self.wire, self.dest, max_staging_bytes=63)
        self.assertFalse(self.dest.exists())
        bounded = reclaim(self.old, self.keep, self.dest, move_budget=1, max_moved_area=3)
        self.assertEqual((bounded["pages"], bounded["status"]), (3, "max_moved_area"))
        locked = reclaim(self.old, self.keep, self.root / "pin", move_budget=1, pinned=result["moved"])
        self.assertEqual(locked["pages"], 3)
        with self.assertRaisesRegex(ValueError, "exists"):
            replay_pages(self.old, self.wire, self.dest)
        self.assertEqual(len(list(self.root.glob(".atlaspatch-*"))), 0)

    def test_mutation_rejects_recipe_without_partial_output(self):
        self.build()
        doc = data(self.wire)
        m = doc["delta"]["moves"][0]
        mutations = []
        for key, value in [("page_ids", [901, 901]), ("moves", [m, m]),
                           ("moves", [[m[0], 0, 4, 0]]), ("moves", []),
                           ("removed", [[0, 2147483647]]), ("moves", [[True, 0, 0, 0]])]:
            bad = deepcopy(doc)
            bad["delta"][key] = value
            mutations.append(bad)
        for bad in [*mutations, dict(doc, base="0" * 64), dict(doc, target="0" * 64)]:
            write(self.wire, bad)
            with self.assertRaises(ValueError):
                replay_pages(self.old, self.wire, self.dest)
            self.assertFalse(self.dest.exists())
        for token in ('{"format":0,"format":1}', '{"n":-0}', '{"n":0.0}', '{"n":1e0}', '{"n":NaN}'):
            self.wire.write_text(token, encoding="utf-8")
            with self.assertRaises(ValueError):
                replay_pages(self.old, self.wire, self.dest)
        self.assertEqual(len(list(self.root.glob(".atlaspatch-*"))), 0)

    def test_physical_table_and_hidden_rgb_both_bind_the_base(self):
        self.build()
        doc = data(self.old / "atlas.json")
        doc["page_ids"].reverse()
        write(self.old / "atlas.json", doc)
        with self.assertRaisesRegex(ValueError, "base"):
            replay_pages(self.old, self.wire, self.dest)
        doc["page_ids"].reverse()
        write(self.old / "atlas.json", doc)
        page = read_page(self.old, doc["layout"], 0)
        page.putpixel((0, 1), (111, 22, 99, 0))
        page.save(self.old / "page-0.png")
        with self.assertRaisesRegex(ValueError, "base"):
            replay_pages(self.old, self.wire, self.dest)
        self.assertFalse(self.dest.exists())


if __name__ == "__main__":
    unittest.main()
