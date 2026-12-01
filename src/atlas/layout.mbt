///|
/// Reserve a rectangle in the MaxRects free list. The leftover rectangles can
/// overlap. Strip contained rectangles after splitting every intersecting one.
fn reserve(free : Array[Rect], used : Rect) -> Array[Rect] {
  let split : Array[Rect] = []
  for r in free {
    if !r.intersects(used) {
      split.push(r)
      continue
    }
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
  }
  let kept : Array[Rect] = []
  for i, a in split {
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
      let short = @cmp.minimum(dw, dh)
      let long = @cmp.maximum(dw, dh)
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
/// Validate previous layouts, including entries dropped from the new version.
fn validate_old(old : Layout, w : Int32, h : Int32) -> String? {
  if old.width != w || old.height != h {
    return Some("page size differs from previous layout")
  }
  if old.pages < 0 || old.pages > 65536 {
    return Some("invalid page count")
  }
  let seen : Map[String, Bool] = Map([])
  let by_page : Map[Int32, Array[Rect]] = Map([])
  for p in old.placements {
    if p.id == "" || seen.contains(p.id) {
      return Some("invalid or duplicate old sprite ID")
    }
    if p.w <= 0 ||
      p.h <= 0 ||
      p.w > w ||
      p.h > h ||
      p.x < 0 ||
      p.y < 0 ||
      p.x > w - p.w ||
      p.y > h - p.h ||
      p.page < 0 ||
      p.page >= old.pages {
      return Some("old placement is out of bounds")
    }
    let rects = by_page.get_or_init(p.page, () => [])
    let rect = p.rect()
    if rects.any(r => r.intersects(rect)) {
      return Some("overlapping old placements")
    }
    rects.push(rect)
    seen[p.id] = true
  }
  None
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
    let p = place(pages, s, w, h)
    if p.page >= page_limit {
      return None
    }
    out.push(p)
  }
  out.sort_by((a, b) => a.id.lexical_compare(b.id))
  Some({ width: w, height: h, pages: pages.length(), placements: out, })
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
  if w <= 0 || h <= 0 || w > 16384 || h > 16384 {
    return Err("page dimensions must be in 1..16384")
  }
  if move_budget < 0 {
    return Err("move_budget must be non-negative")
  }
  let required : Map[String, Sprite] = Map([])
  let mut area = 0L
  for s in sprites {
    if s.id == "" || required.contains(s.id) {
      return Err("empty or duplicate sprite ID")
    }
    if s.w <= 0 || s.h <= 0 || s.w > w || s.h > h {
      return Err("sprite does not fit: " + s.id)
    }
    required[s.id] = s
    area += (s.w * s.h).to_int64()
  }
  let anchors : Array[Placement] = []
  if previous is Some(old) {
    if validate_old(old, w, h) is Some(msg) {
      return Err(msg)
    }
    for p in old.placements {
      if required.get(p.id) is Some(s) && s.w == p.w && s.h == p.h {
        anchors.push(p)
      }
    }
  }
  anchors.sort_by((a, b) => a.id.lexical_compare(b.id))
  let ordered = sprites.copy()
  ordered.sort_by((a, b) => {
    let delta = b.w * b.h - a.w * a.h
    if delta == 0 {
      a.id.lexical_compare(b.id)
    } else {
      delta
    }
  })
  guard arrange(w, h, ordered, anchors, Map([]), 65536) is Some(stable) else {
    return Err("too many pages")
  }
  let page_area = (w * h).to_int64()
  let minimum_pages = (area + page_area - 1L) / page_area
  if move_budget == 0 ||
    anchors.is_empty() ||
    stable.pages.to_int64() <= minimum_pages {
    return Ok(stable)
  }
  Ok(compact(stable, ordered, anchors, move_budget))
}
