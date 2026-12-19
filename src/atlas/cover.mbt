///|
/// A strip begins at x, and ends where the next strip starts. Pages are
/// concatenated horizontally. Rows above level are full, and ceiling is the
/// top of the next fixed obstacle (or the page height).
priv struct CoverStrip {
  x : Int32
  level : Int32
  ceiling : Int32
}

///|
fn cover_strip(
  x : Int32,
  level : Int32,
  stable : Layout,
  pins : Array[Placement],
) -> CoverStrip {
  let page = x / stable.width
  let column = x % stable.width
  let mut top = level
  // The initial profile splits at both sides of every pin. Pins arrive in
  // vertical order, so adjacent occupied spans can be consumed in one pass.
  for p in pins {
    if p.page == page && p.x <= column && column < p.x + p.w {
      if p.y > top {
        return { x, level: top, ceiling: p.y, }
      }
      top = @cmp.maximum(top, p.y + p.h)
    }
  }
  { x, level: top, ceiling: stable.height, }
}

///|
/// The remaining fixed obstacles are constant. Only the used set and changes
/// of level distinguish states. Omit redundant boundaries from the fingerprint.
fn cover_hash(used : Int32, strips : Array[CoverStrip]) -> Int32 {
  let mut hash = used
  let mut last = -1
  for strip in strips {
    if strip.level != last {
      hash = (hash * 16777619) ^ strip.x
      hash = (hash * 16777619) ^ strip.level
      last = strip.level
    }
  }
  hash
}

///|
/// Fingerprints only select a bucket. Check every change in height before
/// treating a prior failed state as equal, even if two hashes collide.
fn cover_equal(a : Array[CoverStrip], b : Array[CoverStrip]) -> Bool {
  let mut i = 0
  let mut j = 0
  while i < a.length() && j < b.length() {
    let height = a[i].level
    if height != b[j].level || a[i].x != b[j].x {
      return false
    }
    while i < a.length() && a[i].level == height {
      i += 1
    }
    while j < b.length() && b[j].level == height {
      j += 1
    }
  }
  i == a.length() && j == b.length()
}

///|
fn cover_gcd(a : Int32, b : Int32) -> Int32 {
  if b == 0 {
    a
  } else {
    cover_gcd(b, a % b)
  }
}

///|
/// An empty line segment must be tiled by full widths (or heights) from
/// distinct remaining items. Track the first 64 attainable sums in units
/// of the common divisor. Longer spans still get the divisibility check.
fn cover_span(length : Int32, unit : Int32, sums : (UInt32, UInt32)) -> Bool {
  if length % unit != 0 {
    return false
  }
  let bits = length / unit
  let word = if bits >= 32 { sums.1 } else { sums.0 }
  bits >= 64 || (word & (1U << (bits & 31))) != 0U
}

///|
/// Exactly the same subset sums as a 64-bit shift, using two native words
/// on JavaScript. Keep the carry from the low word when shifting by 1..31.
fn cover_sums(steps : Array[Int32], used : Int32) -> (UInt32, UInt32) {
  let mut low = 1U
  let mut high = 0U
  for j, step in steps {
    if (used & (1 << j)) != 0 || step >= 64 {
      continue
    }
    if step >= 32 {
      high = high | (low << (step - 32))
    } else {
      high = high | (high << step) | (low >> (32 - step))
      low = low | (low << step)
    }
  }
  (low, high)
}

///|
/// Each lowest unfilled run must start with a rectangle at its left edge:
/// the pixel above is filled and the pixel to its left is filled or outside
/// the page. Branch on the run with the fewest distinct shapes that fit.
fn cover_corner(
  strips : Array[CoverStrip],
  loose : Array[Sprite],
  used : Int32,
  width : Int32,
  height : Int32,
  pages : Int32,
  x_unit : Int32,
  y_unit : Int32,
  x_steps : Array[Int32],
  y_steps : Array[Int32],
) -> (Int32, Array[Int32]) {
  let widths = cover_sums(x_steps, used)
  let heights = cover_sums(y_steps, used)
  let mut y = height
  for s in strips {
    if !cover_span(s.ceiling - s.level, y_unit, heights) {
      return (-1, [])
    }
    y = @cmp.minimum(y, s.level)
  }
  // Future placements can only raise the skyline. Even if all remaining
  // pinned obstacles vanished, each unused rectangle must still fit across
  // consecutive columns of a single page. Screen the largest pieces first.
  let mut checked = 0
  for j, item in loose {
    if (used & (1 << j)) != 0 {
      continue
    }
    let mut start = 0
    let mut fits = false
    for i, s in strips {
      if s.x % width == 0 {
        start = s.x
      }
      let end = if i + 1 < strips.length() {
        strips[i + 1].x
      } else {
        pages * width
      }
      if s.level + item.h > height {
        start = end
      } else if end - start >= item.w {
        fits = true
        break
      }
    }
    if !fits {
      return (-1, [])
    }
    checked += 1
    if checked == 3 {
      break
    }
  }
  let mut corner = -1
  let mut choices = []
  for i, s in strips {
    if s.level != y || (s.x % width != 0 && i > 0 && strips[i - 1].level == y) {
      continue
    }
    let mut edge = i + 1
    while edge < strips.length() &&
          strips[edge].x % width != 0 &&
          strips[edge].level == y {
      edge += 1
    }
    let end = if edge < strips.length() {
      strips[edge].x
    } else {
      pages * width
    }
    if !cover_span(end - s.x, x_unit, widths) {
      return (-1, [])
    }
    let fits = []
    let mut prev_w = 0
    let mut prev_h = 0
    for j, item in loose {
      if (used & (1 << j)) != 0 || (item.w == prev_w && item.h == prev_h) {
        continue
      }
      prev_w = item.w
      prev_h = item.h
      if s.x % width + item.w > width || y + item.h > s.ceiling {
        continue
      }
      let mut k = i + 1
      let mut clear = true
      while k < strips.length() && strips[k].x < s.x + item.w {
        let next = strips[k]
        if next.level != y || y + item.h > next.ceiling {
          clear = false
          break
        }
        k += 1
      }
      if clear {
        fits.push(j)
      }
    }
    if fits.is_empty() {
      return (i, fits)
    }
    if corner < 0 || fits.length() < choices.length() {
      corner = i
      choices = fits
    }
  }
  (corner, choices)
}

