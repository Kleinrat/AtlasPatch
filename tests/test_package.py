"""Catch stale or inverted engine references before offline bundles are written."""
from hashlib import sha256
import json
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest


ROOT = Path(__file__).resolve().parents[1]
check = runpy.run_path(str(ROOT / "scripts/package.py"))["check_reference"]


class Reference(unittest.TestCase):
    def test_distributed_engine_matches_the_candidate_column(self):
        check(ROOT)

    def test_only_the_last_digest_can_identify_the_candidate(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "cli").mkdir()
            (root / "benchmarks").mkdir()
            engine = root / "cli/engine.mjs"
            report = root / "benchmarks/mixed-layout-results.json"
            candidate = b"candidate"
            current = sha256(candidate).hexdigest()
            previous = sha256(b"previous").hexdigest()
            engine.write_bytes(candidate)
            for digests in [[], [current], [previous], [current, previous]]:
                report.write_text(json.dumps({"engineSha256": digests}), encoding="utf-8")
                with self.assertRaisesRegex(ValueError, "mixed-layout"):
                    check(root)
            report.write_text(json.dumps({"engineSha256": [previous, current]}), encoding="utf-8")
            history = root / "benchmarks/icon-history/reference.json"
            history.parent.mkdir()
            history.write_text(json.dumps({"engine": previous}), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Simple Icons"):
                check(root)
            history.write_text(json.dumps({"engine": current}), encoding="utf-8")
            check(root)
            engine.write_bytes(candidate + b" ")
            with self.assertRaisesRegex(ValueError, "mixed-layout"):
                check(root)


if __name__ == "__main__":
    unittest.main()
