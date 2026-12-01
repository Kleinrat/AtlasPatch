"""End-to-end transfer across the published Studio format and the Python CLI."""
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
from atlas_io import load_manifest
from delta import apply_patch, canonical_layout, create_patch


class TransferTests(unittest.TestCase):
    def test_studio_and_python_bidirectional(self):
        with TemporaryDirectory() as tmp:
            node = os.environ.get("ATLASPATCH_NODE", "node")
            helper = [node, str(ROOT / "tests/interop.mjs")]
            subprocess.run([*helper, "create", tmp], check=True)
            for case in sorted(Path(tmp).iterdir()):
                with self.subTest(case=case.name):
                    old, new = case / "before", case / "after"
                    pyfile, restored = case / "python.atpatch", case / "restored"
                    first = create_patch(old, new, pyfile)
                    apply_patch(old, case / "studio.atpatch", restored)
                    self.assertEqual(canonical_layout(load_manifest(new)), canonical_layout(load_manifest(restored)))
                    for page in range(load_manifest(new)["pages"]):
                        with Image.open(new / f"page-{page}.png") as a, Image.open(restored / f"page-{page}.png") as b:
                            self.assertEqual(a.convert("RGBA").tobytes(), b.convert("RGBA").tobytes())
                    with ZipFile(case / "studio.atpatch") as z:
                        self.assertEqual(first["target"], json.loads(z.read("patch.json"))["target"])
            subprocess.run([*helper, "verify", tmp], check=True)

    def test_cli_wrong_base_corruption_and_existing_outputs(self):
        old, new = (ROOT / "studio/examples" / name for name in ("before", "after"))
        cli = [sys.executable, str(ROOT / "cli/atlaspatch.py")]
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            patch, bad, out = root / "new.atpatch", root / "damaged.atpatch", root / "restored"
            for tile in (8, 16, 32):
                item = root / f"tile-{tile}.atpatch"
                subprocess.run([*cli,"patch",old,new,item,"--tile",str(tile)],check=True,capture_output=True)
                apply_patch(old,item,root / f"tile-{tile}")
            create_patch(old, new, patch)
            self.assertEqual(patch.read_bytes(), (root / "tile-16.atpatch").read_bytes())
            with self.assertRaises(ValueError):
                create_patch(old, new, patch)
            with self.assertRaisesRegex(ValueError, "base atlas"):
                apply_patch(new, patch, out)
            self.assertFalse(out.exists())
            with ZipFile(patch) as src, ZipFile(bad,"w") as dst:
                for name in src.namelist():
                    data = src.read(name)
                    if name == "patch.json":
                        meta = json.loads(data)
                        meta["target"] = "f" * 64
                        data = json.dumps(meta)
                    dst.writestr(name, data)
            proc = subprocess.run([*cli, "apply", old, bad, out], capture_output=True, text=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertIn("replayed atlas digest mismatch", proc.stderr)
            self.assertFalse(out.exists())
            subprocess.run([*cli, "apply", old, patch, out], check=True, capture_output=True)
            with self.assertRaises(ValueError):
                apply_patch(old, patch, out)
            self.assertFalse(list(root.glob(".atlaspatch-*")))


if __name__ == "__main__":
    unittest.main()
