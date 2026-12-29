import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync, writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {cell, glyphs, height, pageBytes, plansFor, request, sequence, sha, stepLimit, width} from "./workload.mjs";
import {createGridStream} from "./grid-plan.mjs";

// The shell creates a fresh working directory containing a private copy of the engine.
const {migration_json, reclaim_json} = await import(pathToFileURL(resolve("engine.mjs")).href);
assert.ok(migration_json && reclaim_json, "An engine with migration_json and reclaim_json is required");
function probe(...args) {
  try {
    return execFileSync("./probe", args, {encoding: "utf8", stdio: ["ignore", "pipe", "inherit"]});
  } catch (err) {
    if (err.status) process.exit(err.status);
    throw err;
  }
}
const font = probe("raster", glyphs, String(cell)).trim();
const cells = readFileSync("cells.rgba");
const inputs = sequence(cells, reclaim_json);
const clearMode = process.env.ATLASPATCH_METAL_CLEAR ?? "gaps";
assert.ok(["gaps", "always"].includes(clearMode), "ATLASPATCH_METAL_CLEAR expects gaps or always");
// Build the real upload stream from the private MoonBit grid entry. Keep
// the public JSON implementation as an independent, byte-exact oracle.
const stream = createGridStream(migration_json);
const frames = inputs.map((frame, i) => {
  const methods = plansFor(migration_json, inputs[i - 1], frame);
  const direct = stream.begin(frame);
  direct.clear = methods.migrate.clear;
  assert.deepEqual(direct, methods.migrate);
  methods.migrate = direct;
  stream.commit(); // offline sequence, submitted to the probe below
  if (clearMode === "always") {
    for (const p of [methods.noCopy, methods.migrate]) p.clear = p.pages.map(v => v.reuse === -1);
  }
  writeFileSync(i + ".rgba", frame.pixels);
  return {name: frame.name, ids: frame.ids, methods};
});
const limited = request(inputs[0], inputs[1]);
limited.max_staging_bytes = String(3 * pageBytes - 1);
const {error: budgetRejected} = JSON.parse(migration_json(JSON.stringify(limited)));
assert.ok(budgetRejected?.includes("max_staging_bytes"));
writeFileSync("plans.json", JSON.stringify({width, height, frames}));

const {device, os, completed, discarded} = JSON.parse(probe("replay"));
assert.equal(completed.length, frames.length * 3);
assert.deepEqual(discarded.map(r => r.method), ["cancel", "corrupt"]);
assert.equal(discarded[0].counts.copyCalls, 1);
assert.equal(discarded[0].counts.clearBytes, 3 * pageBytes);
assert.ok(discarded[1].counts.uploadBytes > 0);
for (const row of discarded) assert.equal(row.counts.readbackBytes, 8 * pageBytes);
const updates = {}, observations = frames.map(({name, ids, methods}, i) => {
  const results = {};
  for (const [method, plan] of Object.entries(methods)) {
    const {counts: c} = completed.find(r => r.frame === name && r.method === method);
    assert.equal(String(c.uploadBytes), plan.upload_bytes);
    assert.equal(String(c.copyBytes), plan.copy_bytes);
    assert.equal(String(c.stagingBytes), plan.staging_bytes);
    assert.equal(c.reusedPages, ids.length - c.stagingBytes / pageBytes);
    assert.equal(c.clearBytes, plan.clear.filter(Boolean).length * pageBytes);
    assert.equal(c.copyCalls + c.uploadCalls, plan.steps.length);
    assert.equal(c.readbackBytes, ids.length * pageBytes);
    if (name === "cycle" && method === "migrate") assert.equal(c.crossPageBytes, 3 * 8 * cell * cell * 4);
    if (name === "repeat") assert.equal(c.uploadBytes + c.copyBytes + c.stagingBytes, 0);
    results[method] = c;
    if (i === 0) continue;
    const totals = updates[method] ??= {peakStagingBytes: 0};
    totals.peakStagingBytes = Math.max(totals.peakStagingBytes, c.stagingBytes);
    for (const [key, value] of Object.entries(c)) {
      if (key !== "stagingBytes") totals[key] = (totals[key] ?? 0) + value;
    }
  }
  return {name, ids, glyphCount: inputs[i].layout.placements.length, reclaim: inputs[i].reclaim,
    targetSha256: sha(inputs[i].pixels), results};
});
console.log(JSON.stringify({
  device, os, node: process.version, engineSha256: sha(readFileSync("engine.mjs")),
  font, clearMode, glyphCount: glyphs.length, cell, cellsSha256: sha(cells), width, height, stepLimit,
  verifiedVersions: completed.length,
  verifiedPages: completed.reduce((sum, r) => sum + r.counts.readbackBytes / pageBytes, 0),
  budgetRejected, updates, discarded, observations,
}, null, 2));
