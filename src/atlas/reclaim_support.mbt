///|
/// A support is the bounding box of all vacant windows large enough for
/// one sprite. Only its four extrema are usable, not the box interior.
fn cut_span(space : Array[Rect], p : Placement) -> Rect {
  let mut x = 16384
  let mut y = 16384
  let mut right = 0
  let mut bottom = 0
  for r in space {
    if r.w >= p.w && r.h >= p.h {
      x = @cmp.minimum(x, r.x)
      y = @cmp.minimum(y, r.y)
      right = @cmp.maximum(right, r.x + r.w)
      bottom = @cmp.maximum(bottom, r.y + r.h)
    }
  }
  { x, y, w: right - x, h: bottom - y, }
}

///|
/// Two sprites can be separated iff one of the four pairs of opposite
/// extrema leaves space for their two widths or their two heights.
fn cut_pair(a : Placement, b : Placement, u : Rect, v : Rect) -> Bool {
  a.w + b.w <= @cmp.maximum(u.x + u.w - v.x, v.x + v.w - u.x) ||
  a.h + b.h <= @cmp.maximum(u.y + u.h - v.y, v.y + v.h - u.y)
}

///|
/// For three disjoint sprites at least two pairwise separations use the
/// same axis. The common sprite p lies either between the other two or
/// on the same side of both. In the latter case intersect the windows
/// with the widest remaining strip, then test the perpendicular span.
/// These inequalities never materialize a coordinate or a layout.
fn cut_pivot(
  space : Array[Rect],
  first : Array[Rect],
  second : Array[Rect],
  p : Placement,
  a : Placement,
  b : Placement,
  mid : Rect,
  u : Rect,
  v : Rect,
) -> Bool {
  for r in space {
    if r.w < p.w || r.h < p.h {
      continue
    }
    let right = r.x + r.w
    let bottom = r.y + r.h
    if @cmp.maximum(u.x + a.w, r.x) + p.w <=
      @cmp.minimum(v.x + v.w - b.w, right) ||
      @cmp.maximum(v.x + b.w, r.x) + p.w <= @cmp.minimum(u.x + u.w - a.w, right) ||
      @cmp.maximum(u.y + a.h, r.y) + p.h <=
      @cmp.minimum(v.y + v.h - b.h, bottom) ||
      @cmp.maximum(v.y + b.h, r.y) + p.h <=
      @cmp.minimum(u.y + u.h - a.h, bottom) {
      return true
    }
  }
  for edge in 0..<4 {
    let vertical = edge >= 2
    let low = if vertical { mid.y + p.h } else { mid.x + p.w }
    let high = if vertical { mid.y + mid.h - p.h } else { mid.x + mid.w - p.w }
    fn extent(item : Placement, available : Array[Rect]) -> (Int32, Int32) {
      let mut start = 16384
      let mut end = 0
      let length = if vertical { item.h } else { item.w }
      for r in available {
        if r.w < item.w || r.h < item.h {
          continue
        }
        let left = if vertical { r.y } else { r.x }
        let right = left + (if vertical { r.h } else { r.w })
        if (if (edge & 1) == 0 {
            right - length >= low
          } else {
            left + length <= high
          }) {
          let origin = if vertical { r.x } else { r.y }
          start = @cmp.minimum(start, origin)
          end = @cmp.maximum(end, origin + (if vertical { r.w } else { r.h }))
        }
      }
      (start, end)
    }
    let (l, r) = extent(a, first)
    let (x, y) = extent(b, second)
    let required = if vertical { a.w + b.w } else { a.h + b.h }
    if @cmp.maximum(r - x, y - l) >= required {
      return true
    }
  }
  false
}

///|
/// A real vacancy uses the same window family for all three sprites.
/// For a contact price, keep one independent bounding box per sprite.
fn cut_triple(
  space : Array[Rect]?,
  a : Placement,
  b : Placement,
  c : Placement,
  u : Rect,
  v : Rect,
  w : Rect,
) -> Bool {
  if !cut_pair(a, b, u, v) || !cut_pair(a, c, u, w) || !cut_pair(b, c, v, w) {
    return false
  }
  let (x, y, z) = match space {
    Some(rs) => (rs, rs, rs)
    None => ([u], [v], [w])
  }
  cut_pivot(x, y, z, a, b, c, u, v, w) ||
  cut_pivot(y, x, z, b, a, c, v, u, w) ||
  cut_pivot(z, x, y, c, a, b, w, u, v)
}

///|
/// Check a necessary condition on the first three arrivals (or fewer).
/// The separator still has to place the whole group, including a fourth
/// arrival if present. Passing the check cannot certify a layout.
fn cut_assigned(
  windows : Array[Array[Rect]],
  placed : Array[Placement],
  first : Int32,
) -> Bool {
  let a = placed[first]
  let space = windows[a.page]
  let u = cut_span(space, a)
  if u.w < a.w || placed.length() == first + 1 {
    return u.w >= a.w
  }
  let b = placed[first + 1]
  let v = cut_span(windows[b.page], b)
  if v.w < b.w {
    return false
  }
  if placed.length() == first + 2 {
    return a.page != b.page || cut_pair(a, b, u, v)
  }
  let c = placed[first + 2]
  let z = cut_span(windows[c.page], c)
  if z.w < c.w {
    return false
  }
  if a.page == b.page && a.page == c.page {
    return cut_triple(Some(space), a, b, c, u, v, z)
  }
  (a.page != b.page || cut_pair(a, b, u, v)) &&
  (a.page != c.page || cut_pair(a, c, u, z)) &&
  (b.page != c.page || cut_pair(b, c, v, z))
}

///|
/// Page bits are dense offsets in the original active list. Sprite bits
/// are offsets in live. Neither is derived from a physical page ID.
priv struct CutSupport {
  live : Array[Placement]
  free : Array[Array[Rect]]
  reach : Array[Int32]
  fixed : Array[Array[Rect]]?
}

