"""Verify the exact offline consumer report and exercise its WebGL 2 renderer."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True
from webgl_migration import run


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chrome", type=Path, help="standalone Chrome for Testing executable")
    parser.add_argument("directory", type=Path, nargs="?", default=Path("out/interop"))
    args = parser.parse_args()
    directory = args.directory.resolve()
    artifact = directory / "glyphs.html"
    html = artifact.read_text(encoding="utf-8")
    data = re.search(r'<script id="data" type="application/json">(.*?)</script>', html, re.S)
    report = (directory / "report.json").read_bytes()
    summary = json.loads((directory / "summary.json").read_bytes())
    if data is None or json.loads(data[1]) != json.loads(report)["demo"]:
        raise SystemExit("The embedded glyphs differ from the MoonBit consumer output")
    if summary["reportSha256"] != sha256(report).hexdigest():
        raise SystemExit("Consumer report digest mismatch")
    if re.search(r"<(?:script|link|img)[^>]+(?:src|href)=", html, re.I):
        raise SystemExit("Expected a self-contained glyph viewer")
    run(args.chrome.resolve(), artifact, Path(__file__).with_suffix(".html").read_bytes())
