import assert from "node:assert/strict";
import {execFileSync, spawn} from "node:child_process";
import {once} from "node:events";
import {readFileSync, writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {checkSubmissions, readHello, readMeasurement, replies} from "./reply.mjs";
import {fileURLToPath, pathToFileURL} from "node:url";
import {height, pageBytes, sequence, sha, verify, width} from "./workload.mjs";
import {createSameSlotStream, methods, planFor, sceneFor, screenHeight, screenWidth} from "./baselines.mjs";
import {summarize} from "./summary.mjs";
import {encodeFrame, packUploads} from "./wire.mjs";
import {createGridStream, gridPlan} from "./grid-plan.mjs";

const input = process.env.ATLASPATCH_METAL_INPUT ?? "resident";
const planner = process.env.ATLASPATCH_METAL_PLANNER ?? (input === "fresh" ? "checked" : "grid");
assert.ok(["grid", "checked", "reference"].includes(planner), "Expected grid, checked or reference");
const slotControl = process.env.ATLASPATCH_METAL_SLOT ?? "stream";
assert.ok(["stream", "rebuild"].includes(slotControl), "Expected stream or rebuild");
assert.ok(["resident", "fresh"].includes(input), "Expected resident or fresh");
assert.ok(input !== "fresh" || planner !== "grid", "Fresh records must be validated");
const pixels = process.env.ATLASPATCH_METAL_PIXELS ?? "resident";
assert.ok(["resident", "stream"].includes(pixels), "Expected resident or stream");
const now = process.hrtime.bigint;
const warmup = 8, rounds = 36;
const {migration_json, reclaim_json} = await import(pathToFileURL(resolve("engine.mjs")).href);
const preflight = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL("run.mjs", import.meta.url))],
  {stdio: ["ignore", "pipe", "inherit"], env: {...process.env, ATLASPATCH_METAL_CLEAR: "gaps"}}));
const cells = readFileSync("cells.rgba"), frames = sequence(cells, reclaim_json);
const mapMethods = fn => Object.fromEntries(methods.map(m => [m, fn(m)]));
const scenes = frames.map((f, i) => {
  const {batches, pixels} = sceneFor(f, cells);
  assert.equal(sha(f.pixels), preflight.observations[i].targetSha256);
  writeFileSync(i + ".screen", pixels);
  const plans = mapMethods(method => {
    const p = planFor(method, frames[i - 1], f, migration_json);
    // Check the exact input objects received from the producer as well as
    // the independently built Swift preflight. Time the committed stream below.
    if (method === "migrate") assert.deepEqual(gridPlan(frames[i - 1], f, migration_json), p);
    p.clear = verify(frames[i - 1], f, p, method);
    return p;
  });
  return {name: f.name, ids: f.ids, batches, screenSha256: sha(pixels), plans};
});
// The renderer receives geometry and pixel references, never the oracle plans.
writeFileSync("scenes.json", JSON.stringify({width, height, screenWidth, screenHeight,
  frames: scenes.map(({ids, batches}) => ({ids, batches}))}));