///|
fn cut_accepts(space : Array[Rect], p : Placement) -> Bool {
  for r in space {
    if r.w >= p.w && r.h >= p.h {
      return true
    }
  }
  false
}

///|
/// For up to three arrivals, compare sets of reachable pages. A single
/// tagged window family can widen one column of this relation. Distinct
/// destinations only need Hall's cardinality inequalities. Otherwise a
/// pair has to share a page or all three have just one common page.
fn CutSupport::compatible(
  self : CutSupport,
  bits : Int32,
  slots : Int32,
  column : Int32,
  windows : Array[Rect],
) -> Bool {
  let live = self.live
  fn sources(i : Int32) -> Int32 {
    let m = self.reach[i] & slots
    if column >= 0 && (m & (1 << column)) == 0 && cut_accepts(windows, live[i]) {
      m | (1 << column)
    } else {
      m
    }
  }
  fn regions(s : Int32) -> Array[Rect] {
    if s == column {
      windows
    } else {
      self.free[s]
    }
  }
  let x = bits.ctz()
  let left = bits & (bits - 1)
  let xs = sources(x)
  if left == 0 || xs == 0 {
    return xs != 0
  }
  let y = left.ctz()
  let rest = left & (left - 1)
  let ys = sources(y)
  if ys == 0 {
    return false
  }
  let a = live[x]
  let b = live[y]
  fn one(m : Int32) -> Bool {
    (m & (m - 1)) == 0
  }
  fn paired(s : Int32, p : Placement, q : Placement) -> Bool {
    let space = regions(s)
    cut_pair(p, q, cut_span(space, p), cut_span(space, q))
  }
  if rest == 0 {
    return !one(xs | ys) || paired(xs.ctz(), a, b)
  }
  let z = rest.ctz()
  let zs = sources(z)
  if zs == 0 {
    return false
  }
  let c = live[z]
  let union = xs | ys | zs
  if one(union) {
    let space = regions(union.ctz())
    let u = cut_span(space, a)
    let v = cut_span(space, b)
    let w = cut_span(space, c)
    return cut_triple(Some(space), a, b, c, u, v, w)
  }
  if union.popcnt() >= 3 && !one(xs | ys) && !one(ys | zs) && !one(zs | xs) {
    return true
  }
  fn shared(mask : Int32, other : Int32, p : Placement, q : Placement) -> Bool {
    let mut m = mask
    while m != 0 {
      let s = m.ctz()
      if (other & (-1 ^ (1 << s))) != 0 && paired(s, p, q) {
        return true
      }
      m = m & (m - 1)
    }
    false
  }
  shared(xs & ys, zs, a, b) ||
  shared(xs & zs, ys, a, c) ||
  shared(ys & zs, xs, b, c)
}

///|
/// Columns are needed only for residents that could unblock an arrival.
/// Keep one lazy entry per movable sprite and one blocker row per arrival.
priv struct CutContacts {
  w : Int32
  h : Int32
  homes : Array[Int32]
  windows : Array[Array[Rect]?]
  touch : Array[Int32]
  movable : Int32
  owner : Array[Int32]
}

///|
fn CutSupport::contacts(
  self : CutSupport,
  w : Int32,
  h : Int32,
  homes : Array[Int32],
  movable : Int32,
) -> CutContacts {
  let n = self.live.length()
  let owner = Array::make(n, 0)
  for s, home in homes {
    let mut bits = home
    while bits != 0 {
      owner[bits.ctz()] = s
      bits = bits & (bits - 1)
    }
  }
  {
    w,
    h,
    homes,
    windows: Array::make(n, None),
    touch: Array::make(n, -1),
    movable,
    owner,
  }
}

///|
/// Open one column by omitting just resident j. The other pages and the
/// original pin-only windows are shared and never mutated.
fn CutSupport::column(
  self : CutSupport,
  tags : CutContacts,
  j : Int32,
) -> Array[Rect] {
  if tags.windows[j] is Some(hit) {
    return hit
  }
  let s = tags.owner[j]
  let mut rs = match self.fixed {
    Some(base) => base[s]
    None => fresh(tags.w, tags.h)
  }
  let mut bits = tags.homes[s] ^ (1 << j)
  while bits != 0 {
    rs = reserve(rs, self.live[bits.ctz()].rect())
    bits = bits & (bits - 1)
  }
  tags.windows[j] = Some(rs)
  rs
}

///|
/// Without a vacancy, exactly one obstacle must intersect a feasible
/// single-release placement. Slide to the nearest band origin on each
/// axis. With a vacancy any resident is a possible label. The subsequent
/// compatibility test still checks the actual column before scoring it.
fn CutSupport::blockers(
  self : CutSupport,
  tags : CutContacts,
  i : Int32,
) -> Int32 {
  if tags.touch[i] >= 0 {
    return tags.touch[i]
  }
  let p = self.live[i]
  let mut result = 0
  for s, home in tags.homes {
    let mut movable = home & tags.movable
    if movable == 0 || s == tags.owner[i] {
      continue
    }
    if (self.reach[i] & (1 << s)) != 0 {
      result = result | movable
    } else if self.fixed is Some(_) {
      while movable != 0 {
        if cut_accepts(self.column(tags, movable.ctz()), p) {
          result = result | (movable & -movable)
        }
        movable = movable & (movable - 1)
      }
    } else if (home & (home - 1)) == 0 {
      result = result | home
    } else {
      let xs = cut_bands(self.live, home, tags.w, p.w, true)
      let ys = cut_bands(self.live, home, tags.h, p.h, false)
      for x in xs {
        for y in ys {
          let hit = x & y
          if (hit & (hit - 1)) == 0 {
            result = result | (hit & movable)
          }
        }
      }
    }
  }
  tags.touch[i] = result
  result
}

