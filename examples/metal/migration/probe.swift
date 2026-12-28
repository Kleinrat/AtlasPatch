import CoreGraphics
import CoreText
import Foundation
import Metal

struct Failure: Error, CustomStringConvertible {
    let description: String
    init(_ message: String) { description = message }
}

func require<T>(_ value: T?, _ message: String) throws -> T {
    guard let value else { throw Failure(message) }
    return value
}

func raster(_ characters: String, side: Int) throws {
    let font = CTFontCreateWithName("PingFangSC-Regular" as CFString, 25, nil)
    let name = CTFontCopyPostScriptName(font) as String
    guard name == "PingFangSC-Regular" else { throw Failure("Missing PingFangSC-Regular") }
    let ctx = try require(CGContext(data: nil, width: side, height: side, bitsPerComponent: 8,
        bytesPerRow: side * 4, space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.premultipliedLast.rawValue),
        "Cannot create RGBA8 bitmap")
    let bounds = CGRect(x: 0, y: 0, width: side, height: side)
    ctx.setFillColor(red: 1, green: 1, blue: 1, alpha: 1)
    var raw = Data()
    for var code in characters.utf16 {
        var glyph = CGGlyph()
        guard CTFontGetGlyphsForCharacters(font, &code, &glyph, 1), glyph != 0 else {
            throw Failure("Missing glyph \(code)")
        }
        let rect = CTFontGetBoundingRectsForGlyphs(font, .horizontal, &glyph, nil, 1)
        var origin = CGPoint(x: (bounds.midX - rect.midX).rounded(), y: (bounds.midY - rect.midY).rounded())
        guard bounds.contains(rect.offsetBy(dx: origin.x, dy: origin.y)) else { throw Failure("Clipped glyph") }
        ctx.clear(bounds)
        CTFontDrawGlyphs(font, &glyph, &origin, 1, ctx)
        ctx.flush()
        let bytes = Data(bytes: ctx.data!, count: side * side * 4)
        guard bytes.contains(where: { $0 != 0 }) else { throw Failure("Empty glyph") }
        raw.append(bytes)
    }
    try raw.write(to: URL(fileURLWithPath: "cells.rgba"))
    print(name)
}

// The Node producer has already replayed and checked the plans against the CPU pages.
struct Page: Decodable { let page, reuse: Int }
struct Step: Decodable { let kind: String; let source, sx, sy, page, x, y, w, h: Int }
struct Plan: Decodable { let pages: [Page]; let steps: [Step]; let clear: [Bool] }
struct Frame: Decodable { let name: String; let ids: [Int]; let methods: [String: Plan] }
struct Trial: Decodable { let width, height: Int; let frames: [Frame] }
struct Version {
    var ids: [Int] = []
    var textures: [MTLTexture] = []
}
struct Counts: Encodable {
    var uploadBytes = 0, uploadCalls = 0, copyBytes = 0, copyCalls = 0, crossPageBytes = 0
    var stagingBytes = 0, clearBytes = 0, reusedPages = 0, readbackBytes = 0
}
struct Observation: Encodable {
    let frame, method: String
    let counts: Counts
}
struct Report: Encodable {
    let device, os: String
    var completed: [Observation] = []
    var discarded: [Observation] = []
}

enum Fault: String { case cancel, corrupt }
enum Rejection: Error { case cancelled(Data), mismatchedPixels(Data) }

struct MetalHost {
    let device: MTLDevice
    let queue: MTLCommandQueue
    let width, height: Int
    var pageBytes: Int { width * height * 4 }

    func command() throws -> MTLCommandBuffer {
        try require(queue.makeCommandBuffer(), "Cannot create command buffer")
    }

    func finish(_ cmd: MTLCommandBuffer) throws {
        cmd.commit()
        cmd.waitUntilCompleted()
        guard cmd.status == .completed else { throw cmd.error ?? Failure("Metal command failed") }
    }

