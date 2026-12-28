// Simulated deletions from the same 94 original Kenney sprites. No install or network needed.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {parseArgs} from "node:util";
import PNG from "../studio/vendor/pngjs.cjs";
import Zip from "../studio/vendor/jszip.cjs";
import {createKit} from "../studio/src/atlas.mjs";

const {values} = parseArgs({options: {
  check: {type: "boolean"}, engine: {type: "string"}, records: {type: "string"}, timings: {type: "string"},
}});
const engine = values.engine ? pathToFileURL(values.engine) : new URL("../cli/engine.mjs", import.meta.url);
const {layout_report_json, reclaim_json, migration_json} = await import(engine.href);
const started = performance.now(), timings = {};
const hash = data => createHash("sha256").update(data).digest("hex");
const inputs = createHash("sha256"), outputs = createHash("sha256");
const seeds = [20261220, 735013, 831473, 267877, 967229], sides = [240, 256, 272, 288];
const kit = createKit(PNG, Zip);
const zip = await Zip.loadAsync(readFileSync(new URL("kenney-space-shooter-parts.zip", import.meta.url)),
  {checkCRC32: true});
const images = new Map(), keys = {}, corpus = createHash("sha256"), pixels = new Map();
for (const id of Object.keys(zip.files).sort().filter(s => /^PNG\/Parts\/[^/]+\.png$/.test(s))) {
  const bytes = await zip.file(id).async("uint8array");
  corpus.update(id + "\0").update(createHash("sha256").update(bytes).digest());
  const image = kit.decode(bytes);
  images.set(id, image);
  const key = hash(image.data);
  if (pixels.has(key)) assert.deepEqual(image.data, pixels.get(key));
  pixels.set(key, image.data);
  keys[id] = key;
}
const corpusSha256 = corpus.digest("hex");
assert.equal(corpusSha256, "0d8f53c79f7cdf813ae12d43a066809a95fe723ff8cb5b588477f8add48601c4");
assert.equal(images.size, 94);
const items = [...images].map(([id, {width: w, height: h}]) => ({id, w, h}));
const area = p => p.w * p.h;
const sum = a => a.reduce((n, p) => n + area(p), 0);
const cmp = (a, b) => a.pages - b.pages || a.moves - b.moves || a.area - b.area;
const overlap = (a, b) => a.page === b.page && a.x < b.x + b.w && b.x < a.x + a.w &&
  a.y < b.y + b.h && b.y < a.y + a.h;
const stepBytes = 16384;
const budgets = w => [["reclaim", Infinity], ["half", w * w / 2], ["quarter", w * w / 4]];
const audit = {cases: 0, rotations: 0, reclaimPlans: 0, pixelReplays: 0, zeroByteRepeats: 0};
const witnesses = JSON.parse(readFileSync(new URL("reclaim-witnesses.json", import.meta.url), "utf8"));
const bounds = [];

function run(name, fn, request) {
  const text = JSON.stringify(request);
  const start = performance.now();
  const raw = fn(text);
  (timings[name] ??= []).push(performance.now() - start);
  const result = JSON.parse(raw);
  assert(!result.error, name + ": " + result.error);
  return result;
}

// Check all IDs and geometry without using the planner's validator. Draw a
// complete reference page from the original PNGs, including transparent gaps.
function render(side, sprites, layout) {
  assert.equal(layout.width, side);
  assert.equal(layout.height, side);
  assert(Number.isInteger(layout.pages) && layout.pages > 0 && layout.pages <= sprites.length);
  const remaining = new Set(sprites.map(s => s.id)), placed = [];
  const pages = Array.from({length: layout.pages}, () => kit.blank(side, side));
  for (const p of layout.placements) {
    assert(remaining.delete(p.id), "unexpected or repeated sprite " + p.id);
    const image = images.get(p.id);
    assert(p.w === image.width && p.h === image.height);
    assert([p.page, p.x, p.y].every(Number.isInteger) && p.page >= 0 && p.page < layout.pages);
    assert(p.x >= 0 && p.y >= 0 && p.x + p.w <= side && p.y + p.h <= side);
    assert(!placed.some(q => overlap(p, q)), "overlapping sprite " + p.id);
    placed.push(p);
    kit.copyRect(image, pages[p.page], 0, 0, p.w, p.h, p.x, p.y);
  }
  assert.equal(remaining.size, 0);
  assert.equal(layout.pages, 1 + Math.max(...placed.map(p => p.page)));
  return pages.map(({data}) => Buffer.from(data.buffer, data.byteOffset, data.byteLength));
}

