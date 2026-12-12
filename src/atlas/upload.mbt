///|
/// RGBA8 transfers from a complete target page. Rectangles may include
/// clean pixels or overlap. Read all of them from the same immutable target.
#derive(ToJson)
pub struct UploadPlan {
  regions : Array[PatchRegion]
  dirty_regions : Int32
  bytes : Int64
  full_bytes : Int64
}

///|
pub extend UploadPlan with @json.ToJson::{to_json}

///|
fn enclose(a : PatchRegion, b : PatchRegion) -> PatchRegion {
  let x = @cmp.minimum(a.x, b.x)
  let y = @cmp.minimum(a.y, b.y)
  {
    x,
    y,
    w: @cmp.maximum(a.x + a.w, b.x + b.w) - x,
    h: @cmp.maximum(a.y + a.h, b.y + b.h) - y,
  }
}

///|
fn rgba_bytes(box : PatchRegion) -> Int64 {
  (box.w * box.h).to_int64() * 4L
}

///|
/// Plan a refresh of an existing RGBA8 page. Each call costs its payload
/// plus call_cost equivalent bytes. Partition consecutive dirty rectangles
/// into batches of up to 32 and also consider a single bounding rectangle.
/// If the partition exceeds max_calls, use the one-call option. The model
/// estimates transfer cost, not GPU time. max_calls is per page.
pub fn plan_uploads(
  width : Int32,
  height : Int32,
  tile : Int32,
  runs : Array[TileRun],
  call_cost~ : Int32 = 256,
  max_calls~ : Int32 = 32,
) -> Result[UploadPlan, String] {
  if call_cost < 0 || max_calls < 1 {
    return Err("call_cost must be non-negative and max_calls positive")
  }
  let rects = match patch_regions(width, height, tile, runs) {
    Ok(items) => items
    Err(e) => return Err(e)
  }
  let n = rects.length()
  let full_bytes = (width * height).to_int64() * 4L
  if n == 0 {
    return Ok({ regions: [], dirty_regions: 0, bytes: 0L, full_bytes, })
  }
  let overhead = call_cost.to_int64()
  let costs = Array::make(n + 1, 0L)
  let calls = Array::make(n + 1, 0)
  let prev = Array::make(n + 1, 0)
  let mut bound = rects[0]
  for i in 0..<n {
    bound = enclose(bound, rects[i])
    let mut group = rects[i]
    let mut j = i
    while j >= 0 && i - j < 32 {
      group = enclose(rects[j], group)
      let price = costs[j] + rgba_bytes(group) + overhead
      if j == i ||
        price < costs[i + 1] ||
        (price == costs[i + 1] && calls[j] + 1 < calls[i + 1]) {
        costs[i + 1] = price
        calls[i + 1] = calls[j] + 1
        prev[i + 1] = j
      }
      j -= 1
    }
  }
  let one = rgba_bytes(bound)
  if calls[n] > max_calls || one + overhead <= costs[n] {
    return Ok({ regions: [bound], dirty_regions: n, bytes: one, full_bytes, })
  }
  let regions = Array::make(calls[n], bound)
  let mut end = n
  let mut bytes = 0L
  while end > 0 {
    let first = prev[end]
    let mut box = rects[first]
    for i in (first + 1)..<end {
      box = enclose(box, rects[i])
    }
    regions[calls[end] - 1] = box
    bytes += rgba_bytes(box)
    end = first
  }
  Ok({ regions, dirty_regions: n, bytes, full_bytes, })
}
