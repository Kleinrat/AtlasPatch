// APW1, little endian. The 16-byte header holds magic, frame, payload bytes
// (all u32), then page and step counts (u16). Only execution inputs cross
// the pipe. Node independently checks the byte totals returned by Metal.
function word(n) {
  if (!Number.isInteger(n) || n < 0 || n > 65535) throw new RangeError("Invalid wire word");
  return n;
}

// Zero denotes a fresh page or an upload. All old page indices start at 1.
function oldPage(n) {
  if (!Number.isInteger(n) || n < -1 || n >= 65535) throw new RangeError("Invalid old page");
  return n + 1;
}

export function encodeFrame(frame, {pages, clear, steps}) {
  if (!Number.isInteger(frame) || frame < 0 || frame > 0xffffffff ||
      !Array.isArray(pages) || !Array.isArray(clear) || !Array.isArray(steps) ||
      clear.length !== pages.length) throw new RangeError("Invalid wire frame");
  const size = 4 * word(pages.length) + 16 * word(steps.length);
  const bytes = Buffer.allocUnsafe(16 + size);
  bytes.write("APW1", 0, "ascii");
  bytes.writeUInt32LE(frame, 4);
  bytes.writeUInt32LE(size, 8);
  bytes.writeUInt16LE(pages.length, 12);
  bytes.writeUInt16LE(steps.length, 14);
  let pos = 16;
  for (let i = 0; i < pages.length; i++) {
    const {page, reuse} = pages[i];
    if (page !== i || typeof clear[i] !== "boolean" || (clear[i] && reuse !== -1)) {
      throw new RangeError("Invalid page order or clear flag");
    }
    pos = bytes.writeUInt16LE(oldPage(reuse), pos);
    pos = bytes.writeUInt16LE(Number(clear[i]), pos);
  }
  for (const {kind, source, sx, sy, page, x, y, w, h} of steps) {
    if (pages[page]?.reuse !== -1 || w <= 0 || h <= 0 ||
        (source === -1 ? kind !== "upload" || sx !== x || sy !== y : kind !== "copy")) {
      throw new RangeError("Invalid transfer");
    }
    pos = bytes.writeUInt16LE(oldPage(source), pos);
    pos = bytes.writeUInt16LE(word(sx), pos);
    pos = bytes.writeUInt16LE(word(sy), pos);
    pos = bytes.writeUInt16LE(word(page), pos);
    pos = bytes.writeUInt16LE(word(x), pos);
    pos = bytes.writeUInt16LE(word(y), pos);
    pos = bytes.writeUInt16LE(word(w), pos);
    pos = bytes.writeUInt16LE(word(h), pos);
  }
  return bytes;
}

// The optional pixel stream immediately follows its APW1 plan. Copies never
// cross this boundary. Check the source and every row before sending anything.
export function packUploads(plan, pixels, width, height, scratch) {
  const size = Number(plan.upload_bytes);
  const stride = width * 4, pageBytes = stride * height;
  if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1 ||
      !Buffer.isBuffer(pixels) || pixels.length !== plan.pages.length * pageBytes ||
      !Number.isSafeInteger(size) || size < 0 || size > pixels.length) {
    throw new RangeError("Invalid upload buffer");
  }
  if (scratch && (!Buffer.isBuffer(scratch) || scratch.length < size || scratch.buffer === pixels.buffer)) {
    throw new RangeError("Invalid upload scratch");
  }
  const payload = scratch ? scratch.subarray(0, size) : Buffer.allocUnsafe(size);
  let offset = 0;
  for (const s of plan.steps) {
    if (s.kind === "copy") continue;
    const {page, x, y, w, h} = s;
    if (s.kind !== "upload" || !Number.isInteger(page) || page < 0 || page >= plan.pages.length ||
        !Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(w) || !Number.isInteger(h) ||
        x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > width || y + h > height ||
        offset + w * h * 4 > size) throw new RangeError("Invalid pixel rectangle");
    let src = page * pageBytes + y * stride + x * 4;
    if (w === width) {
      offset += pixels.copy(payload, offset, src, src + h * stride);
    } else {
      for (let row = 0; row < h; row++, src += stride) {
        offset += pixels.copy(payload, offset, src, src + w * 4);
      }
    }
  }
  if (offset !== size) throw new RangeError("Missing upload pixels");
  return payload;
}