///|
/// Tighten a price using original obstacle intervals, without packing.
/// Across each transverse band, merge the intervals too close to each
/// side to admit the required length. The extreme free boundaries need
/// not come from the same band. Their hull is a relaxation only.
fn contact_box(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  fixed : Int32,
  p : Placement,
) -> Rect {
  fn extent(
    length : Int32,
    size : Int32,
    bands : Array[Int32],
    horizontal : Bool,
  ) -> (Int32, Int32) {
    let mut first = length
    let mut last = 0
    for mask in bands {
      if mask == 0 {
        return (0, length)
      }
      let mut left = 0
      let mut right = length
      while left + size <= right {
        let l = left
        let r = right
        let mut m = mask
        while m != 0 {
          let q = live[m.ctz()]
          m = m & (m - 1)
          let a = if horizontal { q.x } else { q.y }
          let b = a + (if horizontal { q.w } else { q.h })
          if a < left + size {
            left = @cmp.maximum(left, b)
          }
          if b > right - size {
            right = @cmp.minimum(right, a)
          }
        }
        if l == left && r == right {
          first = @cmp.minimum(first, left)
          last = @cmp.maximum(last, right)
          break
        }
      }
    }
    (first, last - first)
  }
  let (x, dx) = extent(w, p.w, cut_bands(live, fixed, h, p.h, false), true)
  let (y, dy) = extent(h, p.h, cut_bands(live, fixed, w, p.w, true), false)
  { x, y, w: dx, h: dy, }
}

///|
fn cut_slack(p : Placement, r : Rect) -> Bool {
  r.w >= p.w &&
  r.h >= p.h &&
  (r.x != p.x || r.y != p.y || r.w != p.w || r.h != p.h)
}

///|
/// Cover all minimal blocker sets at the initial boundary and interval
/// exits. Only exits can remove an obstacle. Per axis there are at most
/// n+1 relevant masks, independent of the texture resolution.
fn cut_bands(
  live : Array[Placement],
  home : Int32,
  length : Int32,
  span : Int32,
  horizontal : Bool,
  origin~ : Int32 = 0,
) -> Array[Int32] {
  let bands = []
  let mut rest = home
  let mut low = origin
  while true {
    if low >= origin && low + span <= length {
      let mut hits = 0
      let mut scan = home
      while scan != 0 {
        let q = live[scan.ctz()]
        let start = if horizontal { q.x } else { q.y }
        let end = start + (if horizontal { q.w } else { q.h })
        if start < low + span && end > low {
          hits = hits | (scan & -scan)
        }
        scan = scan & (scan - 1)
      }
      if hits == 0 {
        return [0]
      }
      if !bands.contains(hits) {
        bands.push(hits)
      }
    }
    if rest == 0 {
      break
    }
    let q = live[rest.ctz()]
    low = if horizontal { q.x + q.w } else { q.y + q.h }
    rest = rest & (rest - 1)
  }
  bands
}

///|
/// Whether the area and disjoint projections can all fit on a page.
/// This relaxation ignores positions, so a true result rules out the
/// whole group under every choice of origins.
fn cut_overfull(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  bits : Int32,
) -> Bool {
  let mut rest = bits
  let mut narrow = w
  let mut short = h
  let mut total_width = 0
  let mut total_height = 0
  while rest != 0 {
    let q = live[rest.ctz()]
    total_width += q.w
    total_height += q.h
    narrow = @cmp.minimum(narrow, q.w)
    short = @cmp.minimum(short, q.h)
    rest = rest & (rest - 1)
  }
  // On one scanline at most floor(w / narrow) sprites can coexist.
  // Count row incidences, then apply the transposed column bound.
  if total_height > w / narrow * h || total_width > h / short * w {
    return true
  }
  // A sprite that shares no row with even the narrowest neighbour
  // consumes an entire strip. Account for columns separately, since
  // the two kinds of wasted space can overlap.
  let mut rows = w * h
  let mut cols = rows
  let mut had_rows = 0
  let mut had_cols = 0
  let mut free_width = w
  let mut free_height = h
  rest = bits
  while rest != 0 {
    let i = rest.ctz()
    let q = live[i]
    let (width, height) = cut_projection(live, w, h, bits, i)
    if q.w + narrow > w {
      free_height -= q.h
      had_rows = had_rows | (1 << i)
      rows -= w * q.h
    } else {
      rows -= q.w * q.h
    }
    if q.h + short > h {
      free_width -= q.w
      had_cols = had_cols | (1 << i)
      cols -= h * q.w
    } else {
      cols -= q.w * q.h
    }
    if width > w || height > h || rows < 0 || cols < 0 {
      return true
    }
    rest = rest & (rest - 1)
  }
  // Removing exclusive strips and closing the gaps preserves a
  // non-overlapping layout. Re-test projections in the smaller box.
  rest = bits & (-1 ^ (had_rows | had_cols))
  let left = rest
  if free_width < w || free_height < h {
    while rest != 0 {
      let (x, y) = cut_projection(
        live,
        free_width,
        free_height,
        left,
        rest.ctz(),
      )
      if x > free_width || y > free_height {
        return true
      }
      rest = rest & (rest - 1)
    }
  }
  false
}

