"""Read only the six pinned tarballs. Does not install packages or execute package scripts."""

import base64
import hashlib
import json
import re
import subprocess
import sys
import tarfile
from pathlib import Path

if not __debug__:
    raise SystemExit("Use Python without -O so every input is verified.")
src = Path(__file__).resolve().parent
folder = Path(sys.argv[1]).resolve()
dest = Path(sys.argv[2]).resolve()
folder.mkdir(exist_ok=True, parents=True)
(dest / "svg").mkdir(exist_ok=True, parents=True)
out = []
for source in json.loads((src / "sources.json").read_bytes()):
    version = source["version"]
    assert version in [str(i) + ".0.0" for i in range(11, 17)]
    path = folder / (version + ".tgz")
    url = f"https://registry.npmjs.org/simple-icons/-/simple-icons-{version}.tgz"
    assert url == source["url"]
    if not path.is_file():
        if "--fetch" not in sys.argv[3:]:
            raise SystemExit(
                "Missing " + path.name + ". Add --fetch to request the public archives."
            )
        subprocess.run(
            [
                "curl",
                "-fsS",
                "--proto",
                "=https",
                "--retry",
                "2",
                "--connect-timeout",
                "12",
                "--max-time",
                "90",
                url,
                "-o",
                str(path),
            ],
            check=True,
        )
    raw = path.read_bytes()
    assert hashlib.sha256(raw).hexdigest() == source["sha256"]
    assert (
        "sha512-" + base64.b64encode(hashlib.sha512(raw).digest()).decode()
        == source["integrity"]
    )
    icons = {}
    with tarfile.open(path, "r:gz") as pack:
        meta = json.loads(pack.extractfile("package/package.json").read())
        assert (meta["name"], meta["version"]) == ("simple-icons", version)
        for entry in pack:
            if not entry.name.startswith("package/icons/") or not entry.name.endswith(
                ".svg"
            ):
                continue
            assert entry.isfile() and re.fullmatch(
                "package/icons/[A-Za-z0-9_-]+[.]svg", entry.name
            ), entry.name
            svg = pack.extractfile(entry).read()
            assert svg.startswith(b"<svg") and not re.search(
                rb"(<!|<script|<image|<foreignobject|\bhref=)", svg, re.I
            ), entry.name
            key = "icon-" + Path(entry.name).stem
            assert key not in icons
            digest = hashlib.sha256(svg).hexdigest()
            icons[key] = digest
            file = dest / "svg" / (digest + ".svg")
            if not file.is_file():
                file.write_bytes(svg)
    assert len(icons) > 2000
    out.append(dict(version=version, icons=icons))
(dest / "sources.json").write_text(
    json.dumps(out, sort_keys=True, ensure_ascii=True), encoding="utf-8"
)