function baseAtlas(w) {
  const before = run("initial", layout_report_json, {width: w, height: w, sprites: items,
    previous: null, move_budget: 0}).layout;
  inputs.update(JSON.stringify(before));
  const ids = Array.from({length: before.pages}, (_, i) => i);
  const origin = new Map(before.placements.map(p => [p.id, p]));
  return {w, before, ids, origin, original: render(w, items, before)};
}

// Every target sprite is an unchanged crop of the old atlas. The only
// acceptable transfer here is an old-page read. Run in reverse order.
function replay(ctx, layout, order, repeat) {
  const {w, before, ids, original, sprites, targetKeys} = ctx;
  const expected = render(w, sprites, layout);
  const request = {before, after: layout, before_ids: ids, after_ids: order, before_keys: keys,
    target_keys: targetKeys, max_step_bytes: stepBytes};
  const plan = run("migration", migration_json, request);
  assert.equal(plan.pages.length, layout.pages);
  let fresh = 0, copied = 0;
  const actual = plan.pages.map(({page, reuse}, i) => {
    assert.equal(page, i);
    if (reuse === -1) {
      fresh++;
      return Buffer.alloc(4 * w * w);
    }
    assert.equal(ids[reuse], order[i]);
    return original[reuse];
  });
  const written = [];
  for (let i = plan.steps.length - 1; i >= 0; i--) {
    const s = plan.steps[i];
    assert.equal(s.kind, "copy");
    assert.equal(plan.pages[s.page].reuse, -1);
    assert([s.source, s.sx, s.sy, s.page, s.x, s.y, s.w, s.h].every(Number.isInteger));
    assert(s.source >= 0 && s.source < before.pages && s.w > 0 && s.h > 0);
    assert(s.sx >= 0 && s.sy >= 0 && s.sx + s.w <= w && s.sy + s.h <= w);
    assert(s.x >= 0 && s.y >= 0 && s.x + s.w <= w && s.y + s.h <= w);
    assert(area(s) * 4 <= stepBytes && !written.some(q => overlap(s, q)));
    written.push(s);
    for (let y = 0; y < s.h; y++) {
      const from = ((s.sy + y) * w + s.sx) * 4;
      original[s.source].copy(actual[s.page], ((s.y + y) * w + s.x) * 4, from, from + s.w * 4);
    }
    copied += area(s) * 4;
  }
  for (const [page, data] of expected.entries()) assert(actual[page].equals(data), "RGBA mismatch");
  assert.equal(copied, sum(layout.placements.filter(p => plan.pages[p.page].reuse === -1)) * 4);
  assert.equal(plan.staging_bytes, String(fresh * w * w * 4));
  assert.equal(plan.copy_bytes, String(copied));
  assert.equal(plan.upload_bytes, "0");
  outputs.update(JSON.stringify([layout, order, plan]));
  audit.pixelReplays++;
  if (repeat) {
    const again = run("repeat", migration_json, {...request, before: layout,
      before_ids: order, before_keys: targetKeys, max_staging_bytes: 0});
    assert.deepEqual(again.steps, []);
    assert.deepEqual([again.staging_bytes, again.copy_bytes, again.upload_bytes], ["0", "0", "0"]);
    assert.deepEqual(again.pages, order.map((_, page) => ({page, reuse: page})));
    audit.zeroByteRepeats++;
  }
  return {staging: fresh * w * w * 4, copy: copied, upload: Number(plan.upload_bytes), calls: plan.steps.length};
}

