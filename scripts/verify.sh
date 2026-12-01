#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

echo "1/6  MoonBit core on JS and native"
moon test --target js
moon test --target native

echo "2/6  Independent MoonBit consumer"
(cd examples/consumer && moon test --target js)

echo "3/6  Packaged engine and independent geometry oracle"
"${ATLASPATCH_NODE:-node}" tests/check_layout.mjs

echo "4/6  PNG baking and changed rectangles"
python3 tests/test_pixels.py

echo "5/6  Python/Studio patch interchange"
python3 tests/test_delta.py

echo "6/6  Offline Studio with embedded MoonBit engine"
python3 studio/build.py
"${ATLASPATCH_NODE:-node}" --test studio/tests/*.test.mjs
