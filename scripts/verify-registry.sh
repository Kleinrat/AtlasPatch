#!/bin/sh
# Run outside the example workspace so module resolution must use Mooncakes.
set -eu
root=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
version=$(sed -n 's/^version = "\([^"]*\)"$/\1/p' "$root/moon.mod")
test -n "$version"
consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' 0
cd "$consumer"
echo 'name = "example/atlaspatch-registry-consumer"' > moon.mod
echo 'version = "0.1.0"' >> moon.mod
cp "$root/examples/consumer/moon.pkg" "$root/examples/consumer/public_test.mbt" .
moon add "Kleinrat/atlaspatch@$version"
# Check the resolved version and run the example shipped in its package.
installed=.mooncakes/Kleinrat/atlaspatch
grep -Fqx "version = \"$version\"" "$installed/moon.mod"
awk '/^test "/{example=1} example && /^```/{exit} example{print}' "$installed/PACKAGE.md" > quickstart_test.mbt
test -s quickstart_test.mbt
moon test --target js
moon test --target native
