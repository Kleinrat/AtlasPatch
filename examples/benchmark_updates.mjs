// Compare the same end-to-end JSON requests against one or two compiled engines.
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const paths = process.argv.slice(2);
const engines = await Promise.all((paths.length ? paths : ["cli/engine.mjs"]).map(async path => ({
  path, run: (await import(pathToFileURL(resolve(path)))).layout_json,
})));
const side = 64;
const placements = Array.from({length: side * side}, (_, i) => ({
  id: String(i).padStart(4, "0"), page: 0, x: (i % side) * 8, y: Math.floor(i / side) * 8, w: 8, h: 8,
}));
const previous = {width: 512, height: 512, pages: 1, placements};
const sprites = placements.map(({id,w,h}) => ({id,w,h}));
for (const [scenario, updated] of [
  ["same-size update", sprites], ["remove half", sprites.filter((_, i) => i % 2 === 0)],
  ["replace one ID", [...sprites.slice(1), {...sprites[0],id:"new"}]],
]) {
  const request = JSON.stringify({width:512,height:512,previous,sprites:updated,move_budget:0});
  const expected = JSON.parse(engines[0].run(request));
  assert.equal(expected.pages,1);
  const durations = engines.map(() => []);
  for (let round = 0; round < 11; round++) {
    for (let offset = 0; offset < engines.length; offset++) {
      const index = (round + offset) % engines.length;
      const start = performance.now();
      const output = engines[index].run(request);
      const elapsed = performance.now() - start;
      if (round >= 2) durations[index].push(elapsed);
      assert.deepEqual(JSON.parse(output),expected);
    }
  }
  for (const [i, values] of durations.entries()) {
    values.sort((a,b) => a-b);
    console.log(JSON.stringify({scenario,engine:engines[i].path,sprites:updated.length,samples:values.length,
      median_ms:Number(values[Math.floor(values.length / 2)].toFixed(2))}));
  }
}
