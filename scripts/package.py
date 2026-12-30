"""Build the offline distribution from exactly the committed source tree."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]


def check_reference(source):
    """The first engine is the historical baseline, the last is the one we ship."""
    report = source / "benchmarks/mixed-layout-results.json"
    columns = json.loads(report.read_text(encoding="utf-8")).get("engineSha256")
    engine = sha256((source / "cli/engine.mjs").read_bytes()).hexdigest()
    if not isinstance(columns, list) or len(columns) != 2 or columns[-1] != engine:
        raise ValueError(
            "The bundled engine does not match the candidate in mixed-layout-results.json. "
            "Run the two-engine replay in benchmarks/mixed-layout.md and review the results."
        )

    history = source / "benchmarks/icon-history/reference.json"
    if json.loads(history.read_text(encoding="utf-8")).get("engine") != engine:
        raise ValueError(
            "Simple Icons history is stale. Replay benchmarks/icon-history/run.sh "
            "and review continuous.json before packaging."
        )


def build(output):
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    snapshot = subprocess.check_output(["git", "archive", "--format=zip", revision], cwd=ROOT)
    build_snapshot(output, revision, snapshot)


def build_snapshot(output, revision, snapshot, *, candidate=False):
    """Render the offline pages from one immutable source archive."""
    flags = ["--candidate"] if candidate else []
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output, prefix=".atlaspatch-release-") as tmp:
        staging = Path(tmp)
        source = staging / "source"
        with ZipFile(BytesIO(snapshot)) as archive:
            executables = {entry.filename for entry in archive.infolist() if (entry.external_attr >> 16) & 0o111}
            archive.extractall(source)
        check_reference(source)
        manifest = (source / "moon.mod").read_text(encoding="utf-8")
        version = re.search(r'^version\s*=\s*"(\d+\.\d+\.\d+)"$', manifest, re.MULTILINE)
        if version is None:
            raise ValueError("moon.mod must contain a release version")
        label = "AtlasPatch-" + version[1]
        subprocess.run([sys.executable, "studio/build.py", *flags], cwd=source, check=True)
        subprocess.run([sys.executable, "studio/build.py", "--arcade", *flags], cwd=source, check=True)
        subprocess.run([sys.executable, "examples/webgl/build_migration.py", *flags], cwd=source, check=True)
        for example in ("harbor", "devices"):
            subprocess.run([sys.executable, f"examples/{example}/build.py"], cwd=source, check=True)
        bundle = staging / (label + ".zip")
        with ZipFile(bundle, "w") as archive:
            for file in sorted(source.rglob("*")):
                if file.is_file():
                    relative = file.relative_to(source).as_posix()
                    name = label + "/" + relative
                    entry = ZipInfo(name, date_time=(2000, 1, 1, 12, 0, 0))
                    entry.create_system = 3
                    entry.external_attr = (0o100755 if relative in executables else 0o100644) << 16
                    archive.writestr(entry, file.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        artifacts = [bundle]
        for app in ("Studio", "Arcade", "Migration", "Harbor", "Devices"):
            folder = "studio" if app in ("Studio", "Arcade") else "out"
            page = staging / f"AtlasPatch-{app}-{version[1]}.html"
            shutil.copyfile(source / folder / f"AtlasPatch-{app}.html", page)
            artifacts.append(page)
        sums = staging / "SHA256SUMS"
        sums.write_text("".join(f"{sha256(f.read_bytes()).hexdigest()}  {f.name}\n" for f in artifacts), encoding="utf-8")
        for file in [*artifacts, sums]:
            file.replace(output / file.name)
        print(f"{label} from {revision} -> {output.resolve()}")


if __name__ == "__main__":
    sys.stdout.reconfigure(errors="backslashreplace")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    build(parser.parse_args().output)
