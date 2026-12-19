#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

check_sources() {
  moon version --all
  python3 - "$(moonc -v)" <<'PY'
import re
import sys

version = sys.argv[1]
match = re.match(r"^v?(\d+)\.(\d+)\.(\d+)(?:-([^+\s]+))?(?:\+[^\s]+)?(?:\s|$)", version)
if not match:
    sys.exit(f"Unrecognized moonc version: {version}")
release = tuple(map(int, match.groups()[:3]))
prerelease = match[4]
if release == (1, 0, 0) and prerelease:
    candidate = re.fullmatch(r"rc\.?([0-9]+)", prerelease)
    if not candidate or int(candidate[1]) < 1:
        sys.exit(f"AtlasPatch requires moonc 1.0.0-rc1 or newer: {version}")
elif release < (1, 0, 0):
    sys.exit(f"AtlasPatch requires moonc 1.0.0-rc1 or newer: {version}")
PY
  moon check --target js
  moon check --target native src/atlas
}

build_sources() {
  # Keep the distributed engine in place so the test phase exercises the release.
  moon build --target js --release src/bridge
  moon build --target native --release src/atlas
}

test_release() {
  echo "1/6  MoonBit core on JS and native"
  moon test --target js
  moon test --target native

  echo "2/6  Independent MoonBit consumer"
  (cd examples/consumer && moon test --target js && moon test --target native)

  echo "3/6  Packaged engine and independent geometry oracle"
  "${ATLASPATCH_NODE:-node}" tests/check_layout.mjs
  "${ATLASPATCH_NODE:-node}" tests/check_mixed.mjs
  "${ATLASPATCH_NODE:-node}" tests/check_report.mjs

  echo "4/6  PNG baking and changed rectangles"
  python3 tests/test_pixels.py

  echo "5/6  Python/Studio patch interchange"
  python3 tests/test_delta.py
  python3 tests/test_planner.py
  python3 examples/compare_updates.py

  echo "6/6  Offline Studio with embedded MoonBit engine"
  python3 studio/build.py
  python3 studio/build.py --arcade
  "${ATLASPATCH_NODE:-node}" --test studio/tests/*.test.mjs
}

case "${1:-all}" in
  all) check_sources; build_sources; test_release ;;
  check) check_sources ;;
  build) build_sources ;;
  test) test_release ;;
  *) echo "Usage: $0 [check|build|test]" >&2; exit 2 ;;
esac
