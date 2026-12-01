// Time identical budgeted deletion requests end to end, including JSON I/O.
// node examples/benchmark_compaction.mjs [old/engine.mjs] [new/engine.mjs]
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const paths = process.argv.slice(2);
const engines = await Promise.all((paths.length ? paths : ["cli/engine.mjs"]).map(async path => ({
  path, run: (await import(pathToFileURL(resolve(path)))).layout_json,
})));
const columns = 16;
const slots = columns * columns;
const width = columns * 8;
const cells = Array.from({length: 4 * slots}, (_, i) => ({
  id: String(i).padStart(4, "0"), page: Math.floor(i / slots),
  x: i % columns * 8, y: Math.floor(i % slots / columns) * 8, w: 8, h: 8,
}));
const cases = [
  {name: "tail exceeds budget", previous: cells, keep: p => (p.x / 8 + p.y / 8) % 2 === 0,
    pages: 4, moves: 0, budget: 1},
  {name: "one tail anchor fills the last hole", previous: cells.slice(0, 2 * slots),
    keep: (_, i) => i < slots - 1 || i === slots, pages: 1, moves: 1, budget: 8},
];
for (const test of cases) {
  const kept = test.previous.filter(test.keep);
  const previous = {width, height: width, pages: test.previous.at(-1).page + 1, placements: test.previous};
  const request = JSON.stringify({width, height: width, previous, move_budget: test.budget,
    sprites: kept.map(({id, w, h}) => ({id, w, h}))});
  const reference = JSON.parse(engines[0].run(request));
  assert.equal(reference.pages, test.pages);
  assert.deepEqual(reference.placements.map(p => p.id), kept.map(p => p.id));
  const moves = reference.placements.filter((p, i) => p.page !== kept[i].page || p.x !== kept[i].x || p.y !== kept[i].y);
  assert.equal(moves.length, test.moves);
  const samples = engines.map(() => []);
  for (let round = 0; round < 13; round++) {
    for (let n = 0; n < engines.length; n++) {
      const i = (round + n) % engines.length;
      const start = performance.now();
      const text = engines[i].run(request);
      const elapsed = performance.now() - start;
      assert.deepEqual(JSON.parse(text), reference);
      if (round >= 4) samples[i].push(elapsed);
    }
  }
  for (const [i, times] of samples.entries()) {
    times.sort((a, b) => a - b);
    console.log(JSON.stringify({scenario: test.name, engine: engines[i].path, survivors: kept.length,
      budget: test.budget, pages: reference.pages, moves: moves.length, samples: times.length,
      median_ms: Number(times[Math.floor(times.length / 2)].toFixed(3))}));
  }
}
