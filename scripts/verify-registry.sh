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
moon add "Kleinrat/atlaspatch@$version"
installed=.mooncakes/Kleinrat/atlaspatch
grep -Fqx "version = \"$version\"" "$installed/moon.mod"
grep -Fqx "moon add Kleinrat/atlaspatch@$version" "$installed/PACKAGE.md"

# Copy both MoonBit snippets as a reader would, including the documented import.
write_quickstart() {
  : > moon.pkg
  : > quickstart_test.mbt
  awk '
    /^```moonbit$/ { block++; reading = 1; next }
    /^```$/ { reading = 0; next }
    reading && block == 1 { print > "moon.pkg" }
    reading && block == 2 { print > "quickstart_test.mbt" }
    END { if (block != 2) exit 1 }
  ' "$1"
  test -s moon.pkg
  test -s quickstart_test.mbt
}

write_quickstart "$installed/PACKAGE.md"
cmp "$installed/PACKAGE.md" "$root/PACKAGE.md"
moon test --target js --deny-warn
moon test --target native --deny-warn

cp "$root/examples/consumer/moon.pkg" "$root/examples/consumer/public_test.mbt" .
moon test --target js --deny-warn
moon test --target native --deny-warn
