"""Replay a delivery fleet with real pygame-ce sprites, without opening a window."""
import argparse
from contextlib import nullcontext
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

os.environ.setdefault("PYGAME_HIDE_SUPPORT_PROMPT", "1")
import pygame as pg
from sprite_atlas import SpriteAtlas

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "cli"))
from atlas_io import engine_session, new_directory

FRAME, PAGE, TILE = (432, 272), (96, 64), (32, 32)
CELL_BYTES = 32 * 32 * 4
SELECTED = "van-00"


def check(ok, message):
    if not ok:
        raise AssertionError(message)


def rgba(surface):
    return pg.image.tobytes(surface, "RGBA")


def icon(n, priority=False):
    tile = pg.Surface(TILE, pg.SRCALPHA)
    tile.fill((7, n, 55, 0))
    color = (255, 86, 92) if priority else (60 + n * 7, 206 - n * 4, 239 - n * 3)
    pg.draw.ellipse(tile, (4, 11, 26, 111), (1, 18, 31, 11))
    for x in (6, 23):
        pg.draw.circle(tile, "#0d1426", (x, 22), 4)
        pg.draw.circle(tile, "#dce6ef", (x, 22), 2)
    pg.draw.rect(tile, color, (1, 6, 18, 15), border_radius=3)
    pg.draw.polygon(tile, "#f9d36f", [(20, 10), (26, 10), (30, 16), (30, 21), (20, 21)])
    pg.draw.polygon(tile, "#254059", [(22, 12), (25, 12), (28, 16), (22, 16)])
    pg.draw.rect(tile, "#fff5cd", (28, 18, 3, 2))
    pg.draw.line(tile, "#f2f5ff", (4, 12), (15, 12), 2)
    pg.draw.line(tile, "#f2f5ff", (4, 16), (8 + n % 8, 16))
    return tile


def road():
    surface = pg.Surface(FRAME, pg.SRCALPHA)
    surface.fill("#19394a")
    pg.draw.rect(surface, "#28384e", (0, 10, FRAME[0], 252))
    for y in range(10, 263, 42):
        for x in range(6, FRAME[0], 24):
            color = "#f9d36f" if y in (10, 262) else "#536579"
            pg.draw.rect(surface, color, (x, y, 12, 2))
    return surface


