"""Real Three.js materials sampling AtlasPatch textures on a shared WebGL 2 context."""
import argparse
from pathlib import Path

from webgl_migration import run

ROOT = Path(__file__).resolve().parents[1]

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chrome", type=Path)
    parser.add_argument("--three", type=Path, default=ROOT / "examples/three/node_modules/three")
    args = parser.parse_args()
    fixture = Path(__file__).with_suffix(".html")
    modules = {}
    for name in ("examples/three/atlas.mjs", "examples/webgl/migration.mjs",
                 "examples/webgl/migration-scene.mjs", "cli/engine.mjs"):
        modules["/" + name] = (ROOT / name).read_bytes()
    for name in ("three.module.js", "three.core.js"):
        modules["/" + name] = (args.three / "build" / name).read_bytes()
    run(args.chrome.resolve(), fixture, fixture.read_bytes(), modules=modules)
