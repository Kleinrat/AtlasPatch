///|
/// A separation (i, j, true) places i to the left of j. False puts i above j.
/// Propagate the new edge together with all earlier choices. Positions only
/// increase, so a bound violation is final. A change on pass N implies a
/// positive cycle: a simple path through N items has at most N - 1 edges.
fn propagate(
  items : Array[Placement],
  edges : Array[(Int32, Int32, Bool)],
  pinned : Int32,
  regions : Array[Rect],
) -> Bool {
  for _ in 0..<items.length() {
    let mut changed = false
    for (i, j, horizontal) in edges {
      let a = items[i]
      let b = items[j]
      if horizontal {
        if a.x + a.w <= b.x {
          continue
        }
        if j < pinned ||
          a.x + a.w + b.w > regions[j - pinned].x + regions[j - pinned].w {
          return false
        }
        items[j] = { ..b, x: a.x + a.w, }
      } else {
        if a.y + a.h <= b.y {
          continue
        }
        if j < pinned ||
          a.y + a.h + b.h > regions[j - pinned].y + regions[j - pinned].h {
          return false
        }
        items[j] = { ..b, y: a.y + a.h, }
      }
      changed = true
    }
    if !changed {
      return true
    }
  }
  false
}

///|
/// For a target page count, keep the mandatory releases and sort optional
/// ones by (count, area, mask). Increasing the budget only appends candidates.
/// A released item may stay put: if so, a cheaper subset also admits that fit.
fn release_masks(
  anchors : Array[Placement],
  pages : Int32,
  budget : Int32,
) -> Array[(Int32, Int64, Int32)] {
  let mut mandatory = 0
  for i, p in anchors {
    if p.page >= pages {
      mandatory = mandatory | (1 << i)
    }
  }
  let choices : Array[(Int32, Int64, Int32)] = []
  for mask in 0..<(1 << anchors.length()) {
    if (mask & mandatory) != mandatory {
      continue
    }
    let mut count = 0
    let mut area = 0L
    for i, p in anchors {
      if (mask & (1 << i)) != 0 {
        count += 1
        area += (p.w * p.h).to_int64()
      }
    }
    if count <= budget {
      choices.push((count, area, mask))
    }
  }
  choices.sort()
  choices
}

