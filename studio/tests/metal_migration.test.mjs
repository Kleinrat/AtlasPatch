import test from "node:test";
import assert from "node:assert/strict";
import {migration_json, reclaim_json} from "../../cli/engine.mjs";
import {
  cellBytes, glyphs, height, pageBytes, plansFor, request, sequence, stepLimit, verify, width,
} from "../../examples/metal/migration/workload.mjs";

// Vary rows, columns and channels for the portable CPU oracle.
const cells = Buffer.alloc(glyphs.length * cellBytes);
for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / cellBytes) + (i % cellBytes) * 31) % 251;
const frames = sequence(cells, reclaim_json);
const plan = input => JSON.parse(migration_json(JSON.stringify(input)));

test("glyph window migrates a cycle, scrolls, clears, releases and repeats", () => {
  const runs = {};
  for (const [i, after] of frames.entries()) {
    const {migrate, noCopy, whole} = plansFor(migration_json, frames[i - 1], after);
    assert.equal(Number(noCopy.upload_bytes), Number(migrate.upload_bytes) + Number(migrate.copy_bytes));
    assert.ok(Number(whole.upload_bytes) >= Number(noCopy.upload_bytes));
    runs[after.name] = migrate;
  }
  const {cycle, evictRow, overwrite, refill, remap, clearPage, release, repeat} = runs;
  assert.equal(cycle.upload_bytes, "0");
  assert.equal(cycle.copy_bytes, String(3 * pageBytes));
  const cross = cycle.steps.filter(s => s.page !== s.source);
  assert.deepEqual(new Set(cross.map(s => [s.source, s.page].join("->"))), new Set(["1->2", "2->3", "3->1"]));
  assert.equal(cross.reduce((n, s) => n + s.w * s.h * 4, 0), 24 * cellBytes);
  for (let i = 1; i <= 8; i++) {
    assert.equal(runs["scroll" + i].upload_bytes, String(7 * cellBytes));
    assert.equal(runs["scroll" + i].copy_bytes, String(89 * cellBytes));
  }
  assert.equal(evictRow.copy_bytes, String(24 * cellBytes));
  assert.equal(evictRow.upload_bytes, "0");
  assert.equal(overwrite.upload_bytes, String(cellBytes));
  assert.equal(refill.upload_bytes, String(8 * cellBytes));
  assert.deepEqual(remap.pages.map(p => p.reuse), [2, 0, 3, 1]);
  assert.equal(clearPage.staging_bytes, String(pageBytes));
  assert.equal(clearPage.pages[0].reuse, -1);
  assert.deepEqual(clearPage.steps, []);
  const original = frames.find(f => f.name === "clearPage");
  const reduced = frames.find(f => f.name === "reclaim");
  assert.deepEqual(reduced.ids, [7, 41]);
  assert.deepEqual(reduced.reclaim.retired_ids, [99, 108]);
  assert.equal(reduced.reclaim.saved_bytes, String(2 * pageBytes));
  const moved = [];
  for (const p of reduced.layout.placements) {
    const q = original.layout.placements.find(q => q.id === p.id);
    const from = original.ids[q.page], to = reduced.ids[p.page];
    if (from === to && q.x === p.x && q.y === p.y) continue;
    assert.equal(from, 108);
    assert.equal(to, 7);
    moved.push(p.id);
  }
  assert.equal(moved.length, 2);
  assert.deepEqual(new Set(moved), new Set(reduced.reclaim.moved));
  assert.equal(runs.reclaim.upload_bytes, "0");
  assert.equal(runs.reclaim.copy_bytes, String(pageBytes));
  assert.equal(runs.reclaim.staging_bytes, String(pageBytes));
  assert.deepEqual(release.pages, [{page: 0, reuse: 1}]);
  for (const p of [remap, release, repeat]) {
    assert.deepEqual(p.steps, []);
    assert.equal(p.staging_bytes, "0");
  }
});

test("reject one byte below the shadow budget, then retry with narrow blits", () => {
  const [before, after] = frames, input = request(before, after);
  const saved = Buffer.from(before.pixels);
  input.max_staging_bytes = String(3 * pageBytes - 1);
  assert.match(plan(input).error, /max_staging_bytes/);
  input.max_staging_bytes = String(3 * pageBytes);
  input.max_step_bytes = 511;
  const p = plan(input);
  verify(before, after, p, "migrate");
  assert.ok(p.steps.every(s => s.w * s.h * 4 <= 508));
  assert.ok(before.pixels.equals(saved));
});

test("host rejects stale glyph content keys, copy damage and writes into reused pages", () => {
  const i = frames.findIndex(f => f.name === "overwrite");
  const before = frames[i - 1], after = frames[i];
  const stale = plan({...request(before, after), target_keys: before.keys});
  assert.throws(() => verify(before, after, stale, "migrate"), /replay mismatch/);
  const p = plan(request(before, after));
  const copy = p.steps.find(s => s.kind === "copy");
  copy.source = 0;
  assert.throws(() => verify(before, after, p, "migrate"), /replay mismatch/);
  copy.page = 0;
  assert.throws(() => verify(before, after, p, "migrate"));
  verify(before, after, plan(request(before, after)), "migrate");
});

test("clear fresh pages with holes, never omit a clear on the strength of an area sum", () => {
  const tables = {};
  for (const [i, after] of frames.entries()) {
    const {migrate, noCopy, whole} = plansFor(migration_json, frames[i - 1], after);
    assert.deepEqual(migrate.clear, noCopy.clear);
    assert.ok(!whole.clear.includes(true));
    tables[after.name] = migrate;
  }
  assert.deepEqual(tables.seed.clear, [true, false, false, false]);
  assert.deepEqual(tables.cycle.clear, [false, false, false, false]);
  assert.deepEqual(tables.evictRow.clear, [false, true, false, false]);
  assert.deepEqual(tables.clearPage.clear, [true, false, false, false]);
  assert.ok(!tables.repeat.clear.includes(true));
  // A duplicated write paints the same pixels but cannot prove full coverage.
  const i = frames.findIndex(f => f.name === "evictRow");
  const p = tables.evictRow;
  const step = p.steps.find(s => s.page === 1 && s.w * s.h * 4 === 8 * cellBytes);
  assert.ok(step);
  p.steps.push({...step});
  p.copy_bytes = String(Number(p.copy_bytes) + 8 * cellBytes);
  assert.equal(p.steps.reduce((n, s) => n + s.w * s.h * 4, 0), pageBytes);
  assert.throws(() => verify(frames[i - 1], frames[i], p, "migrate"), /overlapping destination/);
});

test("one transparent unwritten pixel still requires a clear", () => {
  const after = {name: "one-pixel", ids: [5], pixels: Buffer.alloc(pageBytes)};
  const p = {pages: [{page: 0, reuse: -1}], steps: [], staging_bytes: String(pageBytes),
    copy_bytes: "0", upload_bytes: String(pageBytes - 4)};
  const upload = (x, y, w, h) => ({kind: "upload", page: 0, source: -1, sx: x, sy: y, x, y, w, h});
  const rows = Math.floor(stepLimit / (width * 4));
  for (let y = 0; y < height - 1; y += rows) {
    p.steps.push(upload(0, y, width, Math.min(rows, height - 1 - y)));
  }
  p.steps.push(upload(0, height - 1, width - 1, 1));
  assert.deepEqual(verify(undefined, after, p, "noCopy"), [true]);
  p.steps.push(upload(width - 1, height - 1, 1, 1));
  p.upload_bytes = String(pageBytes);
  assert.deepEqual(verify(undefined, after, p, "noCopy"), [false]);
});
