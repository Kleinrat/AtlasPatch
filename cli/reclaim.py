"""Verified deletion-only recipes, with stable physical IDs across updates."""
from collections import defaultdict
import json
import re

from PIL import Image

from atlas_io import FORMAT as ATLAS_FORMAT
from atlas_io import engine_session, new_directory, read_page, write_manifest
from delta import canonical_layout, compact_json, digest

FORMAT = "atlaspatch-reclaim/1"


def strict_json(path):
    def fields(pairs):
        obj = dict(pairs)
        if len(obj) != len(pairs):
            raise ValueError("duplicate JSON field")
        return obj

    def reject(token):
        raise ValueError(f"expected an integer, got {token!r}")

    def unsigned(token):
        if token.startswith("-"):
            raise ValueError("expected unsigned integer tokens")
        return int(token)

    try:
        return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=fields, parse_int=unsigned,
                          parse_float=reject, parse_constant=reject)
    except RecursionError as exc:
        raise ValueError("JSON nesting limit exceeded") from exc


def read_base(folder, request):
    doc = strict_json(folder / "atlas.json")
    if not isinstance(doc, dict) or doc.get("format") != ATLAS_FORMAT:
        raise ValueError("expected an atlaspatch/1 base")
    plan = doc.get("layout")
    if not isinstance(plan, dict) or type(plan.get("pages")) is not int or not 0 <= plan["pages"] <= 65536:
        raise ValueError("invalid atlas page count")
    ids = doc.get("page_ids", list(range(plan["pages"])))
    # Validate before indexing untrusted placements or decoding the images.
    request("reclaim", dict(before=plan, page_ids=ids, keep=[]))
    plan = canonical_layout(plan)
    groups = defaultdict(list)
    for p in plan["placements"]:
        groups[p["page"]].append(p)
    hashes = []
    for i in range(plan["pages"]):
        image = read_page(folder, plan, i)
        hashes.append(digest(image.tobytes()))
        for p in groups[i]:
            image.paste((0, 0, 0, 0), box(p))
        if any(high for _, high in image.getextrema()):
            raise ValueError("nonzero padding in base RGBA page")
    return plan, ids, hashes


def identity(plan, ids, hashes):
    return digest(compact_json([FORMAT, canonical_layout(plan), ids, hashes]))


def box(p):
    return p["x"], p["y"], p["x"] + p["w"], p["y"] + p["h"]


def paint(old, before, hashes, after, ids, target):
    """Immutable source pages, at most one decoded source per destination at a time."""
    previous = {p["id"]: p for p in before["placements"]}
    by_page = defaultdict(lambda: defaultdict(list))
    for p in after["placements"]:
        src = previous[p["id"]]
        by_page[p["page"]][src["page"]].append((src, p))
    results = []
    for i in range(after["pages"]):
        canvas = Image.new("RGBA", (after["width"], after["height"]))
        for src_page, placements in by_page[i].items():
            image = read_page(old, before, src_page)
            if hashes[src_page] != digest(image.tobytes()):
                raise ValueError("source pixels changed during replay")
            for src, p in placements:
                canvas.paste(image.crop(box(src)), (p["x"], p["y"]))
        results.append(digest(canvas.tobytes()))
        canvas.save(target / f"page-{i}.png")
    write_manifest(target, after, page_ids=ids)
    return identity(after, ids, results)


def transfer(request, before, ids, after, target_ids, max_staging_bytes=None):
    # Every survivor has identical dimensions and bytes by construction.
    keys = {p["id"]: p["id"] for p in before["placements"]}
    query = dict(before=before, before_ids=ids, before_keys=keys, after=after,
                 after_ids=target_ids, target_keys={p["id"]: p["id"] for p in after["placements"]})
    if max_staging_bytes is not None:
        query["max_staging_bytes"] = str(max_staging_bytes)
    plan = request("migration", query)
    return {k: int(plan[k]) for k in ("staging_bytes", "copy_bytes", "upload_bytes")}


