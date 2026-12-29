// Independent CPU replay. The installed MoonBit renderer never sees this checker.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const [input, engine, output] = process.argv.slice(2),
  env = resolve(input);
const read = (n) => readFileSync(resolve(env, n)),
  get = (n) => JSON.parse(read(n)),
  sha = (x) => createHash("sha256").update(x).digest("hex");
const core = await import(pathToFileURL(resolve(engine)));
const frames = read("js.ndjson");
assert.ok(frames.equals(read("native.ndjson")), "JS and native differ");
const data = frames
    .toString()
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s)),
  events = get("events.json");
const sprites = read("pixels.bin"),
  stats = get("source-info.json"),
  source = stats.stats;
assert.equal(sha(sprites), stats.iconsSha256);
assert.equal(sha(read("events.json")), stats.eventsSha256);
assert.equal(data.length, 8);
const edge = 192,
  side = 24,
  bytes = 4 * edge * edge,
  tile = 4 * side * side;
assert.equal(sprites.length, stats.uniqueSVG * tile);
assert.deepEqual(
  data.map((d) => d.version),
  ["11.0.0", "12.0.0", "13.0.0", "14.0.0", "15.0.0", "16.0.0", "15.0.0", "16.0.0"],
);
const load = (i) => sprites.subarray(i * tile, (i + 1) * tile);
function invoke(k, params) {
  const result = JSON.parse(core[k](JSON.stringify(params)));
  assert.equal(result.error, undefined, k + ": " + result.error);
  return result;
}
function atlas(info, pixels) {
  const { layout, ids } = info;
  assert.equal(layout.width, edge);
  assert.equal(layout.height, edge);
  assert.equal(layout.pages, ids.length);
  assert.equal(ids.length, new Set(ids).size);
  assert.equal(layout.placements.length, pixels.size);
  const pages = ids.map(() => Buffer.alloc(bytes)),
    keys = {},
    places = new Map(),
    occupancy = new Set(),
    counts = ids.map(() => 0);
  for (const p of layout.placements) {
    const { id, page, x, y, w, h } = p;
    assert.ok(!places.has(id) && pixels.has(id));
    assert.ok(
      w === side &&
        h === side &&
        x % side === 0 &&
        y % side === 0 &&
        x >= 0 &&
        y >= 0 &&
        x + w <= edge &&
        y + h <= edge,
    );
    assert.ok(Number.isInteger(page) && page >= 0 && page < pages.length);
    const k = [page, x, y].join();
    assert.ok(!occupancy.has(k));
    occupancy.add(k);
    const raw = pixels.get(id);
    assert.equal(raw.length, tile);
    keys[id] = sha(raw);
    counts[page]++;
    places.set(id, p);
    for (let dy = 0; dy < h; dy++)
      raw.copy(pages[page], 4 * ((y + dy) * edge + x), 4 * dy * side, 4 * (dy + 1) * side);
  }
  return { layout, ids, pages, keys, places, counts };
}
function moved(before, after) {
  let moved = 0,
    logical = 0;
  for (const [id, p] of after.places) {
    const old = before.places.get(id);
    if (!old) continue;
    const shift = p.x !== old.x || p.y !== old.y;
    if (shift || before.ids[old.page] !== after.ids[p.page]) moved++;
    if (shift || old.page !== p.page) logical++;
  }
  return { moved, logical };
}
function verify(before, after, expected) {
  const request = {
    before: before.layout,
    after: after.layout,
    before_ids: before.ids,
    after_ids: after.ids,
    before_keys: before.keys,
    target_keys: after.keys,
    max_step_bytes: 65536,
  };
  const plan = invoke("migration_json", request);
  const writes = plan.pages.map((p) => (p.reuse < 0 ? Buffer.alloc(bytes) : before.pages[p.reuse]));
  const oldHashes = new Set(Object.values(before.keys));
  const oldPages = before.pages.map(sha),
    fresh = plan.pages.filter((p) => p.reuse < 0).length;
  const stage = fresh * bytes;
  const inevitable =
    after.layout.placements.filter(
      (p) => plan.pages[p.page].reuse < 0 && !oldHashes.has(after.keys[p.id]),
    ).length * tile;
  assert.equal(stage, +plan.staging_bytes);
  assert.equal(inevitable, +plan.upload_bytes);
  if (stage > 0)
    assert.match(
      JSON.parse(
        core.migration_json(JSON.stringify({ ...request, max_staging_bytes: String(stage - 1) })),
      ).error,
      /max_staging_bytes/,
    );
  let up = 0,
    copy = 0,
    cross = 0;
  const disjoint = after.ids.map(() => Buffer.alloc(edge * edge));
  for (const p of plan.pages) if (p.reuse >= 0) assert.equal(after.ids[p.page], before.ids[p.reuse]);
  for (const { kind, source, sx, sy, page, x, y, w, h } of [...plan.steps].reverse()) {
    assert.equal(plan.pages[page].reuse, -1);
    const count = 4 * w * h;
    assert.ok(
      count > 0 &&
        count <= 65536 &&
        sx >= 0 &&
        sy >= 0 &&
        sx + w <= edge &&
        sy + h <= edge &&
        x >= 0 &&
        y >= 0 &&
        x + w <= edge &&
        y + h <= edge,
    );
    const from = kind === "copy" ? before.pages[source] : after.pages[page];
    if (kind === "copy") {
      copy += count;
      if (after.ids[page] !== before.ids[source]) cross += count;
    } else {
      assert.equal(kind, "upload");
      assert.ok(sx === x && sy === y && source === -1);
      up += count;
    }
    for (let j = 0; j < h; j++) {
      const start = ((sy + j) * edge + sx) * 4,
        dest = (y + j) * edge + x;
      const guard = disjoint[page].subarray(dest, dest + w);
      assert.ok(!guard.includes(1));
      guard.fill(1);
      from.copy(writes[page], dest * 4, start, start + 4 * w);
    }
  }
  assert.deepEqual(before.pages.map(sha), oldPages);
  assert.equal(up, +plan.upload_bytes);
  assert.equal(copy, +plan.copy_bytes);
  for (const [i, out] of writes.entries()) assert.ok(out.equals(after.pages[i]), "pixel mismatch " + i);
  let frames = 0, filled = 0, used = 0;
  for (const step of plan.steps) {
    const size = step.w * step.h * 4;
    if (filled === 24 || used + size > request.max_step_bytes) filled = used = 0;
    if (!filled++) frames++;
    used += size;
  }
  if (expected) {
    assert.equal(up, +expected.upload_bytes);
    assert.equal(copy, +expected.copy_bytes);
    assert.equal(stage, +expected.staging_bytes);
    assert.equal(plan.steps.length, expected.calls);
    assert.equal(frames, expected.frames);
    assert.ok(expected.committed);
  }
  const repeat = invoke("migration_json", {
    ...request,
    before: after.layout,
    before_ids: after.ids,
    before_keys: after.keys,
  });
  assert.equal(
    +repeat.staging_bytes + +repeat.upload_bytes + +repeat.copy_bytes + repeat.steps.length,
    0,
  );
  return {
    pages: after.ids.length,
    ...moved(before, after),
    up,
    copy,
    cross,
    stage,
    calls: plan.steps.length,
    frames,
    applied: sha(Buffer.concat(writes)),
    repeatBytes: 0,
  };
}
function stable(before, pixels, state, limit) {
  const keep = [...pixels.keys()].sort();
  // Preserve the renderer's own slots while admitting new names, then compact private pages only once.
  const layout = invoke("layout_json", {
    width: edge,
    height: edge,
    previous: before.layout,
    sprites: keep.map((id) => ({ id, w: side, h: side })),
    move_budget: 0,
  });
  const ids = before.ids.slice(0, layout.pages);
  while (ids.length < layout.pages) ids.push(++state.serial);
  const intermediate = atlas({ layout, ids }, pixels);
  assert.equal(moved(before, intermediate).moved, 0);
  if (!limit) return intermediate;
  const plan = invoke("reclaim_json", {
    before: layout,
    page_ids: ids,
    keep,
    move_budget: limit,
    max_moved_area: String(limit * side * side),
  });
  const result = atlas({ layout: plan.layout, ids: plan.page_ids }, pixels);
  assert.ok(moved(before, result).moved <= limit);
  return result;
}
let memory = { host: null, rebased: null, sticky: null, rolling: null, grid: null, reuse: null };
const serial = { grid: 9999, sticky: { serial: 9999 }, rolling: { serial: 9999 } };
const pixels = new Map(),
  rows = [];
