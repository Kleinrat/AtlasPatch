"""End-to-end transfer across the published Studio format and the Python CLI."""
from binascii import crc32
from io import BytesIO
from struct import pack
import json
import os
import shutil
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
import warnings
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli"))
from atlas_io import load_manifest
from atlaspatch import bake
from delta import SeekableSpool, apply_patch, canonical_layout, create_patch, deliver


class TransferTests(unittest.TestCase):
    def test_auto_trims_two_distant_edits_including_hidden_rgb(self):
        with TemporaryDirectory() as temp:
            root = Path(temp)
            a, b = root / "old", root / "new"
            image = Image.frombytes("RGBA", (115, 79), bytes(i % 251 for i in range(115*79*4)))
            image.putpixel((0, 0), (1, 2, 3, 0))
            for path in (a, b):
                path.mkdir()
                if path == b:
                    image.putpixel((0, 0), (2, 2, 3, 0))
                    image.putpixel((114, 78), (*image.getpixel((114, 78))[:3], 0))
                image.save(path / "page-0.png")
                (path / "atlas.json").write_text(json.dumps(dict(format="atlaspatch/1",
                    layout=dict(width=115, height=79, pages=1, placements=[]))))
            patch = root / "patch.atpatch"
            create_patch(a, b, patch, tile="auto")
            with ZipFile(patch) as archive:
                rects = json.loads(archive.read("patch.json"))["pages"][0]["rects"]
                self.assertEqual([(r["x"], r["y"], r["w"], r["h"]) for r in rects],
                                 [(0, 0, 1, 1), (114, 78, 1, 1)])
            apply_patch(a, patch, root / "out")
            self.assert_same_atlas(b, root / "out")

    def test_auto_candidates_read_from_a_bounded_seekable_buffer(self):
        # zipfile reads fp.seekable on Python 3.9/3.10, while
        # SpooledTemporaryFile only advertises it from 3.11; the auto policy
        # must keep working on the oldest Python the README promises.
        stream = SeekableSpool(max_size=1024)
        with ZipFile(stream, "w") as archive:
            archive.writestr("page.json", b"{}")
        self.assertTrue(stream.seekable())
        with ZipFile(stream) as archive:
            self.assertEqual(archive.read("page.json"), b"{}")
        stream.close()

    def assert_same_atlas(self, expected, actual):
        plan = load_manifest(expected)
        self.assertEqual(canonical_layout(load_manifest(actual)), canonical_layout(plan))
        for page in range(plan["pages"]):
            name = f"page-{page}.png"
            with Image.open(expected / name) as a, Image.open(actual / name) as b:
                self.assertEqual(a.convert("RGBA").tobytes(), b.convert("RGBA").tobytes())

    def assert_delivery(self, report, output, target, patch):
        self.assertEqual(report["patch_bytes"], patch.stat().st_size)
        if report["mode"] == "skip":
            self.assertEqual(report["base"], report["target"])
            self.assertEqual(report["bytes"], 0)
            self.assertIsNone(report["artifact"])
            self.assertFalse(output.exists())
            return
        self.assertNotEqual(report["base"], report["target"])
        self.assertEqual(report["bytes"], min(report["full_bytes"], report["patch_bytes"]))
        artifact = output / report["artifact"]
        self.assertEqual(list(output.iterdir()), [artifact])
        self.assertEqual(artifact.stat().st_size, report["bytes"])
        if report["mode"] == "patch":
            self.assertEqual(artifact.name, "update.atpatch")
            self.assertEqual(artifact.read_bytes(), patch.read_bytes())
        else:
            self.assertEqual(artifact.name, "atlas.zip")
            with ZipFile(artifact) as full, TemporaryDirectory() as unpacked:
                names = ["atlas.json", *(f"page-{i}.png" for i in range(load_manifest(target)["pages"]))]
                self.assertEqual(full.namelist(), names)
                full.extractall(unpacked)
                self.assert_same_atlas(target, Path(unpacked))

    def test_studio_and_python_bidirectional(self):
        with TemporaryDirectory() as tmp:
            node = os.environ.get("ATLASPATCH_NODE", "node")
            helper = [node, str(ROOT / "tests/interop.mjs")]
            subprocess.run([*helper, "create", tmp], check=True)
            modes = set()
            for case in sorted(Path(tmp).iterdir()):
                with self.subTest(case=case.name):
                    old, new = case / "before", case / "after"
                    pyfile, restored = case / "python.atpatch", case / "restored"
                    patch = create_patch(old, new, pyfile, tile="auto")
                    apply_patch(old, case / "studio.atpatch", restored)
                    self.assert_same_atlas(new, restored)
                    with ZipFile(case / "studio.atpatch") as z:
                        self.assertEqual(patch["target"], json.loads(z.read("patch.json"))["target"])

                    output = case / "delivery"
                    report = deliver(old, new, output)
                    modes.add(report["mode"])
                    self.assertEqual((report["base"], report["target"]), (patch["base"], patch["target"]))
                    self.assert_delivery(report, output, new, pyfile)
                    if case.name == "grow":
                        for tile in (8, 16, 32, "full"):
                            candidate = create_patch(old, new, case / f"fixed-{tile}.atpatch", tile)
                            self.assertLessEqual(patch["bytes"], candidate["bytes"])
            self.assertEqual(modes, {"patch", "full", "skip"})
            subprocess.run([*helper, "verify", tmp], check=True)

    def test_single_frame_png_color_modes_across_hosts(self):
        # Each expected pixel is specified independently of either PNG decoder.
        swatches = [
            (Image.new("RGBA", (1, 1), (93, 5, 122, 0)), {}, (93, 5, 122, 0)),
            (Image.new("RGB", (1, 1), (120, 7, 108)), {"transparency": (120, 7, 108)}, (120, 7, 108, 0)),
            (Image.new("L", (1, 1), 173), {"transparency": 173}, (173, 173, 173, 0)),
            (Image.frombytes("I;16", (1, 1), b"\x00\x80"), {}, (128, 128, 128, 255)),
        ]
        node = os.environ.get("ATLASPATCH_NODE", "node")
        studio = [node, str(ROOT / "studio/cli/atlas-delta.mjs")]
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            raw, external, target = root / "原图", root / "external", root / "target"
            for folder in (raw, external, target):
                folder.mkdir()
            placements = []
            colors = {}
            for i, (image, kwargs, expected) in enumerate(swatches):
                name = f"图标 {i}.png"
                colors[name] = expected
                placements.append(dict(id=name, page=i, x=0, y=0, w=1, h=1))
                image.save(raw / name, **kwargs)
                shutil.copy(raw / name, external / f"page-{i}.png")
                Image.new("RGBA", (1, 1), expected).save(target / f"page-{i}.png")
            manifest = dict(format="atlaspatch/1", layout=dict(width=1, height=1, pages=len(swatches),
                                                                placements=placements))
            for folder in (external, target):
                (folder / "atlas.json").write_text(json.dumps(manifest))

            baked = root / "baked"
            plan = bake(raw, baked, page=(1, 1))
            for p in plan["placements"]:
                with Image.open(baked / f"page-{p['page']}.png") as image:
                    self.assertEqual(image.getpixel((0, 0)), colors[p["id"]])

            # A metadata-only update preserves all source pixels through replay.
            manifest["layout"]["placements"][0]["id"] = "重命名.png"
            (target / "atlas.json").write_text(json.dumps(manifest))
            pyfile, jsfile = root / "py.atpatch", root / "js.atpatch"
            create_patch(external, target, pyfile, tile="auto")
            subprocess.run([*studio, "verify", external, pyfile, target], check=True)
            subprocess.run([*studio, "create", external, target, jsfile], check=True, capture_output=True)
            apply_patch(external, jsfile, root / "replayed")
            self.assert_same_atlas(target, root / "replayed")

    def test_delivery_cli_metadata_only_change_and_existing_output(self):
        old = ROOT / "studio/examples/before"
        cli = [sys.executable, str(ROOT / "cli/atlaspatch.py")]
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            new, output = root / "renamed", root / "output"
            shutil.copytree(old, new)
            doc = json.loads((new / "atlas.json").read_text())
            doc["layout"]["placements"][0]["id"] = "renamed.png"
            (new / "atlas.json").write_text(json.dumps(doc))
            command = [*cli, "deliver", old, new]
            preview = json.loads(subprocess.check_output(command))
            exported = json.loads(subprocess.check_output([*command, "--output", output]))
            self.assertEqual(preview, exported)
            self.assertEqual(preview["mode"], "patch")
            patch = output / "update.atpatch"
            with ZipFile(patch) as archive:
                self.assertEqual(json.loads(archive.read("patch.json"))["pages"], [])
            self.assertEqual(apply_patch(old, patch, root / "applied")["target"], preview["target"])
            repeat = subprocess.run([*command, "--output", output], capture_output=True, text=True)
            self.assertNotEqual(repeat.returncode, 0)
            self.assertIn("already exists", repeat.stderr)
            self.assertEqual(list(output.iterdir()), [patch])

    def test_both_clis_require_canonical_patch_paths(self):
        examples = ROOT / "studio/examples"
        with ZipFile(examples / "sample-update.atpatch") as archive:
            entries = {n: archive.read(n) for n in archive.namelist()}
        tile = json.loads(entries["patch.json"])["pages"][0]["rects"][0]["file"]
        node = os.environ.get("ATLASPATCH_NODE", "node")
        hosts = [[sys.executable, ROOT / "cli/atlaspatch.py"], [node, ROOT / "studio/cli/atlas-delta.mjs"]]

        def unicode_path(raw, effective):
            info = ZipInfo(raw)
            path = effective.encode("utf-8")
            info.extra = pack("<HHBI", 0x7075, len(path)+5, 1, crc32(raw.encode("ascii"))) + path
            return info

        with TemporaryDirectory() as tmp:
            patch = Path(tmp) / "test.atpatch"
            for key, name, ok in [
                ("patch.json", "./patch.json", False),
                (tile, "dir/../" + tile, False),
                ("patch.json", unicode_path("extra.json", "patch.json"), False),
                (tile, unicode_path(tile, "alternate.png"), False),
                ("patch.json", unicode_path("patch.json", "patch.json"), True),
            ]:
                with ZipFile(patch, "w") as z:
                    for k, v in entries.items():
                        z.writestr(name if k == key else k, v)
                    z.writestr("附加/说明.txt", b"OK")
                for i, cli in enumerate(hosts):
                    dest = Path(tmp) / str(i)
                    with self.subTest(key=key, name=name, host=i):
                        result = subprocess.run([*cli, "apply", examples / "before", patch, dest],
                                                capture_output=True)
                        self.assertEqual(result.returncode, 0 if ok else 1, result.stderr)
                        self.assertEqual(dest.exists(), ok)
                        if ok:
                            self.assert_same_atlas(examples / "after", dest)

    def test_both_clis_check_crc_for_tiles_and_unreferenced_attachments(self):
        class StreamingBuffer(BytesIO):
            def seek(self, *args):
                raise OSError("streaming writer")

        examples = ROOT / "studio/examples"
        with ZipFile(examples / "sample-update.atpatch") as archive:
            entries = {name: archive.read(name) for name in archive.namelist()}
        tile = json.loads(entries["patch.json"])["pages"][0]["rects"][0]["file"]
        attachment = "notes/readme.txt"
        entries[attachment] = b"extra" * 15000  # Cross a 64 KiB read boundary.
        hosts = ([sys.executable, ROOT / "cli/atlaspatch.py"],
                 [os.environ.get("ATLASPATCH_NODE", "node"), ROOT / "studio/cli/atlas-delta.mjs"])

        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            patch = root / "update.atpatch"
            for method in (ZIP_STORED, ZIP_DEFLATED):
                for streamed in (False, True):
                    buf = StreamingBuffer() if streamed else BytesIO()
                    with ZipFile(buf, "w", compression=method) as archive:
                        for name, data in entries.items():
                            archive.writestr(name, data)
                    valid = buf.getvalue()
                    for name in (tile, attachment):
                        # All names in this fixture are ASCII, with no extra fields.
                        info = archive.getinfo(name)
                        local = info.header_offset
                        central = valid.rindex(name.encode(), archive.start_dir) - 46
                        self.assertEqual(valid[central:central+4], b"PK\x01\x02")
                        if streamed:
                            descriptor = local + 30 + len(name) + info.compress_size
                            self.assertEqual(valid[descriptor:descriptor+4], b"PK\x07\x08")
                            cases = {"descriptor": [descriptor+4]}
                        else:
                            # Wrong but mutually consistent headers require reading
                            # the actual member to EOF, even for an unused file.
                            cases = {"both": [local+14, central+16], "local": [local+14]}
                        for field, offsets in cases.items():
                            damaged = bytearray(valid)
                            for offset in offsets:
                                damaged[offset] ^= 1
                            patch.write_bytes(damaged)
                            for cli in hosts:
                                with self.subTest(method=method, name=name, field=field, host=cli[0]):
                                    result = subprocess.run([*cli, "apply", examples / "before", patch, root / "out"],
                                                            capture_output=True)
                                    self.assertEqual(result.returncode, 1, result.stderr)
                                    self.assertIn(b"CRC", result.stderr)
                                    self.assertNotIn(b"Traceback", result.stderr)
                                    self.assertEqual(list(root.iterdir()), [patch])
                    patch.write_bytes(valid)
                    for cli in hosts:
                        subprocess.run([*cli, "apply", examples / "before", patch, root / "out"],
                                       check=True, capture_output=True)
                        self.assert_same_atlas(examples / "after", root / "out")
                        shutil.rmtree(root / "out")

    def test_both_clis_reject_duplicate_patch_members_before_replay(self):
        examples = ROOT / "studio/examples"
        node = os.environ.get("ATLASPATCH_NODE", "node")
        hosts = {
            "python": [sys.executable, ROOT / "cli/atlaspatch.py"],
            "studio": [node, ROOT / "studio/cli/atlas-delta.mjs"],
        }
        with ZipFile(examples / "sample-update.atpatch") as archive:
            members = {name: archive.read(name) for name in archive.namelist()}
        meta = json.loads(members["patch.json"])
        rect = meta["pages"][0]["rects"][0]
        other_png = BytesIO()
        Image.new("RGBA", (rect["w"], rect["h"])).save(other_png, "PNG")
        conflicts = {
            "patch.json": json.dumps(dict(meta, target="f" * 64)).encode(),
            rect["file"]: other_png.getvalue(),
        }

        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            patch = root / "update.atpatch"
            for name, other in conflicts.items():
                original = members[name]
                cases = {
                    "unique": [(name, original)],
                    "case-distinct": [(name, original), (name.upper(), other)],
                    "identical": [(name, original), (name, original)],
                    "conflict-first": [(name, other), (name, original)],
                    "conflict-last": [(name, original), (name, other)],
                    "dot-alias": [("./" + name, other), (name, original)],
                    "parent-alias": [(name, original), ("dir/../" + name, other)],
                }
                for order, copies in cases.items():
                    with ZipFile(patch, "w", compression=ZIP_DEFLATED) as archive, warnings.catch_warnings():
                        warnings.filterwarnings("ignore", "Duplicate name:", UserWarning)
                        for key, data in members.items():
                            if key != name:
                                archive.writestr(key, data)
                        for key, data in copies:
                            archive.writestr(key, data)
                    for host, cli in hosts.items():
                        with self.subTest(member=name, order=order, host=host):
                            out = root / f"{host}-{name}-{order}"
                            result = subprocess.run([*cli, "apply", examples / "before", patch, out],
                                                    capture_output=True, encoding="utf-8")
                            if order in ("unique", "case-distinct"):
                                self.assertEqual(result.returncode, 0, result.stderr)
                                self.assert_same_atlas(examples / "after", out)
                            else:
                                self.assertNotEqual(result.returncode, 0)
                                self.assertRegex(result.stderr, "duplicate|重复|重名")
                                self.assertFalse(out.exists())
                            self.assertFalse(list(root.glob(".atlaspatch-*")))

    def test_cli_wrong_base_corruption_and_existing_outputs(self):
        old, new = (ROOT / "studio/examples" / name for name in ("before", "after"))
        cli = [sys.executable, str(ROOT / "cli/atlaspatch.py")]
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            patch, bad, out = root / "new.atpatch", root / "damaged.atpatch", root / "restored"
            for tile in (8, 16, 32, "full", "auto"):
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
