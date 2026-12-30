"""Synthetic records only. These tests do not run or benchmark a browser."""
import json
from pathlib import Path
import tempfile
import unittest

import verify


def fixture():
    # Frozen RGBA hashes for the normal target and the recoloured C00 target.
    pages = ["8def34c3ebd1c3f8352cb58098610866c778447a023164da6af62fb1cbaa8db1",
             "d7a8a287def3c40e7805feaafda19d6ef0b308a828a0526ea75e1d70f24d4e43"]
    frames = ["ee381afdec553fda180930e28f37b1b25a466f73a12c76628f0914a0e1135115",
              "0d34ff6b8f97384bc16643580d1681938b28b0af5cbd08acd987ef7b03867089"]
    doc = dict(verify.local_build(), scenarios=["compact", "accent", "replay"],
               config=dict(batches=2, pairs=3, warmup=1, frameBytes=262144, frameCalls=32, moveBudget=2),
               device=dict(vendor="Synthetic", renderer="Software", browser="unknown",
                           unmasked=True, software=True), ok=True, failures=[], samples=[], summary=[])
    for i, scenario in enumerate(doc["scenarios"]):
        base = dict(verified=True, pages=2, frames=1, read=8192, drawRead=1843200, moves=[2, 2, 0][i],
                    staging=[8192, 8192, 0][i], layoutSha256=pages[min(i, 1)], frameSha256=frames[min(i, 1)],
                    planMs=1, transferMs=2, drawMs=1)
        for batch in (0, 1):
            for pair, (a, b) in enumerate([(6, 10), (9, 9), (7, 5)]):
                order = ["upload", "copy"] if (batch + pair) % 2 else ["copy", "upload"]
                left = dict(base, totalMs=a, verifyMs=a - 4, calls=[8, 8, 2][i],
                            copy=[8192, 7936, 0][i], upload=[0, 256, 0][i])
                right = dict(base, totalMs=b, verifyMs=b - 4, calls=[4, 4, 2][i],
                             copy=0, upload=[8192, 8192, 0][i])
                doc["samples"].append(dict(scenario=scenario, batch=batch, pair=pair,
                                           order=order, copy=left, upload=right))
            doc["summary"].append(dict(scenario=scenario, batch=batch, n=3, wins=1, ties=1,
                                       copy=dict(p50=7, p95=None, p99=None),
                                       upload=dict(p50=9, p95=None, p99=None)))
    return doc


class VerifyTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.first, self.second = [Path(tmp.name) / f"{n}.json" for n in (1, 2)]
        self.doc = fixture()
        self.first.write_text(json.dumps(self.doc), encoding="utf-8")

    def test_recompute(self):
        result = verify.verify([self.first])
        self.assertIsNone(result["physicalDeviceCount"])
        report = result["reports"][0]
        self.assertEqual(report["pairs"], 18)
        self.assertEqual(len(report["batches"]), 6)
        for row in report["batches"]:
            self.assertEqual(row["winRate"], 1 / 3)
            self.assertEqual(row["pairedDeltaMs"], dict(p50=0, p95=None, p99=None))

    def test_nearest_rank(self):
        for n, p50, p95, p99 in [(1, 1, None, None), (19, 10, None, None), (20, 10, 19, None),
                                 (99, 50, 95, None), (100, 50, 95, 99), (101, 51, 96, 100)]:
            self.assertEqual(verify.percentiles(range(n, 0, -1)), dict(p50=p50, p95=p95, p99=p99))

    def invalid(self, *cases):
        for change in cases:
            with self.subTest(change=change):
                doc = json.loads(self.first.read_text("utf-8"))
                obj = doc
                for key in change[:-2]:
                    obj = obj[key]
                obj[change[-2]] = change[-1]
                self.second.write_text(json.dumps(doc), encoding="utf-8")
                with self.assertRaises(ValueError):
                    verify.verify([self.second])

    def test_incomplete_or_mislabelled(self):
        self.invalid(("ok", False), ("ok", 1), ("failures", ["lost"]), ("samples", self.doc["samples"][:-1]),
                     ("summary", []), ("scenarios", ["compact"]), ("config", "warmup", -1),
                     ("config", "pairs", True), ("config", "frameBytes", 2048), ("schema", "v2"),
                     ("version", "0.0.0"), ("engineSha256", "0" * 64), ("sourceSha256", "a" * 64),
                     ("physicalDeviceCount", 2), ("device", "software", False), ("device", "browser", ""))

    def test_order_or_statistics(self):
        self.invalid(("samples", 1, self.doc["samples"][0]), ("samples", 0, "upload", None),
                     ("samples", 0, "order", ["upload", "copy"]), ("samples", 1, "pair", True),
                     ("samples", 3, "batch", 0), ("samples", 7, "scenario", "replay"),
                     ("summary", 1, "n", 2), ("summary", 1, "wins", True), ("summary", 1, "ties", 0),
                     ("summary", 1, "copy", "p50", 8), ("summary", 0, "upload", "p99", 10))

    def test_broken_measurements(self):
        for key, value in [("verified", 1), ("read", 4096), ("drawRead", 0), ("calls", 7), ("frames", True),
                           ("staging", 0), ("copy", 7936), ("upload", False), ("layoutSha256", "0" * 64),
                           ("planMs", True), ("planMs", -1), ("drawMs", None), ("totalMs", 7),
                           ("planMs", float("nan")), ("totalMs", float("inf"))]:
            self.invalid(("samples", 0, "copy", key, value))
        self.invalid(("samples", 6, "copy", "upload", 0), ("samples", 12, "upload", "upload", 256))
        for mode in ("copy", "upload"):
            self.doc["samples"][6][mode]["frameSha256"] = self.doc["samples"][0][mode]["frameSha256"]
        self.second.write_text(json.dumps(self.doc), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "frameSha256"):
            verify.verify([self.second])

    def test_invalid_json(self):
        for data in [b"{", b"\xff", b'{"ok":false,"ok":true}']:
            self.second.write_bytes(data)
            with self.assertRaises(ValueError):
                verify.verify([self.second])

    def test_hash_pin(self):
        pin = verify.digest(self.first.read_bytes())
        self.assertTrue(verify.verify([self.first], [pin])["fileHashesPinned"])
        self.doc["samples"][0]["upload"].update(verifyMs=12, totalMs=16)
        self.first.write_text(json.dumps(self.doc), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            verify.verify([self.first], [pin])

    def test_duplicate_mixed_or_different_backends(self):
        with self.assertRaisesRegex(ValueError, "duplicate timing"):
            verify.verify([self.first, self.first])
        self.doc["device"].update(renderer="Masked", unmasked=False, software=None)
        self.second.write_text(json.dumps(self.doc, indent=2), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "duplicate timing"):
            verify.verify([self.first, self.second])
        self.doc["samples"][0]["copy"].update(planMs=0, transferMs=3)
        self.second.write_text(json.dumps(self.doc), encoding="utf-8")
        result = verify.verify([self.first, self.second])
        self.assertEqual(len(result["reports"]), 2)
        self.assertIsNone(result["physicalDeviceCount"])
        self.doc["config"]["warmup"] = 2
        self.second.write_text(json.dumps(self.doc), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "mixed workload"):
            verify.verify([self.first, self.second])


if __name__ == "__main__":
    unittest.main()
