"""Synchronous, equal-cell AtlasPatch consumer for pygame-ce."""
from copy import deepcopy
from hashlib import sha256

from PIL import Image
import pygame as pg


def _page(size, data=None):
    # Migration copies raw RGBA, including the RGB of fully transparent pixels.
    # Match native Surface masks so SDL uses the same alpha rounding as
    # a direct sprite draw, including on a translucent destination.
    surface = pg.Surface(size, pg.SRCALPHA, 32)
    if data is not None:
        surface = pg.image.frombuffer(data, size, "RGBA").convert(surface)
    surface.set_alpha(None)
    return surface


class SpriteAtlas:
    """Use between frames. Treat returned subsurfaces as read-only until the next refresh."""

    def __init__(self, request, page_size, cell_size):
        width, height = page_size
        w, h = cell_size
        if not (0 < w <= width <= 16384 and 0 < h <= height <= 16384):
            raise ValueError("cell must fit on a valid page")
        self.request = request
        self.size = page_size
        self.cell = cell_size
        self.capacity = (width // w) * (height // h)
        self.layout = dict(width=width, height=height, pages=0, placements=[])
        self.ids = []
        self.next_id = 100
        self.pages = []
        self.keys = {}
        self.views = {}

    def __getitem__(self, key):
        return self.views[key]

    def refresh(self, images, *, pinned=(), move_budget=0, max_staging_bytes=None, allow_copy=True):
        """Replace the complete ID -> Surface set. A failed refresh keeps the old generation."""
        pixels = {}
        for key, image in images.items():
            if not isinstance(key, str) or image.get_size() != self.cell:
                raise ValueError("expected string IDs and equal-sized surfaces")
            if image.get_colorkey() is not None or image.get_alpha() != 255 or not image.get_masks()[3]:
                raise ValueError("expected per-pixel alpha without a color key or surface opacity")
            if image.get_bitsize() != 32 or image.get_losses() != (0, 0, 0, 0):
                raise ValueError("expected a 32-bit RGBA8 surface")
            pixels[key] = pg.image.tobytes(image, "RGBA")
        keys = {key: sha256(data).hexdigest() for key, data in pixels.items()}
        required = (len(keys) + self.capacity - 1) // self.capacity
        fresh = range(self.next_id, self.next_id + max(0, required - len(self.pages)))
        grid = self.request("refresh-grid", dict(
            before=self.layout, page_ids=self.ids, desired=list(keys), fresh_ids=list(fresh),
            pinned=list(pinned), move_budget=move_budget, cell_width=self.cell[0], cell_height=self.cell[1],
        ))
        layout, ids = grid["layout"], grid["page_ids"]
        options = {} if max_staging_bytes is None else {"max_staging_bytes": str(max_staging_bytes)}
        plan = self.request("migration", dict(
            before=self.layout, before_ids=self.ids, before_keys=self.keys,
            after=layout, after_ids=ids, target_keys=keys, allow_copy=allow_copy, **options,
        ))

        # Independent full rebuild for validation. Only upload steps read from it.
        reference = [Image.new("RGBA", self.size) for _ in ids]
        for p in layout["placements"]:
            tile = Image.frombytes("RGBA", self.cell, pixels[p["id"]])
            reference[p["page"]].paste(tile, (p["x"], p["y"]))
        pages, counts = self._execute(plan, reference)
        views = {}
        for p in layout["placements"]:
            view = pages[p["page"]].subsurface((p["x"], p["y"], p["w"], p["h"]))
            view.set_alpha(255)  # Enable per-pixel blending for sprite draws only.
            views[p["id"]] = view

        receipt = dict(grid=deepcopy(grid), **counts)
        self.layout, self.ids, self.pages = layout, ids, pages
        self.keys, self.views, self.next_id = keys, views, fresh.stop
        return receipt

    def _execute(self, plan, reference):
        size_bytes = self.size[0] * self.size[1] * 4
        pages, writable, uploads = [], set(), {}
        for i, page in enumerate(plan["pages"]):
            if page["reuse"] == -1:
                pages.append(_page(self.size))
                writable.add(i)
            else:
                pages.append(self.pages[page["reuse"]])
        counts = dict(copy_bytes=0, upload_bytes=0, staging_bytes=len(writable) * size_bytes)
        calls = 0
        for step in plan["steps"]:
            i, kind = step["page"], step["kind"]
            if i not in writable:
                raise ValueError("cannot write a reused atlas page")
            if kind == "upload":
                if i not in uploads:
                    uploads[i] = _page(self.size, reference[i].tobytes())
                source = uploads[i]
            elif kind == "copy":
                source = self.pages[step["source"]]
            else:
                raise ValueError("unknown migration operation")
            dest = pg.Rect(step["x"], step["y"], step["w"], step["h"])
            result = pages[i].blit(source, dest, (step["sx"], step["sy"], *dest.size))
            if result != dest:
                raise ValueError("clipped atlas transfer")
            calls += 1
            counts[kind + "_bytes"] += result.w * result.h * 4
        if len(pages) != len(reference) or any(int(plan[k]) != v for k, v in counts.items()):
            raise ValueError("migration accounting mismatch")
        for i, page in enumerate(pages):
            if pg.image.tobytes(page, "RGBA") != reference[i].tobytes():
                raise ValueError(f"atlas pixel mismatch on page {i}")
        return pages, dict(**counts, calls=calls, reused=len(pages) - len(writable))
