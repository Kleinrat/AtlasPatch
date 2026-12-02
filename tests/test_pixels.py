"""Verify atlas crops, real RGBA deltas, and reconstruction using reported regions."""
import sys
import tempfile
import unittest
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples"))
from make_demo import CASES, create_case
from atlaspatch import bake, compare, read_page, layout
from atlas_io import engine_session
from pixels import changed_mask, patches


class RasterChecks(unittest.TestCase):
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
