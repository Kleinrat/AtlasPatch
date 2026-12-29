import assert from "node:assert/strict";
import test from "node:test";
import {migration_json} from "../../../cli/engine.mjs";
import {pageBytes, request} from "./workload.mjs";
import {createGridStream} from "./grid-plan.mjs";

function sample(pages = 1, n = 4, epoch = 0) {
  const ids = Array.from({length: pages}, (_, i) => i + 1);
  const keys = Object.create(null), placements = [];
  for (let i = 0; i < n; i++) {
    const id = ["__proto__", "constructor", "x", "3"][i] ?? "p" + i;
    keys[id] = "abc" + epoch + "-" + i;
    placements.push({id,page:i >> 5,x:(i % 8) * 32,y:(i >> 3) % 4 * 32,w:32,h:32});
  }
  return {layout:{width:256,height:128,pages,placements},ids,keys,pixels:{length:pageBytes * pages}};
}

function runner() {
  let prior, input, calls = 0;
  const stream = createGridStream(raw => {
    calls++;
    assert.deepEqual(JSON.parse(raw), JSON.parse(input));
    return migration_json(raw);
  });
  function check(frame, {cancel = false, bridge = false, poison = false} = {}) {
    input = JSON.stringify(request(prior, frame));
    const ref = JSON.parse(migration_json(input));
    const saved = JSON.parse(JSON.stringify(frame));
    const count = calls;
    if (ref.error) {
      assert.throws(() => stream.begin(frame), {message:ref.error});
      assert.throws(() => stream.commit());
    } else {
      assert.deepEqual(stream.begin(frame), ref);
      if (poison) {
        frame.ids[0] = 777;
        frame.layout.placements[0].x = 31;
        frame.keys.x = "rewritten";
      }
      if (cancel) stream.cancel();
      else {
        stream.commit();
        prior = saved;
      }
    }
    assert.equal(calls - count, Number(bridge));
  }
  return check;
}

test("checked stream preserves submitted metadata through collisions, rollover and JSON fallback", () => {
  const check = runner();
  const a = sample();
  check(a, {poison:true});
  check(sample());
  check(a, {bridge:true});
  const b = sample();
  b.layout.placements.reverse();
  b.keys.x = b.keys.constructor;
  check(b, {poison:true});
  for (let i = 0; i < 10; i++) check(sample(16,512,i), {cancel:true,poison:true});
  const out = sample(17,3,23);
  check(out, {bridge:true,poison:true});
  check(sample(), {bridge:true});
  check(sample());
  const extra = sample();
  extra.layout.placements[2].extension = {count:1};
  extra.layout.order = [0];
  check(extra, {bridge:true});
  extra.layout.placements[2].extension.count++;
  extra.layout.order.push(1);
  check(sample(17,3), {bridge:true});
});

test("checked stream rejects a repeated ID from either the matched prefix or shuffled suffix", () => {
  const check = runner();
  for (const idx of [0, 1, 2]) {
    const f = sample();
    f.layout.placements.sort((a,b) => a.id === "3" ? -1 : b.id === "3" ? 1 : 0);
    if (idx === 1) f.layout.placements.reverse();
    f.layout.placements[3].id = f.layout.placements[idx].id;
    check(f, {bridge:true});
    check(sample());
  }
});

test("JSON fallback snapshots the actual bridge conversion exactly once", () => {
  const f = sample();
  let conversions = 0;
  const expected = sample();
  f.keys.toJSON = () => { conversions++; return conversions === 1 ? expected.keys : {}; };
  const stream = createGridStream(migration_json);
  stream.begin(f);
  stream.commit();
  assert.equal(conversions, 1);
  assert.equal(stream.begin(expected).staging_bytes, "0");
  stream.commit();
  const g = sample();
  g.ids.slice = () => [88];
  stream.begin(g);
  stream.commit();
  assert.equal(stream.begin(expected).staging_bytes, "0");
});

test("external arrays have indexed JSON semantics even with shadowed methods", () => {
  const check = runner();
  const f = sample();
  f.ids.indexOf = null;
  f.layout.placements[Symbol.iterator] = function* () { yield {...this[0], x: 224}; };
  check(f);
  Object.setPrototypeOf(f.ids, null);
  Object.setPrototypeOf(f.layout.placements, null);
  check(f);
  const dup = sample(2);
  dup.ids[1] = dup.ids[0];
  let index = 0;
  dup.ids.indexOf = () => index++;
  check(dup, {bridge: true});
  check(sample());
});

test("unconsumed JSON fields cannot hide ill-formed strings", () => {
  for (const field of [f => f.layout, f => f.layout.placements[1]]) {
    const f = sample();
    field(f).extra = "\ud800";
    const s = createGridStream(migration_json);
    const expected = JSON.parse(migration_json(JSON.stringify(request(null, f))));
    assert.ok(expected.error);
    assert.throws(() => s.begin(f), {message: expected.error});
    assert.throws(() => s.commit());
    assert.ok(s.begin(sample()).pages.length);
  }
});

test("exact content and well-formed Unicode survive collisions and failed attempts", () => {
  const check = runner();
  function cell(id, key) {
    const f = sample(1, 1);
    f.layout.placements[0].id = id;
    f.keys = {[id]: key};
    return f;
  }
  // Each of these six-unit keys shares its first, middle and last unit.
  // The two primary slots and the Map must all check the complete value.
  for (const id of ["中", "ab", "𠮷", "\ud7ff", "\ue000"]) {
    for (const key of ["a1aaxy", "a2aaxy", "a3aaxy", "a4aaxy", "a1aaxy"]) {
      check(cell(id, key), {cancel: true});
      check(cell(id, key));
    }
  }
  for (const bad of ["\ud800", "\udbff", "\udc00", "\udfff", "字\ud800"]) {
    check(cell(bad, "a1aaxy"), {bridge: true});
    check(cell("中", "a" + bad + "aaxy"), {bridge: true});
    check(cell("中", "a" + bad + "aaxy"), {bridge: true});
    check(cell("中", "a3aaxy"));
  }
});

test("enumerable inherited fields cannot replace missing own placement fields", () => {
  const check = runner();
  const saved = Object.getOwnPropertyDescriptor(Object.prototype, "h");
  try {
    Object.defineProperty(Object.prototype, "h", {value: 32, writable: true, enumerable: true, configurable: true});
    check(sample());
    const f = sample();
    delete f.layout.placements[0].h;
    check(f, {bridge: true});
    check(sample());
  } finally {
    if (saved) Object.defineProperty(Object.prototype, "h", saved);
    else delete Object.prototype.h;
  }
});
