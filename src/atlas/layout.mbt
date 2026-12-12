///|
/// Reserve a rectangle in the MaxRects free list. The leftover rectangles can
/// overlap. Strip contained rectangles after splitting every intersecting one.
fn reserve(free : Array[Rect], used : Rect) -> Array[Rect] {
  let split : Array[Rect] = []
  let fragments : Array[Int32] = []
  for r in free {
    if !r.intersects(used) {
      split.push(r)
      continue
    }
    let first = split.length()
    let right = r.x + r.w
    let bottom = r.y + r.h
    let ux = used.x + used.w
    let uy = used.y + used.h
    if r.x < used.x {
      split.push({ ..r, w: used.x - r.x, })
    }
    if ux < right {
      split.push({ ..r, x: ux, w: right - ux, })
    }
    if r.y < used.y {
      split.push({ ..r, h: used.y - r.y, })
    }
    if uy < bottom {
      split.push({ ..r, y: uy, h: bottom - uy, })
    }
    for i in first..<split.length() {
      fragments.push(i)
    }
  }
  // An unchanged maximal rectangle cannot become contained in another
  // unchanged one, or in a subset of a rectangle that was cut. Only test
  // new fragments and keep the original order for deterministic traversal.
  if fragments.is_empty() {
    return split
  }
  let kept : Array[Rect] = []
  let mut cursor = 0
  for i in fragments {
    while cursor < i {
      kept.push(split[cursor])
      cursor += 1
    }
    cursor = i + 1
    let a = split[i]
    let mut redundant = false
    for j, b in split {
      if i != j && b.contains(a) && (!a.contains(b) || j < i) {
        redundant = true
        break
      }
    }
    if !redundant {
      kept.push(a)
    }
  }
  while cursor < split.length() {
    kept.push(split[cursor])
    cursor += 1
  }
  kept
}

///|
fn fresh(w : Int32, h : Int32) -> Array[Rect] {
  [{ x: 0, y: 0, w, h, }]
}

///|
/// Choose a best-short-side fit. Ties use page, then top and left.
/// An existing page always wins over allocating a new one.
fn place(
  pages : Array[Array[Rect]],
  s : Sprite,
  w : Int32,
  h : Int32,
  top_left~ : Bool = false,
) -> Placement {
  let mut best_page = pages.length()
  let mut bx = 0
  let mut by = 0
  let mut best_short = 65536
  let mut best_long = 65536
  for page, slots in pages {
    for r in slots {
      if r.w < s.w || r.h < s.h {
        continue
      }
      let dw = r.w - s.w
      let dh = r.h - s.h
      let short = if top_left { 0 } else { @cmp.minimum(dw, dh) }
      let long = if top_left { 0 } else { @cmp.maximum(dw, dh) }
      if short < best_short ||
        (
          short == best_short &&
          (
            long < best_long ||
            (
              long == best_long &&
              (
                page < best_page ||
                (page == best_page && (r.y < by || (r.y == by && r.x < bx)))
              )
            )
          )
        ) {
        best_page = page
        bx = r.x
        by = r.y
        best_short = short
        best_long = long
      }
    }
  }
  if best_page == pages.length() {
    pages.push(fresh(w, h))
  }
  let result : Placement = {
    id: s.id,
    page: best_page,
    x: bx,
    y: by,
    w: s.w,
    h: s.h,
  }
  pages[best_page] = reserve(pages[best_page], result.rect())
  result
}

///|
/// Build with a known set of fixed placements and already sorted sprites.
/// A failed bounded trial can be discarded as soon as it needs another page.
fn arrange(
  w : Int32,
  h : Int32,
  ordered : Array[Sprite],
  anchors : Array[Placement],
  released : Map[String, Bool],
  page_limit : Int32,
  top_left~ : Bool = false,
) -> Layout? {
  let pages : Array[Array[Rect]] = []
  let out : Array[Placement] = []
  let pinned : Map[String, Bool] = Map([])
  for p in anchors {
    if released.contains(p.id) {
      continue
    }
    if p.page >= page_limit {
      return None
    }
    while pages.length() <= p.page {
      pages.push(fresh(w, h))
    }
    pages[p.page] = reserve(pages[p.page], p.rect())
    out.push(p)
    pinned[p.id] = true
  }
  for s in ordered {
    if pinned.contains(s.id) {
      continue
    }
    let p = place(pages, s, w, h, top_left~)
    if p.page >= page_limit {
      return None
    }
    out.push(p)
  }
  out.sort_by((a, b) => a.id.lexical_compare(b.id))
  Some({ width: w, height: h, pages: pages.length(), placements: out, })
}

///|
fn sprites_by_area(sprites : Array[Sprite]) -> Array[Sprite] {
  let ordered = sprites.copy()
  ordered.sort_by((a, b) => {
    let delta = b.w * b.h - a.w * a.h
    if delta == 0 {
      a.id.lexical_compare(b.id)
    } else {
      delta
    }
  })
  ordered
}