def reclaim(old, keep_file, output, *, move_budget=0, max_moved_area=None,
            max_staging_bytes=None, pinned=(), max_trials=128, max_retries=8192):
    keep = strict_json(keep_file)
    if not isinstance(keep, list) or not all(isinstance(k, str) for k in keep):
        raise ValueError("expected a JSON array of retained sprite IDs")
    with engine_session() as request:
        before, ids, hashes = read_base(old, request)
        base = identity(before, ids, hashes)
        query = dict(before=before, page_ids=ids, keep=keep, pinned=list(pinned), move_budget=move_budget,
                     max_trials=max_trials, max_retries=max_retries)
        if max_moved_area is not None:
            query["max_moved_area"] = str(max_moved_area)
        report = request("reclaim", query)
        after = report.pop("layout")
        new_ids = report["page_ids"]
        delta = request("page-delta", dict(before=before, before_ids=ids, after=after, after_ids=new_ids))
        replay = request("replay-pages", dict(before=before, before_ids=ids, delta=delta))
        if canonical_layout(after) != canonical_layout(replay):
            raise ValueError("page recipe failed round-trip validation")
        cost = transfer(request, before, ids, after, new_ids, max_staging_bytes)
    summary = dict(report, pages=after["pages"], base=base, **cost)
    if not (delta["removed"] or delta["moves"]) and ids == new_ids:
        return dict(summary, changed=False, target=base, transfer_bytes=0)
    with new_directory(output) as tmp:
        dest = tmp / "target"
        dest.mkdir()
        target = paint(old, before, hashes, replay, new_ids, dest)
        data = compact_json(dict(format=FORMAT, base=base, target=target, delta=delta))
        (tmp / "reclaim.json").write_bytes(data)
    return dict(summary, changed=True, target=target, transfer_bytes=len(data))


def check_delta_shape(delta):
    """Even a no-op retry must be a well-formed file. Indices refer to the old generation."""
    def unsigned(n):
        return type(n) is int and 0 <= n <= 2147483647

    if (set(delta) != {"page_ids", "removed", "moves"}
            or not isinstance(delta["page_ids"], list) or not all(map(unsigned, delta["page_ids"]))):
        raise ValueError("invalid page recipe fields")
    for key, count in (("removed", 2), ("moves", 4)):
        rows = delta[key]
        if not isinstance(rows, list) or any(not isinstance(row, list) or len(row) != count
                                             or not all(map(unsigned, row)) for row in rows):
            raise ValueError("invalid page recipe tuples")


def replay_pages(old, recipe, output, *, max_staging_bytes=None):
    if max_staging_bytes is not None and not 0 <= max_staging_bytes <= 9223372036854775807:
        raise ValueError("invalid staging limit")
    doc = strict_json(recipe)
    if (not isinstance(doc, dict) or set(doc) != {"format", "base", "target", "delta"}
            or doc["format"] != FORMAT or not isinstance(doc["delta"], dict)
            or any(not isinstance(doc[k], str) or not re.fullmatch(r"[0-9a-f]{64}", doc[k])
                   for k in ("base", "target"))):
        raise ValueError("invalid page recipe envelope")
    delta = doc["delta"]
    check_delta_shape(delta)
    with engine_session() as request:
        before, ids, hashes = read_base(old, request)
        base = identity(before, ids, hashes)
        if base == doc["target"]:
            if delta["page_ids"] != ids:
                raise ValueError("recipe page table does not match current target")
            # The base indexes used in the recipe no longer apply. Check the
            # target identity and do not execute the old commands a second time.
            return dict(changed=False, target=base, pages=before["pages"], page_ids=ids,
                        staging_bytes=0, copy_bytes=0, upload_bytes=0)
        if base != doc["base"]:
            raise ValueError("base pixels, layout or page table do not match")
        after = request("replay-pages", dict(before=before, before_ids=ids, delta=delta))
        cost = transfer(request, before, ids, after, delta["page_ids"], max_staging_bytes)
    with new_directory(output) as tmp:
        target = paint(old, before, hashes, after, delta["page_ids"], tmp)
        if target != doc["target"]:
            raise ValueError("replayed page digest mismatch")
    return dict(changed=True, target=target, pages=after["pages"], page_ids=delta["page_ids"], **cost)
