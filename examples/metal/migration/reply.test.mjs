import assert from "node:assert/strict";
import {PassThrough} from "node:stream";
import test from "node:test";
import {checkIPC, checkSubmissions, readHello, readMeasurement, replies} from "./reply.mjs";

function words(...ns) {
  const b = Buffer.alloc(ns.length * 8);
  ns.forEach((x, i) => b.writeBigUInt64LE(BigInt(x), i * 8));
  return b;
}
const hello = words(0x314d5041, 4096);
const record = words(1100, 2, 1020, 1025, 1040, 1105, 1110,
  64, 1, 128, 2, 0, 4096, 0, 1, 8192, 64, 2, 5, 4096, 1024, 4096, 1,
  4096, 1024, 20, 10, 30, 12, 1, 15, 40, 1160);

async function started() {
  const out = new PassThrough(), input = new PassThrough(), reader = replies(out, input);
  const ready = reader.read();
  for (const byte of hello) out.write(Buffer.from([byte]));
  assert.equal(readHello(await ready), 4096);
  return {out, input, reader};
}

test("APM1 handles every split, including a combined ack and completed report", async () => {
  const {out, reader} = await started();
  for (let cut = 1; cut <= record.length; cut++) {
    const pending = reader.read();
    out.write(record.subarray(0, cut));
    if (cut < record.length) out.write(record.subarray(cut));
    const {bytes, ack, received} = await pending;
    assert.deepEqual(bytes, record);
    assert.ok(ack <= received);
  }
  out.end();
  await new Promise(resolve => out.once("end", resolve));
  reader.finish();
  await assert.rejects(reader.read(), /Unexpected end/);
});

test("completion alone never accepts a frame, and invalid framing fails closed", async () => {
  for (const n of [0, 7, 8, 9, record.length - 1]) {
    const {out, reader} = await started();
    const pending = reader.read();
    assert.throws(() => reader.read(), /outstanding/);
    out.end(record.subarray(0, n));
    await assert.rejects(pending, /Truncated/);
    assert.throws(() => reader.finish());
  }
  const {out, reader} = await started();
  const pending = reader.read();
  out.write(Buffer.concat([record, Buffer.of(1)]));
  await assert.rejects(pending, /Unexpected/);
  const error = await started();
  const waiting = error.reader.read();
  error.input.emit("error", new Error("Failed request"));
  await assert.rejects(waiting, /Failed request/);
  assert.throws(() => readHello({bytes: words(0, 4096)}));
});

function parse(bytes, ack = 1110n) {
  return readMeasurement({bytes, ack, received: 1170n}, 2, 1000n, 1006n, 1010n, 1175n);
}

test("timestamps reconstruct both clocks without double charging concurrent work", () => {
  for (const ack of [1101n, 1110n, 1169n]) {
    const m = parse(record, ack);
    assert.equal(m.readbackMode, "direct");
    assert.equal(m.readbackBlitBytes, 0);
    assert.equal(m.counts.copyBytes, 128);
    const row = {...m, wallNs: Number(ack - 950n), planNs: 30, packNs: 20, decodeNs: 10};
    assert.equal(checkIPC(row), 235);
    for (const patch of [{queueNs: 3}, {headerNs: 19}, {notifyNs: -1}, {ackNs: 72},
      {parseNs: undefined}, {betweenNs: 0.1}]) {
      assert.throws(() => checkIPC({...row, ipc: {...row.ipc, ...patch}}));
    }
  }
});

test("compact counters reject stale sequence numbers, lossy sizes and inverted clocks", () => {
  for (const [word, value] of [[1, 3], [2, 999], [3, 1019], [4, 1090], [5, 1099], [6, 1104],
    [7, 2n ** 53n], [22, 2], [29, 2], [32, 1149], [32, 1171]]) {
    const invalid = Buffer.from(record);
    invalid.writeBigUInt64LE(BigInt(value), word * 8);
    assert.throws(() => parse(invalid));
  }
  const fallback = Buffer.from(record);
  fallback.writeBigUInt64LE(0n, 28 * 8);
  fallback.writeBigUInt64LE(0n, 29 * 8);
  const m = parse(fallback);
  assert.equal(m.gpuNs, undefined);
  assert.equal(m.readbackMode, "private");
  assert.equal(m.readbackBlitBytes, m.counts.readbackBytes);
});