///|
/// The default pins all surviving same-sized sprites. When requested, a move
/// budget allows these sprites to change origin only to reduce the page count.
/// Resized sprites still follow the original placement rules.
pub fn pack(
  w : Int32,
  h : Int32,
  sprites : Array[Sprite],
  previous : Layout?,
  move_budget~ : Int32 = 0,
) -> Result[Layout, String] {
  pack_with_report(w, h, sprites, previous, move_budget~).map(r => r.layout)
}

///|
/// Same placement rules as pack, with lower bounds, work counters and a
/// certificate when all three components of the objective are proven.
pub fn pack_with_report(
  w : Int32,
  h : Int32,
  sprites : Array[Sprite],
  previous : Layout?,
  move_budget~ : Int32 = 0,
) -> Result[PackReport, String] {
  if w <= 0 || h <= 0 || w > 16384 || h > 16384 {
    return Err("page dimensions must be in 1..16384")
  }
  if move_budget < 0 {
    return Err("move_budget must be non-negative")
  }
  let required : Map[String, Sprite] = Map([])
  let mut area = 0L
  let mut wide_height = 0L
  let mut tall_width = 0L
  let mut large = 0L
  for s in sprites {
    if s.id == "" || required.contains(s.id) {
      return Err("empty or duplicate sprite ID")
    }
    if s.w <= 0 || s.h <= 0 || s.w > w || s.h > h {
      return Err("sprite does not fit: " + s.id)
    }
    required[s.id] = s
    area += (s.w * s.h).to_int64()
    if s.w > w / 2 {
      wide_height += s.h.to_int64()
    }
    if s.h > h / 2 {
      tall_width += s.w.to_int64()
    }
    if s.w > w / 2 && s.h > h / 2 {
      large += 1L
    }
  }
  let anchors : Array[Placement] = []
  if previous is Some(old) {
    if old.width != w || old.height != h {
      return Err("page size differs from previous layout")
    }
    if validate_layout(old) is Err(msg) {
      return Err(msg)
    }
    for p in old.placements {
      if required.get(p.id) is Some(s) && s.w == p.w && s.h == p.h {
        anchors.push(p)
      }
    }
  }
  anchors.sort_by((a, b) => a.id.lexical_compare(b.id))
  // Existing geometry is already the stable solution when nothing needs
  // placement. Delay ordering sprites until a compaction trial can use it.
  let ordered = if anchors.length() == sprites.length() {
    None
  } else {
    Some(sprites_by_area(sprites))
  }
  let stable : Layout = match ordered {
    None => {
      let mut pages = 0
      for p in anchors {
        pages = @cmp.maximum(pages, p.page + 1)
      }
      { width: w, height: h, pages, placements: anchors, }
    }
    Some(sorted) => {
      guard arrange(w, h, sorted, anchors, Map([]), 65536) is Some(plan) else {
        return Err("too many pages")
      }
      plan
    }
  }
  let capacity = (w * h).to_int64()
  // Rectangles wider than half the page must overlap horizontally, so
  // their vertical spans on each page are disjoint. Likewise for tall
  // rectangles. Items exceeding both halves each need a separate page.
  let lower = @cmp.maximum(
    @cmp.maximum((area + capacity - 1L) / capacity, large),
    @cmp.maximum(
      (wide_height + h.to_int64() - 1L) / h.to_int64(),
      (tall_width + w.to_int64() - 1L) / w.to_int64(),
    ),
  )
  let (min_pages, required_moves) = if stable.pages.to_int64() <= lower ||
    anchors.is_empty() {
    (lower.to_int(), 0)
  } else {
    compaction_floor(stable.pages, anchors, lower.to_int(), move_budget)
  }
  if move_budget == 0 || anchors.is_empty() || min_pages == stable.pages {
    let proof = if min_pages == stable.pages { "lower_bound" } else { "none" }
    return Ok(
      make_report(
        stable,
        stable.pages,
        min_pages,
        "stable",
        proof,
        0,
        0L,
        SearchStats::new(),
      ),
    )
  }
  if compact_grid(stable, min_pages) is Some(plan) {
    let mut moves = 0
    let mut cost = 0L
    for p in anchors {
      if p.page >= plan.pages {
        moves += 1
        cost += (p.w * p.h).to_int64()
      }
    }
    return Ok(
      make_report(
        plan,
        stable.pages,
        plan.pages,
        "grid",
        "grid",
        moves,
        cost,
        SearchStats::new(),
      ),
    )
  }
  Ok(
    compact(
      stable,
      ordered.unwrap_or_else(() => sprites_by_area(sprites)),
      anchors,
      move_budget,
      min_pages,
      required_moves,
    ),
  )
}
