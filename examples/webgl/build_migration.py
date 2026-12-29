"""Bundle the WebGL 2 migration example with a trusted AtlasPatch engine."""
import argparse
import base64
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "studio"))
from build import escape_js, checked_engine


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--atlaspatch", type=Path, default=ROOT)
    parser.add_argument("--output", type=Path, default=ROOT / "out/AtlasPatch-Migration.html")
    parser.add_argument("--candidate", action="store_true")
    args = parser.parse_args()
    engine = checked_engine(parser, args.atlaspatch)
    if not all(name in engine for name in (b"reclaim_json", b"migration_json")):
        parser.error("Rebuild the engine with scripts/build.sh before bundling the migration example.")
    version = re.search(r'^version\s*=\s*"(\d+\.\d+\.\d+)"$', (ROOT / "moon.mod").read_text("utf-8"), re.M)
    if version is None:
        parser.error("Expected a semantic version in moon.mod")
    label = version[1] + (" · 本地候选" if args.candidate else "")
    scripts = ["renderer.mjs", "migration.mjs", "migration-scene.mjs", "migration-compare.mjs", "migration-app.mjs"]
    source = "\n".join((HERE / name).read_text("utf-8") for name in scripts)
    embedded = 'const EMBEDDED_ENGINE="' + base64.b64encode(engine).decode("ascii") + '";\n'
    notices = "\n".join(p.name + "\n" + p.read_text("utf-8")
                        for p in [ROOT / "LICENSE", *sorted((ROOT / "licenses").glob("*"))])
    html = (HERE / "migration.template.html").read_text("utf-8")
    html = html.replace("<!--VERSION-->", label).replace("/*APP*/", embedded + escape_js(source))
    html = html.replace("<!--NOTICES-->", escape_js(notices))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(html.encode("utf-8"))
    print(f"{args.output} ({args.output.stat().st_size} bytes)")


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    main()
