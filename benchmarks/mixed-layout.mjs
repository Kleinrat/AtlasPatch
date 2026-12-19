// Replay known one-page high-density updates and a fixed public PNG corpus.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {parseArgs} from "node:util";
import PNG from "../studio/vendor/pngjs.cjs";
import Zip from "../studio/vendor/jszip.cjs";
import {createKit} from "../studio/src/atlas.mjs";

const {values, positionals} = parseArgs({
  options: {assets: {type: "string"}, check: {type: "string"}}, allowPositionals: true,
});
assert(positionals.length <= 2, "pass up to two engine paths (baseline first)");
const defaultEngine = new URL("../cli/engine.mjs", import.meta.url);
const engines = [];
for (const file of positionals.length ? positionals.map(p => pathToFileURL(resolve(p))) : [defaultEngine]) {
  const {layout_json} = await import(file.href);
  engines.push({run: layout_json, sha256: hash(readFileSync(file))});
}
function hash(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
const sizes = placements => placements.map(({id, w, h}) => ({id, w, h}));
const place = (id, x, y, w, h) => ({id, page: 0, x, y, w, h});
function checkGeometry(request, layout) {
  const {width, height, sprites, previous, move_budget} = request;
  assert.equal(layout.width, width);
  assert.equal(layout.height, height);
  assert(Number.isInteger(layout.pages) && layout.pages > 0);
  assert.equal(layout.placements.length, sprites.length);
  const expected = new Map(sprites.map(s => [s.id, s]));
  assert.equal(expected.size, sprites.length);
  const anchors = new Map(previous?.placements.map(p => [p.id, p]));
  let moved = 0;
  const seen = [];
  for (const p of layout.placements) {
    const s = expected.get(p.id);
    assert(s && p.w === s.w && p.h === s.h && p.w > 0 && p.h > 0);
    expected.delete(p.id);
    assert([p.page, p.x, p.y, p.w, p.h].every(Number.isInteger));
    assert(p.page >= 0 && p.page < layout.pages && p.x >= 0 && p.y >= 0);
    assert(p.x + p.w <= width && p.y + p.h <= height);
    for (const q of seen) {
      assert(p.page !== q.page || p.x >= q.x + q.w || q.x >= p.x + p.w ||
        p.y >= q.y + q.h || q.y >= p.y + p.h, 'overlap: ' + p.id + ' / ' + q.id);
    }
    seen.push(p);
    const a = anchors.get(p.id);
    if (a && a.w === p.w && a.h === p.h && (a.page !== p.page || a.x !== p.x || a.y !== p.y)) moved++;
  }
  assert.equal(expected.size, 0);
  assert(moved <= move_budget);
  return moved;
}
function trial(previous, witness) {
  const {width, height} = previous;
  const request = {width, height, sprites: sizes(witness), previous, move_budget: 1};
  assert.equal(checkGeometry(request, {width, height, pages: 1, placements: witness}), 0);
  const serialized = JSON.stringify(request);
  return engines.map(engine => {
    const layout = JSON.parse(engine.run(serialized));
    return {pages: layout.pages, moved: checkGeometry(request, layout)};
  });
}
const previous = {width: 128, height: 128, pages: 1, placements: [
  place("a0", 0, 0, 64, 64), place("a1", 64, 0, 64, 64),
  place("a2", 0, 64, 64, 64), place("a3", 64, 64, 64, 64),
]};
function denseSamples(seed) {
  let state = seed;
  function draw(limit) {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) % limit;
  }
  const rows = [];
  // Advance the original generator through the six smaller sizes to preserve the sample identities.
  for (const total of [5, 6, 7, 8, 9, 10, 12, 16]) {
    for (const margin of [0, 2]) {
      const counts = engines.map(() => ({onePageZeroMoves: 0, onePageOneMove: 0, extraPage: 0}));
      const compared = {fewerPages: 0, samePages: 0, morePages: 0};
      for (let t = 0; t < 300; t++) {
        const parts = previous.placements.slice(1);
        while (parts.length < total - 1) {
          const options = parts.filter(r => r.w >= 16 || r.h >= 16);
          const p = options[draw(options.length)];
          const splitWidth = p.h < 16 || (p.w >= 16 && draw(2));
          const cut = 8 * (1 + draw((splitWidth ? p.w : p.h) / 8 - 1));
          const halves = splitWidth
            ? [{...p, w: cut}, {...p, w: p.w - cut, x: p.x + cut}]
            : [{...p, h: cut}, {...p, h: p.h - cut, y: p.y + cut}];
          parts.splice(parts.indexOf(p), 1, ...halves);
        }
        if (total < 12) continue;
        const witness = [previous.placements[0], ...parts.map((p, i) => ({
          ...p, id: 'new' + i, w: p.w - margin, h: p.h - margin,
        }))];
        const results = trial(previous, witness);
        for (const [index, {pages, moved}] of results.entries()) {
          if (pages > 1) counts[index].extraPage++;
          else if (moved) counts[index].onePageOneMove++;
          else counts[index].onePageZeroMoves++;
        }
        if (results.length === 2) {
          const diff = results[1].pages - results[0].pages;
          compared[diff < 0 ? "fewerPages" : diff > 0 ? "morePages" : "samePages"]++;
        }
      }
      if (total >= 12) rows.push({seed, total, margin, trials: 300, counts,
        ...(engines.length === 2 ? {compared} : {})});
    }
  }
  return rows;
}
function boundary(total) {
  const row = [];
  for (let i = 0; i < 16; i++) {
    const parts = i < total - 21 ? 2 : 1;
    for (let j = 0; j < parts; j++) {
      row.push(place("icon" + row.length, i * 8 + j * 8 / parts, 128, 8 / parts, 32));
    }
  }
  const anchors = [place("a", 0, 96, 32, 32), place("b", 64, 0, 64, 64), ...row];
  const previous = {width: 128, height: 160, pages: 1, placements: [...anchors, place("c", 0, 0, 64, 96)]};
  const witness = [...anchors, place("n", 64, 64, 64, 64), place("o", 0, 0, 64, 32), place("p", 32, 32, 32, 96)];
  assert.equal(witness.length, total);
  checkGeometry({...previous, sprites: sizes(previous.placements), move_budget: 0}, previous);
  return {total, feasible: {pages: 1, moved: 0}, observed: trial(previous, witness)};
}
const kit = createKit(PNG, Zip);
async function readParts(file) {
  const zip = await Zip.loadAsync(readFileSync(file), {checkCRC32: true});
  const names = Object.keys(zip.files).filter(n => /^PNG\/Parts\/[^/]+\.png$/.test(n)).sort();
  const images = new Map();
  const digest = createHash("sha256");
  for (const name of names) {
    const bytes = await zip.file(name).async("uint8array");
    digest.update(name + "\0").update(createHash("sha256").update(bytes).digest());
    images.set(name, kit.decode(bytes));
  }
  assert.equal(images.size, 94);
  const sha256 = digest.digest("hex");
  assert.equal(sha256, "0d8f53c79f7cdf813ae12d43a066809a95fe723ff8cb5b588477f8add48601c4");
  return {images, sha256};
}
function checkSourcePixels(atlas, source) {
  for (const p of atlas.layout.placements) {
    assert.deepEqual(kit.crop(atlas.images[p.page], p).data, source.get(p.id).data);
  }
}
// Choose an unused real part that fits its predecessor without resampling.
// The smaller-part sweep reserves every third ID and maximizes replacement
// area, with the sorted archive paths breaking ties.
function replacements(before, images, smaller) {
  const after = new Map();
  for (const [name, image] of before) {
    let id = name, best = 0;
    if (!smaller || after.size % 3 !== 0) {
      for (const [key, other] of images) {
        if (before.has(key) || after.has(key) || other.width > image.width || other.height > image.height) continue;
        const area = other.width * other.height;
        if ((area < image.width * image.height) === smaller && area > best) {
          id = key;
          best = area;
        }
      }
    }
    after.set(id, images.get(id));
  }
  return after;
}
async function realUpdates(corpus) {
  const {images} = corpus, names = [...images.keys()], rows = [], sweep = [], used = new Set();
  const area = assets => [...assets.values()].reduce((a, im) => a + im.width * im.height, 0);
  const replacementsBySize = [], smallerParts = [];
  for (const total of [12, 16, 32, 33]) {
    const variants = [false, true].map(smaller => ({
      smaller, replaced: 0, swapped: engines.map(() => ({pages: 0, overflow: 0, fewer: 0, fixedDelivery: 0})),
    }));
    let basePages = 0;
    const counts = engines.map(() => ({onePage: 0, pages: 0, moved: 0}));
    const compared = {fewerPages: 0, samePages: 0, morePages: 0};
    for (let start = 0; start < names.length; start++) {
      const fixedReplay = [0, 31, 62].includes(start);
      const replay = fixedReplay || (total === 33 && start === 38);
      const slice = (offset, count) => new Map(Array.from({length: count}, (_, i) => {
        const name = names[(start + 37 * (offset + i)) % names.length];
        return [name, images.get(name)];
      }));
      const remove = Math.floor(total / 4), before = slice(0, total), after = slice(remove, total);
      // Aim for 85% nominal occupancy of one square page using the larger rectangle-area sum.
      const side = 8 * Math.ceil(Math.sqrt(Math.max(area(before), area(after)) / 0.85) / 8);
      const base = kit.pack(before, null, side, side, 0, engines[0].run);
      checkGeometry({width: side, height: side, sprites: [...before].map(([id, im]) => ({
        id, w: im.width, h: im.height})), move_budget: 0}, base.layout);
      if (replay) {
        if (fixedReplay) for (const name of [...before.keys(), ...after.keys()]) used.add(name);
        checkSourcePixels(base, before);
      }
      basePages += base.layout.pages;
      for (const variant of variants) {
        const skins = replacements(before, images, variant.smaller);
        variant.replaced += [...skins.keys()].filter(id => !before.has(id)).length;
        const request = {width: side, height: side, previous: base.layout, move_budget: 0,
          sprites: [...skins].map(([id, im]) => ({id, w: im.width, h: im.height}))};
        for (const [index, engine] of engines.entries()) {
          const skin = kit.pack(skins, base, side, side, 0, engine.run);
          assert.equal(checkGeometry(request, skin.layout), 0);
          checkSourcePixels(skin, skins);
          const entry = variant.swapped[index];
          entry.pages += skin.layout.pages;
          entry.overflow += Number(skin.layout.pages > base.layout.pages);
          entry.fewer += Number(skin.layout.pages < base.layout.pages);
          if (fixedReplay) {
            const patch = await kit.makePatch(base, skin);
            assert.deepEqual(await kit.applyPatch(base, patch.bytes), skin);
            entry.fixedDelivery += kit.delivery(patch, await kit.writeAtlas(skin)).bytes;
          }
        }
      }
      const results = [], pages = [];
      const request = {width: side, height: side, previous: base.layout, move_budget: 1,
        sprites: [...after].map(([id, im]) => ({id, w: im.width, h: im.height}))};
      for (const [index, engine] of engines.entries()) {
        const target = kit.pack(after, base, side, side, 1, engine.run);
        const moved = checkGeometry(request, target.layout);
        pages.push(target.layout.pages);
        counts[index].onePage += Number(target.layout.pages === 1);
        counts[index].pages += target.layout.pages;
        counts[index].moved += moved;
        if (!replay) continue;
        checkSourcePixels(target, after);
        const patch = await kit.makePatch(base, target);
        const restored = await kit.applyPatch(base, patch.bytes);
        assert.deepEqual(restored, target);
        const full = await kit.writeAtlas(target);
        const delivery = kit.delivery(patch, full);
        results.push({pages: target.layout.pages, moved, changedPixels: patch.changedPixels,
          patchBytes: patch.bytes.length, fullBytes: full.length, delivery,
          replaySha256: await kit.identity(restored)});
      }
      if (engines.length === 2) {
        const diff = pages[1] - pages[0];
        compared[diff < 0 ? "fewerPages" : diff > 0 ? "morePages" : "samePages"]++;
      }
      if (replay) rows.push({sample: fixedReplay ? "fixed" : "page-count-example", total, start,
        removed: remove, added: remove, side, targetArea: area(after),
        basePages: base.layout.pages, baseSha256: await kit.identity(base), results});
    }
    for (const {smaller, replaced, swapped} of variants) {
      (smaller ? smallerParts : replacementsBySize).push({total, trials: names.length, replaced, basePages, swapped});
    }
    sweep.push({total, trials: names.length, counts, ...(engines.length === 2 ? {compared} : {})});
  }
  return {name: "Space Shooter Redux / PNG/Parts", images: images.size, fixedReplaySourceImages: used.size,
    distinctDimensions: new Set([...images.values()].map(im => im.width + 'x' + im.height)).size,
    corpusSha256: corpus.sha256, sweep, replacementsBySize, smallerParts, rows};
}

