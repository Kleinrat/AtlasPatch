import Foundation
import Metal

private struct Scene: Decodable {
    let ids: [Int]
    let batches: [[SIMD4<UInt32>]]
}
private struct Assets: Decodable {
    let width, height, screenWidth, screenHeight: Int
    let frames: [Scene]
}
private struct Measurement: Encodable {
    let counts: Counts
    let receivedBytes: Int
    let drawCalls, glyphs: Int
    let newTexturesAllocated, uploadBufferAllocated, priorTexturesAllocated: Int
    let poolEnabled: Bool
    let recycledPageBytes, recycledUploadBytes: Int
    let encodeNs, drawEncodeNs, submitWaitNs: UInt64
    let gpuNs: Int?
    let readbackMode: String
    let readbackBlitBytes: Int
    let receiveNs, verifyNs: UInt64
}

// Keep hardware blits for contiguous transfers. With a short strided plan,
// every dispatch below reads only prior-frame or upload storage. No two
// dispatches may write the same pixel, even for an untrusted APW1 packet.
private func parallelSafe(_ plan: Plan, width: Int, automatic: Bool) -> Bool {
    // The compute pass pays off on independent, strided cache moves. With a
    // clear pass already required, prefer ordered blits. Never guess by frame.
    guard plan.steps.count <= 64 else { return false }
    if automatic && (plan.steps.count < 2 ||
                     plan.clear.contains(true) || !plan.steps.contains(where: { $0.source >= 0 })) {
        return false
    }
    guard width.isMultiple(of: 4),
          plan.steps.contains(where: { $0.w < width && $0.h > 1 }) else { return false }
    for (i, a) in plan.steps.enumerated() {
        guard (a.sx | a.x | a.w) & 3 == 0 else { return false }
        for j in 0..<i {
            let b = plan.steps[j]
            if a.page == b.page && a.x < b.x + b.w && b.x < a.x + a.w &&
                a.y < b.y + b.h && b.y < a.y + a.h { return false }
        }
    }
    return true
}

private func makeTransferPipeline(_ device: MTLDevice) -> MTLComputePipelineState? {
    let kernel = """
    #include <metal_stdlib>
    using namespace metal;
    kernel void move_rgba(device const uint4 *src [[buffer(0)]],
                          device uint4 *dst [[buffer(1)]],
                          constant uint2 &pitch [[buffer(2)]],
                          uint2 p [[thread_position_in_grid]]) {
        dst[p.y * pitch.y + p.x] = src[p.y * pitch.x + p.x];
    }
    """
    guard let library = try? device.makeLibrary(source: kernel, options: nil),
          let fn = library.makeFunction(name: "move_rgba"),
          let pipeline = try? device.makeComputePipelineState(function: fn),
          pipeline.maxTotalThreadsPerThreadgroup >= 128 else { return nil }
    return pipeline
}

