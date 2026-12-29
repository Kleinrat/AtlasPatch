#!/bin/sh
set -eu

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ] || { [ "$#" -eq 2 ] && [ "$2" != --fetch ]; }; then
  echo "usage: sh benchmarks/icon-history/run.sh OUTPUT [--fetch]" >&2
  exit 2
fi
root=$(cd "$(dirname "$0")/../.." && pwd -P)
tools="$root/benchmarks/icon-history"
mkdir -p "$1"
dest=$(cd "$1" && pwd -P)
# Keep prior evidence intact. The tarballs can be shared between runs.
work=$(mktemp -d "$dest/run.XXXXXX")
echo "Workspace $work"
python3 "$tools/read-icons.py" "${ATLASPATCH_ICON_ARCHIVES:-$dest/archives}" "$work" "${2:-}"
node "$tools/render.mjs" "$work" "${ATLASPATCH_SHARP_DIR:-$root/examples/git-board}"
python3 "$tools/prepare.py" "$root" "$work"
cd "$work"
for backend in js native; do
  moon test consumer --target "$backend" --deny-warn
  moon run consumer/cmd --target "$backend" --release --deny-warn > "$backend.ndjson"
done
node "$tools/audit.mjs" "$work" "$root/cli/engine.mjs" "$work/continuous.json"
echo "Verified $work/continuous.json"