// These independent placements provide feasible upper bounds only. They
// never participate in the solver or the selection of a rotation.
function verifyWitness(ctx, choices) {
  const {w, seed, step, sprites, ids, origin, original} = ctx;
  const key = [seed, w, step].join("/");
  if (!witnesses[key]) return;
  const updates = new Map(Object.entries(witnesses[key]).map(([name, to]) => ["PNG/Parts/" + name + ".png", to]));
  const physical = sprites.map(({id}) => {
    const p = origin.get(id);
    if (!updates.has(id)) return p;
    const [page, x, y] = updates.get(id);
    assert(ids.includes(page) && (page !== p.page || x !== p.x || y !== p.y));
    return {...p, page, x, y};
  });
  const order = [...new Set(physical.map(p => p.page))];
  const placements = physical.map(p => ({...p, page: order.indexOf(p.page)}));
  const expected = render(w, sprites, {width: w, height: w, pages: order.length, placements});
  const moved = placements.filter(p => updates.has(p.id));
  assert(moved.length === updates.size && moved.length <= ctx.move_budget);
  for (const p of placements) {
    const old = origin.get(p.id);
    for (let y = 0; y < p.h; y++) {
      const from = ((old.y + y) * w + old.x) * 4, to = ((p.y + y) * w + p.x) * 4;
      assert(expected[p.page].subarray(to, to + p.w * 4).equals(original[old.page].subarray(from, from + p.w * 4)));
    }
  }
  const feasible = {pages: order.length, moves: moved.length, area: sum(moved)};
  const {pages, moves, area} = choices.reclaim;
  bounds.push({key, feasible, observed: {pages, moves, area}, missed: cmp(choices.reclaim, feasible) > 0});
  return feasible;
}

function evaluate(ctx, result, order, cap = Infinity) {
  const {ids, origin, move_budget} = ctx, {layout} = result;
  assert.equal(order.length, layout.pages);
  assert(new Set(order).size === order.length && order.every(id => ids.includes(id)));
  const moved = [], invalidated = [];
  for (const p of layout.placements) {
    const old = origin.get(p.id);
    const shifted = p.x !== old.x || p.y !== old.y;
    if (shifted || order[p.page] !== old.page) moved.push(p);
    if (shifted || p.page !== old.page) invalidated.push(p.id);
  }
  const moves = moved.length, area = sum(moved), pages = layout.pages;
  assert(moves <= move_budget && area <= cap);
  assert.equal(moves, result.page_ids ? result.moves : result.anchor_moves);
  assert.equal(String(area), result.moved_area);
  const transfer = replay(ctx, layout, order, Boolean(result.page_ids));
  if (result.page_ids) {
    audit.reclaimPlans++;
    assert.deepEqual(result.retired_ids.slice().sort(), ids.filter(i => !order.includes(i)).sort());
    assert.deepEqual(result.moved.slice().sort(), moved.map(p => p.id).sort());
    assert.deepEqual(result.invalidated.slice().sort(), invalidated.sort());
    assert.equal(result.logical_changes, invalidated.length);
    assert.equal(result.saved_bytes, String((ids.length - pages) * 4 * ctx.w ** 2));
    assert(transfer.staging <= Number(result.staging_upper_bytes));
    assert.equal(result.optimal, result.proof !== "none");
    assert(result.page_lower_bound <= pages);
  } else audit.rotations++;
  return {pages, moves, area, logical: invalidated.length, ...transfer};
}

