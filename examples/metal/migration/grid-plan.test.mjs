import assert from "node:assert/strict";
import test from "node:test";
import {migration_json, reclaim_json} from "../../../cli/engine.mjs";
import {cell, cellBytes, glyphs, height, pageBytes, request, sequence, verify, width} from "./workload.mjs";
import {createSameSlotStream, planFor} from "./baselines.mjs";
import {createGridStream, gridPlan} from "./grid-plan.mjs";

function checked(before, after) {
  const expected = JSON.parse(migration_json(JSON.stringify(request(before, after))));
  const result = gridPlan(before, after, () => assert.fail("unexpected JSON fallback"));
  assert.deepEqual(result, expected);
  verify(before, after, result, "migrate");
  return result;
}

// Synthetic pages. Each [global slot, byte] has its own sprite ID. Equal
// bytes give equal content, including when the placement order is reversed.
function frame(ids, entries) {
  const pixels = Buffer.alloc(ids.length * pageBytes), keys = Object.create(null);
  const columns = width / cell, slots = pageBytes / cellBytes;
  const placements = entries.map(([at, byte]) => {
    const id = String(at), page = Math.floor(at / slots);
    const x = at % columns * cell, y = Math.floor(at % slots / columns) * cell;
    keys[id] = String(byte);
    for (let i = 0; i < cell; i++) {
      const start = page * pageBytes + ((y + i) * width + x) * 4;
      pixels.fill(byte, start, start + cell * 4);
    }
    return {id, page, x, y, w: cell, h: cell};
  });
  return {ids, keys, pixels, layout: {width, height, pages: ids.length, placements}};
}

test("every replay, cancellation, jump and rollback matches the full MoonBit plan", () => {
  const cells = Buffer.alloc(glyphs.length * cellBytes);
  for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / cellBytes) + 31 * i) % 251;
  const frames = sequence(cells, reclaim_json);
  for (let i = 0; i < frames.length; i++) checked(frames[i - 1], frames[i]);
  const discarded = checked(frames[0], frames[8]);
  discarded.steps.length = 0;
  checked(frames[0], frames[1]);
  checked(frames[0], frames[8]);
  checked(frames[8], frames[0]);
  checked(frames[8], frame([], []));
});

test("duplicate keys continue the translated row and column before choosing the same slot", () => {
  const before = frame([100, 200, 300], [
    [79, 1], [65, 2], [72, 3], [73, 4], [42, 4], [41, 3], [34, 2], [33, 1], [5, 2], [6, 3], [7, 4],
  ]);
  const after = frame([300], [[9, 4], [8, 3], [1, 2], [0, 1]]);
  assert.deepEqual(checked(before, after).steps, [
    {kind: "copy", source: 1, sx: 32, sy: 0, page: 0, x: 0, y: 0, w: 64, h: 64},
  ]);
  const edge = frame([10, 20], [[7, 1], [8, 2], [1, 2], [31, 3], [39, 4], [0, 4]]);
  checked(edge, frame([30], [[0, 1], [1, 2], [8, 3], [16, 4]]));
});

test("sparse and dense updates preserve exact strip orientation and subcell boundaries", () => {
  function block(w, h) {
    return frame([5], Array.from({length: w * h}, (_, i) => [Math.floor(i / w) * 8 + i % w, i + 1]));
  }
  assert.deepEqual(checked(null, block(6, 4)).steps.map(s => s.w), [64, 64, 64]);
  assert.deepEqual(checked(null, block(7, 3)).steps.map(s => s.h), [36, 36, 24]);
  // More than 32 misses exercise the transition to the content index.
  const entries = Array.from({length: 64}, (_, i) => [i, i % 8 + 1]);
  const old = frame([9, 2], entries);
  checked(old, frame([2, 9], entries.map(([at, b]) => [at, at < 40 ? b + 8 : 9 - b])));
  checked(old, frame([2, 9], entries.reverse()));
});

test("new content in the same input object is revalidated on both sides", () => {
  const old = frame([0], [[0, 1]]), next = frame([0], [[0, 1]]);
  assert.equal(checked(old, next).staging_bytes, "0");
  Object.assign(next, frame([0], [[0, 2]]));
  assert.equal(checked(old, next).upload_bytes, String(cellBytes));
  Object.assign(old, frame([0], [[1, 2]]));
  assert.equal(checked(old, next).copy_bytes, String(cellBytes));
});

