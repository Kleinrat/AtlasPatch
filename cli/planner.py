"""Measure distinct layouts using the same encoder and delivery rules as pack/deliver."""
from pathlib import Path
import os
import shutil
from tempfile import TemporaryDirectory

from atlas_io import engine_session, get_assets, load_manifest, new_directory, read_page, read_rgba, render_layout
from delta import canonical_layout, compact_json, deliver, digest


def movement_budgets(max_budget, explicit):
    if explicit is None:
        maximum = 4 if max_budget is None else max_budget
        if not 0 <= maximum <= 64:
            raise ValueError("--max-budget must be in 0..64; use --budgets for sparse higher values")
        return list(range(maximum + 1))
    try:
        values = sorted({int(value) for value in explicit.split(",")})
    except ValueError as exc:
        raise ValueError("--budgets expects a comma-separated list of integers") from exc
    if values[0] < 0 or values[-1] > 2**31 - 1 or len(values) > 65:
        raise ValueError("--budgets accepts up to 65 distinct nonnegative Int32 values")
    return values


def content_keys(old, previous, plans, files, exchange):
    """Hash just the slots and inputs that can participate in a content match."""
    prior = {p["id"]: p for p in previous["placements"]}
    loose = {}
    for plan, _, _ in plans:
        for p in plan["placements"]:
            q = prior.get(p["id"])
            if exchange or q is None or any(p[k] != q[k] for k in ("page", "x", "y", "w", "h")):
                loose[p["id"]] = (p["w"], p["h"])
    if not loose:
        return {}, {}
    wanted = set(loose.values())
    kept = set(files) - loose.keys()
    by_page = {}
    sizes = set()
    for name, p in prior.items():
        size = (p["w"], p["h"])
        if name not in kept and size in wanted:
            sizes.add(size)
            by_page.setdefault(p["page"], []).append(p)
    before_keys, target_keys = {}, {}
    for index, items in by_page.items():
        page = read_page(old, previous, index)
        for p in items:
            x, y = p["x"], p["y"]
            image = page.crop((x, y, x + p["w"], y + p["h"]))
            before_keys[p["id"]] = digest(image.tobytes())
    for name, size in loose.items():
        if size in sizes:
            with files[name].open("rb") as stream:
                target_keys[name] = digest(read_rgba(stream, size).tobytes())
    return before_keys, target_keys


def plan_update(old, assets, strategy, max_budget, explicit, caps, output, *,
                explore=False, include_layouts=False):
    budgets = movement_budgets(max_budget, explicit)
    for key, value in caps.items():
        maximum = 2**31 - 1 if key in ("max_pages", "max_anchor_moves") else 2**63 - 1
        if not 0 <= value <= maximum:
            raise ValueError(f"{key} must be in 0..{maximum}")
    old, assets = old.resolve(), assets.resolve()
    if output is not None:
        output = output.parent.resolve() / output.name
        if os.path.lexists(output):
            raise ValueError(f"output already exists: {output}")
        if any(p in output.parents for p in (assets, old)):
            raise ValueError("output must be outside the asset and base atlas folders")
    previous = load_manifest(old)
    sizes, files = get_assets(assets)
    request_body = dict(width=previous["width"], height=previous["height"], previous=previous, sprites=sizes)
    candidates = []
    seen = {}
    with TemporaryDirectory(prefix="atlaspatch-plan-") as tmp, engine_session() as request:
        def measure(report, candidate_id, tested):
            plan = report["layout"]
            key = compact_json(canonical_layout(plan))
            if key in seen:
                found = seen[key]
                found["budgets"] = sorted(set(found["budgets"]).union(tested))
                return None
            baked = Path(tmp) / candidate_id
            render_layout(plan, files, baked)
            transfer = deliver(old, baked, request=request)
            if candidates and transfer["base"] != candidates[0]["base"]:
                raise ValueError("base atlas changed during planning")
            candidate = dict(id=candidate_id, budgets=list(tested), pages=plan["pages"],
                             anchor_moves=report["anchor_moves"], moved_area=int(report["moved_area"]),
                             transfer_bytes=transfer["bytes"], mode=transfer["mode"],
                             patch_bytes=transfer["patch_bytes"], full_bytes=transfer["full_bytes"],
                             base=transfer["base"], target=transfer["target"])
            if include_layouts:
                candidate["layout"] = plan
            seen[key] = candidate
            candidates.append(candidate)
            if output is None:
                shutil.rmtree(baked)
            return candidate

        # Measure the ordinary pack results first. IDs and ordering are stable
        # even when an alternative duplicates a later budget's regular plan.
        seeds = []
        for budget in budgets:
            report = request("report", dict(request_body, move_budget=budget))
            candidate = measure(report, f"budget-{budget}", [budget])
            if explore and candidate is not None:
                seeds.append((report["layout"], candidate))
        if explore:
            # Copy the budget lists before merging variants from other seeds.
            plans = [(plan, tuple(c["budgets"]), c["anchor_moves"]) for plan, c in seeds]
            cap = caps.get("max_anchor_moves", budgets[-1])
            exchange = any(min(cap, tested[-1]) - moves >= 2 for _, tested, moves in plans)
            before_keys, target_keys = content_keys(old, previous, plans, files, exchange)
            edits = sum(before_keys.get(name) != key for name, key in target_keys.items()
                        if name in before_keys)
            for plan, tested, moves in plans:
                # A cycle costs at least two *additional* moves. Equal credit
                # yields identical alternatives, so share the MoonBit request.
                groups = {}
                for budget in tested:
                    spare = min(edits, min(cap, budget) - moves)
                    groups.setdefault(spare if spare >= 2 else 0, []).append(budget)
                for spare, group in groups.items():
                    trials = request("variants", dict(before=previous, after=plan, extra_moves=spare,
                                                      before_keys=before_keys, target_keys=target_keys))
                    for trial in trials:
                        measure(trial, f"variant-{group[0]}-{trial['strategy']}", group)
        # Int64 values travel through Node as decimal strings, including limits.
        costs = [dict(id=c["id"], pages=c["pages"], anchor_moves=c["anchor_moves"],
                      moved_area=str(c["moved_area"]), transfer_bytes=str(c["transfer_bytes"])) for c in candidates]
        limits = {key: str(value) if key in ("max_moved_area", "max_transfer_bytes") else value
                  for key, value in caps.items()}
        decision = request("decision", dict(strategy=strategy, candidates=costs, **limits))
        selected = decision["selected"]
        if selected is not None and output is not None:
            with new_directory(output) as staged:
                for entry in (Path(tmp) / selected).iterdir():
                    shutil.copyfile(entry, staged / entry.name)
    return dict(strategy=strategy, budgets=budgets, limits=caps, candidates=candidates, **decision)