///|
/// A mandatory arrival has no vacant support. Intersect the possible
/// blockers along the two axes to find unavoidable contacts and the
/// cheapest two-occupant area compatible with the outgoing area deficit.
/// Only one original page is involved. This is a lower bound, not a
/// trial of the movers or a check of their final positions. Return
/// the first lowest-price contact and the next price (possibly tied).
fn CutSupport::pressure(
  self : CutSupport,
  outside : Int32,
  page : Int32,
  home : Int32,
  movable : Int32,
  staying : Int32,
  forced : Int32,
  w : Int32,
  h : Int32,
  p : Placement,
  need : Int32,
  remaining : Int32,
) -> (Int32, Int32) {
  let inf = 1073741824
  let live = self.live
  let mut cheapest_pair = 0
  let mut second = inf
  let mut low = inf
  // Classify the saving from a single departure before considering
  // contact prices. If neither matters enough, both must have a
  // simultaneous opening on other original pages.
  let mut enough = movable & (-1 ^ staying)
  let group = home | staying
  let overflow = cut_overfull(live, w, h, group)
  if overflow {
    enough = 0
    let mut outgoing = movable & (-1 ^ staying)
    while outgoing != 0 {
      let bit = outgoing & -outgoing
      if !cut_overfull(live, w, h, group ^ bit) {
        enough = enough | bit
      }
      outgoing = outgoing ^ bit
    }
  }
  let seen = Array::make(live.length(), 0)
  // With fixed pins the page origin can be unavailable, and two
  // independent slack axes can belong to different vacancies. Price
  // contacts only inside a single pin-free window at a time.
  let gaps = match self.fixed {
    None => fresh(w, h)
    Some(rs) => rs[page]
  }
  for r in gaps {
    if r.w < p.w || r.h < p.h {
      continue
    }
    let horizontal = cut_bands(live, home, r.x + r.w, p.w, true, origin=r.x)
    let vertical = cut_bands(live, home, r.y + r.h, p.h, false, origin=r.y)
    for x in horizontal {
      for y in vertical {
        let hits = forced | (x & y)
        if hits == 0 || hits.popcnt() > 2 || (hits & movable) != hits {
          continue
        }
        let j = hits.ctz()
        let a = live[j].w * live[j].h
        let deficit = need - (if (staying & (1 << j)) == 0 { a } else { 0 })
        let mut rest = hits ^ (1 << j)
        if rest == 0 {
          rest = movable ^ hits
        }
        while rest != 0 {
          let i = rest.ctz()
          rest = rest & (rest - 1)
          if (seen[j] & (1 << i)) != 0 {
            continue
          }
          seen[i] = seen[i] | (1 << j)
          seen[j] = seen[j] | (1 << i)
          let b = live[i].w * live[i].h
          if a + b <= remaining &&
            (deficit <= 0 || ((staying & (1 << i)) == 0 && b >= deficit)) {
            let charge = a + b
            if charge >= second {
              continue
            }
            let mask = (1 << i) | (1 << j)
            // The vacancy masks already describe both outside columns.
            // With only one exportable resident, its partner must be
            // compatible with the arrival on this page.
            let off = mask & (-1 ^ staying)
            let fixed = home ^ mask
            if !(off == mask && self.compatible(mask, outside, -1, [])) {
              if (if off == 0 { overflow } else { (enough & mask) == 0 }) {
                continue
              }
              let q = live[i]
              let r = live[j]
              let u = contact_box(live, w, h, fixed, p)
              if u.w < p.w || u.h < p.h {
                continue
              }
              let v = contact_box(live, w, h, fixed, q)
              let z = contact_box(live, w, h, fixed, r)
              if off == 0 {
                if !cut_slack(q, v) ||
                  !cut_slack(r, z) ||
                  !cut_triple(None, p, q, r, u, v, z) {
                  continue
                }
              } else if !((enough & (1 << i)) != 0 &&
                cut_slack(r, z) &&
                cut_pair(p, r, u, z)) &&
                !((enough & (1 << j)) != 0 &&
                cut_slack(q, v) &&
                cut_pair(p, q, u, v)) {
                continue
              }
            }
            if charge < low {
              second = low
              low = charge
              cheapest_pair = mask
            } else {
              second = charge
            }
          }
        }
      }
    }
  }
  (cheapest_pair, second)
}

///|
/// If even a single obstruction costs too much, one cheaper pair may
/// still work. Price the distinct contact pairs of original obstacles.
/// On distinct pages the displaced resident needs a contact on
/// another page. On one page all residents lacking an outside opening
/// have to coexist with the arrival. Use area and projection bounds.
/// The second component tells whether the minimum has matching support.
fn CutSupport::extra_pair(
  self : CutSupport,
  contacts : CutContacts,
  homes : Array[Int32],
  slots : Int32,
  w : Int32,
  h : Int32,
  item : Int32,
  remaining : Int32,
) -> (Int32, Bool) {
  let inf = 1073741824
  let live = self.live
  let p = live[item]
  let mut low = inf
  let mut known = inf
  for s, home in homes {
    if (slots & (1 << s)) == 0 {
      continue
    }
    let outside = slots ^ (1 << s)
    let mut movable = 0
    let mut forced = 0
    let mut together = 1 << item
    let mut demand = p.w * p.h - w * h
    let mut resident = home
    while resident != 0 {
      let j = resident.ctz()
      let q = live[j]
      let bit = 1 << j
      resident = resident & (resident - 1)
      let cost = q.w * q.h
      demand += cost
      if (contacts.movable & bit) != 0 && cost < remaining {
        movable = movable | bit
      }
      if q.x < p.w && w - q.x - q.w < p.w && q.y < p.h && h - q.y - q.h < p.h {
        forced = forced | bit
      }
      if (movable & bit) == 0 || (self.reach[j] & outside) == 0 {
        together = together | bit
      }
    }
    if (forced & movable) != forced {
      continue
    }
    // Distinct pages form a directed contact chain p -> j -> k.
    // k must have an independent opening, or be able to share one
    // of those two columns. Only original window extrema are used.
    let mut starts = self.blockers(contacts, item) & movable
    while starts != 0 {
      let j = starts.ctz()
      starts = starts & (starts - 1)
      let q = live[j]
      let src = self.column(contacts, j)
      let mut next = self.blockers(contacts, j) & contacts.movable
      while next != 0 {
        let k = next.ctz()
        next = next & (next - 1)
        let t = contacts.owner[k]
        if (outside & (1 << t)) == 0 {
          continue
        }
        let r = live[k]
        let cost = q.w * q.h + r.w * r.h
        if cost > remaining || cost >= known {
          continue
        }
        let dst = self.column(contacts, k)
        if (self.reach[k] & (outside ^ (1 << t))) != 0 ||
          (
            cut_accepts(src, r) &&
            cut_pair(p, r, cut_span(src, p), cut_span(src, r))
          ) ||
          cut_pair(q, r, cut_span(dst, q), cut_span(dst, r)) {
          known = cost
          low = @cmp.minimum(low, cost)
        }
      }
    }
    if movable.popcnt() < 2 || forced.popcnt() > 2 {
      continue
    }
    if cut_overfull(live, w, h, together) {
      continue
    }
    let (pair, alternative) = if movable.popcnt() == 2 {
      (movable, inf)
    } else if forced.popcnt() == 2 {
      (forced, inf)
    } else {
      self.pressure(
        outside,
        s,
        home,
        movable,
        together,
        forced,
        w,
        h,
        p,
        demand,
        @cmp.minimum(remaining, known - 1),
      )
    }
    if pair == 0 {
      continue
    }
    // Only the minimum price gets a tighter check against actual
    // windows. On failure retain the runner-up as a lower bound,
    // including ties. Do not follow it with another geometric check.
    let mut space = match self.fixed {
      None => fresh(w, h)
      Some(rs) => rs[s]
    }
    let mut fixed = home ^ pair
    while fixed != 0 {
      space = reserve(space, live[fixed.ctz()].rect())
      fixed = fixed & (fixed - 1)
    }
    if self.compatible(pair | (1 << item), slots, s, space) {
      let a = live[pair.ctz()]
      let b = live[(pair & (pair - 1)).ctz()]
      let cost = a.w * a.h + b.w * b.h
      low = @cmp.minimum(low, cost)
      known = @cmp.minimum(known, cost)
    } else {
      low = @cmp.minimum(low, alternative)
    }
  }
  (low, low == known && low < inf)
}

