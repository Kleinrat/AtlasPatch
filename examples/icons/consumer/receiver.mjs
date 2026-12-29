// Standalone Node receiver for the decoded AtlasPatch migration_json format.
// Geometry, physical IDs and resource limits come from the trusted frame header.
// All page buffers are immutable by contract, including during verification.
function requireValid(ok, message) {
  if (!ok) throw new RangeError("RGBA migration: " + message);
}

const index = (n, length) => Number.isInteger(n) && n >= 0 && n < length;
const extent = n => Number.isInteger(n) && n > 0 && n <= 16384;
const bounded = a => Array.isArray(a) && a.length <= 65536;

function checkIds(ids, count) {
  requireValid(Array.isArray(ids) && ids.length === count, "physical page count");
  const seen = new Set();
  for (const id of ids) {
    requireValid(index(id, 2147483648) && !seen.has(id), "invalid or duplicate physical ID");
    seen.add(id);
  }
}

function stagingLimit(limit) {
  // This consumer defaults to 256 MiB of fresh page buffers. Callers can
  // supply a different local ceiling, including a decimal Int64 string.
  if (limit === undefined) return 256 * 1024 * 1024;
  if (typeof limit === "string") {
    requireValid(/^\d{1,19}$/.test(limit) && BigInt(limit) <= 9223372036854775807n, "staging limit");
    return Math.min(Number(limit), Number.MAX_SAFE_INTEGER);
  }
  requireValid(Number.isSafeInteger(limit) && limit >= 0, "staging limit");
  return limit;
}

// Sort only page-local references. The original step order defines the packed
// payload offsets. A right edge per scanline detects even one-pixel overlaps.
function checkCoverage(rects, right) {
  if (rects.length < 2) return;
  rects.sort((a, b) => a.x - b.x);
  right.fill(0);
  for (const {x, y, w, h} of rects) {
    for (let row = y; row < y + h; row++) {
      requireValid(right[row] <= x, "overlapping destination rectangles");
      right[row] = x + w;
    }
  }
}

// verify(pages) is a synchronous, read-only check against an independent target.
// Only a successful return from apply publishes a new generation to the caller.
export function apply(before, plan, payload, verify, header = plan) {
  requireValid(bounded(before) && bounded(plan?.pages) && bounded(plan?.steps) &&
    !("error" in plan), "invalid pages or steps");
  requireValid(Buffer.isBuffer(payload) && typeof verify === "function", "payload or verifier");
  const {width, height, before_ids, after_ids, max_step_bytes = 2147483647} = header;
  requireValid(extent(width) && extent(height), "page geometry");
  requireValid(index(max_step_bytes, 2147483648) && max_step_bytes >= 4, "step limit");
  const cap = stagingLimit(header.max_staging_bytes);
  const stride = width * 4, pageBytes = stride * height;
  for (const old of before) {
    requireValid(Buffer.isBuffer(old) && old.length === pageBytes, "source buffer length");
  }
  if (before_ids !== undefined || after_ids !== undefined) {
    checkIds(before_ids, before.length);
    checkIds(after_ids, plan.pages.length);
  }

  const pages = new Array(plan.pages.length), fresh = new Array(pages.length);
  const used = new Set();
  let staged = 0, copied = 0, uploaded = 0, cross = 0, clear = 0;
  for (let i = 0; i < pages.length; i++) {
    const {page, reuse} = plan.pages[i];
    requireValid(page === i, "destination page order");
    if (reuse === -1) {
      staged += pageBytes;
      fresh[i] = {rects: [], bytes: 0};
    } else {
      requireValid(index(reuse, before.length) && !used.has(reuse), "invalid page reuse");
      requireValid(!before_ids || before_ids[reuse] === after_ids[i], "reused physical ID");
      used.add(reuse);
      pages[i] = before[reuse];
    }
  }
  requireValid(staged <= cap && String(staged) === plan.staging_bytes, "staging bytes");

  for (const s of plan.steps) {
    const {kind, page, x, y, w, h, source, sx, sy} = s;
    requireValid(index(page, pages.length) && fresh[page], "invalid or reused destination");
    requireValid(extent(w) && extent(h) && index(x, width) && index(y, height) &&
      x + w <= width && y + h <= height, "destination rectangle");
    const bytes = w * h * 4;
    requireValid(bytes <= max_step_bytes, "oversized step");
    if (kind === "copy") {
      requireValid(index(source, before.length) && index(sx, width) && index(sy, height) &&
        sx + w <= width && sy + h <= height, "copy source");
      copied += bytes;
      if (before_ids ? before_ids[source] !== after_ids[page] : source !== page) cross += bytes;
    } else {
      requireValid(kind === "upload" && source === -1 && sx === x && sy === y, "upload source");
      uploaded += bytes;
    }
    fresh[page].bytes += bytes;
    requireValid(fresh[page].bytes <= pageBytes, "destination overfilled");
    fresh[page].rects.push(s);
  }
  requireValid(String(copied) === plan.copy_bytes && String(uploaded) === plan.upload_bytes &&
    uploaded === payload.length, "byte totals or payload length");
  const right = new Uint16Array(height);
  for (const target of fresh) if (target) checkCoverage(target.rects, right);

  // Only disjoint in-bounds writes covering the exact page can skip clearing.
  for (let i = 0; i < pages.length; i++) {
    if (!fresh[i]) continue;
    pages[i] = Buffer.allocUnsafeSlow(pageBytes);
    if (fresh[i].bytes !== pageBytes) {
      pages[i].fill(0);
      clear += pageBytes;
    }
  }
  let cursor = 0;
  for (const {source, sx, sy, page, x, y, w, h} of plan.steps) {
    const upload = source === -1, from = upload ? payload : before[source];
    const pitch = upload ? w * 4 : stride;
    let src = upload ? cursor : sy * stride + sx * 4;
    let dst = y * stride + x * 4;
    const rows = w === width ? 1 : h, length = w === width ? h * stride : w * 4;
    for (let row = 0; row < rows; row++, src += pitch, dst += stride) {
      requireValid(from.copy(pages[page], dst, src, src + length) === length, "short write");
    }
    if (upload) cursor += w * h * 4;
  }
  const verdict = verify(pages);
  requireValid(verdict !== false && typeof verdict?.then !== "function", "verification failed or async");
  return {pages, copied, uploaded, staged, clear, cross};
}
