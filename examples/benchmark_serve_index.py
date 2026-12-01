"""Replay a simulated category removal on the real serve-index icon directory."""
import argparse
import json
from pathlib import Path
from shutil import copy2
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "cli"))
from atlaspatch import bake, compare
from atlas_io import load_manifest, read_page
from delta import apply_patch, canonical_layout, deliver, digest, identity


def verify_delivery(old_dir, target, work):
    output = work / "delivery"
    result = deliver(old_dir, target, output)
    restored = work / "restored"
    if result["mode"] == "skip":
        if output.exists() or result["bytes"] != 0 or result["artifact"] is not None:
            raise ValueError("unchanged delivery unexpectedly produced output")
        restored = old_dir
    else:
        payload = output / result["artifact"]
        selected_bytes = result["bytes"]
        smaller_bytes = min(result["patch_bytes"], result["full_bytes"])
        if payload.stat().st_size != selected_bytes or selected_bytes != smaller_bytes:
            raise ValueError("selected transfer size differs from its measured size")
        if result["mode"] == "patch":
            apply_patch(old_dir, payload, restored)
        elif result["mode"] == "full":
            with ZipFile(payload) as archive:
                archive.extractall(restored)  # Archive created above, in this run.
        else:
            raise ValueError(f"unknown delivery mode: {result['mode']}")

    expected, actual = load_manifest(target), load_manifest(restored)
    if canonical_layout(expected) != canonical_layout(actual):
        raise ValueError("delivered layout differs from target")
    page_hashes = []
    for i in range(actual["pages"]):
        page = read_page(restored, actual, i).tobytes()
        if page != read_page(target, expected, i).tobytes():
            raise ValueError(f"delivered RGBA differs on page {i}")
        page_hashes.append(digest(page))
    if identity(actual, page_hashes) != result["target"]:
        raise ValueError("delivered layout and pixels differ from the advertised target digest")
    return {**result, "verified": True}


def benchmark(module):
    version = json.loads((module / "package.json").read_text(encoding="utf-8"))["version"]
    icons = module / "public" / "icons"
    with TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "remaining").mkdir()
        inputs = sorted(icons.glob("*.png"))
        kept = [p for p in inputs if not p.name.startswith("page_white_")]
        if not kept or len(kept) == len(inputs):
            raise ValueError("expected serve-index public/icons with page_white_* PNGs")
        for path in kept:
            copy2(path, root / "remaining" / path.name)
        old = bake(icons, root / "old", (64, 64))
        policies = {}
        for label, previous, budget in (("stable", old, 0), ("budget1", old, 1),
                                       ("budget2", old, 2), ("rebuild", None, 0)):
            target = root / label
            bake(root / "remaining", target, (64, 64), previous, move_budget=budget)
            metrics = compare(root / "old", target)
            policies[label] = {k: metrics[k] for k in ("pages", "moved", "changed_pixels")}
            if label in ("stable", "budget2"):
                policies[label]["delivery"] = verify_delivery(root / "old", target, root / f"verify-{label}")
        return dict(package="serve-index", version=version, source_icons=len(inputs),
                    retained=len(kept), original_pages=old["pages"], policies=policies)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("module", type=Path, help="local unpacked serve-index npm package")
    print(json.dumps(benchmark(parser.parse_args().module), indent=2))