    func read(_ version: Version, _ counts: inout Counts) throws -> Data {
        let n = pageBytes * version.textures.count
        let buf = try require(device.makeBuffer(length: n, options: .storageModeShared), "Readback allocation")
        let cmd = try command()
        let blit = try require(cmd.makeBlitCommandEncoder(), "Readback encoder")
        for (i, texture) in version.textures.enumerated() {
            blit.copy(from: texture, sourceSlice: 0, sourceLevel: 0, sourceOrigin: MTLOrigin(),
                sourceSize: MTLSize(width: width, height: height, depth: 1),
                to: buf, destinationOffset: i * pageBytes, destinationBytesPerRow: width * 4,
                destinationBytesPerImage: pageBytes)
        }
        blit.endEncoding()
        try finish(cmd)
        counts.readbackBytes += n
        return Data(bytes: buf.contents(), count: n)
    }

    func apply(_ plan: Plan, to live: inout Version, ids: [Int], target: Data,
               fault: Fault? = nil, counts: inout Counts) throws {
        let cmd = try command()
        let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm,
            width: width, height: height, mipmapped: false)
        desc.storageMode = .private
        desc.usage = [.renderTarget, .shaderRead]
        var next = Version(ids: ids)
        for p in plan.pages {
            if p.reuse >= 0 {
                next.textures.append(live.textures[p.reuse])
                counts.reusedPages += 1
                continue
            }
            let texture = try require(device.makeTexture(descriptor: desc), "Texture allocation")
            next.textures.append(texture)
            counts.stagingBytes += pageBytes
            // The producer proves full, non-overlapping coverage. Cancellation
            // commits just the first transfer, so it must still clear every fresh page.
            if !plan.clear[p.page] && fault != .cancel { continue }
            let pass = MTLRenderPassDescriptor()
            let color = pass.colorAttachments[0]!
            color.texture = texture
            color.loadAction = .clear
            color.storeAction = .store
            color.clearColor = MTLClearColorMake(0, 0, 0, 0)
            let encoder = try require(cmd.makeRenderCommandEncoder(descriptor: pass), "Clear encoder")
            encoder.endEncoding()
            counts.clearBytes += pageBytes
        }

        // Commit real partial work before testing cancellation. The upload buffer
        // contains only tightly packed rows of rectangles the GPU will consume.
        let steps = plan.steps.prefix(fault == .cancel ? 1 : plan.steps.count)
        let size = steps.reduce(0) { $0 + ($1.kind == "upload" ? $1.w * $1.h * 4 : 0) }
        let uploads = size == 0 ? nil : device.makeBuffer(length: size, options: .storageModeShared)
        guard size == 0 || uploads != nil else { throw Failure("Upload allocation") }
        let blit = try require(cmd.makeBlitCommandEncoder(), "Migration encoder")
        for s in steps {
            let extent = MTLSize(width: s.w, height: s.h, depth: 1)
            let dest = MTLOrigin(x: s.x, y: s.y, z: 0)
            let bytes = s.w * s.h * 4
            if s.kind == "copy" {
                blit.copy(from: live.textures[s.source], sourceSlice: 0, sourceLevel: 0,
                    sourceOrigin: MTLOrigin(x: s.sx, y: s.sy, z: 0), sourceSize: extent,
                    to: next.textures[s.page], destinationSlice: 0, destinationLevel: 0, destinationOrigin: dest)
                counts.copyCalls += 1
                counts.copyBytes += bytes
                if live.ids[s.source] != ids[s.page] { counts.crossPageBytes += bytes }
            } else {
                let buffer = try require(uploads, "Missing upload buffer")
                let offset = counts.uploadBytes
                target.withUnsafeBytes { (src: UnsafeRawBufferPointer) in
                    for row in 0..<s.h {
                        let at = s.page * pageBytes + ((s.y + row) * width + s.x) * 4
                        memcpy(buffer.contents() + offset + row * s.w * 4, src.baseAddress! + at, s.w * 4)
                    }
                }
                blit.copy(from: buffer, sourceOffset: offset, sourceBytesPerRow: s.w * 4,
                    sourceBytesPerImage: bytes, sourceSize: extent, to: next.textures[s.page],
                    destinationSlice: 0, destinationLevel: 0, destinationOrigin: dest)
                counts.uploadBytes += bytes
                counts.uploadCalls += 1
            }
        }
        blit.endEncoding()
        if fault == .corrupt {
            let byte = try require(uploads, "No upload for fault injection").contents()
            byte.storeBytes(of: byte.load(as: UInt8.self) ^ 1, as: UInt8.self)
        }
        if counts.stagingBytes > 0 { try finish(cmd) }
        let observed = try read(next, &counts)
        if fault == .cancel { throw Rejection.cancelled(observed) }
        guard observed == target else { throw Rejection.mismatchedPixels(observed) }
        live = next
    }

    // Prove that the discarded texture contains exactly the intended fault.
    // Comparing for inequality alone would also accept a broken readback.
    func checkFault(_ fault: Fault, _ plan: Plan, _ observed: Data, _ target: Data) throws {
        var expected = target
        switch fault {
        case .cancel:
            for page in plan.pages where page.reuse == -1 {
                expected.resetBytes(in: page.page * pageBytes..<(page.page + 1) * pageBytes)
            }
            let s = try require(plan.steps.first, "Missing first transfer")
            for row in 0..<s.h {
                let at = s.page * pageBytes + ((s.y + row) * width + s.x) * 4
                let span = at..<(at + s.w * 4)
                expected.replaceSubrange(span, with: target[span])
            }
        case .corrupt:
            let s = try require(plan.steps.first { $0.kind == "upload" }, "Missing first upload")
            expected[s.page * pageBytes + (s.y * width + s.x) * 4] ^= 1
        }
        guard observed != target, observed == expected else { throw Failure("Unexpected fault readback") }
    }
}

