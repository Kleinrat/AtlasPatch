import test from "node:test";
import assert from "node:assert/strict";
import { refresh_grid_json, migration_json } from "../../cli/engine.mjs";

const place = (id, slot) => ({ id, page: slot >> 1, x: slot % 2, y: 0, w: 1, h: 1 });
const before = { width: 2, height: 1, pages: 3, placements: ["a", "b", "c", "d", "e"].map(place) };
const page_ids = [20, 5, 72];
const input = { before, page_ids, cell_width: 1, cell_height: 1 };
const refresh = (q) => JSON.parse(refresh_grid_json(JSON.stringify(q)));
const migrate = (q) => JSON.parse(migration_json(JSON.stringify(q)));
const physical = (p, ids) => 2 * ids[p.page] + p.x;

// Enumerate cell injections, without a compaction strategy or a page ranking.
// A single requested coordinate may be locked. The two cells have unit area.
function optimum(request) {
  const { desired, move_budget, pinned, max_moved_area, fresh_ids } = request;
  const cells = [...page_ids, ...fresh_ids].flatMap((id) => [2 * id, 2 * id + 1]);
  const old = new Map(before.placements.map((p) => [p.id, physical(p, page_ids)]));
  const busy = new Set();
  let best = [Infinity, Infinity];
  function search(i, cost) {
    if (cost > move_budget || cost > Number(max_moved_area)) return;
    if (i === desired.length) {
      const pages = new Set([...busy].map((cell) => Math.floor(cell / 2))).size;
      if (pages < best[0] || (pages === best[0] && cost < best[1])) best = [pages, cost];
      return;
    }
    const id = desired[i];
    for (const cell of cells) {
      if (busy.has(cell)) continue;
      const moved = old.has(id) && old.get(id) !== cell;
      if (moved && pinned.includes(id)) continue;
      busy.add(cell);
      search(i + 1, cost + Number(moved));
      busy.delete(cell);
    }
  }
  search(0, 0);
  return best;
}

test("grid refresh reaches the physical optimum with removals, locks and simultaneous inserts", () => {
  for (let mask = 0; mask < 32; mask++) {
    const keep = before.placements.filter((_, i) => (mask >> i) & 1).map((p) => p.id);
    for (const extra of [[], ["x"], ["x", "y"]]) {
      const desired = [...keep, ...extra];
      for (const pinned of [[], keep.slice(0, 1)])
        for (const [move_budget, cap] of [
          [0, 5],
          [2, 1],
          [5, 5],
        ]) {
          const q = {
            ...input,
            desired,
            pinned,
            move_budget,
            max_moved_area: String(cap),
            fresh_ids: desired.length > 6 ? [9] : [],
          };
          const answer = refresh(q);
          assert.equal(answer.error, undefined);
          assert.deepEqual(answer, refresh({ ...q, desired: [...desired].reverse() }));
          assert.deepEqual([answer.layout.pages, answer.moves], optimum(q));
          assert.equal(answer.moved_area, String(answer.moves));
          const active = answer.page_ids;
          const seen = new Set(),
            moved = [],
            invalid = [];
          assert.equal(new Set(active).size, answer.layout.pages);
          assert.deepEqual(
            answer.layout.placements.map((p) => p.id),
            desired,
          );
          for (const p of answer.layout.placements) {
            assert.ok(
              p.page >= 0 &&
                p.page < active.length &&
                p.x >= 0 &&
                p.x < 2 &&
                p.y === 0 &&
                p.w === 1 &&
                p.h === 1,
            );
            const cell = physical(p, active);
            assert.ok(!seen.has(cell));
            seen.add(cell);
            const old = before.placements.find((v) => v.id === p.id);
            if (!old) continue;
            if (cell !== physical(old, page_ids)) moved.push(p.id);
            if (p.page !== old.page || p.x !== old.x) invalid.push(p.id);
          }
          assert.deepEqual(answer.moved, moved);
          assert.deepEqual(answer.invalidated, invalid);
          assert.ok(!moved.some((id) => pinned.includes(id)));
          assert.deepEqual(answer.added, extra);
        }
    }
  }
});

test("the visible atlas alone defines the budget and a repeated migration writes zero bytes", () => {
  const active = { width: 2, height: 1, pages: 1, placements: [place("a", 0), place("b", 1)] };
  const request = {
    ...input,
    before: active,
    page_ids: [20],
    desired: ["a", "b", "c"],
    fresh_ids: [21],
    pinned: ["a"],
  };
  const result = refresh(request);
  assert.deepEqual(result.page_ids, [20, 21]);
  assert.deepEqual(result.invalidated, []);
  assert.deepEqual(result.moved, []);
  const transfer = {
    before: active,
    after: result.layout,
    before_ids: [20],
    after_ids: result.page_ids,
    before_keys: { a: "red", b: "green" },
    target_keys: { a: "red", b: "green", c: "blue" },
  };
  const first = migrate(transfer);
  assert.equal(first.upload_bytes, "4");
  assert.equal(first.copy_bytes, "0");
  const again = refresh({ ...request, before: result.layout, page_ids: result.page_ids, fresh_ids: [] });
  const repeat = migrate({
    ...transfer,
    before: result.layout,
    before_ids: result.page_ids,
    before_keys: transfer.target_keys,
    after: again.layout,
    after_ids: again.page_ids,
  });
  assert.deepEqual(
    [repeat.copy_bytes, repeat.upload_bytes, repeat.staging_bytes, repeat.steps],
    ["0", "0", "0", []],
  );
});

test("ambiguous cell sizes, retired locks, duplicate IDs and unsafe numeric input are rejected", () => {
  const q = { ...input, desired: ["a", "b", "c"] };
  for (const bad of [
    { cell_width: 2 },
    { cell_height: 0 },
    { fresh_ids: [999] },
    { pinned: ["e"] },
    { desired: ["x", "x"] },
    { pinned: ["b", "b"] },
    { move_budget: -1 },
    { max_moved_area: "9223372036854775808" },
    { page_ids: [1, 2, 2] },
    { page_ids: [1, 2, 3.5] },
    { fresh_ids: [20], desired: ["a", "b", "c", "d", "e", "x", "y"] },
  ])
    assert.ok(refresh({ ...q, ...bad }).error, JSON.stringify(bad));
  assert.ok(
    JSON.parse(
      refresh_grid_json(JSON.stringify(q).replace('"cell_height":1', '"cell_height":1,"cell_height":1')),
    ).error,
  );
});
