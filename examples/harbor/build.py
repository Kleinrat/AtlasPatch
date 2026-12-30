"""Build a self-contained map editor from the verified local JS engine."""
import argparse
import base64
import html
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "studio"))
from build import checked_engine, escape_js


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "out/AtlasPatch-Harbor.html")
    parser.add_argument("--atlaspatch", type=Path, default=ROOT)
    args = parser.parse_args()
    engine = checked_engine(parser, args.atlaspatch)
    if not all(name in engine for name in (b"refresh_grid_json", b"migration_json")):
        parser.error("Engine lacks refresh-grid or migration")
    lib = HERE.parent / "webgl"
    files = [lib / "renderer.mjs", lib / "migration.mjs", HERE / "tiles.mjs",
             HERE / "map.mjs", HERE / "editor.mjs"]
    code = '\n'.join(p.read_text("utf-8") for p in files)
    embedded = 'const EMBEDDED_ENGINE="' + base64.b64encode(engine).decode("ascii") + '";\n'
    notices = "\n".join(p.name + "\n" + p.read_text("utf-8")
                        for p in [ROOT / "LICENSE", *sorted((ROOT / "licenses").glob("*"))])
    page = (HERE / "index.html").read_text("utf-8").replace("<!--NOTICES-->", html.escape(notices))
    page = page.replace("/*APP*/", embedded + escape_js(code))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(page.encode("utf-8"))
    print(args.output)


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    main()
