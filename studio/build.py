"""Build a fully offline single-file viewer, optionally embedding a trusted local MoonBit build."""
import argparse
import base64
from pathlib import Path
import re
import sys
import zipfile

ROOT = Path(__file__).resolve().parent

def read_engine(path):
    if path is None:
        return b""
    if path.is_dir():
        return (path / "cli" / "engine.mjs").read_bytes()
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as archive:
            names = [n for n in archive.namelist() if (n == "cli/engine.mjs" or n.endswith("/cli/engine.mjs"))
                     and "__MACOSX/" not in n]
            if len(names) != 1:
                raise ValueError("Expected one cli/engine.mjs in the source ZIP")
            return archive.read(names[0])
    return path.read_bytes()

def checked_engine(parser, path):
    try:
        return read_engine(path)
    except (OSError, ValueError, zipfile.BadZipFile) as error:
        parser.error(f"Cannot read AtlasPatch engine from {path}: {error}")


def escape_js(script):
    return re.sub(r"</script", lambda m: r"<\/script", script, flags=re.IGNORECASE)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--atlaspatch", type=Path, default=ROOT.parent, help="trusted AtlasPatch directory, source ZIP or bundled engine.mjs")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--arcade", action="store_true", help="build the WebGL2 downstream example")
    parser.add_argument("--candidate", action="store_true", help="mark this build as a local preview")
    args = parser.parse_args()
    if args.output is None:
        args.output = ROOT / ("AtlasPatch-Arcade.html" if args.arcade else "AtlasPatch-Studio.html")
    engine = base64.b64encode(checked_engine(parser, args.atlaspatch)).decode("ascii")
    bundles = "\n".join("<script>\n" + escape_js((ROOT/"vendor"/f).read_text(encoding="utf-8")) + "\n</script>"
                        for f in ["pngjs.cjs", "jszip.cjs"])
    folder = ROOT.parent/"examples/webgl" if args.arcade else ROOT/"web"
    sources = ([folder/f for f in ["textures.mjs", "flight.mjs", "renderer.mjs", "app.mjs"]]
               if args.arcade else [ROOT/"src/samples.mjs", ROOT/"src/reclaim.mjs",
                                    ROOT.parent/"examples/webgl/migration.mjs", folder/"studio.mjs"])
    source = "\n".join(p.read_text(encoding="utf-8") for p in [ROOT/"src/atlas.mjs", *sources])
    version = re.search(r'^version\s*=\s*"(\d+\.\d+\.\d+)"$', (ROOT.parent/"moon.mod").read_text(encoding="utf-8"), re.MULTILINE)
    if version is None:
        raise ValueError("Expected a semantic version in moon.mod")
    template = (folder/"index.template.html").read_text(encoding="utf-8")
    if args.arcade:
        # Reuse the trusted inline vendor scripts in a dedicated worker.
        bundles = bundles.replace("<script>\n", "<script data-atlas-vendor>\n")
        worker = "\n".join(p.read_text(encoding="utf-8") for p in
                           [ROOT/"src/atlas.mjs", folder/"flight.mjs", folder/"worker.mjs"])
        bundles += '<script type="text/plain" id="flight-worker">'+escape_js(worker)+'</script>'
    label = version[1] + (" · 本地候选" if args.candidate else "")
    html = template.replace("<!--VERSION-->", label).replace("<!--BUNDLES-->", bundles)
    notices = "\n\n".join(f.name+"\n"+f.read_text(encoding="utf-8") for f in sorted((ROOT/"vendor").glob("*-LICENSE")))
    notices += "\n"+(ROOT.parent/"LICENSE").read_text(encoding="utf-8")
    for f in sorted((ROOT.parent/"licenses").glob("*")):
        notices += "\n"+f.name+"\n"+f.read_text(encoding="utf-8")
    html = html.replace("</body>", '<script type="text/plain" id="third-party-notices">'+escape_js(notices)+'</script></body>')
    html = html.replace("/*APP*/", 'const EMBEDDED_ENGINE="'+engine+'";\n'+escape_js(source))
    args.output.write_bytes(html.encode("utf-8"))
    print(f"{args.output} ({args.output.stat().st_size} bytes)")

if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    main()
