import assert from "node:assert/strict";
import {methods} from "./baselines.mjs";

const fields = ["wallNs", "planNs", "applyNs", "encodeNs", "drawEncodeNs", "submitWaitNs", "gpuNs"];

// Old traces only recorded the bytes compared. A direct read still checks
// every byte, but does not submit an extra blit into a CPU-visible buffer.
export function checkReadback(row, mode) {
  const keys = ["readbackMode", "readbackBlitBytes", "receiveNs", "verifyNs"];
  if (mode === undefined) {
    for (const k of keys) assert.ok(!Object.hasOwn(row, k), k);
    return;
  }
  assert.ok(mode === "private" || mode === "direct");
  assert.equal(row.readbackMode, mode);
  assert.equal(row.readbackBlitBytes, mode === "direct" ? 0 : row.counts.readbackBytes);
  assert.ok(Number.isSafeInteger(row.verifyNs) && row.verifyNs >= 0);
  assert.ok(Number.isSafeInteger(row.receiveNs) && row.receiveNs >= 0 && row.receiveNs <= row.encodeNs);
  if (!row.receivedBytes) assert.equal(row.receiveNs, 0);
}

function stats(values) {
  if (!values.every(Number.isFinite)) return null;
  values.sort((a, b) => a - b);
  const quantile = q => values[Math.ceil(values.length * q) - 1];
  return {p50: quantile(0.5), p95: quantile(0.95)};
}

export function summarize(samples) {
  const timed = samples.filter(s => s.round >= 0 && s.frame !== "seed")
    .map(s => ({...s, applyNs: s.encodeNs + s.drawEncodeNs + s.submitWaitNs}));
  const byMethod = {};
  for (const method of methods) {
    const rows = timed.filter(s => s.method === method);
    const first = rows.filter(s => s.round === 0);
    const totals = {};
    for (const k of ["uploadBytes", "copyBytes", "clearBytes", "uploadCalls", "copyCalls", "crossPageBytes"]) {
      totals[k] = first.reduce((n, s) => n + s.counts[k], 0);
    }
    const peak = fn => Math.max(...rows.map(fn));
    byMethod[method] = {totals, peakNewPageBytes: peak(s => s.counts.stagingBytes),
      peakNewAndUploadAllocated: peak(s => s.newTexturesAllocated + s.uploadBufferAllocated),
      peakAtlasAndUploadAllocated: peak(s => s.priorTexturesAllocated + s.newTexturesAllocated + s.uploadBufferAllocated),
      n: rows.length, ...Object.fromEntries(fields.map(k => [k, stats(rows.map(s => s[k]))]))};
  }
  const paired = {};
  const selected = timed.filter(s => s.method === "migrate");
  for (const base of methods.filter(m => m !== "migrate")) {
    const baseline = timed.filter(s => s.method === base);
    const groups = {all: []};
    for (const [i, candidate] of selected.entries()) {
      const old = baseline[i];
      assert.equal(old.round, candidate.round);
      assert.equal(old.frame, candidate.frame);
      const pair = [candidate, old];
      groups.all.push(pair);
      (groups[candidate.frame] ??= []).push(pair);
    }
    paired[base] = {};
    for (const [name, pairs] of Object.entries(groups)) {
      const result = paired[base][name] = {n: pairs.length};
      for (const key of fields) {
        const deltas = pairs.map(([a, b]) => a[key] - b[key]);
        const delta = stats(deltas);
        result[key] = delta && {...delta, faster: deltas.filter(x => x < 0).length};
      }
    }
  }
  return {byMethod, paired};
}

// Keep the continuous clock separate from the sum of individually timed
// renders. Both include planning, only the first includes validation gaps.
export function summarizeSequences(sequences) {
  const byRound = new Map();
  for (const row of sequences) {
    if (row.round < 0) continue;
    if (!byRound.has(row.round)) byRound.set(row.round, new Map());
    const trial = byRound.get(row.round);
    assert.ok(methods.includes(row.method) && !trial.has(row.method));
    trial.set(row.method, row);
  }
  assert.ok(byRound.size > 0);
  const trials = [...byRound.values()];
  for (const trial of trials) assert.equal(trial.size, methods.length);
  const result = {};
  for (const field of ["renderSum", "throughDrawNs", "throughVerifyNs"]) {
    const deltas = trials.map(t => t.get("migrate")[field] - t.get("sameSlot")[field]).sort((a, b) => a - b);
    assert.ok(deltas.every(Number.isSafeInteger));
    const at = p => deltas[Math.ceil(deltas.length * p) - 1];
    result[field] = {n: deltas.length, faster: deltas.filter(n => n < 0).length,
      mean: deltas.reduce((a, b) => a + b, 0) / deltas.length, p50: at(.5), p95: at(.95), p99: at(.99)};
  }
  return result;
}