function oneEngine(report, index) {
  return {
    engineSha256: report.engineSha256[index],
    dense: report.dense.map(({counts, compared, ...row}) => ({...row, counts: counts[index]})),
    boundary: report.boundary.map(({observed, ...row}) => ({...row, observed: observed[index]})),
    real: {...report.real,
      replacementsBySize: report.real.replacementsBySize.map(({swapped, ...row}) => ({...row, swapped: swapped[index]})),
      smallerParts: report.real.smallerParts.map(({swapped, ...row}) => ({...row, swapped: swapped[index]})),
      sweep: report.real.sweep.map(({counts, compared, ...row}) => ({...row, counts: counts[index]})),
      rows: report.real.rows.map(({results, ...row}) => ({...row, results: results[index]}))},
  };
}
const report = {engineSha256: engines.map(e => e.sha256),
  dense: [377213, 172813, 20261212].flatMap(denseSamples), boundary: [32, 33, 37].map(boundary),
  real: await realUpdates(await readParts(values.assets ?? new URL("kenney-space-shooter-parts.zip", import.meta.url))),
};
if (values.check) {
  const recorded = JSON.parse(readFileSync(values.check, "utf8"));
  if (engines.length === recorded.engineSha256.length) assert.deepEqual(report, recorded);
  else {
    assert.equal(engines.length, 1);
    const index = recorded.engineSha256.indexOf(report.engineSha256[0]);
    assert(index >= 0, "this engine's SHA-256 does not occur in the reference report");
    assert.deepEqual(oneEngine(report, 0), oneEngine(recorded, index));
  }
}
console.log(JSON.stringify(report, null, 2));
