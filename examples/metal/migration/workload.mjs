import assert from "node:assert/strict";
import {createHash} from "node:crypto";

// Replay the first distinct Chinese characters of a local status feed.
// Pin 16 common glyphs. Scroll a 96-glyph window over the rest.
const feed = `返回首页搜索历史设置收藏清空消息
清晨海港的第一班渡轮缓缓离开码头，东侧灯塔透出白光。值班员整理客舱名单，检查登船凭证和行李标签。
今日近岸风力三级，水面平稳，预计上午十点抵达青竹岛。沿途经过珊瑚礁保护区，请勿投放食物或者废弃包装。
观景平台已经开放，旅客可以借用望远镜，留意成群飞过的候鸟。咖啡厅供应热茶、牛奶、果汁与手工面包。
午后潮位逐渐升高，南线航道临时调整，部分站点暂停靠泊。持票乘客可免费改签下一班次，如需帮助请联系服务中心。`;
export const glyphs = [...new Set(feed.match(/\p{Script=Han}/gu))].slice(0, 168).join("");
export const cell = 32, width = 256, height = 128;
export const pageBytes = width * height * 4, cellBytes = cell * cell * 4;
export const stepLimit = 32768;
export const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const pinned = 41, rolling = [7, 99, 108], order = [pinned, ...rolling];

function bake(cells, name, layout, ids, tint) {
  const keys = {}, pixels = Buffer.alloc(ids.length * pageBytes);
  for (const {id, page, x, y} of layout.placements) {
    const index = glyphs.indexOf(id);
    assert.ok(index >= 0);
    const rgba = Buffer.from(cells.subarray(index * cellBytes, (index + 1) * cellBytes));
    if (id === tint) for (let j = 0; j < cellBytes; j += 4) rgba[j] = 0;
    keys[id] = sha(rgba);
    for (let row = 0; row < cell; row++) {
      rgba.copy(pixels, page * pageBytes + ((y + row) * width + x) * 4,
        row * cell * 4, (row + 1) * cell * 4);
    }
  }
  return {name, ids, keys, pixels, tint, layout};
}

function frame(name, cells, offset, {cycle = true, omit = [], tint, ids = order, empty} = {}) {
  const placements = [];
  for (let i = 0; i < 112; i++) {
    if (omit.includes(i)) continue;
    const index = i < 16 ? i : i + offset;
    const id = glyphs[index], slot = i < 16 ? i : (i - 16) % 32;
    // Only the first row of each scrolling page moves in the three-way cycle.
    const src = Math.floor((i - 16) / 32);
    const physical = i < 16 ? pinned : rolling[(src + (cycle && slot < 8 ? 1 : 0)) % 3];
    const page = ids.indexOf(physical);
    if (page < 0 || physical === empty) continue;
    const x = (slot % 8) * cell, y = Math.floor(slot / 8) * cell;
    placements.push({id, page, x, y, w: cell, h: cell});
  }
  return bake(cells, name, {width, height, pages: ids.length, placements}, ids, tint);
}

function compact(cells, old, reclaim) {
  const on = id => old.layout.placements.filter(p => old.ids[p.page] === id).map(p => p.id);
  const keep = [...on(pinned), ...on(7).slice(2), ...on(108).slice(0, 2)];
  const result = JSON.parse(reclaim(JSON.stringify({
    before: old.layout, page_ids: old.ids, keep, pinned: on(pinned),
    move_budget: 2, max_moved_area: String(2 * cell * cell),
  })));
  assert.ok(!result.error, result.error);
  const {layout, page_ids, moved, moves, retired_ids, saved_bytes} = result;
  assert.equal(moves, 2);
  assert.equal(layout.pages, 2);
  assert.deepEqual(new Set(layout.placements.map(p => p.id)), new Set(keep));
  const target = bake(cells, "reclaim", layout, page_ids, old.tint);
  for (const id of keep) assert.equal(target.keys[id], old.keys[id]);
  return {...target, reclaim: {moved, retired_ids, saved_bytes}};
}

export function sequence(cells, reclaim) {
  assert.equal(glyphs.length, 168);
  assert.equal(cells.length, glyphs.length * cellBytes);
  const row = Array.from({length: 8}, (_, i) => 24 + i);
  const ids = [99, pinned, 108, 7];
  const tint = glyphs[56 + 32];
  const cleared = frame("clearPage", cells, 56, {ids, tint, empty: 99});
  return [
    frame("seed", cells, 0, {cycle: false}),
    frame("cycle", cells, 0),
    ...Array.from({length: 8}, (_, i) => frame("scroll" + (i + 1), cells, (i + 1) * 7)),
    frame("evictRow", cells, 56, {omit: row}),
    frame("overwrite", cells, 56, {omit: row, tint}),
    frame("refill", cells, 56, {tint}),
    frame("remap", cells, 56, {tint, ids}),
    cleared,
    compact(cells, cleared, reclaim),
    frame("release", cells, 56, {ids: [pinned]}),
    frame("back", cells, 21),
    frame("repeat", cells, 21),
  ];
}

