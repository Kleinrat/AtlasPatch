import assert from "node:assert/strict";
import {grid_migration} from "./metalgrid.mjs";
import {cell, width, height, pageBytes, stepLimit, request} from "./workload.mjs";

// This private MoonBit adapter handles uniform glyphs. It never changes the
// library or the JSON bridge. Its bounds limit scratch space, not search.
const slots = 32, capacity = slots * 16, maxCode = 4096;
const layoutFields = ["width", "height", "pages", "placements"];
const placementFields = ["id", "page", "x", "y", "w", "h"];
function record(value, fields) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      typeof value.toJSON === "function") return false;
  const proto = Object.getPrototypeOf(value);
  return (proto === null || proto === Object.prototype) &&
    fields.every(k => Object.prototype.propertyIsEnumerable.call(value, k));
}

function fallback(before, after, migration, snapshot) {
  const payload = JSON.stringify(request(before, after));
  const result = JSON.parse(migration(payload));
  assert.ok(!result.error, result.error);
  if (snapshot) {
    // Preserve what the bridge actually consumed, including toJSON conversions.
    const parsed = JSON.parse(payload);
    snapshot.ids = parsed.after_ids;
    snapshot.layout = parsed.after;
    snapshot.keys = parsed.target_keys;
  }
  return result;
}

// External records need the same own enumerable fields as the JSON bridge.
// The benchmark creates plain immutable inputs locally and checks them all
// with migration_json before the timed loop, just like its same-slot control.
function placement(p, simplePrototype) {
  if (!p || typeof p !== "object" || Array.isArray(p) || typeof p.toJSON === "function") return false;
  const proto = Object.getPrototypeOf(p);
  if (proto !== null && proto !== Object.prototype) return false;
  // A null or non-enumerable prototype contributes no keys. Avoid an
  // allocation for the usual field order, but still check all names.
  if (simplePrototype || proto === null) {
    let i = 0;
    for (const field in p) {
      if (field !== placementFields[i++]) return exactFields(p);
    }
    return i === placementFields.length;
  }
  return exactFields(p);
}

function exactFields(p) {
  const fields = Object.keys(p);
  return fields.length === placementFields.length && placementFields.every(k => fields.includes(k));
}

function validID(id) {
  // A single UTF-16 code unit is well-formed exactly when it is not a surrogate.
  return id.length === 1 ? (id.charCodeAt(0) & 0xf800) !== 0xd800 : id.isWellFormed();
}

// Index by exact content, including transparent pixels. Equal IDs alone do
// not imply equal pixels. Token 0 means an empty cell. Reset only between
// complete pairs, never while one generation still depends on the mapping.
function encode(frame, table, codes, prevalidated = false, snapshot) {
  const {layout, ids, keys} = frame;
  if (!prevalidated) {
    if (!record(layout, layoutFields) || !Array.isArray(ids) || ids.toJSON ||
        !Array.isArray(layout.placements) || layout.placements.toJSON || !record(keys, [])) return false;
    if (ids.length * slots > capacity || layout.placements.length > ids.length * slots ||
        Object.keys(layout).length !== layoutFields.length) return false;
    if (snapshot) snapshot.ids = new Array(ids.length);
    for (let i = 0; i < ids.length; i++) {
      // JSON array semantics use numeric indices, even when callers
      // shadow array methods or supply a custom iterator.
      const physical = ids[i];
      if (!Number.isInteger(physical) || physical < 0 || physical > 2147483647) return false;
      for (let j = 0; j < i; j++) if (ids[j] === physical) return false;
      if (snapshot) snapshot.ids[i] = physical;
    }
  }
  if (cell !== 32 || width !== 256 || height !== 128 || layout.width !== width || layout.height !== height ||
      ids.length > capacity / slots || ids.length !== layout.pages) return false;
  const placements = layout.placements;
  const names = prevalidated ? null : Object.keys(keys);
  if (names && names.length !== placements.length) return false;
  if (snapshot) snapshot.entries = new Array(placements.length * 3);
  let unmatched;
  const simplePrototype = names && Object.keys(Object.prototype).length === 0;
  table.fill(0, 0, ids.length * slots);
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    if (names && !placement(p, simplePrototype)) return false;
    const {id, page, x, y} = p;
    if (names) {
      if (!Number.isInteger(page) || !Number.isInteger(x) || !Number.isInteger(y) ||
          typeof id !== "string" || !id || !validID(id)) return false;
      // Object.keys lists each own enumerable name exactly once. Only an
      // out-of-order suffix needs a set to detect missing or duplicate IDs.
      if (!unmatched && names[i] !== id) unmatched = new Set(names.slice(i));
      if (unmatched && !unmatched.delete(id)) return false;
    }
    if (p.w !== cell || p.h !== cell || x < 0 || x >= width || x % cell ||
        y < 0 || y >= height || y % cell || page < 0 || page >= ids.length) return false;
    const pos = page * slots + y / cell * (width / cell) + x / cell;
    const key = keys[id];
    if (!key || table[pos] || (names && typeof key !== "string")) return false;
    const code = codes.token(key, prevalidated);
    if (!code) return false;
    table[pos] = code;
    if (snapshot) {
      snapshot.entries[3 * i] = id;
      snapshot.entries[3 * i + 1] = key;
      snapshot.entries[3 * i + 2] = pos;
    }
  }
  return true;
}