test("off-grid, mixed, malformed and over-budget frames go through the original bridge", () => {
  const base = () => frame([4, 7], [[0, 1], [3, 2]]);
  for (const change of [
    f => f.layout.placements[0].w--,
    f => f.layout.placements[0].x++,
    f => f.layout.placements[0].x = 0.5,
    f => f.layout.placements[1].x = 0,
    f => f.layout.placements[1].id = "0",
    f => f.layout.placements[0].page = -1,
    f => f.layout.placements[0].y = height,
    f => f.ids[0] = f.ids[1],
    f => f.ids[0] = 2147483648,
    f => f.layout.width++,
    f => f.layout.pages--,
    f => f.keys.extra = "extra",
    f => f.keys["0"] = "",
    f => delete f.keys["0"],
    f => f.pixels = f.pixels.subarray(0, pageBytes - 1),
  ]) {
    const after = base();
    change(after);
    const expected = JSON.parse(migration_json(JSON.stringify(request(null, after))));
    let calls = 0;
    const run = () => gridPlan(null, after, text => {
      calls++;
      return migration_json(text);
    });
    if (expected.error) assert.throws(run, {message: expected.error});
    else assert.deepEqual(run(), expected);
    assert.equal(calls, 1);
  }
  const invalid = base();
  invalid.keys["0"] = "";
  assert.throws(() => gridPlan(invalid, base(), migration_json), /before:/);
});

test("inherited and non-enumerable fields do not bypass ordinary JSON validation", () => {
  for (const inherited of [true, false]) {
    const f = frame([5], [[0, 1]]);
    const p = f.layout.placements[0];
    if (inherited) {
      delete p.x;
      Object.setPrototypeOf(p, {x: 0});
    } else Object.defineProperty(p, "x", {enumerable: false});
    assert.throws(() => gridPlan(null, f, migration_json));
    const stream = createGridStream(migration_json);
    assert.throws(() => stream.begin(f));
    assert.throws(() => stream.commit());
  }
});

test("real glyph stream and retained same-slot input match independent stateless plans", () => {
  const cells = Buffer.alloc(glyphs.length * cellBytes);
  for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / cellBytes) + 31 * i) % 251;
  const frames = sequence(cells, reclaim_json);
  for (const [stream, method] of [
    [createGridStream(migration_json), "migrate"],
    [createGridStream(migration_json, {prevalidated: true}), "migrate"],
    [createSameSlotStream(), "sameSlot"],
  ]) {
    let prior;
    for (const f of frames) {
      const reference = planFor(method, prior, f, migration_json);
      const discarded = stream.begin(f);
      assert.throws(() => stream.begin(f));
      stream.cancel();
      assert.throws(() => stream.commit());
      const candidate = stream.begin(f);
      assert.deepEqual(candidate, reference);
      assert.deepEqual(discarded, reference);
      verify(prior, f, candidate, method);
      stream.commit();
      prior = f;
    }
  }
});

test("bounded content tokens survive cancellations, overflow fallback and a new grid", () => {
  for (const prevalidated of [true, false]) {
    let prior, calls = 0;
    const s = createGridStream(text => { calls++; return migration_json(text); }, {prevalidated});
    function step(f, cancel) {
      assert.deepEqual(s.begin(f), planFor("migrate", prior, f, migration_json));
      if (cancel) s.cancel();
      else { s.commit(); prior = f; }
    }
    const saved = frame([41], [[0, 1], [4, 2]]);
    step(saved, false);
    for (let i = 0; i < 18; i++) {
      const f = frame(Array.from({length: 16}, (_, p) => p), Array.from({length: 512}, (_, j) => [j, j % 251]));
      for (const p of f.layout.placements) f.keys[p.id] = i + "/" + p.id;
      step(f, i < 10);
      if (i < 10) step(saved, false);
    }
    assert.equal(calls, 0);
    step(frame(Array.from({length: 17}, (_, i) => i), [[512, 1]]), false);
    step(saved, false);
    step(saved, false);
    assert.equal(calls, 2);
  }
});