///|
/// The lattice takes the last pixel of every a-by-b block. Each
/// arrival hits at least floor(width/a) * floor(height/b) points.
/// Stationary occupants consume their exact count at their old origin.
fn cut_grid_room(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  bits : Int32,
  home : Int32,
) -> Bool {
  let mut a = w
  let mut b = h
  let mut rest = bits
  while rest != 0 {
    let p = live[rest.ctz()]
    a = @cmp.minimum(a, p.w)
    b = @cmp.minimum(b, p.h)
    rest = rest & (rest - 1)
  }
  let mut left = w / a * (h / b)
  rest = bits | home
  while rest != 0 {
    let p = live[rest.ctz()]
    if (rest & -rest & bits) != 0 {
      left -= p.w / a * (p.h / b)
    } else {
      left -= ((p.x + p.w) / a - p.x / a) * ((p.y + p.h) / b - p.y / b)
    }
    rest = rest & (rest - 1)
  }
  left >= 0
}

///|
/// With two or more reachable pages a feasible distribution either
/// has a singleton or splits 2+2 on exactly two available pages. In
/// every other case one arrival can take an unused page. Check these
/// support masks only. On a single page all four triples are necessary
/// but insufficient, so keep None as an unresolved lower bound.
fn CutSupport::four(
  self : CutSupport,
  bits : Int32,
  slots : Int32,
  column : Int32,
  windows : Array[Rect],
  homes : Array[Int32],
  w : Int32,
  h : Int32,
) -> Bool? {
  fn sources(i : Int32) -> Int32 {
    let mask = self.reach[i] & slots
    if column >= 0 &&
      (mask & (1 << column)) == 0 &&
      cut_accepts(windows, self.live[i]) {
      mask | (1 << column)
    } else {
      mask
    }
  }
  fn fits(group : Int32, pages : Int32) -> Bool {
    let tag = if column >= 0 && (pages & (1 << column)) != 0 {
      column
    } else {
      -1
    }
    self.compatible(group, pages, tag, windows)
  }
  let mut union = 0
  let mut shared = 0
  let mut rest = bits
  while rest != 0 {
    let mask = sources(rest.ctz())
    if mask == 0 {
      return Some(false)
    }
    if mask.popcnt() >= 4 {
      return Some(fits(bits ^ (rest & -rest), slots))
    }
    shared = shared | (union & mask)
    union = union | mask
    rest = rest & (rest - 1)
  }
  if (union & (union - 1)) == 0 {
    let home = homes[union.ctz()]
    if !cut_grid_room(self.live, w, h, bits, home) ||
      cut_overfull(self.live, w, h, bits | home) {
      return Some(false)
    }
    rest = bits
    while rest != 0 {
      if !fits(bits ^ (rest & -rest), union) {
        return Some(false)
      }
      rest = rest & (rest - 1)
    }
    return None
  }
  rest = bits
  while rest != 0 {
    let other = bits ^ (rest & -rest)
    let mut mask = sources(rest.ctz())
    if (mask & (union ^ shared)) != 0 {
      return Some(fits(other, slots))
    }
    while mask != 0 {
      if fits(other, slots ^ (mask & -mask)) {
        return Some(true)
      }
      mask = mask & (mask - 1)
    }
    rest = rest & (rest - 1)
  }
  if union.popcnt() == 2 {
    let a = union & -union
    let b = union ^ a
    let first = bits & -bits
    rest = bits ^ first
    while rest != 0 {
      let pair = first | (rest & -rest)
      if (fits(pair, a) && fits(bits ^ pair, b)) ||
        (fits(pair, b) && fits(bits ^ pair, a)) {
        return Some(true)
      }
      rest = rest & (rest - 1)
    }
  }
  Some(false)
}

