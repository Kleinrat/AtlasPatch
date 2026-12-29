import Foundation

// One request per acknowledgement. Never ask the pipe for a later frame.
// False means EOF at the start of the requested block.
private func readExactly(_ bytes: UnsafeMutableRawBufferPointer) throws -> Bool {
    var offset = 0
    while offset < bytes.count {
        let n = read(STDIN_FILENO, bytes.baseAddress! + offset, bytes.count - offset)
        if n < 0 {
            if errno == EINTR { continue }
            throw Failure("Reading frame failed, errno \(errno)")
        }
        if n == 0 {
            if offset == 0 { return false }
            throw Failure("Truncated frame")
        }
        offset += n
    }
    return true
}

// See wire.mjs. Counts are u16, bounding the payload to 1,310,700 bytes
// before allocation. Every index below follows from the checked lengths.
func readFrame(onHeader: (() -> Void)? = nil, onBody: (() -> Void)? = nil) throws -> (Int, Plan)? {
    var header = [UInt32](repeating: 0, count: 4)
    guard try header.withUnsafeMutableBytes(readExactly) else { return nil }
    onHeader?()
    let frame = Int(UInt32(littleEndian: header[1]))
    let counts = UInt32(littleEndian: header[3])
    let pageCount = Int(counts & 0xffff), stepCount = Int(counts >> 16)
    let size = 4 * pageCount + 16 * stepCount
    guard UInt32(littleEndian: header[0]) == 0x31575041, // APW1
          Int(UInt32(littleEndian: header[2])) == size else { throw Failure("Invalid frame header") }
    var body = [UInt16](repeating: 0, count: size / 2)
    guard try body.withUnsafeMutableBytes(readExactly) else { throw Failure("Missing frame body") }
    onBody?()
    func word(_ i: Int) -> Int { Int(UInt16(littleEndian: body[i])) }
    var pages = [Page](), clear = [Bool](), steps = [Step]()
    pages.reserveCapacity(pageCount)
    clear.reserveCapacity(pageCount)
    steps.reserveCapacity(stepCount)
    for page in 0..<pageCount {
        let reuse = word(2 * page) - 1, flag = word(2 * page + 1)
        guard flag == 0 || (flag == 1 && reuse == -1) else { throw Failure("Invalid page clear") }
        pages.append(Page(page: page, reuse: reuse))
        clear.append(flag == 1)
    }
    for i in 0..<stepCount {
        let at = 2 * pageCount + 8 * i
        let source = word(at) - 1, sx = word(at + 1), sy = word(at + 2), page = word(at + 3)
        let x = word(at + 4), y = word(at + 5), w = word(at + 6), h = word(at + 7)
        guard pages.indices.contains(page), pages[page].reuse == -1, w > 0, h > 0,
              source >= 0 || (sx == x && sy == y) else { throw Failure("Invalid transfer") }
        steps.append(Step(kind: source < 0 ? "upload" : "copy", source: source, sx: sx, sy: sy,
                          page: page, x: x, y: y, w: w, h: h))
    }
    return (frame, Plan(pages: pages, steps: steps, clear: clear))
}

// Check frame-dependent bounds before indexing live textures or copying
// rows from the target. Pixel coverage remains the producer's preflight.
func validateWirePlan(_ plan: Plan, liveIDs: [Int], ids: [Int], width: Int, height: Int,
                      targetBytes: Int) throws {
    guard (1...65535).contains(width), (1...65535).contains(height),
          ids.count == plan.pages.count, targetBytes == width * height * 4 * ids.count else {
        throw Failure("Invalid target dimensions")
    }
    for p in plan.pages where p.reuse >= 0 {
        guard liveIDs.indices.contains(p.reuse), liveIDs[p.reuse] == ids[p.page] else {
            throw Failure("Invalid physical page reuse")
        }
    }
    for s in plan.steps {
        guard s.source == -1 || liveIDs.indices.contains(s.source),
              s.sx + s.w <= width, s.sy + s.h <= height,
              s.x + s.w <= width, s.y + s.h <= height else {
            throw Failure("Transfer out of bounds")
        }
    }
}

// In pixel stream mode the validated plan determines the exact byte count.
// Read directly into the Metal upload buffer. Fail before submitting a
// partially supplied or missing payload.
func readUploads(_ bytes: UnsafeMutableRawBufferPointer) throws {
    guard try readExactly(bytes) else { throw Failure("Missing upload pixels") }
}
