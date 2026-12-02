"""Convert changed pixels to non-overlapping update rectangles on a tile grid."""
from PIL import ImageChops
from atlas_io import engine_request


def changed_mask(left, right):
    bands = ImageChops.difference(left, right).split()
    mask = bands[0]
    for band in bands[1:]:
        mask = ImageChops.lighter(mask, band)
    return mask.point(lambda v: 255 if v else 0)


def patches(mask, tile=16, *, bounds=None, request=engine_request):
    """Identify dirty tile runs; let MoonBit merge and clip their rectangles."""
    width, height = mask.size
    if tile < 1:
        raise ValueError("tile must be positive")
    if bounds is None:
        bounds = mask.getbbox()
        if bounds is None:
            return []
    left, top, right, bottom = bounds
    runs = []
    for row in range(top // tile, (bottom - 1) // tile + 1):
        y = row * tile
        y1 = min(y + tile, height)
        start = None
        for col in range(left // tile, (right - 1) // tile + 1):
            x = col * tile
            dirty = mask.crop((x, y, min(x + tile, width), y1)).getbbox() is not None
            if dirty and start is None:
                start = col
            elif not dirty and start is not None:
                runs.append(dict(row=row, start=start, end=col))
                start = None
        if start is not None:
            runs.append(dict(row=row, start=start, end=col + 1))
    result = request("regions", dict(width=width, height=height, tile=tile, runs=runs))
    return [(r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]) for r in result]
