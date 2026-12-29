import assert from "node:assert/strict";
import test from "node:test";
import {migration_json, reclaim_json} from "../../../cli/engine.mjs";
import {cellBytes, glyphs, pageBytes, sequence, stepLimit, verify} from "./workload.mjs";
import {methods, planFor, sceneFor, screenWidth, screenHeight} from "./baselines.mjs";
import {checkReadback, summarize, summarizeSequences} from "./summary.mjs";

const cells = Buffer.alloc(glyphs.length * cellBytes);
for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / cellBytes) + 31 * i) % 251;
const frames = sequence(cells, reclaim_json);

test("readback reports distinguish direct access from blits without weakening legacy checks", () => {
  const legacy = {counts: {readbackBytes: 1024}, receivedBytes: 128, encodeNs: 37};
  const direct = {...legacy, readbackMode: "direct", readbackBlitBytes: 0, verifyNs: 42, receiveNs: 20};
  const copied = {...direct, readbackMode: "private", readbackBlitBytes: 1024};
  checkReadback(legacy, undefined);
  checkReadback(direct, "direct");
  checkReadback(copied, "private");
  assert.throws(() => checkReadback({...legacy, verifyNs: 1}, undefined));
  assert.throws(() => checkReadback(legacy, "direct"));
  assert.throws(() => checkReadback(copied, "direct"));
  assert.throws(() => checkReadback({...copied, readbackBlitBytes: 0}, "private"));
  for (const patch of [{readbackBlitBytes: 1}, {verifyNs: -1}, {receivedBytes: 0},
    {receiveNs: 38}, {receiveNs: 0.5}, {verifyNs: undefined}]) {
    assert.throws(() => checkReadback({...direct, ...patch}, "direct"));
  }
});

test("four atomic update paths produce identical pages and release old versions", () => {
  for (const [i, f] of frames.entries()) {
    const plans = {};
    for (const method of methods) {
      const p = plans[method] = planFor(method, frames[i - 1], f, migration_json);
      p.clear = verify(frames[i - 1], f, p, method);
      assert.equal(p.staging_bytes, plans.whole.staging_bytes);
      if (f.name === "repeat") assert.deepEqual([p.steps, p.staging_bytes], [[], "0"]);
    }
    assert.equal(plans.whole32.steps.length, plans.whole.steps.length * pageBytes / stepLimit);
    assert.equal(plans.whole32.upload_bytes, plans.whole.upload_bytes);
    if (f.name === "cycle") {
      assert.equal(plans.sameSlot.upload_bytes, String(24 * cellBytes));
      assert.equal(plans.migrate.upload_bytes, "0");
      assert.throws(() => verify(frames[i - 1], f, plans.migrate, "sameSlot"));
    }
    if (f.name === "overwrite") assert.equal(plans.sameSlot.upload_bytes, String(cellBytes));
  }
});

test("instance rectangles render the original glyphs across moves, tint and deletion", () => {
  for (const frame of frames) {
    const {pixels, batches} = sceneFor(frame, cells);
    const rendered = Buffer.alloc(screenWidth * screenHeight * 4);
    for (const [page, batch] of batches.entries()) {
      for (const [x, y, dx, dy] of batch) {
        for (let row = 0; row < 32; row++) {
          const src = page * pageBytes + ((y + row) * frame.layout.width + x) * 4;
          frame.pixels.copy(rendered, ((dy + row) * screenWidth + dx) * 4, src, src + 32 * 4);
        }
      }
    }
    assert.ok(rendered.equals(pixels), frame.name);
  }
});

test("aggregate excludes warmup and seed, pairs within round, and preserves missing GPU times", () => {
  const samples = [];
  for (const round of [-1, 0, 1, 2]) for (const method of methods) for (const frame of ["seed", "x"]) {
    const wallNs = round === -1 || frame === "seed" ? 999 : (method === "migrate" ? [3, 2, 6] : [1, 5, 4])[round];
    samples.push({method, round, frame, wallNs, counts: {uploadBytes: 1},
      priorTexturesAllocated: 2, newTexturesAllocated: 3, uploadBufferAllocated: 4});
  }
  const result = summarize(samples);
  assert.deepEqual(result.paired.whole.all.wallNs, {p50: 2, p95: 2, faster: 1});
  assert.equal(result.paired.whole.all.gpuNs, null);
  assert.equal(result.byMethod.migrate.peakAtlasAndUploadAllocated, 9);
  assert.equal(result.byMethod.migrate.totals.uploadBytes, 1);
});

test("continuous paired totals match on round even in different order and include verification", () => {
  const data = [-1, 0, 1].flatMap(round => methods.map(method => {
    const m = method === "migrate", delta = m ? (round === 0 ? -7 : 3) : 0;
    return {round, method, renderSum: 10 + delta, throughDrawNs: 20 + delta,
      throughVerifyNs: 30 + delta + (m ? 10 : 0)};
  }));
  const result = summarizeSequences(data.toReversed());
  assert.deepEqual(result.renderSum, {n: 2, faster: 1, mean: -2, p50: -7, p95: 3, p99: 3});
  assert.equal(result.throughVerifyNs.faster, 0);
  assert.equal(result.throughVerifyNs.mean, 8);
  assert.throws(() => summarizeSequences(data.slice(0, -1)));
  assert.throws(() => summarizeSequences([...data, data.at(-1)]));
});