func replay() throws {
    let input = try Data(contentsOf: URL(fileURLWithPath: "plans.json"))
    let trial = try JSONDecoder().decode(Trial.self, from: input)
    let device = try require(MTLCreateSystemDefaultDevice(), "No Metal device. GPU replay was not verified.")
    let host = MetalHost(device: device, queue: try require(device.makeCommandQueue(), "Metal queue"),
                         width: trial.width, height: trial.height)
    var report = Report(device: device.name, os: ProcessInfo.processInfo.operatingSystemVersionString)
    for method in ["whole", "noCopy", "migrate"] {
        var live = Version(), previous = Data()
        for (i, frame) in trial.frames.enumerated() {
            let target = try Data(contentsOf: URL(fileURLWithPath: "\(i).rgba"))
            let plan = try require(frame.methods[method], "Missing method")
            guard target.count == frame.ids.count * host.pageBytes else { throw Failure("Invalid frame") }
            if method == "migrate", let fault = ["cycle": Fault.cancel, "overwrite": .corrupt][frame.name] {
                var counts = Counts()
                do {
                    try host.apply(plan, to: &live, ids: frame.ids, target: target,
                                   fault: fault, counts: &counts)
                    throw Failure("Invalid candidate was accepted")
                } catch Rejection.cancelled(let bytes) where fault == .cancel {
                    try host.checkFault(fault, plan, bytes, target)
                } catch Rejection.mismatchedPixels(let bytes) where fault == .corrupt {
                    try host.checkFault(fault, plan, bytes, target)
                }
                guard try host.read(live, &counts) == previous else {
                    throw Failure("Failed rollback check for \(frame.name)")
                }
                report.discarded.append(Observation(frame: frame.name, method: fault.rawValue, counts: counts))
            }
            var counts = Counts()
            try host.apply(plan, to: &live, ids: frame.ids, target: target,
                           counts: &counts)
            previous = target
            report.completed.append(Observation(frame: frame.name, method: method, counts: counts))
        }
    }
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.sortedKeys]
    FileHandle.standardOutput.write(try encoder.encode(report))
}

do {
    if CommandLine.arguments[1] == "raster" {
        try raster(CommandLine.arguments[2], side: Int(CommandLine.arguments[3])!)
    } else {
        try replay()
    }
} catch {
    FileHandle.standardError.write(Data("Metal migration: \(error)\n".utf8))
    exit(1)
}
