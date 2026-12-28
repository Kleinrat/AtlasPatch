// Repeatable public API timings, with optional byte-for-byte comparison.
// Input construction, response checks and hashing are outside the timer.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";

const range = n => Array.from({length: n}, (_, i) => i);
const hash = text => createHash("sha256").update(text).digest("hex");

// One pinned survivor on each destination. Old pages donate one permutation
// of their cells per band, creating votes for competing logical page IDs.
function bandsRequest(count, bands, seed) {
  const placements = [], desired = [], pinned = [];
  const add = (id, page, x) => {
    placements.push({id, page, x, y: 0, w: 1, h: 1});
    desired.push(id);
  };
  for (let j = 0; j < bands; j++) {
    const perm = range(count);
    for (let i = count - 1; i > 0; i--) {
      seed = seed * 16807 % 2147483647;
      const k = seed % (i + 1);
      [perm[i], perm[k]] = [perm[k], perm[i]];
    }
    for (let row = 0; row < count; row++) {
      const index = row * bands + j;
      add("m" + String(index).padStart(6, "0"), perm[row], j);
      add("s" + index, count + row, j + bands);
      if (!j) pinned.push("s" + index);
    }
  }
  return {
    before: {width: bands * 2, height: 1, pages: count * 2, placements},
    desired, pinned, page_ids: range(count * 2).map(i => 1000 + 17 * i),
    cell_width: 1, cell_height: 1, move_budget: bands * count,
  };
}

// Dense triangular conflicts. Rotate the non-voting x positions within
// each donor page, preserving occupancy and the number of moves.
function denseRequest(n, bands, seed, transpose) {
  const width = n * bands, votes = range(n).map(() => new Map());
  const rand = limit => (seed = seed * 16807 % 2147483647) % limit;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      if (rand(100) >= 82) continue;
      const w = Math.floor((bands - 2) * (n - j) / n) + 1 + Number(rand(4) === 0);
      votes[transpose ? j : i].set(transpose ? i : j, w);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 2; j++) {
      const row = votes[transpose ? j : i], key = transpose ? i : j;
      if (i === n - 1) row.set(key, bands);
      else if (row.has(key)) row.set(key, Math.min(bands - 1, row.get(key)));
    }
  }
  const placements = [], pinned = [], desired = [], rotate = range(n).map(() => []);
  for (let i = 0; i < n; i++) {
    const id = "p" + i;
    placements.push({id, page: n + i, x: width, y: 0, w: 1, h: 1});
    pinned.push(id);
    desired.push(id);
    for (let x = 0; x < width; x++) {
      const page = (i + x) % n;
      const item = {id: "v" + String(i * width + x).padStart(7, "0"), page, x, y: 0, w: 1, h: 1};
      placements.push(item);
      desired.push(item.id);
      if (Math.floor(x / n) >= (votes[i].get(page) ?? 0)) rotate[page].push(item);
    }
  }
  for (const row of rotate) {
    const first = row[0].x;
    for (let i = 1; i < row.length; i++) row[i - 1].x = row[i].x;
    row.at(-1).x = first;
  }
  return {
    before: {width: width + 1, height: 1, pages: 2 * n, placements},
    page_ids: range(n * 2).map(i => 20001 + 13 * i), desired, pinned,
    cell_width: 1, cell_height: 1, move_budget: width * n,
  };
}

function replaceRequest(pages, perPage) {
  const n = pages * perPage;
  const placements = range(n).map(i => ({
    id: i % 9 === 0 ? "图🌕-" + i : "glyph-" + i,
    page: Math.floor(i / perPage), x: i % 16, y: Math.floor(i % perPage / 16), w: 1, h: 1,
  }));
  const desired = placements.filter((_, i) => i % 7 !== 1).map(p => p.id);
  for (let i = 0; desired.length < n; i++) desired.push("New-◆-" + i);
  return {
    before: {width: 16, height: perPage / 16, pages, placements},
    page_ids: range(pages).map(i => i * 3), desired, cell_width: 1, cell_height: 1, move_budget: n,
  };
}

export function refreshSamples() {
  return [
    ["dense", denseRequest(65, 16, 778, false)],
    ["transposed", denseRequest(65, 16, 778, true)],
    ["sparse", bandsRequest(157, 48, 111)],
    ["large", bandsRequest(1024, 3, 562)],
    ["churn", replaceRequest(48, 256)],
    ["small", replaceRequest(2, 32)],
  ];
}

async function main() {
  const files = process.argv.slice(2).map(path => pathToFileURL(path));
  if (!files.length) files.push(new URL("../cli/engine.mjs", import.meta.url));
  const engines = await Promise.all(files.map(file => import(file)));
  const result = {node: process.version, engines: files.map(f => hash(readFileSync(f))), tests: []};
  for (const [name, request] of refreshSamples()) {
    const text = JSON.stringify(request);
    const times = engines.map(() => []);
    let reference;
    for (let i = -4; i < 20; i++) {
      const order = range(engines.length);
      if (i % 2) order.reverse();
      for (const j of order) {
        const start = performance.now();
        const output = engines[j].refresh_grid_json(text);
        const elapsed = performance.now() - start;
        if (i >= 0) times[j].push(elapsed);
        if (reference === undefined) {
          const r = JSON.parse(output);
          assert.equal(r.layout.placements.length, request.desired.length);
          assert.equal(r.layout.pages, request.before.pages / (request.pinned ? 2 : 1));
          assert.equal(r.moves, request.pinned ? request.move_budget : 0);
          assert.equal(r.exact_numbering, true);
          reference = hash(output);
        }
        assert.equal(hash(output), reference, name);
      }
    }
    const ms = times.map(t => {
      const sorted = t.slice().sort((a, b) => a - b);
      return {median: (sorted[9] + sorted[10]) / 2, p95: sorted[18], samples: t};
    });
    result.tests.push({name, items: request.desired.length, input: hash(text), output: reference, ms});
  }
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
