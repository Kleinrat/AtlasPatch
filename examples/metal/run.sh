#!/bin/sh
set -eu
engine=${1:-"$(dirname "$0")/../../cli/engine.mjs"}
case "$engine" in /*) ;; *) engine="$PWD/$engine";; esac
cd "$(dirname "$0")"
run_dir=$(mktemp -d "${TMPDIR:-/private/tmp}/atlas-glyph.XXXXXXXX")
trap 'rm -rf "$run_dir"' EXIT
export TMPDIR="$run_dir"
cp "$engine" "$run_dir/engine.mjs"
engine="$run_dir/engine.mjs"
xcrun swiftc -module-cache-path "$run_dir/cache" glyph.swift -o "$run_dir/probe"
"$run_dir/probe" raster "$run_dir"
node compare.mjs prepare "$run_dir" "$engine"
"$run_dir/probe" replay "$run_dir"
node compare.mjs report "$run_dir" "$engine"