const child = spawn("./probe", ["benchmark", "APM1", "trace"], {stdio: ["pipe", "pipe", "inherit"]});
const closed = once(child, "close");
const receiver = replies(child.stdout, child.stdin);
// Each method runs once per position, and follows each other method once.
const orders = methods.map((_, i) => [0, 1, 3, 2].map(j => methods[(i + j) % methods.length]));
// In fresh mode allocate new external JSON records for every call and
// every control. Never clone the target pixels or save a decoded record.
const metadata = frames.map(({ids, keys, layout}) => JSON.stringify({ids, keys, layout}));
// Bounded staging on the producer. At most one frame is in flight, and
// the reader acknowledges complete consumption before this buffer is reused.
const scratch = pixels === "stream" ? Buffer.allocUnsafe(Math.max(...frames.map(f => f.pixels.length))) : null;
const samples = [], sequences = [];
let fallbacks = 0;
function bridge(text) {
  fallbacks++;
  return migration_json(text);
}
try {
  const outputAllocated = readHello(await receiver.read());
  assert.ok(outputAllocated > 0);
  for (let round = -warmup; round < rounds; round++) {
    const order = orders[(round + warmup) % orders.length];
    for (const method of order) {
      let stream;
      if (method === "migrate" && planner !== "reference") {
        stream = createGridStream(bridge, {prevalidated: planner === "grid"});
      } else if (method === "sameSlot" && slotControl === "stream") {
        stream = createSameSlotStream();
      }
      let started, last, renderSum = 0;
      for (const [frame, source] of frames.entries()) {
        const {plans, batches} = scenes[frame];
        const incoming = now();
        if (frame === 1) started = incoming;
        const f = input === "fresh" ? {...JSON.parse(metadata[frame]), name: source.name, pixels: source.pixels} : source;
        const start = input === "fresh" ? now() : incoming;
        const plan = stream ? stream.begin(f)
          : planFor(method, frames[frame - 1], f, migration_json);
        // Compute clear flags from the current transfers. The separate
        // reference verifier proves that these regions never overlap.
        const covered = Array(plan.pages.length).fill(0);
        for (const step of plan.steps) covered[step.page] += step.w * step.h * 4;
        plan.clear = plan.pages.map(({page, reuse}) => reuse < 0 && covered[page] !== pageBytes);
        const planned = now();
        const encoded = encodeFrame(frame, plan);
        const payload = pixels === "stream" ? packUploads(plan, f.pixels, width, height, scratch) : null;
        const packed = now();
        // One frame in flight. The reply guarantees that the reader
        // consumed the entire payload before another frame is produced.
        child.stdin.write(encoded);
        const sent = now();
        if (payload?.length) child.stdin.write(payload);
        const queued = now();
        const reply = await receiver.read();
        const resumed = now(), done = reply.ack;
        const m = readMeasurement(reply, samples.length, packed, sent, queued, resumed);
        assert.deepEqual(plan, plans[method]);
        const c = m.counts;
        assert.equal(m.receivedBytes, payload?.length ?? 0);
        if (payload) assert.equal(m.receivedBytes, c.uploadBytes);
        assert.equal(c.uploadBytes, Number(plan.upload_bytes));
        assert.equal(c.copyBytes, Number(plan.copy_bytes));
        assert.equal(c.stagingBytes, Number(plan.staging_bytes));
        assert.equal(c.clearBytes, plan.clear.filter(Boolean).length * pageBytes);
        assert.equal(c.uploadCalls + c.copyCalls, plan.steps.length);
        assert.equal(c.readbackBytes, f.pixels.length + screenWidth * screenHeight * 4);
        assert.equal(m.drawCalls, batches.filter(b => b.length).length);
        assert.equal(m.glyphs, f.layout.placements.length);
        if (f.name === "repeat") assert.equal(c.uploadBytes + c.copyBytes + c.stagingBytes + c.clearBytes, 0);
        assert.ok(m.encodeNs + m.drawEncodeNs + m.submitWaitNs <= Number(done - start));
        // The reply above is emitted only after both readbacks passed.
        // Promote before the next plan; a failed readback terminates the run.
        if (stream) stream.commit();
        samples.push({round, method, frame: f.name, planNs: Number(planned - start),
          decodeNs: Number(start - incoming), wallNs: Number(done - start), wireBytes: encoded.length, packNs: Number(packed - planned), ...m});
        if (frame > 0) renderSum += Number(done - start);
        m.ipc.betweenNs = frame > 1 ? Number(incoming - last) : 0;
        last = now();
        m.ipc.checkNs = Number(last - resumed);
        if (frame === frames.length - 1) {
          // One uninterrupted clock includes the intermediate validation,
          // readbacks, stream commits, and all inter-frame gaps.
          sequences.push({round, method, renderSum, throughDrawNs: Number(done - started),
            throughVerifyNs: Number(last - started)});
        }
      }
    }
  }
  child.stdin.end();
  assert.deepEqual(await closed, [0, null]);
  receiver.finish();
  const {requested, pipeline, overlap, submissions} = JSON.parse(readFileSync("submissions.json", "utf8"));
  assert.equal(requested, process.env.ATLASPATCH_METAL_TRANSFER ?? "auto");
  // Independently checked, disjoint plans. Compare dispatches to geometry,
  // not frame names, and do all diagnostics outside the timed loop.
  const expected = scenes.map(({plans}) => mapMethods(method => {
    const {steps} = plans[method];
    const eligible = steps.length <= 64 && steps.some(s => s.w < width && s.h > 1) &&
      steps.every(s => ((s.sx | s.x | s.w | width) & 3) === 0);
    const automatic = steps.length >= 2 && steps.some(s => s.kind === "copy") &&
      !plans[method].clear.some(Boolean);
    return eligible && (requested !== "auto" || automatic) ? steps.length : 0;
  }));
  const verify = process.env.ATLASPATCH_METAL_VERIFY ?? "serial";
  assert.equal(overlap, verify === "auto" && samples[0].readbackMode === "direct" &&
    screenWidth * screenHeight * 4 <= 1024 * 1024);
  const transfer = {requested, pipeline, expected, overlap, verify};
  checkSubmissions({reply: "APM1", transfer, submissions, samples, screens: frames, pixels, screenWidth, screenHeight});
  const summary = summarize(samples);
  const screens = scenes.map(({name, screenSha256}) => ({name, screenSha256}));
  const swift = execFileSync("xcrun", ["swiftc", "--version"], {encoding: "utf8"}).trim();
  const gridSha256 = sha(readFileSync(new URL("./metalgrid.mjs", import.meta.url)));
  console.log(JSON.stringify({preflight, swift, planner, slotControl, input, pixels, sequences, transfer, submissions, gridSha256, fallbacks, wire: "APW1", reply: "APM1",
    completedAt: new Date().toISOString(), warmup, rounds, orders, screenWidth, screenHeight,
    outputAllocated, producerScratchBytes: scratch?.length ?? 0, screens, summary, samples}));
} finally {
  if (child.exitCode === null) child.kill();
}