for (const [i, r] of data.entries()) {
  const e = events[i];
  assert.equal(e.version, r.version);
  for (const key of e.removed) assert.ok(pixels.delete(key));
  for (const { name, index } of e.changed) {
    assert.ok(pixels.has(name));
    pixels.set(name, load(index));
  }
  for (const { name, index } of e.added) {
    assert.ok(!pixels.has(name));
    pixels.set(name, load(index));
  }
  assert.equal(source[i].count, pixels.size);
  assert.equal(r.size, pixels.size);
  const order = [...pixels.keys()].sort();
  assert.equal(
    sha(JSON.stringify(order.map((name) => [name, sha(pixels.get(name))]))),
    source[i].spritesSha256,
  );
  const host = atlas(r.source, pixels),
    rebased = atlas(r.private, pixels);
  const cost = moved(host, rebased).moved;
  assert.equal(cost, r.movedFromHost);
  assert.ok(cost <= 128 && r.optimal);
  const sorted = [...host.counts].sort((x, y) => x - y);
  let optimum = host.ids.length,
    minCost = 0;
  while (optimum > Math.ceil(pixels.size / 64) && minCost + sorted[host.ids.length - optimum] <= 128) {
    minCost += sorted[host.ids.length - optimum];
    optimum--;
  }
  assert.equal(cost, minCost);
  assert.equal(rebased.ids.length, optimum);
  const sticky = i ? stable(memory.sticky, pixels, serial.sticky, 0) : host;
  const rolling = i ? stable(memory.rolling, pixels, serial.rolling, 128) : host;
  const names = [...pixels.keys()].sort();
  const current = memory.grid ?? host,
    extra = Math.max(0, Math.ceil(names.length / 64) - current.ids.length);
  const fresh_ids = Array.from({ length: extra }, () => ++serial.grid);
  const patch = {
    before: current.layout,
    page_ids: current.ids,
    desired: names,
    cell_width: 24,
    cell_height: 24,
    fresh_ids,
    move_budget: 128,
    max_moved_area: "73728",
  };
  const checked = invoke("refresh_grid_json", patch);
  const checkReverse = invoke("refresh_grid_json", { ...patch, desired: [...names].reverse() });
  assert.deepEqual(checked, checkReverse);
  const grid = atlas(r.grid, pixels);
  assert.deepEqual(checked.page_ids, grid.ids);
  assert.deepEqual(new Map(checked.layout.placements.map((p) => [p.id, p])), grid.places);
  assert.equal(r.survivorMoves, checked.moves);
  assert.equal(checked.added.length, e.added.length * (i > 0));
  assert.equal(checked.removed.length, e.removed.length);
  assert.equal(r.invalidated, checked.logical_changes);
  assert.equal(r.survivorMoves, moved(current, grid).moved);
  assert.equal(r.invalidated, moved(current, grid).logical);
  assert.ok(r.survivorMoves <= 128);
  assert.equal(checked.moved_area, String(checked.moves * side * side));
  assert.equal(grid.ids.length, Math.ceil(pixels.size / 64));
  // Recompute the ordinary proposal from this renderer's actual previous
  // commit. Its layout can diverge from the grid control after a rename.
  const previous = memory.reuse ?? host;
  const proposal = invoke("refresh_grid_json", {
    ...patch, before: previous.layout, page_ids: previous.ids,
  });
  const reuse = atlas(r.reuse, pixels);
  assert.deepEqual(reuse.ids, proposal.page_ids);
  const additions = new Set(proposal.added);
  let edits = 0;
  for (const p of proposal.layout.placements) {
    const q = reuse.places.get(p.id);
    if (p.page === q.page && p.x === q.x && p.y === q.y) continue;
    assert.ok(additions.has(p.id), "assignment moved a retained ID");
    edits++;
  }
  assert.ok(edits <= 2);
  const ordinary = edits ? verify(previous,
    atlas({layout:proposal.layout, ids:proposal.page_ids}, pixels)) : null;
  assert.equal(r.survivorMoves, 0);
  assert.equal(r.invalidated, 0);
  const row = {
    i,
    version: r.version,
    size: r.size,
    movedFromHost: cost,
    lowerBound: Math.ceil(pixels.size / 64),
    dirty: r.dirty,
  };
  for (const [label, next] of Object.entries({ host, rebased, sticky, rolling, grid, reuse })) {
    row[label] = verify(
      memory[label] ?? host,
      next,
      label === "rebased" ? r.transfer : label === "grid" ? r.gridTransfer :
        label === "reuse" ? r.reuseTransfer : undefined,
    );
    memory[label] = next;
  }
  if (ordinary) {
    assert.ok(row.reuse.stage < ordinary.stage);
    for (const k of ["copy", "up", "frames", "calls", "logical", "moved"])
      assert.ok(row.reuse[k] <= ordinary[k], "assignment increased " + k);
  }
  row.reassigned = edits;
  rows.push(row);
  console.log(
    i,
    r.version,
    host.ids.length,
    rebased.ids.length,
    sticky.ids.length,
    rolling.ids.length,
    cost,
    row.rebased.moved,
    row.grid.moved,
    row.rebased.up,
    row.grid.up,
  );
}
const totals = {};
for (const label of Object.keys(memory)) {
  totals[label] = {};
  for (const k of ["pages", "moved", "logical", "up", "copy", "cross", "stage", "calls"])
    totals[label][k] = rows.slice(1).reduce((n, r) => n + r[label][k], 0);
}
const report = {
  input: stats,
  engine: sha(readFileSync(engine)),
  moonOutputSha256: sha(frames),
  tarballs: 6,
  ownIntegration: true,
  externalAdoption: false,
  cpuReplay: true,
  updateCount: 7,
  bootstrap: "Initial host already resident. Sums exclude index zero.",
  rows,
  totals,
};
writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
console.log(totals);