extension MetalHost {
    func transferRectangles(_ plan: Plan, from live: Version, to next: Version,
                            uploads: MTLBuffer?, counts: inout Counts,
                            pipeline: MTLComputePipelineState, command: MTLCommandBuffer) throws {
        let encoder = try require(command.makeComputeCommandEncoder(dispatchType: .concurrent),
                                  "Cannot encode parallel transfers")
        defer { encoder.endEncoding() }
        encoder.setComputePipelineState(pipeline)
        // APW1 encodes uploads as -1. Keep bindings local to this encoder.
        var sourceIndex = -2, destinationPage = -1, inputPitch = 0
        for s in plan.steps {
            let offset: Int
            let bytes = s.w * s.h * 4
            if s.source >= 0 {
                offset = (s.sy * width + s.sx) * 4
                counts.copyBytes += bytes
                counts.copyCalls += 1
                if live.ids[s.source] != next.ids[s.page] { counts.crossPageBytes += bytes }
            } else {
                offset = counts.uploadBytes
                counts.uploadBytes += bytes
                counts.uploadCalls += 1
            }
            if sourceIndex == s.source {
                encoder.setBufferOffset(offset, index: 0)
            } else {
                let source = s.source < 0 ? uploads : live.textures[s.source].buffer
                encoder.setBuffer(try require(source, "Missing transfer backing"), offset: offset, index: 0)
                sourceIndex = s.source
            }
            let destOffset = (s.y * width + s.x) * 4
            if destinationPage == s.page {
                encoder.setBufferOffset(destOffset, index: 1)
            } else {
                let dest = try require(next.textures[s.page].buffer, "Missing destination backing")
                encoder.setBuffer(dest, offset: destOffset, index: 1)
                destinationPage = s.page
            }
            // Packed uploads may change pitch even with the same binding.
            let stride = s.source < 0 ? s.w : width
            if inputPitch != stride {
                var pitch = SIMD2<UInt32>(UInt32(stride / 4), UInt32(width / 4))
                encoder.setBytes(&pitch, length: MemoryLayout.size(ofValue: pitch), index: 2)
                inputPitch = stride
            }
            // One lane copies four pixels. A narrow strip can fill a group
            // across rows instead of launching many short groups.
            let columns = s.w / 4
            let groupWidth = columns <= 8 ? 8 : (columns <= 16 ? 16 : 32)
            encoder.dispatchThreads(MTLSize(width: columns, height: s.h, depth: 1),
                threadsPerThreadgroup: MTLSize(width: groupWidth, height: 128 / groupWidth, depth: 1))
        }
    }
}

// One frame in flight. The first signal publishes the two entry stamps.
// If a direct screen check was requested, the second publishes its result.
// No slot is reused until the host has consumed both. A callback never
// submits work, waits for another Metal command or writes to the pipe.
private final class Completion: @unchecked Sendable {
    let ready = DispatchSemaphore(value: 0)
    private(set) var entryUptime: UInt64 = 0
    private(set) var entry: UInt64 = 0
    private(set) var screenEnd: UInt64 = 0
    private(set) var matches = false

    func signal() {
        entryUptime = uptime()
        entry = now()
        ready.signal()
    }

    func checkScreen(_ command: MTLCommandBuffer, screen: MTLBuffer, reference: Data) {
        signal()
        matches = command.status == .completed && reference.count <= screen.length &&
            reference.withUnsafeBytes { memcmp($0.baseAddress!, screen.contents(), $0.count) == 0 }
        screenEnd = now()
        ready.signal()
    }
}

// Metal host timestamps use mach uptime, unlike the Node/Swift wire clock.
// Keep each partition in a single time base. A missing or inconsistent
// device stamp never invalidates the independently measured host intervals.
private func uptime() -> UInt64 { clock_gettime_nsec_np(CLOCK_UPTIME_RAW) }

private struct DeviceSpan: Encodable {
    let uptimeNs, beforeGpuNs, afterGpuNs: UInt64

    init?(_ command: MTLCommandBuffer, from: UInt64, to: UInt64, elapsed: Int?) {
        guard let a = UInt64(exactly: (command.gpuStartTime * 1e9).rounded()),
              let b = UInt64(exactly: (command.gpuEndTime * 1e9).rounded()),
              from <= a, a > 0, a < b, b <= to,
              let elapsed, let span = Int(exactly: b - a), abs(span - elapsed) <= 1 else { return nil }
        uptimeNs = to - from
        beforeGpuNs = a - from
        afterGpuNs = to - b
    }
}

private struct SubmissionLog: Encodable {
    let overlap: Bool
    let requested: String
    let pipeline: Bool
    let submissions: [Submission]
}

private struct Submission: Encodable {
    let handlerNs, waitAtNs, returnedNs: UInt64
    let screenEndNs: UInt64?
    let device: DeviceSpan?
    let atNs, setupNs, commitNs, completionNs: UInt64
    let frame, dispatches: Int
}

