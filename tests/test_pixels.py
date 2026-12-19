"""Verify atlas crops, real RGBA deltas, and reconstruction using reported regions."""
import json
import os
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples"))
from make_demo import CASES, create_case
from atlaspatch import bake, compare, read_page, layout
from atlas_io import engine_session, write_manifest
from pixels import changed_mask, patches


class RasterChecks(unittest.TestCase):
    def test_report_matches_plain_pack_without_modifying_the_archive(self):
        command = Path(__file__).resolve().parents[1] / "cli" / "atlaspatch.py"
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            plans = create_case(base, "double", 32)
            result = subprocess.check_output([
                sys.executable, str(command), "pack", base / "v2", base / "report",
                "--previous", base / "old", "--move-budget", "2", "--report"])
            review = json.loads(result)
            self.assertEqual(review["layout"], plans["budget2"])
            self.assertEqual(review["anchor_moves"], 2)
            self.assertEqual(review["moved_area"], "128")
            for name in ("atlas.json", "page-0.png"):
                self.assertEqual((base / "report" / name).read_bytes(),
                                 (base / "budget2" / name).read_bytes())

    def test_unicode_ids_with_ascii_pipes(self):
        root = Path(__file__).resolve().parents[1]
        env = dict(os.environ, LC_ALL="C", PYTHONUTF8="0", PYTHONIOENCODING="ascii",
                   PYTHONCOERCECLOCALE="0")
        name = "宝石.png"
        # Feed an ID independently of the platform's filesystem encoding.
        probe = ("from atlas_io import layout\n"
                 f"name = {ascii(name)}\n"
                 "plan = layout(4, 4, [dict(id=name, w=1, h=1)], None)\n"
                 "assert plan['placements'][0]['id'] == name\n")
        subprocess.run([sys.executable, "-c", probe], cwd=root / "cli", env=env, check=True)
        with tempfile.TemporaryDirectory() as folder:
            old, new = Path(folder) / "old", Path(folder) / "new"
            for dest, color in [(old, "blue"), (new, "red")]:
                dest.mkdir()
                write_manifest(dest, dict(width=1, height=1, pages=1, placements=[
                    dict(id=name, page=0, x=0, y=0, w=1, h=1)]))
                Image.new("RGBA", (1, 1), color).save(dest / "page-0.png")
            result = subprocess.check_output(
                [sys.executable, str(root / "cli/atlaspatch.py"), "diff", old, new, "--details"],
                env=env)
            self.assertEqual(json.loads(result)["pixel_changed_ids"], [name])

    def test_offline_html_build_uses_utf8_under_ascii_locale(self):
        build = Path(__file__).resolve().parents[1] / "studio/build.py"
        env = dict(os.environ, LC_ALL="C", PYTHONUTF8="0", PYTHONIOENCODING="ascii",
                   PYTHONCOERCECLOCALE="0")
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "studio.html"
            subprocess.run([sys.executable, str(build), "--output", target], env=env,
                           stdout=subprocess.PIPE, check=True)
            self.assertIn("回放并校验", target.read_text(encoding="utf-8"))

    def test_details_tracks_sprite_pixels_by_id_across_pages(self):
        # Swap two sprites across pages; only one changes its RGBA content.
        red, blue, green = (255, 0, 0, 255), (0, 0, 255, 255), (0, 255, 0, 255)
        clear, hidden = (0, 0, 0, 0), (1, 0, 0, 0)
        before = [("a", 0, 0, 1, red), ("b", 1, 0, 1, blue),
                  ("z", 0, 1, 1, clear), ("resized", 0, 2, 1, red),
                  ("removed", 1, 2, 1, blue)]
        after = [("b", 0, 0, 1, blue), ("z", 0, 1, 1, hidden),
                 ("a", 1, 0, 1, green), ("resized", 0, 2, 2, green),
                 ("added", 1, 2, 1, red)]
        with tempfile.TemporaryDirectory() as folder:
            old, new = Path(folder) / "old", Path(folder) / "new"
            for dest, specs in [(old, before), (new, after)]:
                dest.mkdir()
                pages = [Image.new("RGBA", (4, 1)) for _ in range(2)]
                placements = []
                for name, page, x, width, color in specs:
                    placements.append(dict(id=name, page=page, x=x, y=0, w=width, h=1))
                    pages[page].paste(color, (x, 0, x + width, 1))
                for index, image in enumerate(pages):
                    image.save(dest / f"page-{index}.png")
                write_manifest(dest, dict(width=4, height=1, pages=2, placements=placements))

            details = compare(old, new, details=True)
            self.assertEqual(details["pixel_changed_ids"], ["a", "z"])
            self.assertEqual(details["geometry"]["moved"], ["a", "b"])
            self.assertEqual(compare(new, new, details=True)["pixel_changed_ids"], [])
            self.assertNotIn("pixel_changed_ids", compare(old, new))

    def test_detail_ids_use_the_same_order_as_geometry_after_a_page_swap(self):
        # The two UTF-16 units of the emoji sort before the fullwidth A.
        names = ["😀.png", "Ａ.png"]
        with tempfile.TemporaryDirectory() as folder:
            old, new = Path(folder) / "old", Path(folder) / "new"
            for step, dest in enumerate((old, new)):
                dest.mkdir()
                items = []
                for page in range(2):
                    i = page ^ step
                    items.append(dict(id=names[i], page=page, x=0, y=0, w=1, h=1))
                    Image.new("RGBA", (1, 1), (i, step, 0, 255)).save(dest / f"page-{page}.png")
                write_manifest(dest, dict(width=1, height=1, pages=2, placements=items))
            details = compare(old, new, details=True)
            self.assertEqual(details["geometry"]["moved"], names)
            self.assertEqual(details["moved_ids"], names)
            self.assertEqual(details["pixel_changed_ids"], names)
            self.assertEqual(compare(new, old)["moved_ids"], names)

    def test_each_demo_and_patch_reconstruction(self):
        with tempfile.TemporaryDirectory() as folder:
            for key, _, _, page in CASES:
                base = Path(folder) / key
                plans = create_case(base, key, page)
                old = plans["old"]
                for mode, plan in plans.items():
                    if mode == "old":
                        continue
                    stat = compare(base/"old", base/mode, True)
                    if mode.startswith("budget"):
                        self.assertLessEqual(stat["anchor_moves"], int(mode[-1]))
                    self.assertEqual(stat["drop_pages"], list(range(plan["pages"],old["pages"])))
                    for i in range(plan["pages"]):
                        original = read_page(base/"old",old,i)
                        target = read_page(base/mode,plan,i)
                        for box in [r for r in stat["copy_rectangles"] if r["page"]==i]:
                            x,y,w,h=(box[n] for n in ("x","y","w","h"))
                            original.paste(target.crop((x,y,x+w,y+h)),(x,y))
                        self.assertEqual(original.tobytes(),target.tobytes())
                        for p in [v for v in plan["placements"] if v["page"]==i]:
                            x,y,w,h=(p[n] for n in ("x","y","w","h"))
                            with Image.open(base/"v2"/p["id"]) as source:
                                self.assertEqual(source.convert("RGBA").tobytes(),target.crop((x,y,x+w,y+h)).tobytes())
                if key == "holes":
                    self.assertEqual((plans["stable"]["pages"],plans["budget1"]["pages"],plans["rebuild"]["pages"]),(2,1,1))

                if key == "double":
                    self.assertEqual([plans[m]["pages"] for m in ("stable", "budget1", "budget2")], [2, 2, 1])

    def test_stream_accepts_next_region_request_after_invalid_runs(self):
        page = dict(width=17, height=9, tile=8)
        with engine_session() as request:
            with self.assertRaises(ValueError):
                request("regions", {**page, "runs": [dict(row=0, start=2, end=4)]})
            last_tile = [dict(row=1, start=2, end=3)]
            self.assertEqual(request("regions", {**page, "runs": last_tile}),
                             [dict(x=16, y=8, w=1, h=1)])

    def test_rgb_only_and_alpha_only_changes(self):
        a = Image.new("RGBA",(17,18))
        b = a.copy()
        b.putpixel((0,0),(255,0,0,0))
        b.putpixel((16,17),(0,0,0,1))
        mask=changed_mask(a,b)
        self.assertEqual(mask.histogram()[255],2)
        self.assertEqual(patches(mask),[(0,0,16,16),(16,16,17,18)])

    def test_bad_input_does_not_publish_partial_results(self):
        with tempfile.TemporaryDirectory() as folder:
            base=Path(folder)
            images=base/"in"
            images.mkdir()
            Image.new("RGBA",(19,1)).save(images/"wide.png")
            with self.assertRaises(ValueError):
                bake(images,base/"out",(16,16))
            self.assertFalse((base/"out").exists())

    def test_packed_pages_respect_pillow_read_limit(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            assets = base / "icons"
            assets.mkdir()
            Image.new("RGBA", (1, 1), "blue").save(assets / "icon.png")
            large = bake(assets, base / "existing", (5, 4))
            with patch.object(Image, "MAX_IMAGE_PIXELS", 8):
                with self.assertRaisesRegex(ValueError, "smaller --page"):
                    bake(assets, base / "new", previous=large)
                self.assertFalse((base / "new").exists())
                with self.assertRaisesRegex(ValueError, "pixel limit"):
                    compare(base / "existing", base / "existing")
                with self.assertWarns(Image.DecompressionBombWarning):
                    edge = bake(assets, base / "edge", (4, 4))
                    self.assertEqual(read_page(base / "edge", edge, 0).size, (4, 4))
                Image.new("RGBA", (5, 4)).save(assets / "oversized.png")
                with self.assertRaisesRegex(ValueError, "pixel limit"):
                    bake(assets, base / "bad-input", (4, 4))

    def test_resize_relocation_is_reported_separately(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            for tag in ("v1", "v2"):
                (base/tag).mkdir()
                Image.new("RGBA", (2, 2), "blue").save(base/tag/"a.png")
            Image.new("RGBA", (2, 2), "red").save(base/"v1"/"b.png")
            Image.new("RGBA", (4, 2), "red").save(base/"v2"/"b.png")
            first = bake(base/"v1", base/"old", (4, 2))
            bake(base/"v2", base/"new", previous=first, move_budget=0)
            metrics = compare(base/"old", base/"new")
            self.assertEqual((metrics["moved"], metrics["anchor_moves"], metrics["resized_moves"]), (1, 0, 1))

    def test_reject_invalid_budget(self):
        for invalid in (-1, 0.5, "2", 2147483648):
            with self.assertRaises(ValueError):
                layout(8, 8, [], move_budget=invalid)

    def test_empty_update_retires_pages(self):
        with tempfile.TemporaryDirectory() as folder:
            base=Path(folder)
            (base/"v1").mkdir()
            (base/"v2").mkdir()
            Image.new("RGBA",(2,2),"red").save(base/"v1"/"a.png")
            first=bake(base/"v1",base/"old",(2,2))
            bake(base/"v2",base/"new",previous=first)
            diff=compare(base/"old",base/"new",True)
            self.assertEqual((diff["drop_pages"],diff["copy_rectangles"],diff["changed_pixels"]),([0],[],4))


if __name__ == "__main__":
    unittest.main()
