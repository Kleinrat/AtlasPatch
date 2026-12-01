"""Replay a simulated category removal on the real serve-index icon directory."""
import argparse
import json
from pathlib import Path
from shutil import copy2
import sys
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "cli"))
from atlaspatch import bake, compare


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
        return dict(package="serve-index", version=version, source_icons=len(inputs),
                    retained=len(kept), original_pages=old["pages"], policies=policies)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("module", type=Path, help="local unpacked serve-index npm package")
    print(json.dumps(benchmark(parser.parse_args().module), indent=2))