///|
/// Solve a small fixed-page packing by branching on relative positions,
/// independent of pixel resolution. A separate deterministic allowance per
/// target prevents harder targets from starving previously reachable ones.
fn fit_mixed(
  stable : Layout,
  ordered : Array[Sprite],
  ranked : Array[Placement],
  pages : Int32,
  budget : Int32,
  stats : SearchStats,
) -> Layout? {
  // Include every mandatory release before filling the optional pool.
  // Extra anchors remain obstacles, never bits in an oversized mask.
  let pool = ranked.filter(p => p.page >= pages)
  let allowance = @cmp.minimum(budget, 9 - (ordered.length() - ranked.length()))
  if pool.length() > allowance {
    return None
  }
  let fixed : Array[Placement] = []
  for p in ranked {
    if p.page < pages {
      if pool.length() < 9 {
        pool.push(p)
      } else {
        fixed.push(p)
      }
    }
  }
  // A small obstacle set is cheaper to check directly and keeps the
  // original constraint traversal. Compile larger sets into regions once.
  // A feasible loose rectangle lies inside at least one of these regions.
  // Only the small optional pool and the loose items enter the recursive
  // state. No copies of hundreds of untouched anchors are made per branch.
  let pins = if fixed.length() <= 24 { fixed.copy() } else { [] }
  if !pins.is_empty() {
    fixed.clear()
  }
  let capacity = stable.width * stable.height
  let available = Array::make(pages, capacity)
  let free = Array::makei(pages, _ => fresh(stable.width, stable.height))
  let permanent : Map[String, Bool] = Map([])
  for p in fixed {
    permanent[p.id] = true
    available[p.page] -= p.w * p.h
    free[p.page] = reserve(free[p.page], p.rect())
  }
  let active = ordered.filter(s => !permanent.contains(s.id))
  let open : Array[Int32] = []
  for page, space in available {
    if space > 0 {
      open.push(page)
    }
  }
  let regions : Array[Rect] = []
  let mut probes = 0
  let mut remaining = if ordered.length() <= 9 { 30000 } else { 8000 }
  fn exhausted() -> Bool {
    if ordered.length() > 5 {
      if remaining == 0 {
        stats.node_limit_hit = true
        return true
      }
      remaining -= 1
    }
    stats.nodes += 1
    false
  }
  let edges : Array[(Int32, Int32, Bool)] = []
  fn separate(items : Array[Placement], pinned : Int32) -> Array[Placement]? {
    if exhausted() || !propagate(items, edges, pinned, regions) {
      return None
    }
    // At the least coordinates allowed by the edges, any overlapping pair
    // must satisfy one of four separations in every feasible completion.
    for i in pinned..<items.length() {
      let a = items[i]
      for j in 0..<i {
        let b = items[j]
        if a.page != b.page || !a.rect().intersects(b.rect()) {
          continue
        }
        for edge in [(j, i, true), (j, i, false), (i, j, true), (i, j, false)] {
          if edge.1 < pinned {
            continue
          }
          edges.push(edge)
          let result = separate(items.copy(), pinned)
          ignore(edges.pop())
          if result is Some(_) {
            return result
          }
        }
        return None
      }
    }
    Some(items)
  }
  let space = available.copy()
  let placed : Array[Placement] = []
  fn assign(pending : Array[Sprite], i : Int32) -> Array[Placement]? {
    if exhausted() {
      return None
    }
    if i == pending.length() {
      return separate(placed.copy(), placed.length() - i)
    }
    let s = pending[i]
    let area = s.w * s.h
    let mut tried_empty = false
    for page in open {
      if remaining == 0 && ordered.length() > 5 {
        stats.node_limit_hit = true
        return None
      }
      if space[page] < area {
        continue
      }
      // For a pin, one of the four side gaps must fit. Loose items
      // may shift within their region, so only their dimensions constrain us.
      let mut blocked = false
      for j, p in placed {
        if p.page != page {
          continue
        }
        let locked = j < placed.length() - i
        let x = if locked { p.x } else { 0 }
        let y = if locked { p.y } else { 0 }
        if s.w > x &&
          x + p.w + s.w > stable.width &&
          s.h > y &&
          y + p.h + s.h > stable.height {
          blocked = true
          break
        }
      }
      if blocked {
        continue
      }
      // Pages without any placed items are interchangeable for feasibility.
      if space[page] == capacity {
        if tried_empty {
          continue
        }
        tried_empty = true
      }
      for r in free[page] {
        if probes >= 120000 && ordered.length() > 9 {
          stats.region_limit_hit = true
          return None
        }
        probes += 1
        if r.w < s.w || r.h < s.h {
          continue
        }
        space[page] -= area
        regions.push(r)
        placed.push({ id: s.id, page, x: r.x, y: r.y, w: s.w, h: s.h, })
        let result = assign(pending, i + 1)
        ignore(placed.pop())
        ignore(regions.pop())
        space[page] += area
        if result is Some(_) {
          return result
        }
      }
    }
    None
  }
  for (_, _, mask) in release_masks(pool, pages, allowance) {
    if remaining == 0 {
      stats.node_limit_hit = true
      break
    }
    if probes >= 120000 && ordered.length() > 9 {
      stats.region_limit_hit = true
      break
    }
    stats.trials += 1
    placed.clear()
    for p in pool {
      if p.page < pages {
        space[p.page] = available[p.page]
      }
    }
    for p in pins {
      space[p.page] = available[p.page]
    }
    for p in pins {
      placed.push(p)
      space[p.page] -= p.w * p.h
    }

    for i, p in pool {
      if (mask & (1 << i)) == 0 {
        placed.push(p)
        space[p.page] -= p.w * p.h
      }
    }
    let pending = active.filter(s => !placed.any(p => p.id == s.id))
    if assign(pending, 0) is Some(placements) {
      for p in fixed {
        placements.push(p)
      }
      placements.sort_by((a, b) => a.id.lexical_compare(b.id))
      let mut used = 0
      for p in placements {
        used = @cmp.maximum(used, p.page + 1)
      }
      return Some({ ..stable, pages: used, placements, })
    }
  }
  None
}
