// APM1 is private to the paired benchmark. One frame in flight means a
// bounded receive buffer suffices even if ack and result share one chunk.
const hello = 16, frame = 8 + 32 * 8;
const now = process.hrtime.bigint;

export function replies(output, input) {
  const bytes = Buffer.allocUnsafe(frame);
  let pending, failure, ended = false, used = 0, limit = hello, ack;
  function fail(e) {
    failure ??= e;
    if (pending) {
      pending.reject(failure);
      pending = undefined;
    }
  }
  output.on("error", fail);
  input.on("error", fail);
  function close() {
    ended = true;
    if (pending || used) fail(new Error("Truncated Metal report"));
  }
  output.on("end", close);
  output.on("close", close);
  output.on("data", chunk => {
    if (!pending || used + chunk.length > limit) return fail(new Error("Unexpected Metal report bytes"));
    if (limit === frame && used < 8 && used + chunk.length >= 8) ack = now();
    used += chunk.copy(bytes, used);
    if (used === limit) {
      const result = pending;
      pending = undefined;
      used = 0;
      limit = frame;
      result.resolve({bytes, ack, received: now()});
    }
  });
  function read() {
    if (failure) return Promise.reject(failure);
    if (ended) return Promise.reject(new Error("Unexpected end of Metal report"));
    if (pending) throw new Error("Multiple outstanding Metal reports");
    return new Promise((resolve, reject) => { pending = {resolve, reject}; });
  }
  return {read, finish() {
    if (pending || used || failure || !ended) {
      throw failure ?? new Error("Incomplete Metal report");
    }
  }};
}

function value(buf, i) {
  const n = buf.readUInt32LE(i * 8) + buf.readUInt32LE(i * 8 + 4) * 4294967296;
  if (!Number.isSafeInteger(n)) throw new Error("Oversize Metal counter");
  return n;
}

export function readHello({bytes}) {
  if (value(bytes, 0) !== 0x314d5041) throw new Error("Expected APM1");
  return value(bytes, 1);
}

export function readMeasurement({bytes, ack, received}, index, packed, sent, queued, resumed) {
  const get = i => value(bytes, 1 + i);
  const at = i => bytes.readBigUInt64LE((1 + i) * 8);
  if (get(0) !== index || get(21) > 1 || get(28) > 1) throw new Error("Invalid Metal report");
  const counts = {uploadBytes: get(6), uploadCalls: get(7), copyBytes: get(8), copyCalls: get(9),
    crossPageBytes: get(10), stagingBytes: get(11), clearBytes: get(12), reusedPages: get(13),
    readbackBytes: get(14)};
  const encodeNs = get(24), drawEncodeNs = get(25), submitWaitNs = get(26);
  const gpuNs = get(27), direct = get(28) === 1, verifyNs = get(30);
  const header = at(1), body = at(2), start = at(3), finish = bytes.readBigUInt64LE(0);
  const notified = at(4), verifying = at(5), ready = at(31);
  if (!(packed <= sent && sent <= queued && queued <= ack && received <= resumed &&
        packed <= header && header <= body && body <= start &&
        finish - start === BigInt(encodeNs + drawEncodeNs + submitWaitNs) &&
        finish <= ack && finish <= notified && notified <= verifying &&
        verifying + BigInt(verifyNs) <= ready && ready <= received && ack <= received)) {
    throw new Error("Inconsistent Metal timestamps or host clock");
  }
  // Dispatch can overlap the Swift reader. Keep write return times as
  // nested diagnostics, never add them to the header or receipt latency.
  const ipc = {sendNs: Number(sent - packed), queueNs: Number(queued - packed),
    headerNs: Number(header - packed),
    bodyNs: Number(body - header), parseNs: Number(start - body), ackNs: Number(ack - finish),
    notifyNs: Number(notified - finish), preVerifyNs: Number(verifying - notified),
    retireNs: Number(ready - verifying) - verifyNs, replyNs: Number(received - ready),
    resumeNs: Number(resumed - received), checkNs: 0, betweenNs: 0};
  return {counts, receivedBytes: get(15), drawCalls: get(16), glyphs: get(17),
    newTexturesAllocated: get(18), uploadBufferAllocated: get(19), priorTexturesAllocated: get(20),
    poolEnabled: get(21) === 1, recycledPageBytes: get(22), recycledUploadBytes: get(23),
    encodeNs, drawEncodeNs, submitWaitNs, gpuNs: gpuNs || undefined,
    readbackMode: direct ? "direct" : "private", readbackBlitBytes: direct ? 0 : counts.readbackBytes,
    receiveNs: get(29), verifyNs, ipc};
}

const intervals = ["sendNs", "queueNs", "headerNs", "bodyNs", "parseNs", "ackNs", "notifyNs",
  "preVerifyNs", "retireNs", "replyNs", "resumeNs", "checkNs", "betweenNs"];

// The ack and verification branches run concurrently after GPU completion.
// Rebuild each clock from disjoint time intervals, including the last commit.
export function checkIPC(row) {
  const p = row.ipc;
  if (!p || intervals.some(k => !Number.isSafeInteger(p[k]) || p[k] < 0)) {
    throw new Error("Invalid IPC interval");
  }
  const device = row.encodeNs + row.drawEncodeNs + row.submitWaitNs;
  const untilDone = p.headerNs + p.bodyNs + p.parseNs + device;
  const untilReport = p.notifyNs + p.preVerifyNs + row.verifyNs + p.retireNs + p.replyNs;
  if (p.sendNs > p.queueNs || p.queueNs > untilDone + p.ackNs || p.ackNs > untilReport ||
      row.planNs + row.packNs + untilDone + p.ackNs !== row.wallNs) {
    throw new Error("Inconsistent IPC timeline");
  }
  return p.betweenNs + row.decodeNs + row.planNs + row.packNs + untilDone +
    untilReport + p.resumeNs + p.checkNs;
}