export function request(before, after, allow_copy = true) {
  return {
    before: before?.layout ?? {width, height, placements: [], pages: 0},
    after: after.layout, before_ids: before?.ids ?? [], after_ids: after.ids,
    before_keys: before?.keys ?? {}, target_keys: after.keys,
    max_staging_bytes: String(after.pixels.length), max_step_bytes: stepLimit, allow_copy,
  };
}

// Compare physical page images independently of the migration planner.
export function wholePages(before, after) {
  const steps = [];
  const pages = after.ids.map((id, page) => {
    const old = before?.ids.indexOf(id) ?? -1;
    if (old >= 0 && before.pixels.subarray(old * pageBytes, (old + 1) * pageBytes)
      .equals(after.pixels.subarray(page * pageBytes, (page + 1) * pageBytes))) {
      return {page, reuse: old};
    }
    steps.push({page, kind: "upload", source: -1, sx: 0, sy: 0, x: 0, y: 0, w: width, h: height});
    return {page, reuse: -1};
  });
  const total = String(steps.length * pageBytes);
  return {pages, steps, upload_bytes: total, copy_bytes: "0", staging_bytes: total};
}

export function verify(before, after, plan, method) {
  assert.ok(!plan.error, plan.error);
  assert.equal(plan.pages.length, after.ids.length);
  const mirror = Buffer.alloc(after.pixels.length);
  // Independent verifier for this example. A sum of areas alone would let
  // overlaps mask unwritten pixels. Check coverage even in transparent areas.
  const touched = new Uint8Array(after.pixels.length / 4);
  const written = after.ids.map(() => 0);
  let upload = 0, copy = 0, staging = 0;
  for (const [index, {page, reuse}] of plan.pages.entries()) {
    assert.equal(page, index);
    assert.ok(Number.isInteger(reuse));
    if (reuse === -1) staging += pageBytes;
    else {
      assert.equal(before.ids[reuse], after.ids[page]);
      before.pixels.copy(mirror, page * pageBytes, reuse * pageBytes, (reuse + 1) * pageBytes);
    }
  }
  function inPage(x, y, w, h) {
    return x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height;
  }
  for (const {kind, source, sx, sy, page, x, y, w, h} of plan.steps) {
    assert.ok([source, sx, sy, page, x, y, w, h].every(Number.isSafeInteger));
    assert.equal(plan.pages[page]?.reuse, -1);
    assert.ok(inPage(x, y, w, h) && inPage(sx, sy, w, h));
    const bytes = w * h * 4;
    assert.ok(bytes <= (method === "whole" ? pageBytes : stepLimit));
    let from;
    if (kind === "copy") {
      if (method === "sameSlot") {
        assert.equal(before.ids[source], after.ids[page]);
        assert.equal(sx, x);
        assert.equal(sy, y);
      } else assert.equal(method, "migrate");
      assert.ok(source >= 0 && source < before.ids.length);
      copy += bytes;
      from = before.pixels;
    } else {
      assert.equal(kind, "upload");
      assert.ok(source === -1 && sx === x && sy === y);
      upload += bytes;
      from = after.pixels;
    }
    written[page] += bytes;
    for (let dy = 0; dy < h; dy++) {
      const dest = page * (pageBytes / 4) + (y + dy) * width + x;
      for (let x = dest; x < dest + w; x++) {
        if (touched[x]) throw new Error("overlapping destination writes");
        touched[x] = 1;
      }
      const start = (source < 0 ? page : source) * pageBytes + ((sy + dy) * width + sx) * 4;
      from.copy(mirror, page * pageBytes + ((y + dy) * width + x) * 4, start, start + w * 4);
    }
  }
  assert.equal(plan.staging_bytes, String(staging));
  assert.equal(plan.copy_bytes, String(copy));
  assert.equal(plan.upload_bytes, String(upload));
  assert.ok(mirror.equals(after.pixels), after.name + " " + method + " replay mismatch");
  return plan.pages.map(({page, reuse}) => reuse === -1 && written[page] !== pageBytes);
}

export function plansFor(migration, before, after) {
  const plan = allow => JSON.parse(migration(JSON.stringify(request(before, after, allow))));
  const methods = {whole: wholePages(before, after), noCopy: plan(false), migrate: plan(true)};
  for (const [method, p] of Object.entries(methods)) {
    p.clear = verify(before, after, p, method);
    if (method === "whole") assert.ok(!p.clear.includes(true));
  }
  return methods;
}