test("submission times span exactly one frame and preserve prior reports", () => {
  const screens = ["seed", "cycle", "scroll1"].map(name => ({name}));
  const samples = screens.map(({name}) => ({...parse(record), method: "migrate", frame: name, wallNs: 160,
    planNs: 30, packNs: 20, decodeNs: 10}));
  const submissions = screens.map((_, frame) => ({
    frame, atNs: 1100 + frame * 235, setupNs: 3, commitNs: 10, completionNs: 17, dispatches: 3,
  }));
  const trace = {samples, screens, reply: "APM1", pixels: "stream"};
  checkSubmissions(trace);
  trace.transfer = {requested: "auto", pipeline: true, expected: screens.map(() => ({migrate: 3}))};
  checkSubmissions({...trace, submissions});
  const check = (patch, overrides = {}) =>
    checkSubmissions({...trace, ...overrides, submissions: [...submissions.slice(0, 2),
      {...submissions[2], ...patch}]});
  const fallback = {...trace, submissions: submissions.map(s => ({...s, dispatches: 0})),
    transfer: {...trace.transfer, pipeline: false}};
  checkSubmissions(fallback);
  checkSubmissions({...fallback, pixels: "resident"});
  assert.throws(() => check({dispatches: 0}));
  assert.throws(() => checkSubmissions({...trace, submissions: fallback.submissions}));
  assert.throws(() => checkSubmissions({...trace, submissions, transfer: {...trace.transfer, requested: "blit"}}));
  assert.throws(() => checkSubmissions({...trace, submissions: [{...submissions[0], atNs: 0}, ...submissions.slice(1)]}));
  assert.throws(() => checkSubmissions({...trace, submissions, samples: samples.map(x => ({...x, method: "whole"})),
    transfer: {...trace.transfer, expected: screens.map(() => ({whole: 3}))}}));
  for (const patch of [{frame: 0}, {dispatches: 1}, {dispatches: 65}, {setupNs: -1},
    {completionNs: 16}, {commitNs: 10.5}, {atNs: 1571}, {atNs: 1569}]) {
    assert.throws(() => check(patch));
  }
  assert.throws(() => check({}, {pixels: "resident"}));
  assert.throws(() => checkSubmissions({...trace, submissions: submissions.slice(1)}));
});

test("completion can precede commit return and a direct screen check can finish before wake", () => {
  const row = {...parse(record), method: "migrate", frame: "seed", wallNs: 160,
    planNs: 30, packNs: 20, decodeNs: 10};
  const sub = {frame: 0, atNs: 1100, setupNs: 3, commitNs: 10, completionNs: 17,
    dispatches: 3, handlerNs: 18, waitAtNs: 12, returnedNs: 24, screenEndNs: 20,
    device: {uptimeNs: 19, beforeGpuNs: 4, afterGpuNs: 3}};
  const transfer = {requested: "auto", pipeline: true, verify: "auto", overlap: true,
    expected: [{migrate: 3}]};
  function run(s = sub, t = transfer, sample = row) {
    checkSubmissions({screens: [{name: "seed"}], pixels: "stream", samples: [sample],
      submissions: [s], reply: "APM1", transfer: t, screenWidth: 512, screenHeight: 256});
  }
  run();
  const {device, ...host} = sub;
  run({...host, handlerNs: 8});
  run({...host, handlerNs: 12, screenEndNs: 77});
  const {screenEndNs, ...serial} = sub;
  run(serial, {...transfer, verify: "serial", overlap: false});
  assert.throws(() => run(serial));
  for (const patch of [{handlerNs: -1}, {returnedNs: 17}, {waitAtNs: 9}, {waitAtNs: 25},
    {screenEndNs: 17}, {screenEndNs: 78}, {returnedNs: 28}, {device: null},
    {device: {...device, uptimeNs: 20}}, {device: {...device, afterGpuNs: 5}}]) {
    assert.throws(() => run({...sub, ...patch}));
  }
  assert.throws(() => run(sub, {...transfer, verify: "serial"}));
  assert.throws(() => run(sub, {...transfer, overlap: false}));
  assert.throws(() => run(sub, {...transfer, verify: "missing"}));
  const cleared = {...row, counts: {...row.counts, clearBytes: 4096}};
  assert.throws(() => run(sub, transfer, cleared));
  run(sub, {...transfer, requested: "parallel"}, cleared);
});