function compare(ctx) {
  const {w, before, ids, sprites, move_budget} = ctx;
  const keep = sprites.map(p => p.id), wanted = new Set(keep);
  const live = ids.map(i => before.placements.filter(p => wanted.has(p.id) && p.page === i));
  const count = live.map(row => row.length), carriedArea = live.map(sum);
  const last = ids.length - 1;
  const durations = [];
  const alts = ids.map(retire => {
    const order = [...ids.filter(i => i !== retire), retire];
    const previous = {...before, placements: before.placements.map(p => ({...p, page: order.indexOf(p.page)}))};
    const strategy = retire === last ? "fixed" : "otherTails";
    const rep = run(strategy, layout_report_json, {width: w, height: w, previous, sprites, move_budget});
    durations.push(timings[strategy].at(-1));
    const active = order.slice(0, rep.layout.pages);
    return {retire, order: active, ...evaluate(ctx, rep, active)};
  });
  const better = (a, b) => cmp(a, b) || b.retire - a.retire;
  const pick = (scores, label) => {
    const index = ids.slice().sort((a, b) => scores[a] - scores[b] || b - a)[0];
    (timings[label] ??= []).push(durations[last] + (index === last ? 0 : durations[index]));
    return [alts[last], alts[index]].sort(better)[0].retire;
  };
  (timings.rotations ??= []).push(durations.reduce((a, b) => a + b, 0));
  const sparse = pick(count, "byCount"), smallArea = pick(carriedArea, "byArea");
  const best = alts.slice().sort(better)[0].retire;
  const choices = {fixed: alts[last], byCount: alts[sparse], byArea: alts[smallArea], rotations: alts[best]};
  for (const [name, cap] of budgets(w)) {
    const rep = run(name, reclaim_json, {before, page_ids: ids, keep, move_budget,
      max_moved_area: Number.isFinite(cap) ? cap : undefined});
    const score = evaluate(ctx, rep, rep.page_ids, cap);
    const {proof, limit_hit, trials, strategy, page_lower_bound} = rep;
    choices[name] = {...score, proof, limit_hit, trials, strategy, page_lower_bound};
  }
  const witness = verifyWitness(ctx, choices);
  const candidates = [...alts, ...budgets(w).map(([name]) => choices[name])];
  if (witness) candidates.push(witness);
  for (const [name, cap] of budgets(w)) {
    const result = choices[name];
    for (const alt of candidates) {
      if (alt.area > cap) continue;
      assert(result.page_lower_bound <= alt.pages, "lower bound exceeds feasible pages");
      if (result.proof !== "none") assert(cmp(result, alt) <= 0, "certificate contradicted by a feasible layout");
    }
  }
  const legacy = {w, step: ctx.step, retain: keep.length, move_budget, count, carriedArea,
    alts: alts.map(({retire, order, pages, moves, area}) => ({retire, order, pages, moves, area})),
    last, sparse, smallArea, best};
  return {legacy, choices};
}

