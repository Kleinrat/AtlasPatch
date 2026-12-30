"""Exercise the standalone editor using the repository's isolated WebGL runner."""
import argparse
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "tests"))
from webgl_migration import run

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chrome", type=Path)
    parser.add_argument("artifact", type=Path, nargs="?", default=ROOT / "out/AtlasPatch-Harbor.html")
    args = parser.parse_args()
    run(args.chrome.resolve(), args.artifact.resolve(), (HERE / "test.html").read_bytes())
