#!/bin/sh
# Run outside the example workspace so module resolution must use Mooncakes.
set -eu
root=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
version=$(LC_ALL=C sed -n 's/^version = "\([^"]*\)"$/\1/p' "$root/moon.mod")
test -n "$version"
consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' 0
cd "$consumer"
echo 'name = "example/atlaspatch-registry-consumer"' > moon.mod
echo 'version = "0.1.0"' >> moon.mod
moon update
moon add "Kleinrat/atlaspatch@$version"
installed=.mooncakes/Kleinrat/atlaspatch
LC_ALL=C grep -Fqx "version = \"$version\"" "$installed/moon.mod"
LC_ALL=C grep -Fqx "moon add Kleinrat/atlaspatch@$version" "$installed/README.md"

# Copy both MoonBit snippets as a reader would, including the documented import.
write_quickstart() {
  : > moon.pkg
  : > quickstart_test.mbt
  # Match ASCII fences bytewise. A UTF-8 README need not be decodable
  # under the caller's locale (e.g. macOS awk with zh_CN.GBK).
  LC_ALL=C awk '
    /^```moonbit$/ { block++; reading = 1; next }
    /^```$/ { reading = 0; next }
    reading && block == 1 { print > "moon.pkg" }
    reading && block == 2 { print > "quickstart_test.mbt" }
    END { if (block != 2) exit 1 }
  ' "$1"
  test -s moon.pkg
  test -s quickstart_test.mbt
}

test_consumer() {
  for backend in js native wasm wasm-gc; do
    echo "Registry consumer $version on $backend"
    moon test --target "$backend" --deny-warn
  done
}

write_quickstart "$installed/README.md"
cmp "$installed/README.md" "$root/PACKAGE.md"
test_consumer

cp "$root/examples/consumer/moon.pkg" "$root/examples/consumer/public_test.mbt" .
LC_ALL=C grep -q 'pub fn pack_with_report(' "$installed/src/atlas/pkg.generated.mbti"
cp "$root/examples/consumer/report_test.mbt" .
LC_ALL=C grep -q 'pub fn choose_update(' "$installed/src/atlas/pkg.generated.mbti"
LC_ALL=C grep -q 'pub fn plan_uploads(' "$installed/src/atlas/pkg.generated.mbti"
cp "$root/examples/consumer/update_test.mbt" .
LC_ALL=C grep -q 'pub fn update_variants(' "$installed/src/atlas/pkg.generated.mbti"
cp "$root/examples/consumer/variants_test.mbt" .
for api in refresh_grid reclaim_pages page_delta replay_pages plan_migration AtlasStream::begin; do
  LC_ALL=C grep -Fq "pub fn $api(" "$installed/src/atlas/pkg.generated.mbti"
done
cp "$root/examples/consumer/stream_test.mbt" "$root/examples/consumer/refresh_grid_test.mbt" .
test_consumer
