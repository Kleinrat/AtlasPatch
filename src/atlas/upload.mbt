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
/// Minimum-cost grouping of up to nine input rectangles.
/// In each subset only enumerate groups containing its lowest bit. Every
/// partition has exactly one such group, regardless of submission order.
fn small_uploads(
  rects : Array[PatchRegion],
  limit : Int32,
  overhead : Int64,
) -> Array[PatchRegion] {
  let size = 1 << rects.length()
  let bounds = Array::make(size, rects[0])
  for i, r in rects {
    let bit = 1 << i
    bounds[bit] = r
    for mask in 1..<bit {
      bounds[bit + mask] = enclose(bounds[mask], r)
    }
  }
  let bytes = bounds.map(rgba_bytes)
  let price = Array::make(size, 0L)
  let pick = Array::makei(limit + 1, _ => Array::make(size, 0))
  for mask in 1..<size {
    price[mask] = bytes[mask] + overhead
    pick[1][mask] = mask
  }
  for calls in 2..<(limit + 1) {
    // Descending masks keep every proper subset on the previous frontier.
    for mask = size - 1; mask > 0; mask = mask - 1 {
      pick[calls][mask] = pick[calls - 1][mask]
      let others = mask & (mask - 1)
      let mut rest = others
      while rest > 0 {
        let group = mask - rest
        let cost = bytes[group] + overhead + price[rest]
        if cost < price[mask] {
          price[mask] = cost
          pick[calls][mask] = group
        }
        rest = (rest - 1) & others
      }
    }
  }
  let regions = []
  let mut mask = size - 1
  let mut calls = limit
  while mask > 0 {
    let group = pick[calls][mask]
    regions.push(bounds[group])
    mask -= group
    calls -= 1
  }
  regions
}

///|
/// Search all consecutive partitions in this order. Limit the frontier
/// to 96 evenly spaced cuts so large masks cannot allocate n * max_calls.
fn split_uploads(
  rects : Array[PatchRegion],
  max_calls : Int32,
  overhead : Int64,
) -> (Int64, Array[PatchRegion]) {
  let n = rects.length()
  let m = @cmp.minimum(96, n)
  let limit = @cmp.minimum(m, max_calls)
  let groups = Array::makei(m, i => {
    let first = i * (n / m) + i * (n % m) / m
    let end = (i + 1) * (n / m) + (i + 1) * (n % m) / m
    let mut box = rects[first]
    for j in (first + 1)..<end {
      box = enclose(box, rects[j])
    }
    box
  })
  let costs = Array::makei(m, i => {
    let row = Array::make(i + 1, 0L)
    let mut box = groups[i]
    for j = i; j >= 0; j = j - 1 {
      box = enclose(box, groups[j])
      row[j] = rgba_bytes(box) + overhead
    }
    row
  })
  let price = Array::makei(m + 1, i => if i == 0 { 0L } else { costs[i - 1][0] })
  let prev = Array::makei(limit + 1, _ => Array::make(m + 1, 0))
  let mut used = 1
  for calls in 2..<(limit + 1) {
    let mut changed = false
    for end = m; end >= 1; end = end - 1 {
      prev[calls][end] = prev[calls - 1][end]
      for first in 1..<end {
        let cost = price[first] + costs[end - 1][first]
        if cost < price[end] {
          price[end] = cost
          prev[calls][end] = first
          changed = true
        }
      }
    }
    if !changed {
      break
    }
    used = calls
  }
  let regions = []
  let mut end = m
  let mut calls = used
  while end > 0 {
    let first = prev[calls][end]
    let mut box = groups[first]
    for j in (first + 1)..<end {
      box = enclose(box, groups[j])
    }
    regions.push(box)
    end = first
    calls -= 1
  }
  (
    price[m],
    Array::makei(regions.length(), i => regions[regions.length() - 1 - i]),
  )
}

///|
/// Plan a refresh of an existing RGBA8 page. Each call costs its payload
/// plus call_cost equivalent bytes. Group up to nine dirty tiles exactly,
/// or up to nine merged rectangles. Otherwise compare a 32-rectangle
/// window with ordered partitions under the given call budget.
/// The model estimates transfer cost, not GPU time. max_calls is per page.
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
  if call_cost == 0 && n <= max_calls {
    let mut bytes = 0L
    for r in rects {
      bytes += rgba_bytes(r)
    }
    return Ok({ regions: rects, dirty_regions: n, bytes, full_bytes, })
  }
  if max_calls == 1 || n == 1 {
    let mut bound = rects[0]
    for r in rects {
      bound = enclose(bound, r)
    }
    return Ok({
      regions: [bound],
      dirty_regions: n,
      bytes: rgba_bytes(bound),
      full_bytes,
    })
  }
  if n <= 9 {
    // Merging neighbours first can hide a cheaper grouping across rows.
    // A plan using more than n calls cannot beat the n disjoint rectangles.
    let mut count = 0
    for run in runs {
      count += run.end - run.start
      if count > 9 {
        break
      }
    }
    let units = if count <= 9 && count > n {
      let cells : Array[PatchRegion] = []
      for run in runs {
        let y = run.row * tile
        for col in run.start..<run.end {
          let x = col * tile
          cells.push({
            x,
            y,
            w: @cmp.minimum(tile, width - x),
            h: @cmp.minimum(tile, height - y),
          })
        }
      }
      cells
    } else {
      rects
    }
    let regions = small_uploads(units, @cmp.minimum(n, max_calls), overhead)
    let mut bytes = 0L
    for r in regions {
      bytes += rgba_bytes(r)
    }
    return Ok({ regions, dirty_regions: n, bytes, full_bytes, })
  }
  let costs = Array::make(n + 1, 0L)
  let calls = Array::make(n + 1, 0)
  let prev = Array::make(n + 1, 0)
  for i in 0..<n {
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
  // Keep the constrained solutions even when the window plan becomes
  // feasible. Relaxing a call ceiling must never remove a better plan.
  let (row_cost, rows) = split_uploads(rects, max_calls, overhead)
  let (cost, regions) = if n <= 8192 {
    let column_order = rects.copy()
    column_order.sort_by((a, b) => {
      if a.x == b.x {
        a.y - b.y
      } else {
        a.x - b.x
      }
    })
    let (col_cost, cols) = split_uploads(column_order, max_calls, overhead)
    if col_cost < row_cost ||
      (col_cost == row_cost && cols.length() < rows.length()) {
      (col_cost, cols)
    } else {
      (row_cost, rows)
    }
  } else {
    (row_cost, rows)
  }
  if calls[n] > max_calls ||
    cost < costs[n] ||
    (cost == costs[n] && regions.length() < calls[n]) {
    let bytes = cost - regions.length().to_int64() * overhead
    return Ok({ regions, dirty_regions: n, bytes, full_bytes, })
  }
  let regions = Array::make(calls[n], rects[0])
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
