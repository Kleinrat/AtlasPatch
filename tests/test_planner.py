"""Check measured choices against separately baked and delivered PNG atlases."""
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

    def test_budget_bounds(self):
        self.assertEqual(movement_budgets(0, None), [0])
        self.assertEqual(movement_budgets(None, "40,0,40"), [0, 40])
        for maximum, explicit in [(65, None), (-1, None), (None, "1,"), (None, "-1"), (None, "2147483648")]:
            with self.assertRaises(ValueError):
                movement_budgets(maximum, explicit)


if __name__ == "__main__":
    unittest.main()