function sample(seed, atlases) {
  let state = seed;
  const rows = [];
  for (const atlas of atlases) {
    for (let step = 0; step < 30; step++) {
      // Reset the shuffle only at the start of a seed, never between sizes.
      const order = items.map(p => p.id);
      for (let i = order.length - 1; i > 0; i--) {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        const j = Math.floor(state / 4294967296 * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const wanted = new Set(order.slice(0, [38, 47, 56, 66, 75][step % 5]));
      const move_budget = [6, 10, 14][Math.floor(step / 5) % 3];
      const sprites = items.filter(p => wanted.has(p.id));
      const targetKeys = Object.fromEntries(sprites.map(p => [p.id, keys[p.id]]));
      inputs.update(JSON.stringify([seed, atlas.w, step, move_budget, sprites]));
      try {
        rows.push({seed, ...compare({...atlas, seed, step, move_budget, sprites, targetKeys})});
      } catch (e) {
        throw new Error("seed " + seed + ", page " + atlas.w + ", step " + step, {cause: e});
      }
      audit.cases++;
    }
  }
  return rows;
}

const atlases = sides.map(baseAtlas);
const rows = seeds.flatMap(seed => sample(seed, atlases));
assert.equal(audit.cases, 600);
assert.equal(audit.rotations, 2400);
assert.equal(audit.reclaimPlans, 1800);
assert.equal(audit.pixelReplays, 4200);
assert.equal(audit.zeroByteRepeats, 1800);
assert.equal(bounds.length, Object.keys(witnesses).length);
const strategies = Object.keys(rows[0].choices);
function totals(name) {
  const out = {pages: 0, rgbaBytes: 0, savedVsFixed: 0, moves: 0, area: 0, logical: 0,
    staging: 0, peakStaging: 0, copy: 0, upload: 0, calls: 0, fewer: 0, more: 0};
  for (const {legacy: {w}, choices} of rows) {
    const c = choices[name];
    for (const k of ["pages", "moves", "area", "logical", "staging", "copy", "upload", "calls"]) out[k] += c[k];
    out.rgbaBytes += 4 * w * w * c.pages;
    out.savedVsFixed += 4 * w * w * (choices.fixed.pages - c.pages);
    out.fewer += Number(c.pages < choices.fixed.pages);
    out.more += Number(c.pages > choices.fixed.pages);
    out.peakStaging = Math.max(out.peakStaging, c.staging);
    if (c.proof) {
      out.proofs ??= {};
      out.proofs[c.proof] = (out.proofs[c.proof] ?? 0) + 1;
      out.limits = (out.limits ?? 0) + Number(c.limit_hit);
      out.trials = (out.trials ?? 0) + c.trials;
    }
  }
  return out;
}
function cases(test) {
  const hits = rows.filter(r => test(r.choices));
  return {count: hits.length, examples: hits.slice(0, 3).map(({seed, legacy: {w, step}, choices}) => ({
    seed, w, step, costs: Object.fromEntries(["fixed", "rotations", "reclaim", "half", "quarter"].map(k => {
      const c = choices[k];
      return [k, [c.pages, c.moves, c.area]];
    })),
  }))};
}
const report = {
  corpusSha256, seeds, sides, stepBytes, audit,
  inputSha256: inputs.digest("hex"),
  baselineSha256: hash(JSON.stringify(rows.map(({seed, legacy}) => [seed, legacy]))),
  outputSha256: outputs.digest("hex"),
  decisionsSha256: hash(JSON.stringify(rows.map(r => r.choices))),
  witnessesSha256: hash(JSON.stringify(witnesses)), bounds,
  strategies: Object.fromEntries(strategies.map(name => [name, totals(name)])),
  comparisons: {
    fewerThanBothRankings: cases(c => c.reclaim.pages < Math.min(c.byArea.pages, c.byCount.pages)),
    beatsRotations: cases(c => cmp(c.reclaim, c.rotations) < 0),
    losesToRotations: cases(c => cmp(c.reclaim, c.rotations) > 0),
    unproven: cases(c => c.reclaim.proof === "none"),
    moreMovedPixelsThanFixed: cases(c => c.reclaim.area > c.fixed.area),
    quarterCostsExtraPages: cases(c => c.quarter.pages > c.reclaim.pages),
    cappedBeatsUncapped: cases(c => cmp(c.half, c.reclaim) < 0 || cmp(c.quarter, c.reclaim) < 0),
  },
};
if (values.records) writeFileSync(values.records, JSON.stringify(rows) + "\n");
if (values.timings) {
  const observations = {node: process.version, platform: process.platform, arch: process.arch,
    engineSha256: hash(readFileSync(engine)), elapsedMs: performance.now() - started, bridgeMs: {}};
  for (const [name, samples] of Object.entries(timings)) {
    samples.sort((a, b) => a - b);
    observations.bridgeMs[name] = {count: samples.length, total: samples.reduce((s, v) => s + v, 0),
      median: samples[Math.ceil(samples.length / 2) - 1], p95: samples[Math.ceil(samples.length * .95) - 1]};
  }
  writeFileSync(values.timings, JSON.stringify(observations, null, 2) + "\n");
}
if (values.check) {
  assert.deepEqual(report, JSON.parse(readFileSync(new URL("reclaim-results.json", import.meta.url), "utf8")));
  console.log("Verified 600 updates, 2400 rotations, 1800 reclaim plans, 4200 RGBA replays and 1800 zero-byte repeats.");
  console.table(Object.fromEntries(strategies.map(name => {
    const {pages, savedVsFixed, moves, area, logical, fewer, more} = report.strategies[name];
    return [name, {pages, savedVsFixed, moves, area, logical, fewer, more}];
  })));
  console.log("Known placements beating uncapped reclaim: " + bounds.filter(b => b.missed).length + "/" + bounds.length);
} else {
  console.log(JSON.stringify(report, null, 2));
}
