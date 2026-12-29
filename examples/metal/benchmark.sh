#!/bin/sh
set -eu
engine=${1:-"$(dirname "$0")/../../cli/engine.mjs"}
run_dir=$(mktemp -d "${TMPDIR:-/private/tmp}/atlas-benchmark.XXXXXXXX")
trap 'rm -rf "$run_dir"' EXIT
export TMPDIR="$run_dir"
cp "$engine" "$run_dir/engine.mjs"
cd "$(dirname "$0")/migration"
driver=$PWD/benchmark.mjs
cp probe.swift "$run_dir/main.swift"
xcrun swiftc -O -D BENCHMARK -module-cache-path "$run_dir/cache" "$run_dir/main.swift" benchmark.swift wire.swift -o "$run_dir/probe"
cd "$run_dir"
node "$driver"
