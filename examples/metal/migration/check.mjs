import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {methods, screenWidth, screenHeight} from "./baselines.mjs";
import {checkIPC, checkSubmissions} from "./reply.mjs";
import {checkReadback, summarize, summarizeSequences} from "./summary.mjs";
import {cell, cellBytes, width, height, pageBytes, stepLimit} from "./workload.mjs";

const input = file => JSON.parse(readFileSync(file));
const r = input(process.argv[2]);
if (process.argv[3]) assert.deepEqual(r.preflight, input(process.argv[3]));
const {preflight: p, samples, orders, screens} = r;
const frames = ["seed", "cycle", ...Array.from({length: 8}, (_, i) => "scroll" + (i + 1)),
  "evictRow", "overwrite", "refill", "remap", "clearPage", "reclaim", "release", "back", "repeat"];
const sha256 = /^[0-9a-f]{64}$/;
function natural(value, key) {
  assert.ok(Number.isSafeInteger(value) && value >= 0, key);
}
assert.deepEqual([r.warmup, r.rounds, p.verifiedVersions, p.verifiedPages], [8, 36, 57, 213]);
assert.deepEqual([p.width, p.height, p.cell, p.stepLimit, p.clearMode], [width, height, cell, stepLimit, "gaps"]);
assert.deepEqual([r.screenWidth, r.screenHeight], [screenWidth, screenHeight]);
natural(r.outputAllocated, "outputAllocated");
assert.ok(r.outputAllocated > 0);
assert.deepEqual(p.discarded.map(x => [x.frame, x.method]), [["cycle", "cancel"], ["overwrite", "corrupt"]]);
assert.match(p.budgetRejected, /max_staging_bytes/);
assert.match(p.engineSha256, sha256);
assert.match(p.cellsSha256, sha256);
assert.deepEqual(p.observations.map(f => f.name), frames);
assert.deepEqual(screens.map(s => s.name), frames);
for (const s of screens) assert.match(s.screenSha256, sha256);
for (const f of p.observations) {
  assert.match(f.targetSha256, sha256);
  assert.equal(new Set(f.ids).size, f.ids.length);
  for (const id of f.ids) natural(id, "physical page ID");
  natural(f.glyphCount, "glyphCount");
  assert.ok(f.glyphCount > 0 && f.glyphCount * cellBytes <= f.ids.length * pageBytes);
}
// Legacy JSON traces have neither APW1 metadata nor per-row wire fields.
const binary = r.wire !== undefined;
if (binary) {
  assert.equal(r.wire, "APW1");
  assert.ok(["grid", "checked", "reference"].includes(r.planner));
  assert.ok(["stream", "rebuild"].includes(r.slotControl));
  assert.match(r.gridSha256, sha256);
  assert.equal(r.fallbacks, 0, "unexpected JSON fallback on a uniform glyph frame");
} else {
  for (const key of ["planner", "slotControl", "gridSha256", "fallbacks"]) assert.ok(!Object.hasOwn(r, key), key);
}
const digest = name => screens.find(s => s.name === name).screenSha256;
assert.equal(digest("cycle"), digest("seed"));
assert.equal(digest("remap"), digest("refill"));
assert.equal(digest("repeat"), digest("back"));
assert.notEqual(digest("overwrite"), digest("evictRow"));
assert.deepEqual(orders, methods.map((_, i) => [0, 1, 3, 2].map(j => methods[(i + j) % methods.length])));
assert.equal(samples.length, (r.warmup + r.rounds) * methods.length * frames.length);

