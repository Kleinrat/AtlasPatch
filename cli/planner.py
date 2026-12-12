"""Measure distinct layouts using the same encoder and delivery rules as pack/deliver."""
from pathlib import Path
import os
import shutil
from tempfile import TemporaryDirectory

from atlas_io import engine_session, get_assets, load_manifest, new_directory, render_layout
from delta import canonical_layout, compact_json, deliver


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


def plan_update(old, assets, strategy, max_budget, explicit, caps, output):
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
        for budget in budgets:
            report = request("report", dict(request_body, move_budget=budget))
            plan = report["layout"]
            key = compact_json(canonical_layout(plan))
            if key in seen:
                seen[key]["budgets"].append(budget)
                continue
            candidate_id = f"budget-{budget}"
            baked = Path(tmp) / candidate_id
            render_layout(plan, files, baked)
            transfer = deliver(old, baked)
            if candidates and transfer["base"] != candidates[0]["base"]:
                raise ValueError("base atlas changed during planning")
            candidate = dict(id=candidate_id, budgets=[budget], pages=plan["pages"],
                             anchor_moves=report["anchor_moves"], moved_area=int(report["moved_area"]),
                             transfer_bytes=transfer["bytes"], mode=transfer["mode"],
                             patch_bytes=transfer["patch_bytes"], full_bytes=transfer["full_bytes"],
                             base=transfer["base"], target=transfer["target"])
            seen[key] = candidate
            candidates.append(candidate)
            if output is None:
                shutil.rmtree(baked)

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
