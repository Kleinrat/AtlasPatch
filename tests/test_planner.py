"""Check measured choices against separately baked and delivered PNG atlases."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
sys.path.insert(0, str(ROOT / "examples"))
from atlas_io import load_manifest, read_page
from atlaspatch import bake
from delta import apply_patch, canonical_layout, deliver
from make_demo import create_case
from planner import movement_budgets, plan_update


class PlannerTests(unittest.TestCase):
    def assert_atlas(self, first, second):
        expected, actual = load_manifest(first), load_manifest(second)
        self.assertEqual(canonical_layout(expected), canonical_layout(actual))
        for index in range(expected["pages"]):
            self.assertEqual(read_page(first, expected, index).tobytes(),
                             read_page(second, actual, index).tobytes())

    def test_compare_replay_and_limits(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            create_case(root, "double", 32)
            old, assets, selected = root / "old", root / "v2", root / "chosen"
            command = [sys.executable, ROOT / "cli/atlaspatch.py", "plan", old, assets]
            result = json.loads(subprocess.check_output(
                command + ["--budgets", "2,0,1,2", "--strategy", "memory", "--output", selected]))
            self.assertEqual(result["budgets"], [0, 1, 2])
            self.assertGreaterEqual(len(result["frontier"]), 2)
            references = [root / "stable", root / "budget1", root / "budget2"]
            for c in result["candidates"]:
                for budget in c["budgets"]:
                    reference = references[budget]
                    expected = deliver(old, reference)
                    self.assertEqual((c["transfer_bytes"], c["patch_bytes"], c["full_bytes"], c["mode"]),
                                     (expected["bytes"], expected["patch_bytes"], expected["full_bytes"], expected["mode"]))
                    self.assertEqual(c["target"], expected["target"])
                if c["id"] == result["selected"]:
                    self.assert_atlas(reference, selected)
            archive_dir = root / "delivery"
            delivery = deliver(old, selected, archive_dir)
            restored = root / "replay"
            artifact = archive_dir / delivery["artifact"]
            if delivery["mode"] == "patch":
                apply_patch(old, artifact, restored)
            else:
                with ZipFile(artifact) as archive:
                    archive.extractall(restored)
            self.assert_atlas(selected, restored)

            impossible = root / "impossible"
            no_choice = json.loads(subprocess.check_output(command + [
                "--max-budget", "2", "--max-pages", "0", "--output", impossible]))
            self.assertIsNone(no_choice["selected"])
            self.assertEqual(no_choice["feasible"], [])
            self.assertFalse(impossible.exists())

    def test_same_layout_encodes_once_and_skip_reuses_exact_pixels(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            assets, old = root / "assets", root / "old"
            assets.mkdir()
            Image.new("RGBA", (2, 3), (7, 24, 1, 0)).save(assets / "hidden.png")
            bake(assets, old, (8, 8))
            with patch("planner.deliver", wraps=deliver) as encoder:
                result = plan_update(old, assets, "balanced", None, "4,1,0,1,2147483647", {}, root / "chosen")
            self.assertEqual(encoder.call_count, 1)
            self.assertEqual(result["candidates"][0]["budgets"], [0, 1, 4, 2147483647])
            chosen = result["candidates"][0]
            self.assertEqual((chosen["mode"], chosen["transfer_bytes"]), ("skip", 0))
            self.assertEqual(chosen["base"], chosen["target"])
            self.assert_atlas(old, root / "chosen")
            with self.assertRaisesRegex(ValueError, "already exists"):
                plan_update(old, assets, "stable", 1, None, {}, root / "chosen")

    def test_content_exchange_obeys_actual_budget_and_uses_hidden_rgb(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            assets, old = root / "in", root / "old"
            assets.mkdir()
            pixels = []
            for n in range(4):
                rgba = bytearray(hashlib.shake_256(bytes([n])).digest(32 * 32 * 4))
                rgba[3::4] = bytes(32 * 32)
                pixels.append(Image.frombytes("RGBA", (32, 32), bytes(rgba)))
                pixels[n].save(assets / f"{n}.png")
            bake(assets, old, (64, 64))
            for n in (0, 1):
                pixels[n].save(assets / f"{1 - n}.png")
            selected = root / "selected"
            result = json.loads(subprocess.check_output([
                sys.executable, ROOT / "cli/atlaspatch.py", "plan", old, assets,
                "--explore", "--include-layouts", "--strategy", "traffic",
                "--max-budget", "2", "--output", selected]))
            baseline, exchange = result["candidates"]
            self.assertEqual(baseline["budgets"], [0, 1, 2])
            self.assertEqual(exchange["budgets"], [2])
            self.assertEqual(result["selected"], exchange["id"])
            self.assertEqual((exchange["anchor_moves"], exchange["moved_area"]), (2, 2048))
            self.assertLess(exchange["transfer_bytes"], baseline["transfer_bytes"])
            self.assertEqual(exchange["layout"], load_manifest(selected))
            self.assertNotEqual(exchange["base"], exchange["target"])
            # The sheet stays byte-identical but the ID map must still travel.
            shipment = root / "delivery"
            cost = deliver(old, selected, shipment)
            artifact = shipment / "update.atpatch"
            self.assertEqual(cost["bytes"], artifact.stat().st_size)
            self.assertEqual(exchange["transfer_bytes"], cost["bytes"])
            with ZipFile(artifact) as z:
                self.assertEqual(json.loads(z.read("patch.json"))["pages"], [])
            apply_patch(old, artifact, root / "replay")
            self.assert_atlas(selected, root / "replay")
            caps = {"max_transfer_bytes": cost["bytes"], "max_anchor_moves": 1}
            denied = plan_update(old, assets, "traffic", 2, None, caps, root / "denied", explore=True)
            self.assertIsNone(denied["selected"])
            self.assertFalse((root / "denied").exists())
            stable = plan_update(old, assets, "stable", 2, None, {}, None, explore=True)
            self.assertEqual(stable["selected"], baseline["id"])
            self.assertNotIn("layout", stable["candidates"][0])

    def test_scroll_keeps_new_pixels_and_respects_exact_three_move_limit(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            assets, old = root / "in", root / "base"
            assets.mkdir()
            # The path starts at z, crosses three pages and ends with a new color.
            ids = ["z.png", "b.png", "a.png"]
            cards = [Image.frombytes("RGBA", (32, 32), hashlib.shake_256(bytes([n])).digest(4096))
                     for n in range(4)]
            for name, card in zip(ids, cards):
                card.save(assets / name)
            bake(assets, old, (32, 32))
            for name, card in zip(ids, cards[1:]):
                card.save(assets / name)
            selected = root / "selected"
            report = plan_update(old, assets, "traffic", 3, None, {"max_pages": 3}, selected,
                                 explore=True, include_layouts=True)
            winner = next(c for c in report["candidates"] if c["id"] == report["selected"])
            self.assertEqual((winner["anchor_moves"], winner["moved_area"]), (3, 3072))
            self.assertEqual(winner["budgets"], [3])
            costs = [min(c["transfer_bytes"] for c in report["candidates"]
                         if c["anchor_moves"] <= n) for n in (0, 2, 3)]
            self.assertGreater(costs[0], costs[1])
            self.assertGreater(costs[1], costs[2])
            cap = {"max_transfer_bytes": costs[2], "max_moved_area": 3071}
            self.assertIsNone(plan_update(old, assets, "traffic", 3, None, cap, None,
                                          explore=True)["selected"])
            shipment = root / "shipment"
            cost = deliver(old, selected, shipment)
            patch_file = shipment / "update.atpatch"
            self.assertEqual(cost["bytes"], patch_file.stat().st_size)
            with ZipFile(patch_file) as z:
                self.assertEqual(len(json.loads(z.read("patch.json"))["pages"]), 1)
            replay = root / "replay"
            apply_patch(old, patch_file, replay)
            self.assert_atlas(selected, replay)
            atlas = load_manifest(replay)
            for item in atlas["placements"]:
                image = read_page(replay, atlas, item["page"])
                self.assertEqual(image.tobytes(), cards[ids.index(item["id"]) + 1].tobytes())
            self.assertEqual(deliver(replay, selected)["bytes"], 0)

    def test_metadata_only_rename_can_find_the_exact_old_content_in_reverse_order(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            assets = root / "in"
            assets.mkdir()
            for n in range(4):
                data = hashlib.shake_256(bytes([n])).digest(16 * 16 * 4)
                Image.frombytes("RGBA", (16, 16), data).save(assets / f"{n}.png")
            bake(assets, root / "old", (32, 32))
            for n in range(4):
                (assets / f"{n}.png").rename(assets / f"updated-{3 - n}.png")
            report = plan_update(root / "old", assets, "traffic", 0, None, {}, root / "new",
                                 explore=True, include_layouts=True)
            winner = next(c for c in report["candidates"] if c["id"] == report["selected"])
            self.assertEqual((winner["mode"], winner["anchor_moves"]), ("patch", 0))
            self.assertLess(winner["transfer_bytes"], report["candidates"][0]["transfer_bytes"])
            self.assertEqual(len({c["target"] for c in report["candidates"]}), len(report["candidates"]))
            self.assertEqual((root / "old/page-0.png").read_bytes(), (root / "new/page-0.png").read_bytes())
            repeated = plan_update(root / "new", assets, "traffic", 4, None, {}, None, explore=True)
            self.assertEqual(len(repeated["candidates"]), 1)
            self.assertEqual(repeated["candidates"][0]["transfer_bytes"], 0)

    def test_budget_bounds(self):
        self.assertEqual(movement_budgets(0, None), [0])
        self.assertEqual(movement_budgets(None, "40,0,40"), [0, 40])
        for maximum, explicit in [(65, None), (-1, None), (None, "1,"), (None, "-1"), (None, "2147483648")]:
            with self.assertRaises(ValueError):
                movement_budgets(maximum, explicit)


if __name__ == "__main__":
    unittest.main()