///|
/// All four movable sprites are known. Keep each pinned obstacle,
/// sharing untouched pages and rebuilding only the affected windows.
fn CutSupport::unlocked(
  self : CutSupport,
  homes : Array[Int32],
  movable : Int32,
  w : Int32,
  h : Int32,
) -> CutSupport {
  let free = self.free.copy()
  let reach = self.reach.copy()
  for s, home in homes {
    if (home & movable) == 0 {
      continue
    }
    let mut space = fresh(w, h)
    let mut fixed = home & (-1 ^ movable)
    while fixed != 0 {
      space = reserve(space, self.live[fixed.ctz()].rect())
      fixed = fixed & (fixed - 1)
    }
    free[s] = space
    let mut rest = movable
    while rest != 0 {
      let i = rest.ctz()
      if cut_accepts(space, self.live[i]) {
        reach[i] = reach[i] | (1 << s)
      }
      rest = rest & (rest - 1)
    }
  }
  { ..self, free, reach, }
}

///|
/// Rank already generated cuts with at most four affordable moves.
/// A known key may jump an uncertain cut only if it meets its lower
/// bound. On unresolved ties retain the earlier geometric order. The
/// search still owns every projection, proof, node and budget check.
fn sort_victims_with_support(
  sets : Array[Array[Int32]],
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
  locked : Map[String, Bool],
  budget : Int32,
  cap : Int64,
  areas : Array[Int32],
  fixed : Array[Array[Rect]]?,
  first_only~ : Bool,
) -> Unit {
  let w = before.width
  let h = before.height
  let homes = Array::make(active.length(), 0)
  let free = match fixed {
    None => Array::make(active.length(), fresh(w, h))
    Some(rs) => rs.copy()
  }
  let mut movable = 0
  // active is strictly increasing. Dense indices cannot exceed the
  // logical page number. On dense page tables this is a single read.
  fn slot(page : Int32) -> Int32 {
    let mut s = @cmp.minimum(page, active.length() - 1)
    while active[s] != page {
      s -= 1
    }
    s
  }
  for i, p in live {
    if !locked.contains(p.id) {
      movable = movable | (1 << i)
    }
    let s = slot(p.page)
    homes[s] = homes[s] | (1 << i)
    free[s] = reserve(free[s], p.rect())
  }
  // A direct move releases a page at the cheapest possible move count.
  // The first such cut in the ordered one-page prefix also minimizes
  // area. Do not construct any contact windows for it.
  if sets[0].length() == 1 {
    for i, cut in sets {
      let s = slot(cut[0])
      let bits = homes[s]
      if (bits & (bits - 1)) != 0 {
        break
      }
      let p = live[bits.ctz()]
      for dest, rs in free {
        if dest != s && cut_accepts(rs, p) {
          cut_promote(sets, i, 0)
          return
        }
      }
    }
  }
  let reach = Array::make(live.length(), 0)
  for i, p in live {
    if (movable & (1 << i)) == 0 {
      continue
    }
    let mut mask = 0
    for s, space in free {
      if cut_accepts(space, p) {
        mask = mask | (1 << s)
      }
    }
    reach[i] = mask
  }
  let room = active.map(page => w * h - areas[page])
  let profile : CutSupport = { live, free, reach, fixed, }
  let pixels = @cmp.minimum(
    cap,
    if budget == 4 {
      1073741824L
    } else {
      805306368L
    },
  ).to_int()
  let mut unlocked : CutSupport? = None
  let mut tags : CutContacts? = None
  let mut winner = -1
  let mut best = (active.length(), 0, 0)
  let mut lower = best
  let uncertain : Array[(Array[Int32], (Int32, Int32, Int32))] = []
  let choices : Array[Int32] = []
  for idx, cut in sets {
    let pages = active.length() - cut.length()
    if pages > best.0 {
      break
    }
    let mut bits = 0
    let mut slots = (1 << active.length()) - 1
    for page in cut {
      let s = slot(page)
      bits = bits | homes[s]
      slots = slots ^ (1 << s)
    }
    let n = bits.popcnt()
    let mut area = 0
    let mut scan = bits
    while scan != 0 {
      let p = live[scan.ctz()]
      area += p.w * p.h
      scan = scan & (scan - 1)
    }
    // Cuts were ordered by exactly these three nominal fields.
    if (pages, n, area) >= best {
      break
    }
    if n == 4 {
      match profile.four(bits, slots, -1, [], homes, w, h) {
        Some(false) => continue
        Some(true) => {
          best = (pages, n, area)
          winner = idx
          break
        }
        None => {
          let score = (pages, n, area)
          lower = @cmp.minimum(lower, score)
          uncertain.push((cut, score))
          continue
        }
      }
    }
    if (reach[bits.ctz()] & slots) != 0 &&
      profile.compatible(bits, slots, -1, []) {
      best = (pages, n, area)
      winner = idx
      break
    }
    if n == budget || area >= pixels || (pages, n + 1, area + 1) >= best {
      continue
    }
    let contacts = match tags {
      Some(hit) => hit
      None => {
        let hit = profile.contacts(w, h, homes, movable)
        tags = Some(hit)
        hit
      }
    }
    // A sprite with no vacancy needs the contact. If two sprites have
    // vacancies but cannot share them, at least one must use the contact.
    let mut demand = 0
    let mut either = 0
    let mut required = movable ^ bits
    let mut pending = bits
    while pending != 0 {
      let j = pending.ctz()
      pending = pending & (pending - 1)
      let labels = profile.blockers(contacts, j)
      either = either | labels
      if (reach[j] & slots) == 0 {
        demand += live[j].w * live[j].h
        required = required & labels
      }
    }
    let mut marks = required & either
    let mut extra = pixels - area + 1
    let mut pending_four = false
    while marks != 0 {
      let j = marks.ctz()
      marks = marks & (marks - 1)
      let cost = live[j].w * live[j].h
      let s = contacts.owner[j]
      let leaves = (reach[j] & (slots ^ (1 << s))) != 0
      if cost < extra &&
        !(pages == best.0 && n + 1 == best.1 && area + cost >= best.2) &&
        demand <= room[s] + (if leaves { cost } else { 0 }) {
        let group = bits | (1 << j)
        let windows = profile.column(contacts, j)
        if n == 3 {
          let support = profile.four(group, slots, s, windows, homes, w, h)
          if support is Some(false) {
            continue
          }
          pending_four = support is None
        } else if !profile.compatible(group, slots, s, windows) {
          continue
        }
        extra = cost
      }
    }
    if area + extra <= pixels {
      let score = (pages, n + 1, area + extra)
      if pending_four {
        lower = @cmp.minimum(lower, score)
        uncertain.push((cut, score))
      } else if score < best {
        best = score
        winner = idx
      }
      continue
    } else if n == 1 &&
      budget >= 3 &&
      area + 2 <= pixels &&
      (pages, 3, area + 2) < best {
      let (cost, supported) = profile.extra_pair(
        contacts,
        homes,
        slots,
        w,
        h,
        bits.ctz(),
        if best.0 == pages && best.1 == 3 {
          best.2 - area - 1
        } else {
          pixels - area
        },
      )
      let score = (pages, 3, area + cost)
      if area + cost <= pixels && score < best {
        if supported {
          best = score
          winner = idx
        } else {
          lower = @cmp.minimum(lower, score)
          uncertain.push((cut, score))
        }
        continue
      }
    }
    if budget == 4 && n <= 2 && (pages, 4, area + 4 - n) < best {
      // Only a four-move solution remains. Its two or three optional
      // residents cost at least the corresponding cheapest areas.
      let mut a = 268435456
      let mut b = a
      let mut c = a
      let mut rest = movable ^ bits
      while rest != 0 {
        let p = live[rest.ctz()]
        let price = p.w * p.h
        if price < a {
          c = b
          b = a
          a = price
        } else if price < b {
          c = b
          b = price
        } else if price < c {
          c = price
        }
        rest = rest & (rest - 1)
      }
      let cost = area + a + b + (if n == 1 { c } else { 0 })
      let score = (pages, 4, cost)
      if cost > pixels || score >= best {
        continue
      }
      if movable.popcnt() == 4 {
        let relaxed = match unlocked {
          Some(view) => view
          None => {
            let view = profile.unlocked(homes, movable, w, h)
            unlocked = Some(view)
            view
          }
        }
        if relaxed.four(movable, slots, -1, [], homes, w, h) is Some(false) {
          continue
        }
      }
      lower = @cmp.minimum(lower, score)
      uncertain.push((cut, score))
    }
  }
  if lower < best {
    let relevant = uncertain.filter(v => v.1 < best).map(v => v.0)
    if winner >= 0 {
      relevant.push(sets[winner])
    }
    if fixed is None && live.length() <= 6 && relevant.length() > 1 {
      sort_victims_with_geometry(
        sets,
        before,
        live,
        active,
        locked,
        budget,
        cap,
        first_only~,
      )
    }
    for i, cut in sets {
      if relevant.contains(cut) {
        choices.push(i)
        if first_only || choices.length() == 2 {
          break
        }
      }
    }
  } else if winner >= 0 {
    choices.push(winner)
  }
  for i, j in choices {
    cut_promote(sets, j, i)
  }
}

