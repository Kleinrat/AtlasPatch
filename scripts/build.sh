#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
moon build --target js --release src/bridge
cp _build/js/release/build/src/bridge/bridge.js cli/engine.mjs