private let source = """
#include <metal_stdlib>
using namespace metal;
struct V { float4 position [[position]]; float2 pixel; };
vertex V glyph(uint v [[vertex_id]], uint i [[instance_id]],
               constant uint4 *quads [[buffer(0)]], constant float2 &size [[buffer(1)]]) {
    float2 corner = float2(v & 1, v >> 1) * 32.0;
    float2 xy = (float2(quads[i].zw) + corner) / size;
    V out;
    out.position = float4(xy * float2(2, -2) + float2(-1, 1), 0, 1);
    out.pixel = float2(quads[i].xy) + corner;
    return out;
}
fragment float4 ink(V v [[stage_in]], texture2d<float, access::read> page [[texture(0)]]) {
    return page.read(uint2(v.pixel));
}
"""

// Match Node's Darwin monotonic clock, including sleep. Dispatch uptime
// has a different origin after sleep. The receiver rejects inconsistent order.
private func now() -> UInt64 { clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW) }

private func line(_ str: String) {
    FileHandle.standardOutput.write(Data((str + "\n").utf8))
}

func benchmark() throws {
    func load(_ file: String) throws -> Data { try Data(contentsOf: URL(fileURLWithPath: file)) }
    let pixels = ProcessInfo.processInfo.environment["ATLASPATCH_METAL_PIXELS"] ?? "resident"
    guard pixels == "resident" || pixels == "stream" else { throw Failure("Unknown pixel transport") }
    let streamed = pixels == "stream"
    let assets = try JSONDecoder().decode(Assets.self, from: load("scenes.json"))
    let targets = try assets.frames.indices.map { try load("\($0).rgba") }
    let screens = try assets.frames.indices.map { try load("\($0).screen") }
    let device = try require(MTLCreateSystemDefaultDevice(), "No Metal device")
    let queue = try require(device.makeCommandQueue(), "Missing queue")
    let mode = ProcessInfo.processInfo.environment["ATLASPATCH_METAL_READBACK"] ?? "auto"
    guard ["auto", "direct", "private"].contains(mode) else { throw Failure("Unknown readback mode") }
    let alignment = device.minimumLinearTextureAlignment(for: .rgba8Unorm)
    let supported = device.hasUnifiedMemory && device.supportsFamily(.apple4) && alignment > 0 &&
        [assets.width, assets.screenWidth].allSatisfy { ($0 * 4).isMultiple(of: alignment) }
    guard mode != "direct" || supported else { throw Failure("Direct readback requires aligned unified memory") }
    let direct = mode != "private" && supported
    let policy = ProcessInfo.processInfo.environment["ATLASPATCH_METAL_TRANSFER"] ?? "auto"
    guard ["auto", "parallel", "blit"].contains(policy) else { throw Failure("Unknown transfer policy") }
    let kernel = direct && streamed && policy != "blit" ? makeTransferPipeline(device) : nil
    let atlas = MetalHost(device: device, queue: queue, width: assets.width, height: assets.height, direct: direct)
    let screen = MetalHost(device: device, queue: queue, width: assets.screenWidth, height: assets.screenHeight,
                           direct: direct)
    let screenDesc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm,
        width: screen.width, height: screen.height, mipmapped: false)
    screenDesc.storageMode = .private
    screenDesc.usage = .renderTarget
    let output = try screen.makeTexture(screenDesc)
    let library = try device.makeLibrary(source: source, options: nil)
    let desc = MTLRenderPipelineDescriptor()
    desc.vertexFunction = library.makeFunction(name: "glyph")
    desc.fragmentFunction = library.makeFunction(name: "ink")
    desc.colorAttachments[0].pixelFormat = .rgba8Unorm
    let pipeline = try device.makeRenderPipelineState(descriptor: desc)
    var size = SIMD2<Float>(Float(screen.width), Float(screen.height))
    let pass = MTLRenderPassDescriptor()
    let color = pass.colorAttachments[0]!
    color.texture = output
    color.loadAction = .clear
    color.storeAction = .store
    color.clearColor = MTLClearColorMake(0, 0, 0, 0)
    var pool = try TransferPool.configured()
    var live = Version(), index = 0
    // Never use oracle pixels for rendering. On a unified device the completed
    // textures themselves are readable, so no second GPU submission is needed.
    let atlasCapacity = targets.map(\.count).max() ?? 0
    let readback = direct ? nil : try require(device.makeBuffer(length: atlasCapacity + screen.pageBytes,
                                                             options: .storageModeShared), "Verification buffer")
    let verification = ProcessInfo.processInfo.environment["ATLASPATCH_METAL_VERIFY"] ?? "serial"
    guard ["auto", "serial"].contains(verification) else { throw Failure("Unknown verification policy") }
    // Limit callback work to one bounded read of shared memory. Private
    // readback requires a second command, which must stay on the host.
    let screenBuffer = direct && verification == "auto" && screen.pageBytes <= 1024 * 1024
        ? output.buffer : nil
    func verifyPixels(_ next: Version, _ target: Data, _ expectedScreen: Data, _ index: Int) throws {
        if let readback {
            let verify = try atlas.command()
            let blit = try require(verify.makeBlitCommandEncoder(), "Verification encoder")
            func copy(_ texture: MTLTexture, _ offset: Int) {
                let row = texture.width * 4
                blit.copy(from: texture, sourceSlice: 0, sourceLevel: 0, sourceOrigin: MTLOrigin(),
                          sourceSize: MTLSize(width: texture.width, height: texture.height, depth: 1),
                          to: readback, destinationOffset: offset, destinationBytesPerRow: row,
                          destinationBytesPerImage: row * texture.height)
            }
            for (i, texture) in next.textures.enumerated() { copy(texture, i * atlas.pageBytes) }
            copy(output, atlasCapacity)
            blit.endEncoding()
            try atlas.finish(verify)
        }
        // Each direct texture owns one tightly packed buffer at offset zero.
        // Its owner stays alive through the comparison, before pool retirement.
        func check(_ texture: MTLTexture, _ offset: Int, _ expected: Data, _ at: Int) throws {
            let storage = try require(readback ?? texture.buffer, "Missing verification storage")
            let src = readback == nil ? 0 : offset
            let size = texture.width * texture.height * 4
            guard src + size <= storage.length, at + size <= expected.count,
                  expected.withUnsafeBytes({ raw in
                      memcmp(raw.baseAddress! + at, storage.contents() + src, size) == 0
                  }) else { throw Failure("Pixel mismatch at frame \(index), offset \(offset)") }
        }
        for (i, texture) in next.textures.enumerated() {
            try check(texture, i * atlas.pageBytes, target, i * atlas.pageBytes)
        }
        if screenBuffer == nil { try check(output, atlasCapacity, expectedScreen, 0) }
    }
    let compact = CommandLine.arguments.dropFirst(2).first == "APM1"
    let tracing = compact && CommandLine.arguments.dropFirst(3).first == "trace"
    let origin = now()
    var submissions = [Submission]()
    if tracing { submissions.reserveCapacity(4096) }
    let completion = Completion()
    let encoder = JSONEncoder()
    if compact {
        try writeReply([0x314d5041, UInt64(textureBytes(output))])
    } else {
        line(String(textureBytes(output)))
    }
    var sequence: UInt64 = 0
    var headerAt: UInt64 = 0, bodyAt: UInt64 = 0
    while let (frame, plan) = try readFrame(onHeader: { headerAt = now() }, onBody: { bodyAt = now() }) {
        try autoreleasepool {
            guard frame == index, assets.frames.indices.contains(index) else { throw Failure("Out of sequence") }
            let scene = assets.frames[index], target = targets[index], reference = screens[index]
            guard reference.count == screen.pageBytes else { throw Failure("Invalid reference screen") }
            guard scene.batches.count == scene.ids.count else { throw Failure("Invalid scene page count") }
            try validateWirePlan(plan, liveIDs: live.ids, ids: scene.ids, width: assets.width,
                                 height: assets.height, targetBytes: target.count)
            var counts = Counts()
            var received = 0
            var receiveNs: UInt64 = 0
            func receive(_ bytes: UnsafeMutableRawBufferPointer) throws {
                let began = now()
                try readUploads(bytes)
                receiveNs += now() - began
                received += bytes.count
            }
            let start = now()
            let parallel = kernel != nil &&
                parallelSafe(plan, width: assets.width, automatic: policy == "auto") ? kernel : nil
            let (cmd, next, upload) = try atlas.encode(plan, from: live, ids: scene.ids,
                                                      target: streamed ? nil : target, pool: pool,
                                                      receive: streamed ? receive : nil,
                                                      parallel: parallel, counts: &counts)
            let encoded = now()
            let draw = try require(cmd.makeRenderCommandEncoder(descriptor: pass), "Missing render encoder")
            draw.setRenderPipelineState(pipeline)
            draw.setVertexBytes(&size, length: MemoryLayout.size(ofValue: size), index: 1)
            for (page, batch) in scene.batches.enumerated() where !batch.isEmpty {
                batch.withUnsafeBytes { draw.setVertexBytes($0.baseAddress!, length: $0.count, index: 0) }
                draw.setFragmentTexture(next.textures[page], index: 0)
                draw.drawPrimitives(type: .triangleStrip, vertexStart: 0, vertexCount: 4, instanceCount: batch.count)
            }
            draw.endEncoding()
            let submitted = now()
            // One frame in flight. Resume only when this particular command
            // finishes, and reject command errors before notifying the client.
            if let screenBuffer {
                cmd.addCompletedHandler { buffer in
                    completion.checkScreen(buffer, screen: screenBuffer, reference: reference)
                }
            } else {
                cmd.addCompletedHandler { _ in completion.signal() }
            }
            let committing = now()
            let sentUptime = uptime()
            cmd.commit()
            let committed = now()
            // Account for the new storage while the GPU runs. None of these
            // properties reads pixels or changes ownership.
            let fresh = plan.pages.reduce(0) { $0 + ($1.reuse < 0 ? textureBytes(next.textures[$1.page]) : 0) }
            let prior = live.textures.reduce(0) { $0 + textureBytes($1) }
            let waiting = now()
            completion.ready.wait()
            let returned = now()
            var needsJoin = screenBuffer != nil
            defer { if needsJoin { completion.ready.wait() } }
            guard cmd.status == .completed else { throw cmd.error ?? Failure("Metal command failed") }
            let done = now()
            // The draw ack never authorizes reuse. Both comparisons must pass.
            if compact { try writeReply([done]) } else { line("done") }
            let notified = now()
            let gpu = cmd.gpuEndTime - cmd.gpuStartTime
            let gpuNs = cmd.gpuStartTime > 0 && gpu > 0
                ? Int(exactly: (gpu * 1e9).rounded()).flatMap { $0 > 0 ? $0 : nil } : nil
            let verifyStart = now()
            try verifyPixels(next, target, reference, index)
            if needsJoin {
                completion.ready.wait()
                needsJoin = false
                guard completion.matches else {
                    throw Failure("Pixel mismatch at frame \(index), offset \(atlasCapacity)")
                }
            }
            let verifyNs = now() - verifyStart
            if tracing {
                guard submissions.count < 65536 else { throw Failure("Oversize submission trace") }
                submissions.append(Submission(
                    handlerNs: completion.entry - committing, waitAtNs: waiting - committing,
                    returnedNs: returned - committing,
                    screenEndNs: screenBuffer == nil ? nil : completion.screenEnd - committing,
                    device: DeviceSpan(cmd, from: sentUptime, to: completion.entryUptime, elapsed: gpuNs),
                    atNs: submitted - origin, setupNs: committing - submitted,
                    commitNs: committed - committing, completionNs: done - committed,
                    frame: index, dispatches: parallel == nil ? 0 : plan.steps.count))
            }
            counts.readbackBytes = target.count + screen.pageBytes
            let result = Measurement(counts: counts, receivedBytes: received,
                drawCalls: scene.batches.filter { !$0.isEmpty }.count,
                glyphs: scene.batches.reduce(0) { $0 + $1.count },
                newTexturesAllocated: fresh, uploadBufferAllocated: upload?.allocatedSize ?? 0,
                priorTexturesAllocated: prior,
                poolEnabled: pool != nil, recycledPageBytes: pool?.recycledPageBytes ?? 0,
                recycledUploadBytes: pool?.recycledUploadBytes ?? 0,
                encodeNs: encoded - start, drawEncodeNs: submitted - encoded, submitWaitNs: done - submitted,
                gpuNs: gpuNs,
                readbackMode: direct ? "direct" : "private",
                readbackBlitBytes: direct ? 0 : counts.readbackBytes, receiveNs: receiveNs, verifyNs: verifyNs)
            index = (index + 1) % assets.frames.count
            if index == 0 {
                live = Version()
                if pool != nil { pool = TransferPool() }
            } else {
                pool?.retire(live, keeping: next, upload: upload)
                live = next
            }
            if compact {
                try result.reply(sequence, headerAt, bodyAt, start, notified, verifyStart)
                sequence += 1
            } else {
                line(String(decoding: try encoder.encode(result), as: UTF8.self))
            }
        }
    }
    guard index == 0 else { throw Failure("Incomplete trial") }
    if tracing {
        // The driver owns the temporary directory. Never serialize inside
        // a measured round or change the existing APM1 reply format.
        let log = SubmissionLog(overlap: screenBuffer != nil, requested: policy, pipeline: kernel != nil, submissions: submissions)
        try encoder.encode(log).write(to: URL(fileURLWithPath: "submissions.json"), options: .atomic)
    }
}

