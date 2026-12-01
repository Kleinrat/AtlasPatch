#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

echo "1/4  MoonBit layout tests (JS)"
moon test --target js

echo "2/4  Independent MoonBit consumer"
(cd examples/consumer && moon test --target js)

echo "3/4  Packaged engine: 200 updates across five move budgets"
"${ATLASPATCH_NODE:-node}" tests/check_layout.mjs

echo "4/4  PNG crops and pixel-exact replay"
python3 tests/test_pixels.py