// The completion callback can fire during commit. CPU intervals partition
// submitWaitNs. GPU timestamps may overlap them and must not be added.
export function checkSubmissions(trace) {
  if (!Object.hasOwn(trace, "submissions") && !Object.hasOwn(trace, "transfer")) return;
  const {submissions, samples, screens} = trace;
  if (trace.reply !== "APM1" || !Array.isArray(submissions) || submissions.length !== samples.length ||
      !screens.length) throw new Error("Invalid submission trace");
  const {requested, pipeline, expected} = trace.transfer ?? {};
  if (!["blit", "auto", "parallel"].includes(requested) || typeof pipeline !== "boolean" ||
      !Array.isArray(expected) || expected.length !== screens.length ||
      (pipeline && (requested === "blit" || trace.pixels !== "stream" ||
        samples[0].readbackMode !== "direct"))) throw new Error("Invalid transfer policy");
  const {overlap, verify} = trace.transfer;
  const timed = Object.hasOwn(trace.transfer, "overlap") || Object.hasOwn(trace.transfer, "verify");
  if ((requested === "parallel" && !timed) ||
      (timed && (typeof overlap !== "boolean" || !["auto", "serial"].includes(verify) ||
        overlap !== (verify === "auto" && samples[0]?.readbackMode === "direct" &&
          trace.screenWidth * trace.screenHeight * 4 <= 1024 * 1024)))) {
    throw new Error("Invalid verification policy");
  }
  let previousEnd = 0;
  for (const [i, row] of samples.entries()) {
    const s = submissions[i];
    const n = expected[i % screens.length]?.[row.method];
    if (!Number.isSafeInteger(n) || n < 0 || n > 64 ||
        (n && (row.method === "whole" || row.method === "whole32" ||
          n !== row.counts.copyCalls + row.counts.uploadCalls)) ||
        !s || s.dispatches !== (pipeline ? n : 0) || ![s.atNs, s.setupNs, s.commitNs, s.completionNs, s.dispatches]
        .every(x => Number.isSafeInteger(x) && x >= 0) ||
        s.frame !== i % screens.length || row.frame !== screens[s.frame].name ||
        s.setupNs + s.commitNs + s.completionNs !== row.submitWaitNs) {
      throw new Error("Inconsistent Metal submission");
    }
    const p = row.ipc;
    const elapsed = checkIPC(row);
    if (timed) {
      if (row.readbackMode !== samples[0].readbackMode) throw new Error("Changed readback mode");
      checkCompletion(s, row, overlap);
      if (requested === "auto" && n && (n < 2 || !row.counts.copyCalls || row.counts.clearBytes)) {
        throw new Error("Inconsistent automatic transfer");
      }
    } else if (["handlerNs", "waitAtNs", "returnedNs", "screenEndNs", "device"].some(k => Object.hasOwn(s, k))) {
      throw new Error("Missing completion policy");
    }
    const before = p.betweenNs + row.decodeNs + row.planNs + row.packNs + p.headerNs +
      p.bodyNs + p.parseNs + row.encodeNs + row.drawEncodeNs;
    // Seed and the first update start independent clocks. Later updates
    // include the entire inter-frame gap, so their start times must agree.
    if (s.atNs < previousEnd + before ||
        (s.frame > 1 && s.atNs !== previousEnd + before)) {
      throw new Error("Discontinuous Metal submission");
    }
    previousEnd = s.atNs + elapsed - before;
  }
}

// All host offsets start just before commit(). A handler can run before
// commit() returns. The screen comparison may finish before the host wakes.
function checkCompletion(s, row, overlap) {
  const natural = n => Number.isSafeInteger(n) && n >= 0;
  const done = s.commitNs + s.completionNs;
  const verified = done + row.ipc.notifyNs + row.ipc.preVerifyNs + row.verifyNs;
  if (!natural(s.handlerNs) || !natural(s.waitAtNs) || !natural(s.returnedNs) ||
      s.waitAtNs < s.commitNs || s.returnedNs < Math.max(s.handlerNs, s.waitAtNs) || s.returnedNs > done ||
      Object.hasOwn(s, "screenEndNs") !== overlap ||
      (overlap && (!natural(s.screenEndNs) || s.screenEndNs < s.handlerNs ||
        s.screenEndNs > verified || row.readbackMode !== "direct"))) {
    throw new Error("Inconsistent Metal completion");
  }
  if (Object.hasOwn(s, "device")) {
    const {uptimeNs, beforeGpuNs, afterGpuNs} = s.device ?? {};
    // The two clocks convert Mach ticks independently, so their durations
    // can differ by one ns even when their reads bracket the same tick.
    // Rounding the two absolute GPU timestamps can differ by 1 ns from
    // rounding their difference. Uptime can advance less across sleep.
    if (![uptimeNs, beforeGpuNs, afterGpuNs, row.gpuNs].every(natural) || !row.gpuNs ||
        uptimeNs > s.handlerNs + 1 || beforeGpuNs + afterGpuNs >= uptimeNs ||
        Math.abs(uptimeNs - beforeGpuNs - afterGpuNs - row.gpuNs) > 1) {
      throw new Error("Inconsistent GPU uptime");
    }
  }
}
