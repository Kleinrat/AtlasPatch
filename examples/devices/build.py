"""Bundle the local engine, WebGL 2 consumer and original cargo art for offline testing."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WEBGL = HERE.parent / "webgl"
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "studio"))
from build import checked_engine, escape_js


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "out/AtlasPatch-Devices.html")
    args = parser.parse_args()
    engine = checked_engine(parser, ROOT)
    if not all(name in engine for name in (b"reclaim_json", b"migration_json")):
        parser.error("Rebuild the local engine with sh scripts/build.sh")
    version = re.search(r'^version\s*=\s*"(\d+\.\d+\.\d+)"$', (ROOT / "moon.mod").read_text("utf-8"), re.M)
    if not version:
        parser.error("Expected a semantic version in moon.mod")
    modules = [WEBGL / name for name in ("renderer.mjs", "migration.mjs", "migration-scene.mjs")]
    scripts = [p.read_bytes() for p in [*modules, HERE / "app.mjs"]]
    template = (HERE / "index.template.html").read_bytes()
    build = dict(version=version[1], engineSha256=hashlib.sha256(engine).hexdigest(),
                 sourceSha256=hashlib.sha256(b"".join(scripts) + template).hexdigest())
    code = "const BUILD=" + json.dumps(build) + ";\n"
    code += 'const ENGINE="' + base64.b64encode(engine).decode("ascii") + '";\n'
    code += b"\n".join(scripts).decode("utf-8")
    notices = "\n".join(p.name + "\n" + p.read_text("utf-8")
                        for p in [ROOT / "LICENSE", *sorted((ROOT / "licenses").glob("*"))])
    html = template.decode("utf-8").replace("<!--VERSION-->", version[1])
    html = html.replace("<!--NOTICES-->", escape_js(notices)).replace("/*APP*/", escape_js(code))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(html.encode("utf-8"))
    print(f"{args.output} ({args.output.stat().st_size} bytes)")


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    main()
