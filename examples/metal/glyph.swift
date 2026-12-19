import Foundation
import CoreText
import CoreGraphics
import Metal

let size = 1024
let strideBytes = size * 4
let byteCount = size * strideBytes
let counts = [8, 9, 20, 46, 123, 373, 600, 600]
let folder = URL(fileURLWithPath: CommandLine.arguments[2])
func file(_ name: String) -> URL { folder.appendingPathComponent(name) }
func record(_ value: Any, _ name: String) throws {
    try JSONSerialization.data(withJSONObject: value, options: [.prettyPrinted, .sortedKeys]).write(to: file(name))
}
func raster() throws {
    let font = CTFontCreateWithName("PingFangSC-Regular" as CFString, 31, nil)
    let bitmap = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
                           bytesPerRow: strideBytes, space: CGColorSpaceCreateDeviceRGB(),
                           bitmapInfo: CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.premultipliedLast.rawValue)!
    bitmap.clear(CGRect(x: 0, y: 0, width: size, height: size))
    bitmap.setFillColor(red: 1, green: 1, blue: 1, alpha: 1)
    bitmap.setShouldAntialias(true)
    var code: UniChar = 0x4e00
    var seen = Set<CGGlyph>()
    for (frame, count) in counts.enumerated() {
        while seen.count < count {
            let i = seen.count
            precondition(code < 0x9fff)
            var glyph = CGGlyph()
            let found = CTFontGetGlyphsForCharacters(font, &code, &glyph, 1)
            code += 1
            if !found || glyph == 0 || !seen.insert(glyph).inserted { continue }
            let bounds = CTFontGetBoundingRectsForGlyphs(font, .horizontal, &glyph, nil, 1)
            precondition(bounds.width > 0 && bounds.height > 0 && bounds.width < 39 && bounds.height < 39)
            let center = CGPoint(x: 20+40*(i%25), y: 20+40*(i/25))
            var point = CGPoint(x: (center.x - bounds.midX).rounded(), y: (center.y - bounds.midY).rounded())
            CTFontDrawGlyphs(font, &glyph, &point, 1, bitmap)
        }
        bitmap.flush()
        try Data(bytes: bitmap.data!, count: byteCount).write(to: file("frame\(frame)"))
    }
    try record(["font": CTFontCopyPostScriptName(font) as String, "fontSize":31, "cellSide":40, "columns":25,
                "cumulativeGlyphs": counts, "initialCodePoint": 0x4e00, "lastCodePoint": Int(code)-1,
                "format":"RGBA8 premultipliedLast", "pageSide": size], "raster.json")
}
struct Rect: Decodable { let x,y,w,h: Int }
struct Plan: Decodable { let name: String; let regions: [Rect]; let bytes: Int }
struct Frame: Decodable { let glyphs: Int; let plans: [Plan] }
func replay() throws {
    let inputs = try JSONDecoder().decode([Frame].self, from: Data(contentsOf: file("plans.json")))
    // Shared texture storage requires a supporting GPU. Keep the CPU
    // oracle available even on Intel Macs with a discrete GPU.
    let device = MTLCreateSystemDefaultDevice().flatMap { $0.hasUnifiedMemory ? $0 : nil }
    let queue = device?.makeCommandQueue()
    let readback = device?.makeBuffer(length: byteCount, options: .storageModeShared)
    let desc = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .rgba8Unorm, width: size, height: size, mipmapped: false)
    desc.storageMode = .shared
    desc.usage = [.shaderRead]
    var textures: [String: MTLTexture] = [:], mirrors: [String: Data] = [:]
    var observations = [[String:Any]]()
    for (i, frame) in inputs.enumerated() {
        let target = try Data(contentsOf: file("frame\(i)"))
        precondition(target.count == byteCount)
        for plan in frame.plans {
            if i == 0 {
                mirrors[plan.name] = Data(count: byteCount)
                textures[plan.name] = device?.makeTexture(descriptor: desc)
            }
            let texture = textures[plan.name]
            if device != nil { precondition(texture != nil && queue != nil && readback != nil) }
            var transferred = 0
            var bytes = mirrors.removeValue(forKey: plan.name)!
            target.withUnsafeBytes { (src: UnsafeRawBufferPointer) in
                bytes.withUnsafeMutableBytes { (dst: UnsafeMutableRawBufferPointer) in
                    for r in plan.regions {
                        precondition(r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0 && r.x+r.w <= size && r.y+r.h <= size)
                        let start = r.y * strideBytes + r.x * 4
                        for row in 0..<r.h {
                            let at = start + row * strideBytes
                            memcpy(dst.baseAddress! + at, src.baseAddress! + at, 4*r.w)
                        }
                        texture?.replace(region: MTLRegionMake2D(r.x, r.y, r.w, r.h), mipmapLevel: 0,
                                         withBytes: src.baseAddress! + start, bytesPerRow: strideBytes)
                        transferred += r.w * r.h * 4
                    }
                }
            }
            precondition(bytes == target && transferred == plan.bytes)
            mirrors[plan.name] = bytes
            var gpuPassed = false
            if let tx = texture, let buf = readback, let command = queue?.makeCommandBuffer() {
                let blit = command.makeBlitCommandEncoder()!
                blit.copy(from: tx, sourceSlice: 0, sourceLevel: 0, sourceOrigin: MTLOrigin(x: 0, y: 0, z: 0),
                          sourceSize: MTLSize(width: size, height: size, depth: 1),
                          to: buf, destinationOffset: 0, destinationBytesPerRow: strideBytes, destinationBytesPerImage: byteCount)
                blit.endEncoding()
                command.commit()
                command.waitUntilCompleted()
                precondition(command.status == .completed && Data(bytes: buf.contents(), count: byteCount) == target)
                gpuPassed = true
            }
            precondition(device == nil || gpuPassed)
            observations.append(["frame":i, "glyphs":frame.glyphs, "method":plan.name,
                                 "calls":plan.regions.count,"payloadBytes":transferred,"cpuEqual":true,"metalBlitEqual":gpuPassed])
        }
    }
    try record(["device":device?.name ?? "unavailable", "os":ProcessInfo.processInfo.operatingSystemVersionString,
                "observations": observations], "readback.json")
}
if CommandLine.arguments[1] == "raster" { try raster() } else { try replay() }
