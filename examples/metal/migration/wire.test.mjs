import assert from "node:assert/strict";
import {execFileSync, spawn, spawnSync} from "node:child_process";
import {once} from "node:events";
import {mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createInterface} from "node:readline";
import test from "node:test";
import {fileURLToPath} from "node:url";
import {migration_json, reclaim_json} from "../../../cli/engine.mjs";
import {methods, planFor} from "./baselines.mjs";
import {cellBytes, glyphs, height, sequence, verify, width} from "./workload.mjs";
import {encodeFrame, packUploads} from "./wire.mjs";

const upload = {kind: "upload", source: -1, sx: 3, sy: 4, page: 0, x: 3, y: 4, w: 5, h: 6};
const plan = {pages: [{page: 0, reuse: -1}, {page: 1, reuse: 0}], clear: [true, false], steps: [upload]};

test("APW1 sends ordered page reuse, clear and transfer fields in little endian", () => {
  assert.equal(encodeFrame(0x12345678, plan).toString("hex"),
    "41505731785634121800000002000100" + "0000010001000000" + "00000300040000000300040005000600");
  assert.equal(encodeFrame(0, {pages: [], clear: [], steps: []}).length, 16);
});

test("wire encoder rejects lossy coercions and inconsistent plan fields", () => {
  for (const frame of [-1, 2 ** 32, 1.5, NaN]) assert.throws(() => encodeFrame(frame, plan));
  for (const patch of [{clear: []}, {clear: [0, false]}, {clear: [false, true]},
    {pages: plan.pages.toReversed()}, {pages: [plan.pages[0], {page: 1, reuse: 65535}]},
    {steps: Array(65536)}]) assert.throws(() => encodeFrame(0, {...plan, ...patch}));
  for (const patch of [{kind: "move"}, {kind: "copy"}, {source: 2}, {source: -2, kind: "copy"},
    {page: 1}, {page: 2}, {sy: 5}, {w: 0}, {h: 65536}, {h: "1"}, {w: 1.2}]) {
    assert.throws(() => encodeFrame(0, {...plan, steps: [{...upload, ...patch}]}));
  }
});