///|
fn cut_promote(sets : Array[Array[Int32]], from : Int32, to : Int32) -> Unit {
  let picked = sets[from]
  let mut k = from
  while k > to {
    sets[k] = sets[k - 1]
    k -= 1
  }
  sets[to] = picked
}

///|
/// A page with many pins need not fit any bit mask. On a frontier of
/// single-page cuts, moving just one resident into a vacancy meets both
/// the page and move lower bounds. The list already breaks ties by area.
fn promote_single_move(
  sets : Array[Array[Int32]],
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
  counts : Array[Int32],
  budget : Int32,
  cap : Int64,
  locked : Map[String, Bool],
) -> Unit {
  if counts[sets[0][0]] != 1 || sets[0].length() > 2 {
    return
  }
  let free = Array::make(active.length(), fresh(before.width, before.height))
  for p in live {
    let s = active.search(p.page).unwrap()
    free[s] = reserve(free[s], p.rect())
  }
  // A two-page cut using both moves has no optional releases. Test only
  // the vacancy extrema of the survivors. Do not demote a feasible pair:
  // two distinct receivers suffice, as does a single separating axis.
  for i, cut in sets {
    if cut.length() == 2 {
      let a = live.iter().find_first(p => p.page == cut[0]).unwrap()
      let b = live.iter().find_first(p => p.page == cut[1]).unwrap()
      // A count budget above two is harmless when there are no pixels
      // left to move a third resident. Otherwise this bound is unsafe.
      if budget > 2 {
        let left = cap - (a.w * a.h).to_int64() - (b.w * b.h).to_int64()
        if left > 0L &&
          live.any(p => {
            p.page != a.page &&
            p.page != b.page &&
            !locked.contains(p.id) &&
            (p.w * p.h).to_int64() <= left
          }) {
          return
        }
      }
      let mut first = false
      let mut second = false
      for j, windows in free {
        if active[j] == a.page || active[j] == b.page {
          continue
        }
        let u = cut_span(windows, a)
        let v = cut_span(windows, b)
        let x = u.w >= a.w
        let y = v.w >= b.w
        if (first && y) || (second && x) || (x && y && cut_pair(a, b, u, v)) {
          cut_promote(sets, i, 0)
          return
        }
        first = first || x
        second = second || y
      }
      continue
    }
    let page = cut[0]
    if counts[page] > 1 {
      break
    }
    for p in live {
      if p.page == page {
        for j, windows in free {
          if page != active[j] && cut_accepts(windows, p) {
            cut_promote(sets, i, 0)
            return
          }
        }
        break
      }
    }
  }
}