///|
/// Build the new profile without a pixel grid. Filling a rectangle introduces
/// at most one additional x coordinate. The left edge is already a boundary.
fn cover_place(
  strips : Array[CoverStrip],
  i : Int32,
  item : Sprite,
  stable : Layout,
  pins : Array[Placement],
  end_x : Int32,
) -> Array[CoverStrip] {
  let right = strips[i].x + item.w
  let top = strips[i].level + item.h
  let next = []
  for k, s in strips {
    if k < i || s.x >= right {
      next.push(s)
      continue
    }
    next.push(
      if top < s.ceiling {
        { ..s, level: top, }
      } else {
        cover_strip(s.x, top, stable, pins)
      },
    )
    let end = if k + 1 < strips.length() { strips[k + 1].x } else { end_x }
    if right < end {
      next.push({ ..s, x: right, })
    }
  }
  next
}

///|
/// Search for an exact tiling at the page lower bound with only mandatory
/// anchor moves. Budget feasibility was established by compaction_floor.
/// A miss (including a work cap) never changes the optimality certificate.
fn fit_exact_cover(
  stable : Layout,
  ordered : Array[Sprite],
  anchors : Array[Placement],
  pages : Int32,
  stats : SearchStats,
) -> Layout? {
  if pages < 1 || pages > 8 || ordered.length() > 96 {
    return None
  }
  let mut area = 0L
  for s in ordered {
    area += (s.w * s.h).to_int64()
  }
  let capacity = (stable.width * stable.height).to_int64() * pages.to_int64()
  if area > capacity {
    return None
  }
  let pins = anchors.filter(p => p.page < pages)
  // Bound recursive depth, bit-mask width and per-node geometry work.
  if ordered.length() <= pins.length() || ordered.length() - pins.length() > 24 {
    return None
  }
  if area < capacity {
    // A trimmed sheet may still be a tiling on its original cell grid.
    // Infer the unit from the intact axis. Only search a padded problem
    // when it fills the target exactly and every fixed origin still fits.
    for horizontal in [true, false] {
      let mut unit = cover_gcd(stable.width, stable.height)
      for s in ordered {
        unit = cover_gcd(unit, if horizontal { s.h } else { s.w })
      }
      if unit == 1 {
        continue
      }
      fn align(n : Int32) -> Int32 {
        (n + unit - 1) / unit * unit
      }
      let mut padded_area = 0L
      for s in ordered {
        padded_area += (align(s.w) * align(s.h)).to_int64()
      }
      if padded_area != capacity {
        continue
      }
      let fixed = pins.map(p => { ..p, w: align(p.w), h: align(p.h), })
      if validate_layout({ ..stable, pages, placements: fixed, }) is Err(_) {
        continue
      }
      let padded = ordered.map(s => { ..s, w: align(s.w), h: align(s.h), })
      guard cover_solve(stable, padded, fixed, pages, stats) is Some(plan) else {
        return None
      }
      // Shrinking in place preserves non-overlap. Report the actual sizes
      // and moved area, including the original dimensions of retained IDs.
      let original : Map[String, Sprite] = Map([])
      for s in ordered {
        original[s.id] = s
      }
      let placements = plan.placements.map(p => {
        let s = original[p.id]
        { ..p, w: s.w, h: s.h, }
      })
      return Some({ ..plan, placements, })
    }
    return None
  }
  cover_solve(stable, ordered, pins, pages, stats)
}