test("Swift decodes all benchmark paths, rejects bad frames and replies before EOF",
  {skip: spawnSync("swiftc", ["--version"]).error?.code === "ENOENT" && "swiftc unavailable"}, async t => {
    const dir = mkdtempSync(join(tmpdir(), "atlas-wire-"));
    t.after(() => rmSync(dir, {recursive: true, force: true}));
    const cells = Buffer.alloc(glyphs.length * cellBytes);
    for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / cellBytes) + 31 * i) % 251;
    const frames = sequence(cells, reclaim_json);
    const main = join(dir, "main.swift"), probe = join(dir, "probe");
    // An echo process without Metal. Only physical page IDs are known in advance.
    writeFileSync(main, `
import Foundation
struct Failure: Error { let message: String; init(_ s: String) { message = s } }
struct Page: Encodable { let page, reuse: Int }
struct Step: Encodable { let kind: String; let source, sx, sy, page, x, y, w, h: Int }
struct Plan: Encodable { let pages: [Page]; let steps: [Step]; let clear: [Bool] }
struct Reply: Encodable { let frame: Int; let plan: Plan }
let ids = ${JSON.stringify(frames.map(f => f.ids))}
do {
    while let (frame, plan) = try readFrame() {
        guard ids.indices.contains(frame) else { throw Failure("Invalid frame") }
        try validateWirePlan(plan, liveIDs: frame == 0 ? [] : ids[frame - 1], ids: ids[frame],
                             width: ${width}, height: ${height}, targetBytes: ids[frame].count * ${width * height * 4})
        if CommandLine.arguments.contains("pixels") {
            let size = plan.steps.reduce(0) { $0 + ($1.source < 0 ? $1.w * $1.h * 4 : 0) }
            var bytes = Data(count: size)
            try bytes.withUnsafeMutableBytes(readUploads)
            FileHandle.standardOutput.write(bytes)
            continue
        }
        let data = try JSONEncoder().encode(Reply(frame: frame, plan: plan))
        FileHandle.standardOutput.write(data + Data([10]))
    }
} catch { exit(2) }
`);
    execFileSync("swiftc", ["-O", "-module-cache-path", join(dir, "cache"), main,
      fileURLToPath(new URL("./wire.swift", import.meta.url)), "-o", probe]);
    const requests = [], expected = [], streamed = [], reference = [];
    for (const method of methods) for (const [frame, f] of frames.entries()) {
      const p = planFor(method, frames[frame - 1], f, migration_json);
      const clear = verify(frames[frame - 1], f, p, method);
      const input = {pages: p.pages, steps: p.steps, clear};
      requests.push(encodeFrame(frame, input));
      expected.push({frame, plan: input});
      streamed.push(requests.at(-1), packUploads(p, f.pixels, width, height));
      for (const step of p.steps) if (step.kind === "upload") {
        for (let y = 0; y < step.h; y++) {
          const at = ((step.page * height + step.y + y) * width + step.x) * 4;
          reference.push(f.pixels.subarray(at, at + 4 * step.w));
        }
      }
    }
    const output = execFileSync(probe, {input: Buffer.concat(requests), encoding: "utf8"});
    assert.deepEqual(output.trim().split("\n").map(row => JSON.parse(row)), expected);

    const echo = execFileSync(probe, ["pixels"], {input: Buffer.concat(streamed), maxBuffer: 32 * 1024 * 1024});
    assert.deepEqual(echo, Buffer.concat(reference));
    for (const n of [0, 1, streamed[1].length - 1]) {
      const input = Buffer.concat([streamed[0], streamed[1].subarray(0, n)]);
      assert.equal(spawnSync(probe, ["pixels"], {input, timeout: 5000}).status, 2);
    }

    const valid = requests[0]; // seed has four fresh pages, no previous textures
    const step = 16 + 4 * frames[0].ids.length;
    function reject(input) {
      const result = spawnSync(probe, {input, timeout: 5000});
      assert.equal(result.status, 2, String(result.error ?? result.stderr));
    }
    for (const n of [1, 15, 16, valid.length - 1]) reject(valid.subarray(0, n));
    for (const [pos, value] of [[0, 0], [8, 0], [14, 65535], [18, 2], [step, 1], [step + 2, 1],
      [step + 6, 4], [step + 12, 0], [step + 14, height + 1]]) {
      const bad = Buffer.from(valid);
      bad.writeUInt16LE(value, pos);
      reject(bad);
    }
    const reuse = Buffer.from(requests[1]); // cycle reuses the pinned first page
    reuse.writeUInt16LE(2, 16); // in range, wrong physical ID
    reject(reuse);

    const child = spawn(probe, {timeout: 5000});
    const closed = once(child, "close");
    const lines = createInterface({input: child.stdout})[Symbol.asyncIterator]();
    try {
      for (const i of [0, 1]) {
        child.stdin.write(requests[i].subarray(0, 3));
        child.stdin.write(requests[i].subarray(3));
        assert.deepEqual(JSON.parse((await lines.next()).value), expected[i]);
      }
      child.stdin.end();
      assert.deepEqual(await closed, [0, null]);
    } finally {
      if (child.exitCode === null) child.kill();
    }
  });

test("streaming transmits only valid upload pixels and never a stale buffer tail", () => {
  const pixels = Buffer.alloc(8 * 12 * 2 * 4, 9);
  const scratch = Buffer.alloc(pixels.length, 42);
  const one = {...plan, upload_bytes: String(5 * 6 * 4)};
  const pack = (p, out = scratch) => packUploads(p, pixels, 8, 12, out);
  assert.deepEqual(pack(one), Buffer.alloc(120, 9));
  assert.equal(scratch[120], 42);
  assert.equal(pack({...one, steps: [], upload_bytes: "0"}).length, 0);
  assert.throws(() => pack(one, pixels));
  assert.throws(() => pack(one, Buffer.alloc(119)));
  for (const patch of [{page: 2}, {x: -1}, {w: 6}, {h: 9}, {w: 1.5}, {kind: "move"}]) {
    assert.throws(() => pack({...one, steps: [{...upload, ...patch}]}));
  }
  for (const size of ["120.5", "119", "121", "-1", "9999", "NaN"]) {
    assert.throws(() => pack({...one, upload_bytes: size}));
  }
});