function dictionary() {
  // Index fresh long strings without hashing their full contents. A slot
  // matches only by exact equality. Other keys in that slot use a full Map.
  const keys = new Array(1024).fill(undefined), tokens = new Int32Array(keys.length);
  const conflicts = new Map();
  return {
    size: 0,
    clear() {
      this.size = 0;
      keys.fill(undefined);
      conflicts.clear();
    },
    token(key, trusted) {
      // In a checked stream each slot and Map entry only contains valid
      // strings. Exact equality proves validity on hits, even after cancel.
      let slot = (key.charCodeAt(0) * 131 + key.charCodeAt(key.length - 1) * 37 +
        key.charCodeAt(key.length >>> 1)) & 1023;
      let prior = keys[slot];
      if (prior === key) return tokens[slot];
      if (prior !== undefined) {
        slot = (slot + 1) & 1023;
        prior = keys[slot];
        if (prior === key) return tokens[slot];
      }
      if (prior === undefined) {
        if (!trusted && !key.isWellFormed()) return 0;
        keys[slot] = key;
        tokens[slot] = ++this.size;
        return tokens[slot];
      }
      let code = conflicts.get(key);
      if (code === undefined) {
        if (!trusted && !key.isWellFormed()) return 0;
        code = ++this.size;
        conflicts.set(key, code);
      }
      return code;
    },
  };
}

function kernel() {
  const first = new Int32Array(maxCode + 1), sources = new Int32Array(slots);
  const latest = new Int32Array(8), spans = new Int32Array(4 * slots);
  const reuse = new Int32Array(capacity / slots), out = new Int32Array(3 + 8 * 1024);
  return (oldIDs, ids, old, next, limit) => {
    const end = grid_migration(oldIDs, ids, old, next, first, sources, latest, spans,
      reuse, out, limit, stepLimit, true);
    if (end < 0) return null;
    const pages = new Array(ids.length);
    for (let page = 0; page < ids.length; page++) pages[page] = {page, reuse: reuse[page]};
    const steps = new Array((end - 3) / 8);
    for (let i = 3; i < end; i += 8) {
      const source = out[i];
      steps[(i - 3) / 8] = {kind: source < 0 ? "upload" : "copy", source,
        sx: out[i + 1], sy: out[i + 2], page: out[i + 3], x: out[i + 4], y: out[i + 5],
        w: out[i + 6], h: out[i + 7]};
    }
    return {pages, steps, staging_bytes: String(out[0]), copy_bytes: String(out[1]), upload_bytes: String(out[2])};
  };
}

// Stateless entry for ordinary JS/JSON frames, including arbitrary jumps.
export function gridPlan(before, after, migration) {
  const old = new Int32Array(capacity), next = new Int32Array(capacity), codes = dictionary();
  if (cell === 32 && width === 256 && height === 128 &&
      after.pixels.length === after.ids?.length * pageBytes &&
      (before == null || encode(before, old, codes)) &&
      encode(after, next, codes)) {
    const plan = kernel()(before?.ids ?? [], after.ids, old, next, after.pixels.length);
    if (plan) return plan;
  }
  return fallback(before, after, migration);
}

// The checked path snapshots plain metadata, never the pixel buffer. Save the exact
// page IDs, sprite IDs, content and positions of each checked frame. Rebuild
// objects only on dictionary rollover or JSON fallback. The trusted benchmark
// stream keeps using its private immutable producer frames.
function restore(saved) {
  if (!saved || saved.layout) return saved;
  const {ids, entries} = saved;
  const placements = [], keys = Object.create(null);
  for (let i = 0; i < entries.length; i += 3) {
    const id = entries[i], pos = entries[i + 2];
    const page = Math.floor(pos / slots);
    const x = pos * cell % width, y = Math.floor(pos % slots / (width / cell)) * cell;
    placements.push({id, page, x, y, w: cell, h: cell});
    keys[id] = entries[i + 1];
  }
  return {ids, keys, layout: {width, height, pages: ids.length, placements}};
}

export function createGridStream(migration, {prevalidated = false} = {}) {
  const run = kernel();
  const codes = dictionary();
  let current, pending;
  let old = new Int32Array(capacity), next = new Int32Array(capacity);
  const empty = [];
  let indexed = true, prepared = false;
  return {
    begin(frame) {
      if (pending) throw new Error("Previous migration still in progress");
      if (codes.size + capacity > maxCode) {
        codes.clear();
        indexed = !current || (indexed && encode(restore(current), old, codes, prevalidated));
      }
      const snapshot = prevalidated ? null : {};
      prepared = Array.isArray(frame.ids) && frame.pixels.length === frame.ids.length * pageBytes &&
        encode(frame, next, codes, prevalidated, snapshot);
      const result = indexed && prepared && run(current?.ids ?? empty, frame.ids, old, next, frame.pixels.length);
      const plan = result || fallback(restore(current), frame, migration, snapshot);
      pending = prevalidated ? frame : snapshot;
      return plan;
    },
    commit() {
      if (!pending) throw new Error("No migration to commit");
      current = pending;
      pending = undefined;
      indexed = prepared;
      const tmp = old;
      old = next;
      next = tmp;
    },
    cancel() { pending = undefined; },
  };
}