///|
fn cover_solve(
  stable : Layout,
  ordered : Array[Sprite],
  pins : Array[Placement],
  pages : Int32,
  stats : SearchStats,
) -> Layout? {
  let loose = ordered.filter(s => !pins.any(p => p.id == s.id))
  if cover_tiling(stable, pins, loose, pages, stats, 12000) is Some(plan) {
    return Some(plan)
  }
  if !stats.cover_limit_hit {
    return None
  }
  // Restart from the other axis only after the first traversal was capped.
  // Reflection across the diagonal preserves placement feasibility. Convert
  // every candidate back before the caller checks moves and reports it.
  let transposed = { ..stable, width: stable.height, height: stable.width, }
  let turned_pins = pins.map(cover_transpose)
  let turned_loose = loose.map(s => { ..s, w: s.h, h: s.w, })
  // A left-right reflection only changes the search if pins remain.
  // Reserve a short third pass within the same 24,000-node ceiling.
  let restart = if pins.is_empty() { 0 } else { 1000 }
  if cover_tiling(
      transposed,
      turned_pins,
      turned_loose,
      pages,
      stats,
      12000 - restart,
    )
    is Some(plan) {
    return Some({
      ..stable,
      pages,
      placements: plan.placements.map(cover_transpose),
    })
  }
  if restart == 0 || stats.cover_nodes != 24000 - restart {
    return None
  }
  fn reflect(p : Placement) -> Placement {
    { ..p, x: stable.width - p.x - p.w, }
  }
  cover_tiling(stable, pins.map(reflect), loose, pages, stats, restart).map(plan => {
    ..stable,
    pages,
    placements: plan.placements.map(reflect),
  })
}

///|
fn cover_transpose(p : Placement) -> Placement {
  { ..p, x: p.y, y: p.x, w: p.h, h: p.w, }
}

///|
fn cover_tiling(
  stable : Layout,
  pins : Array[Placement],
  loose : Array[Sprite],
  pages : Int32,
  stats : SearchStats,
  allowance : Int32,
) -> Layout? {
  loose.sort_by((a, b) => {
    if a.w * a.h != b.w * b.h {
      b.w * b.h - a.w * a.h
    } else if a.h != b.h {
      b.h - a.h
    } else {
      a.id.lexical_compare(b.id)
    }
  })
  pins.sort_by((a, b) => a.y - b.y)
  let cuts = Array::makei(pages, page => page * stable.width)
  for p in pins {
    cuts.push(p.page * stable.width + p.x)
    if p.x + p.w < stable.width {
      cuts.push(p.page * stable.width + p.x + p.w)
    }
  }
  cuts.sort()
  let strips = []
  for i, x in cuts {
    if i == 0 || cuts[i - 1] != x {
      strips.push(cover_strip(x, 0, stable, pins))
    }
  }
  let mut x_unit = stable.width
  let mut y_unit = stable.height
  for item in loose {
    x_unit = cover_gcd(x_unit, item.w)
    y_unit = cover_gcd(y_unit, item.h)
  }
  let placed = pins.copy()
  let x_steps = loose.map(item => item.w / x_unit)
  let y_steps = loose.map(item => item.h / y_unit)
  let failed : Map[Int32, Array[(Int32, Array[CoverStrip])]] = Map([])
  let mut stored = 0
  stats.trials += 1
  let limit = stats.cover_nodes + allowance
  let mut interrupted = false
  fn visit(strips : Array[CoverStrip], used : Int32) -> Bool {
    if stats.cover_nodes == limit {
      interrupted = true
      stats.cover_limit_hit = true
      return false
    }
    stats.cover_nodes += 1
    if placed.length() == pins.length() + loose.length() {
      return true
    }
    let key = cover_hash(used, strips)
    let bucket = failed.get(key)
    if bucket is Some(states) {
      for (mask, profile) in states {
        if mask == used && cover_equal(profile, strips) {
          return false
        }
      }
    }
    let (i, choices) = cover_corner(
      strips,
      loose,
      used,
      stable.width,
      stable.height,
      pages,
      x_unit,
      y_unit,
      x_steps,
      y_steps,
    )
    for j in choices {
      let item = loose[j]
      let s = strips[i]
      placed.push({
        id: item.id,
        page: s.x / stable.width,
        x: s.x % stable.width,
        y: s.level,
        w: item.w,
        h: item.h,
      })
      let next = cover_place(
        strips,
        i,
        item,
        stable,
        pins,
        pages * stable.width,
      )
      if visit(next, used | (1 << j)) {
        return true
      }
      ignore(placed.pop())
      if interrupted {
        return false
      }
    }
    if stored < 1024 {
      // Descendants may have populated this hash bucket since the lookup.
      failed.get_or_init(key, () => []).push((used, strips))
      stored += 1
    }
    false
  }
  if visit(strips, 0) {
    placed.sort_by((a, b) => a.id.lexical_compare(b.id))
    Some({ ..stable, pages, placements: placed, })
  } else {
    None
  }
}