// macOS targets are little endian. 32 words after the completion timestamp.
// The last word marks reply preparation, after verification and retirement.
private extension Measurement {
    func reply(_ ordinal: UInt64, _ header: UInt64, _ body: UInt64, _ start: UInt64,
               _ notified: UInt64, _ verifying: UInt64) throws {
        let c = counts
        try writeReply([
            ordinal, header, body, start, notified, verifying,
            UInt64(c.uploadBytes), UInt64(c.uploadCalls), UInt64(c.copyBytes), UInt64(c.copyCalls),
            UInt64(c.crossPageBytes), UInt64(c.stagingBytes), UInt64(c.clearBytes),
            UInt64(c.reusedPages), UInt64(c.readbackBytes), UInt64(receivedBytes),
            UInt64(drawCalls), UInt64(glyphs), UInt64(newTexturesAllocated),
            UInt64(uploadBufferAllocated), UInt64(priorTexturesAllocated), poolEnabled ? 1 : 0,
            UInt64(recycledPageBytes), UInt64(recycledUploadBytes), encodeNs, drawEncodeNs,
            submitWaitNs, UInt64(gpuNs ?? 0), readbackMode == "direct" ? 1 : 0,
            receiveNs, verifyNs, now()
        ])
    }
}

// The Node driver explicitly opts into compact replies. APW1 input and
// standalone probe output are unchanged. Never assume one write is enough.
private func writeReply(_ words: [UInt64]) throws {
    try words.withUnsafeBytes { bytes in
        var sent = 0
        while sent < bytes.count {
            let n = write(STDOUT_FILENO, bytes.baseAddress! + sent, bytes.count - sent)
            if n < 0 && errno == EINTR { continue }
            guard n > 0 else { throw Failure("Writing benchmark reply failed") }
            sent += n
        }
    }
}