// The later APW1 format also records complete, uninterrupted sequences.
// A missing series or a mixture of old and new rows is not a legacy trace.
const continuous = r.pixels !== undefined || r.sequences !== undefined || r.input !== undefined;
const poolEnabled = samples[0].poolEnabled;
if (continuous) {
  assert.ok(binary && ["resident", "fresh"].includes(r.input));
  assert.ok(["resident", "stream"].includes(r.pixels));
  assert.ok(r.input !== "fresh" || r.planner !== "grid");
  const maxFrame = Math.max(...p.observations.map(f => f.ids.length * pageBytes));
  assert.equal(r.producerScratchBytes, r.pixels === "stream" ? maxFrame : 0);
  assert.equal(typeof poolEnabled, "boolean");
  assert.equal(r.sequences.length, (r.warmup + r.rounds) * methods.length);
}
if (r.reply !== undefined) assert.ok(continuous && r.reply === "APM1");
checkSubmissions(r);
const counts = new Map();
let sequence = 0;
let index = 0, pages = 0, draws = 0, glyphs = 0;
for (let round = -r.warmup; round < r.rounds; round++) {
  for (const method of orders[(round + r.warmup) % orders.length]) {
    let renderSum = 0, decodeSum = 0, verified = 0, drawn = 0;
    for (const f of p.observations) {
      const row = samples[index++];
      const c = row.counts, expected = f.results[method] ?? f.results.whole;
      assert.deepEqual([row.round, row.frame, row.method], [round, f.name, method]);
      assert.equal(row.glyphs, f.glyphCount);
      // Only clearPage keeps a physical page with an empty draw batch.
      assert.equal(row.drawCalls, f.ids.length - Number(f.name === "clearPage"));
      for (const key of ["wallNs", "planNs", "encodeNs", "drawEncodeNs", "submitWaitNs",
        "newTexturesAllocated", "uploadBufferAllocated", "priorTexturesAllocated"]) natural(row[key], key);
      if (row.gpuNs !== undefined) natural(row.gpuNs, "gpuNs");
      for (const key of ["uploadBytes", "copyBytes", "crossPageBytes", "clearBytes", "stagingBytes",
        "reusedPages", "uploadCalls", "copyCalls", "readbackBytes"]) natural(c[key], key);
      assert.equal(c.stagingBytes, (f.ids.length - c.reusedPages) * pageBytes);
      assert.ok(c.crossPageBytes <= c.copyBytes && c.clearBytes <= c.stagingBytes);
      assert.equal(c.readbackBytes, screenWidth * screenHeight * 4 + f.ids.length * pageBytes);
      checkReadback(row, samples[0].readbackMode);
      assert.equal(c.stagingBytes, expected.stagingBytes);
      assert.equal(c.reusedPages, expected.reusedPages);
      if (method === "sameSlot") {
        assert.equal(c.crossPageBytes, 0);
        assert.equal(c.uploadBytes + c.copyBytes, f.results.noCopy.uploadBytes);
        assert.equal(c.clearBytes, f.results.noCopy.clearBytes);
        // The baseline only coalesces adjacent cells within one row.
        for (const kind of ["copy", "upload"]) {
          const bytes = c[kind + "Bytes"], calls = c[kind + "Calls"];
          assert.equal(bytes % cellBytes, 0);
          assert.ok(calls * cellBytes <= bytes && bytes <= calls * stepLimit);
        }
        assert.ok(c.copyBytes <= f.results.migrate.copyBytes);
      } else {
        assert.deepEqual(c, {...expected, readbackBytes: c.readbackBytes,
          uploadCalls: method === "whole32" ? expected.uploadBytes / stepLimit : expected.uploadCalls});
      }
      const key = method + "/" + f.name;
      if (!counts.has(key)) counts.set(key, c);
      assert.deepEqual(counts.get(key), c);
      if (f.name === "repeat") assert.equal(c.uploadBytes + c.copyBytes + c.stagingBytes + c.clearBytes, 0);
      if (binary) {
        assert.equal(row.wireBytes, 16 + 4 * f.ids.length + 16 * (c.uploadCalls + c.copyCalls));
        natural(row.packNs, "packNs");
      } else {
        assert.ok(!Object.hasOwn(row, "wireBytes") && !Object.hasOwn(row, "packNs"));
      }
      assert.ok(row.wallNs >= row.planNs + (row.packNs ?? 0) + row.encodeNs + row.drawEncodeNs + row.submitWaitNs);
      if (continuous) {
        assert.equal(row.receivedBytes, r.pixels === "stream" ? c.uploadBytes : 0);
        natural(row.decodeNs, "decodeNs");
        if (r.input === "resident") assert.equal(row.decodeNs, 0);
        assert.equal(row.poolEnabled, poolEnabled);
        natural(row.recycledPageBytes, "recycledPageBytes");
        natural(row.recycledUploadBytes, "recycledUploadBytes");
        assert.ok(row.recycledPageBytes <= row.newTexturesAllocated);
        assert.ok(row.recycledUploadBytes <= row.uploadBufferAllocated);
        if (!poolEnabled || f.name === "seed") assert.equal(row.recycledPageBytes + row.recycledUploadBytes, 0);
        if (f.name !== "seed") {
          renderSum += row.wallNs;
          decodeSum += row.decodeNs;
        }
      } else {
        for (const key of ["receivedBytes", "decodeNs", "poolEnabled", "recycledPageBytes", "recycledUploadBytes"]) {
          assert.ok(!Object.hasOwn(row, key), key);
        }
      }
      if (r.reply === "APM1") {
        const elapsed = checkIPC(row);
        if (row.frame === "seed" || row.frame === "cycle") assert.equal(row.ipc.betweenNs, 0);
        if (row.frame !== "seed") {
          drawn = verified + row.ipc.betweenNs + row.decodeNs + row.wallNs;
          verified += elapsed;
        }
      } else {
        assert.ok(!Object.hasOwn(row, "ipc"));
      }
      pages += f.ids.length;
      draws += row.drawCalls;
      glyphs += row.glyphs;
    }
    if (continuous) {
      const seq = r.sequences[sequence++];
      assert.deepEqual([seq.round, seq.method], [round, method]);
      for (const key of ["renderSum", "throughDrawNs", "throughVerifyNs"]) natural(seq[key], key);
      if (r.reply === "APM1") {
        assert.equal(seq.throughDrawNs, drawn);
        assert.equal(seq.throughVerifyNs, verified);
      }
      assert.equal(seq.renderSum, renderSum);
      assert.ok(seq.throughDrawNs >= renderSum + decodeSum && seq.throughVerifyNs >= seq.throughDrawNs);
    }
  }
}
assert.equal(pages, (r.warmup + r.rounds) * methods.length * p.verifiedPages / 3);
assert.deepEqual(summarize(samples), r.summary);
console.log(JSON.stringify({device: p.device, engineSha256: p.engineSha256, samples: index, pages, draws, glyphs,
  continuousVsSameSlot: continuous ? summarizeSequences(r.sequences) : undefined,
  byMethod: r.summary.byMethod, paired: Object.fromEntries(Object.entries(r.summary.paired).map(([k,v]) => [k,v.all]))}, null, 2));
