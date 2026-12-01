"""Convert changed pixels to non-overlapping update rectangles on a tile grid."""
from PIL import ImageChops


def changed_mask(left, right):
    bands = ImageChops.difference(left, right).split()
    mask = bands[0]
    for band in bands[1:]:
        mask = ImageChops.lighter(mask, band)
    return mask.point(lambda v: 255 if v else 0)


def patches(mask, tile=16, *, bounds=None):
    """Merge adjacent dirty tiles into runs, then extend equal runs vertically."""
    width, height = mask.size
    if tile < 1:
        raise ValueError("tile must be positive")
    if bounds is None:
        bounds = mask.getbbox()
        if bounds is None:
            return []
    left, top, right, bottom = bounds
    active = {}
    done = []
    for y in range(top // tile * tile, bottom, tile):
        y1 = min(y + tile, height)
        runs = []
        for x in range(left // tile * tile, right, tile):
            x1 = min(x + tile, width)
            if mask.crop((x, y, x1, y1)).getbbox() is None:
                continue
            if runs and runs[-1][1] == x:
                runs[-1] = (runs[-1][0], x1)
            else:
                runs.append((x, x1))
        extended = {}
        for x, x1 in runs:
            old = active.pop((x, x1), None)
            extended[x, x1] = (x, old[1] if old else y, x1, y1)
        done.extend(active.values())
        active = extended
    return sorted(done + list(active.values()), key=lambda box: (box[1], box[0]))