///|
/// The projections of n residents cover at most the sum of their
/// widths and leave at most n+1 gaps. One gap must be at least the
/// average free width. A vertical strip can hold the entire cut as
/// one row or one column. The horizontal bound is symmetric. No
/// positions, page assignments or proofs are produced here.
fn first_cut_fits_strip(
  cut : Array[Int32],
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
) -> Bool {
  let used_w = Array::make(active.length(), 0)
  let used_h = Array::make(active.length(), 0)
  let gaps = Array::make(active.length(), 1)
  let mut total_w = 0
  let mut total_h = 0
  let mut max_w = 0
  let mut max_h = 0
  for p in live {
    if cut.contains(p.page) {
      total_w += p.w
      total_h += p.h
      max_w = @cmp.maximum(max_w, p.w)
      max_h = @cmp.maximum(max_h, p.h)
    } else {
      let j = active.search(p.page).unwrap()
      used_w[j] += p.w
      used_h[j] += p.h
      gaps[j] += 1
    }
  }
  let w = if total_h <= before.height { max_w } else { total_w }
  let h = if total_w <= before.width { max_h } else { total_h }
  // The largest profile here contains 64 rectangles and three movers.
  for j, n in gaps {
    if n > 1 &&
      (used_w[j] + n * w <= before.width || used_h[j] + n * h <= before.height) {
      return true
    }
  }
  false
}

///|
/// At most three actual moves can come from a larger pool of unlocked
/// sprites. Keep every page with movable residents and at most one
/// pin-only destination per allowed move for each sprite. If a solution
/// used an omitted destination, the other movers cannot occupy all the
/// retained ones. Only ranking uses this reduction. Search sees every pin.
fn rank_nearly_pinned(
  sets : Array[Array[Int32]],
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
  locked : Map[String, Bool],
  budget : Int32,
  cap : Int64,
  areas : Array[Int32],
  counts : Array[Int32],
  bounded~ : Bool,
  first_only~ : Bool,
) -> Unit {
  let masks = Array::make(active.length(), fresh(before.width, before.height))
  let movable = []
  for p in live {
    if locked.contains(p.id) {
      let j = active.search(p.page).unwrap()
      masks[j] = reserve(masks[j], p.rect())
      // Bound the extra clipping on fragmented pages. Preserve the
      // previous single-move promotion even if we stop pricing here.
      if bounded && masks[j].length() > 24 {
        promote_single_move(
          sets, before, live, active, counts, budget, cap, locked,
        )
        return
      }
    } else {
      movable.push(p)
    }
  }
  let columns = []
  let anchors = []
  let limit = @cmp.minimum(budget, movable.length())
  let seen = Array::make(movable.length(), 0)
  for j, page in active {
    let mut needed = movable.any(p => p.page == page)
    if !needed {
      for i, p in movable {
        if seen[i] < limit && cut_accepts(masks[j], p) {
          seen[i] += 1
          needed = true
        }
      }
    }
    if needed {
      columns.push(page)
      anchors.push(masks[j])
    }
  }
  sort_victims_with_support(
    sets,
    before,
    movable,
    columns,
    locked,
    limit,
    cap,
    areas,
    Some(anchors),
    first_only~,
  )
}

///|
/// The only mandatory sprite could not enter any original vacancy.
/// Before trying extra moves, collect its necessary obstacle masks once
/// per cut. A placement must clear some intersection of two bands.
/// Locked occupants follow the pool so their bits can never be released.
fn cut_clearance(
  stable : Layout,
  pool : Array[Placement],
  pins : Array[Placement],
  pages : Int32,
  budget : Int32,
) -> Array[Int32] {
  let a = pool[0]
  let all = if pins.is_empty() { pool } else { pool + pins }
  let home = Array::make(pages, 0)
  for i in 1..<all.length() {
    let page = all[i].page
    home[page] = home[page] | (1 << i)
  }
  let needs = []
  for bits in home {
    let xs = cut_bands(all, bits, stable.width, a.w, true)
    let ys = cut_bands(all, bits, stable.height, a.h, false)
    for x in xs {
      for y in ys {
        let mask = x & y
        if mask == 0 {
          return [0]
        }
        if mask >> pool.length() == 0 &&
          mask.popcnt() < budget &&
          !needs.contains(mask) {
          needs.push(mask)
        }
      }
    }
  }
  needs
}

///|
/// Pins that touch along an entire edge occupy exactly their union.
/// Use a representative ID only inside the geometry solver. A partial
/// edge, a one-pixel gap or a change of physical page ends a run.
fn coalesce_pins(
  live : Array[Placement],
  locked : Map[String, Bool],
) -> Array[Placement] {
  let movable = []
  let pins = []
  for p in live {
    if locked.contains(p.id) {
      pins.push(p)
    } else {
      movable.push(p)
    }
  }
  fn runs(items : Array[Placement], vertical : Bool) -> Array[Placement] {
    items.sort_by((a, b) => {
      if a.page != b.page {
        a.page - b.page
      } else if vertical {
        if a.x != b.x {
          a.x - b.x
        } else if a.w != b.w {
          a.w - b.w
        } else {
          a.y - b.y
        }
      } else if a.y != b.y {
        a.y - b.y
      } else if a.h != b.h {
        a.h - b.h
      } else {
        a.x - b.x
      }
    })
    let out : Array[Placement] = []
    for p in items {
      if out.last() is Some(q) && p.page == q.page {
        if vertical && p.x == q.x && p.w == q.w && p.y == q.y + q.h {
          out[out.length() - 1] = { ..q, h: q.h + p.h, }
          continue
        }
        if !vertical && p.y == q.y && p.h == q.h && p.x == q.x + q.w {
          out[out.length() - 1] = { ..q, w: q.w + p.w, }
          continue
        }
      }
      out.push(p)
    }
    out
  }
  // A horizontal merge can expose a new full vertical edge. Stop after
  // the second sweep in each direction, even for a staircase of tiles.
  let rows = runs(runs(pins, true), false)
  let joined = if rows.length() < pins.length() &&
    rows.length() + movable.length() > 64 {
    runs(runs(rows, true), false)
  } else {
    rows
  }
  let compact = movable + joined
  compact.sort_by((a, b) => a.id.lexical_compare(b.id))
  compact
}
