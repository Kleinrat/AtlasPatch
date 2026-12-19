///|
/// Clip maximal free rectangles in their original traversal order.
/// A fragment is redundant exactly when a second *original* rectangle
/// contains it. If that rectangle also gets clipped, its piece on the
/// same side of the cut still contains the fragment. Equality would mean
/// the two originals agree on three sides and one contained the other,
/// impossible in the maximal list built from fresh().
fn reserve(free : Array[Rect], used : Rect) -> Array[Rect] {
  let kept : Array[Rect] = Array(capacity=free.length() + 3)
  fn emit(i : Int32, piece : Rect) -> Unit {
    for j, other in free {
      if i != j && other.contains(piece) {
        return
      }
    }
    kept.push(piece)
  }
  let ux = used.x + used.w
  let uy = used.y + used.h
  for i, r in free {
    if !r.intersects(used) {
      kept.push(r)
      continue
    }
    let right = r.x + r.w
    let bottom = r.y + r.h
    if r.x < used.x {
      emit(i, { ..r, w: used.x - r.x, })
    }
    if ux < right {
      emit(i, { ..r, x: ux, w: right - ux, })
    }
    if r.y < used.y {
      emit(i, { ..r, h: used.y - r.y, })
    }
    if uy < bottom {
      emit(i, { ..r, y: uy, h: bottom - uy, })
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
  first_open : Int32,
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
  for page in first_open..<pages.length() {
    for r in pages[page] {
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
    // Pages are visited in order. Later pages lose even a perfect tie.
    if best_short == 0 && best_long == 0 {
      break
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
  let mut first_open = 0
  for s in ordered {
    if pinned.contains(s.id) {
      continue
    }
    // Reservations can only remove space, so a full prefix never reopens.
    while first_open < pages.length() && pages[first_open].is_empty() {
      first_open += 1
    }
    let p = place(pages, first_open, s, w, h, top_left~)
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
fn sprites_by_height(sprites : Array[Sprite]) -> Array[Sprite] {
  let ordered = sprites.copy()
  ordered.sort_by((a, b) => {
    if a.h != b.h {
      b.h - a.h
    } else if a.w != b.w {
      b.w - a.w
    } else {
      a.id.lexical_compare(b.id)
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
  let capacity = (w * h).to_int64()
  // Wide rectangles overlap horizontally, so their vertical spans on each
  // page are disjoint. Likewise for tall ones. Reject impossible requests
  // before allocating or repeatedly scanning a full page table.
  let lower = @cmp.maximum(
    @cmp.maximum((area + capacity - 1L) / capacity, large),
    @cmp.maximum(
      (wide_height + h.to_int64() - 1L) / h.to_int64(),
      (tall_width + w.to_int64() - 1L) / w.to_int64(),
    ),
  )
  if lower > 65536L {
    return Err("too many pages")
  }
  // Existing geometry is already the stable solution when nothing needs
  // placement. Delay ordering sprites until a compaction trial can use it.
  let ordered = if anchors.length() == sprites.length() {
    None
  } else {
    Some(sprites_by_area(sprites))
  }
  let greedy : Layout = match ordered {
    None => {
      let mut pages = 0
      for p in anchors {
        pages = @cmp.maximum(pages, p.page + 1)
      }
      { width: w, height: h, pages, placements: anchors, }
    }
    Some(sorted) => {
      // Keep a small overflow for a constrained retry even without releases.
      // Larger updates can try to evacuate at most one page per move.
      let loose = sorted.length() - anchors.length()
      let scratch = if !anchors.is_empty() && loose <= 9 {
        loose
      } else {
        @cmp.minimum(65536, @cmp.minimum(move_budget, anchors.length()))
      }
      match arrange(w, h, sorted, anchors, Map([]), 65536 + scratch) {
        Some(plan) => plan
        None => {
          guard previous is Some(old) &&
            reuse_slots(old, sorted, anchors, 65536) is Some(reused) else {
            return Err("too many pages")
          }
          reused
        }
      }
    }
  }
  // Never perturb a tie. A zero-budget repair must leave all anchors
  // untouched, even when a lower page count would be within budget later.
  let locked = if greedy.pages.to_int64() > lower &&
    previous is Some(old) &&
    ordered is Some(sorted) &&
    anchors.all(p => p.page < greedy.pages - 1) &&
    reuse_slots(old, sorted, anchors, greedy.pages - 1) is Some(plan) {
    plan
  } else {
    greedy
  }
  // A wide addition can block a tall one, even with every survivor fixed.
  // Try one non-recursive pass only if the common lower bound is reachable
  // without releasing any anchor. A hit is optimal for every move budget.
  let stable = if locked.pages.to_int64() > lower &&
    locked.pages <= 65536 &&
    !anchors.is_empty() &&
    ordered is Some(sorted) &&
    sorted.length() - anchors.length() >= 2 &&
    anchors.all(p => p.page < lower.to_int()) &&
    arrange(
      w,
      h,
      sprites_by_height(sorted),
      anchors,
      Map([]),
      lower.to_int(),
      top_left=true,
    )
    is Some(plan) {
    plan
  } else {
    locked
  }
  let (min_pages, required_moves) = if stable.pages.to_int64() <= lower ||
    anchors.is_empty() {
    (lower.to_int(), 0)
  } else {
    compaction_floor(stable.pages, anchors, lower.to_int(), move_budget)
  }
  if stable.pages <= 65536 &&
    (move_budget == 0 || anchors.is_empty() || min_pages == stable.pages) {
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
  if compact_grid(stable, min_pages) is Some(plan) && plan.pages <= 65536 {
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
  let report = compact(
    stable,
    ordered.unwrap_or_else(() => sprites_by_area(sprites)),
    anchors,
    move_budget,
    min_pages,
    required_moves,
    previous,
  )
  if report.layout.pages > 65536 {
    return Err("too many pages")
  }
  Ok(report)
}
