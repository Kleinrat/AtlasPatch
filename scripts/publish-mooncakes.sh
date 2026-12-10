#!/bin/sh
# Publish the committed library with its consumer guide as the registry homepage.
set -eu
root=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' 0
git -C "$root" archive --format=tar -o "$stage/source.tar" HEAD
mkdir "$stage/module"
tar -xf "$stage/source.tar" -C "$stage/module"
cd "$stage/module"
cp PACKAGE.md README.md
moon publish "$@"
