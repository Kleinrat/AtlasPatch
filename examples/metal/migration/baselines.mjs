import assert from "node:assert/strict";
import {cell, glyphs, width, height, pageBytes, cellBytes, request, stepLimit, wholePages} from "./workload.mjs";

const columns = width / cell, slots = columns * height / cell;

// Fixed-grid incremental baseline. Match only the same physical page and slot.
// Upload dirty cells, copy unchanged cells, and leave empty cells to the clear.
function grid(frame) {
  if (!frame) return [];
  const table = frame.ids.map(() => Array(slots).fill(null));
  for (const {page, x, y, id} of frame.layout.placements) {
    table[page][y / cell * columns + x / cell] = frame.keys[id];
  }
  return table;
}

function sameSlot(before, after, old = grid(before), next = grid(after)) {
  const steps = [];
  let upload = 0, copy = 0, staging = 0;
  const pages = after.ids.map((id, page) => {
    const index = before?.ids.indexOf(id) ?? -1;
    const keys = next[page], prev = old[index];
    if (prev && keys.every((k, i) => k === prev[i])) return {page, reuse: index};
    staging += pageBytes;
    for (const [i, key] of keys.entries()) {
      if (key === null) continue;
      const x = i % columns * cell, y = Math.floor(i / columns) * cell;
      const source = prev?.[i] === key ? index : -1;
      if (source === -1) upload += cellBytes;
      else copy += cellBytes;
      const last = steps.at(-1);
      if (last?.page === page && last.source === source && last.y === y && last.x + last.w === x) {
        last.w += cell;
      } else {
        steps.push({kind: source === -1 ? "upload" : "copy", source, sx: x, sy: y, page, x, y, w: cell, h: cell});
      }
    }
    return {page, reuse: -1};
  });
  return {pages, steps, staging_bytes: String(staging), upload_bytes: String(upload), copy_bytes: String(copy)};
}

// A stronger same-slot control carries the last committed grid, too.
// Each new target is indexed from scratch inside the measurement.
export function createSameSlotStream() {
  let current, pending, old = [], next;
  return {
    begin(frame) {
      if (pending) throw new Error("Previous migration still in progress");
      next = grid(frame);
      const plan = sameSlot(current, frame, old, next);
      pending = frame;
      return plan;
    },
    commit() {
      if (!pending) throw new Error("No migration to commit");
      current = pending;
      pending = undefined;
      old = next;
    },
    cancel() { pending = undefined; },
  };
}

export const methods = ["whole", "whole32", "sameSlot", "migrate"];
export function planFor(method, before, after, migration) {
  if (method === "whole") return wholePages(before, after);
  if (method === "whole32") {
    const plan = wholePages(before, after);
    const rows = Math.floor(stepLimit / (width * 4));
    plan.steps = plan.steps.flatMap(s => Array.from({length: Math.ceil(height / rows)}, (_, i) =>
      ({...s, y: i * rows, sy: i * rows, h: Math.min(rows, height - i * rows)})));
    return plan;
  }
  if (method === "sameSlot") return sameSlot(before, after);
  assert.equal(method, "migrate");
  const plan = JSON.parse(migration(JSON.stringify(request(before, after))));
  assert.ok(!plan.error, plan.error);
  return plan;
}

export const screenWidth = 512, screenHeight = 256;

// Render in character order regardless of physical pages. CPU reference comes
// from the original glyphs, not from the atlas or migration rectangles.
export function sceneFor(frame, cells) {
  const batches = frame.ids.map(() => []);
  const pixels = Buffer.alloc(screenWidth * screenHeight * 4);
  const sorted = [...frame.layout.placements].sort((a, b) => glyphs.indexOf(a.id) - glyphs.indexOf(b.id));
  for (const [i, {page, x, y, w, h, id}] of sorted.entries()) {
    const dx = i * cell % screenWidth, dy = Math.floor(i * cell / screenWidth) * cell;
    assert.ok(w === cell && h === cell && x % cell === 0 && y % cell === 0 && dy + cell <= screenHeight);
    batches[page].push([x, y, dx, dy]);
    for (let row = 0; row < cell; row++) {
      const src = glyphs.indexOf(id) * cellBytes + row * cell * 4;
      const dest = ((dy + row) * screenWidth + dx) * 4;
      cells.copy(pixels, dest, src, src + cell * 4);
      if (id === frame.tint) for (let j = 0; j < cell; j++) pixels[dest + j * 4] = 0;
    }
  }
  return {batches, pixels};
}
