// Read SVG input as data only. Render via the existing Git board lockfile.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const folder = resolve(process.argv[2]),
  load = createRequire(resolve(process.argv[3], "package.json"));
const sharp = load("sharp");
assert.equal(sharp.versions.sharp, "0.35.5");
const items = JSON.parse(readFileSync(resolve(folder, "sources.json"), "utf8"));
const names = [...new Set(items.flatMap((d) => Object.values(d.icons)))].sort();
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const files = new Map(),
  output = [];
let current = 0;
async function worker() {
  while (current < names.length) {
    const index = current++,
      h = names[index],
      svg = readFileSync(resolve(folder, "svg", h + ".svg"));
    assert.equal(digest(svg), h);
    const { data, info } = await sharp(svg, { density: 72 })
      .resize(24, 24)
      .ensureAlpha()
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(info.channels, 4);
    assert.equal(data.length, 24 * 24 * 4);
    files.set(h, { index, hash: digest(data) });
    output[index] = data;
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const blob = Buffer.concat(output);
writeFileSync(resolve(folder, "pixels.bin"), blob);
const events = [],
  stats = [];
let prior = new Map();
for (const i of [0, 1, 2, 3, 4, 5, 4, 5]) {
  const { version, icons } = items[i];
  const next = new Map(
    Object.keys(icons)
      .sort()
      .map((name) => [name, files.get(icons[name])]),
  );
  const changed = [],
    removed = [],
    added = [];
  const namesOnly = [...next.keys()];
  for (const key of prior.keys()) if (!next.has(key)) removed.push(key);
  for (const [name, record] of next) {
    if (!prior.has(name)) added.push({ name, index: record.index });
    else if (prior.get(name).hash !== record.hash) changed.push({ name, index: record.index });
  }
  events.push({ version, removed, added, changed });
  stats.push({
    version,
    count: next.size,
    added: added.length,
    removed: removed.length,
    repainted: changed.length,
    totalDistinctPixels: new Set([...next.values()].map((s) => s.hash)).size,
    baseline: Math.ceil(namesOnly.length / 64),
    idsSha256: digest(JSON.stringify(namesOnly)),
    spritesSha256: digest(JSON.stringify([...next.entries()].map(([id, p]) => [id, p.hash]))),
  });
  prior = next;
}
const text = JSON.stringify(events);
writeFileSync(resolve(folder, "events.json"), text);
writeFileSync(
  resolve(folder, "source-info.json"),
  JSON.stringify(
    {
      size: 24,
      side: 192,
      uniqueSVG: names.length,
      iconsSha256: digest(blob),
      eventsSha256: digest(text),
      node: process.version,
      sharp: sharp.versions.sharp,
      vips: sharp.versions.vips,
      stats,
    },
    null,
    2,
  ) + "\n",
);
for (const r of stats) console.log(r.version, r.count, r.added, r.removed, r.repainted, r.baseline);