def position(n, tick):
    return ((18 + 77 * (n // 6) + tick * (1 + n % 3)) % 400, 15 + (n % 6) * 42)


class Van(pg.sprite.Sprite):
    def __init__(self, atlas, key, tick):
        super().__init__()
        self.atlas, self.key, self.n = atlas, key, int(key[-2:])
        self.rect = pg.Rect(position(self.n, tick), TILE)

    @property
    def image(self):
        return self.atlas[self.key]

    def update(self):
        self.rect.x = (self.rect.x + 1 + self.n % 3) % 400


def render(group, originals, background, tick):
    actual, direct = background.copy(), background.copy()
    group.draw(actual)
    # No atlas, placements, sprite objects or group traversal in the reference path.
    for key in sorted(originals):
        direct.blit(originals[key], position(int(key[-2:]), tick))
    check(rgba(actual) == rgba(direct), f"full frame differs at tick {tick}")
    return actual


def check_failure(bank, send, keep, failure):
    old_pages = list(bank.pages)
    old_data = list(map(rgba, old_pages))
    old_image = bank[SELECTED]

    def faulty(command, request):
        answer = send(command, request)
        if command == "migration" and failure != "max_staging_bytes":
            # Alter a real step after planning. The active pages must stay read-only.
            step = next(item for item in answer["steps"] if item["source"] == 1)
            if failure == "pixel mismatch":
                step["sx"] = 32
            else:
                step["page"] = 0
        return answer

    bank.request = faulty
    try:
        bank.refresh(keep, pinned=["van-13"], move_budget=2,
                     max_staging_bytes=24575 if failure == "max_staging_bytes" else None)
    except ValueError as error:
        check(failure in str(error), str(error))
        reason = str(error)
    else:
        raise AssertionError("bad transfer was accepted")
    finally:
        bank.request = send
    check(old_pages == bank.pages and old_data == list(map(rgba, bank.pages)), "active pages changed")
    check(bank[SELECTED] is old_image and bank.ids == [100, 101, 102, 103], "active view changed")
    return reason


def check_surface_format(send):
    bank = SpriteAtlas(send, TILE, TILE)
    src = pg.Surface(TILE, pg.SRCALPHA, 32)
    src.fill((231, 13, 114, 128))
    bank.refresh({"test": src})
    view = bank["test"]
    old = rgba(view)
    direct = pg.Surface(TILE, pg.SRCALPHA, 32)
    direct.fill((5, 64, 232, 128))
    actual = direct.copy()
    direct.blit(src, (0, 0))
    actual.blit(view, (0, 0))
    check(rgba(actual) == rgba(direct), "alpha rounding differs")
    white = pg.Surface(TILE, pg.SRCALPHA, 16)
    white.fill("white")
    try:
        bank.refresh({"test": white})
    except ValueError as error:
        check("RGBA8" in str(error), str(error))
    else:
        raise AssertionError("lossy 16-bit surface accepted")
    check(view is bank["test"] and old == rgba(view), "format error changed existing tile")
    check(bank.refresh({"test": src})["calls"] == 0, "format error changed existing content")


def replay(send, output):
    bank, baseline = SpriteAtlas(send, PAGE, TILE), SpriteAtlas(send, PAGE, TILE)
    group, background = pg.sprite.LayeredUpdates(), road()
    fleet = {f"van-{n:02d}": icon(n) for n in range(24)}
    keep = {f"van-{n:02d}": fleet[f"van-{n:02d}"] for n in [0, 6, *range(12, 22)]}
    hot = dict(keep)
    del hot["van-21"]
    hot[SELECTED], hot["van-24"] = icon(0, priority=True), icon(24)
    hidden = dict(hot)
    hidden["van-06"] = hot["van-06"].copy()
    hidden["van-06"].set_at((0, 0), (255, 22, 8, 0))
    expand = {**hidden, "van-25": icon(25)}
    # Expected counts in units of one 32x32 RGBA tile.
    cases = [
        ("load", fleet, 0, 24), ("filter", keep, 6, 0), ("dispatch", hot, 4, 2),
        ("repeat", hot, 0, 0), ("hidden-rgb", hidden, 5, 1), ("expand", expand, 0, 1),
    ]
    records, failures, tick = [], [], 0
    selected = None
    for name, images, copies, uploads in cases:
        before = {van.key: van for van in group}
        options = dict(pinned=["van-13"] if before else [], move_budget=2)
        receipt = bank.refresh(images, **options)
        control = baseline.refresh(images, allow_copy=False, **options)
        grid = receipt.pop("grid")
        check(list(map(rgba, baseline.pages)) == list(map(rgba, bank.pages)), "no-copy control differs")
        check(receipt["copy_bytes"] == copies * CELL_BYTES and receipt["upload_bytes"] == uploads * CELL_BYTES,
              f"unexpected transfer at {name}")
        check(control["copy_bytes"] == 0 and control["upload_bytes"] == (copies + uploads) * CELL_BYTES,
              "no-copy baseline accounting")
        if name == "load":
            pinned_page, pinned_offset = bank["van-13"].get_parent(), bank["van-13"].get_offset()
        if name == "filter":
            check(bank.ids == [102, 103] and grid["moved"] == ["van-00", "van-06"], "physical mapping")
            check(receipt["reused"] == 1 and grid["logical_changes"] == 12, "logical mapping")
        check(bank["van-13"].get_parent() is pinned_page and bank["van-13"].get_offset() == pinned_offset,
              "pinned sprite moved or untouched page replaced")
        if name == "repeat":
            check(receipt["calls"] == receipt["staging_bytes"] == 0, "duplicate writes")
        if name == "expand":
            check(bank.ids == [102, 103, 104], "retired ID returned")

        for key in grid["removed"]:
            before[key].kill()
        for key in grid["added"]:
            group.add(Van(bank, key, tick), layer=int(key[-2:]))
        active = {van.key: van for van in group}
        check(active.keys() == images.keys() == bank.views.keys(), "wrong live IDs")
        for key, van in active.items():
            check(van is before.get(key, van) and van.rect.topleft == position(van.n, tick), "sprite reset")
            check(van.image.get_parent() in bank.pages and rgba(van.image) == rgba(images[key]), "wrong tile")
        if selected is None:
            selected = group.get_sprites_at(active[SELECTED].rect.center)[-1]
        check(active[SELECTED] is selected and selected in group.get_sprites_at(selected.rect.center), "lost selection")
        frame = render(group, images, background, tick)
        digest = sha256(rgba(frame)).hexdigest()
        if name in ("repeat", "hidden-rgb"):
            check(digest == records[-1]["frame_sha256"], "unexpected visible change")
        if output:
            pg.image.save(frame, str(output / f"{name}.png"))
        records.append(dict(phase=name, tick=tick, sprites=len(group), page_ids=bank.ids, moved=grid["moved"],
                            **receipt, no_copy_upload_bytes=control["upload_bytes"], frame_sha256=digest))
        if name == "load":
            for failure in ["max_staging_bytes", "pixel mismatch", "reused atlas page"]:
                failures.append(check_failure(bank, send, keep, failure))
                check(rgba(render(group, fleet, background, tick)) == rgba(frame), "rollback frame differs")
        if name in ("load", "filter", "expand"):
            for _ in range(8):
                tick += 1
                group.update()
                render(group, images, background, tick)
    return dict(phases=records, rollbacks=failures, compared_frames=len(cases) + tick + len(failures))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--frames", type=Path, help="write the six checked PNGs into a new directory")
    args = parser.parse_args()
    check(getattr(pg, "IS_CE", False), "install pygame-ce, which shares its import name with pygame")
    with (new_directory(args.frames) if args.frames else nullcontext()) as output:
        with engine_session() as request:
            check_surface_format(request)
            result = replay(request, output)
    print(json.dumps(dict(pygame_ce=pg.version.ver, sdl=pg.get_sdl_version(), frame=FRAME, **result), indent=2))
