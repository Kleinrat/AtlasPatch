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
  let placed : Array[Placement] = []
  let trail : Array[(Int32, Placement)] = []
  let horizontal : Array[(Int32, Int32)] = []
  let vertical : Array[(Int32, Int32)] = []
  // Adding a separation only shifts successors along its own axis.
  // Record the previous coordinates for rollback and the earliest index
  // that might now overlap. Every size is positive, so a path longer
  // than the loose set must repeat a sprite and cannot be feasible.
  fn shift(
    from : Int32,
    to : Int32,
    right : Bool,
    pinned : Int32,
    left : Int32,
  ) -> Int32 {
    if left == 0 {
      return -1
    }
    let a = placed[from]
    let b = placed[to]
    let r = regions[to - pinned]
    if right {
      let x = a.x + a.w
      if x <= b.x {
        return to
      }
      if x + b.w > r.x + r.w {
        return -1
      }
      placed[to] = { ..b, x, }
    } else {
      let y = a.y + a.h
      if y <= b.y {
        return to
      }
      if y + b.h > r.y + r.h {
        return -1
      }
      placed[to] = { ..b, y, }
    }
    trail.push((to, b))
    let mut first = to
    let edges = if right { horizontal } else { vertical }
    for (source, target) in edges {
      if source == to {
        let changed = shift(to, target, right, pinned, left - 1)
        if changed < 0 {
          return -1
        }
        first = @cmp.minimum(first, changed)
      }
    }
    first
  }
  fn separate(pinned : Int32, first : Int32) -> Array[Placement]? {
    // Pairs before the earliest shift are unchanged and already disjoint.
    for i in first..<placed.length() {
      let a = placed[i]
      for j in 0..<i {
        let b = placed[j]
        if a.page != b.page ||
          a.x >= b.x + b.w ||
          b.x >= a.x + a.w ||
          a.y >= b.y + b.h ||
          b.y >= a.y + a.h {
          continue
        }
        // As before, move i right or down, then j right or down if free.
        let count = if j < pinned { 2 } else { 4 }
        for d in 0..<count {
          if exhausted() {
            return None
          }
          let from = if d < 2 { j } else { i }
          let to = if d < 2 { i } else { j }
          let right = (d & 1) == 0
          let edges = if right { horizontal } else { vertical }
          let mark = trail.length()
          // A pin never shifts and its lower bound holds in every child.
          if from >= pinned {
            edges.push((from, to))
          }
          let changed = shift(from, to, right, pinned, regions.length())
          if changed >= 0 {
            let result = separate(pinned, changed)
            if result is Some(_) {
              return result
            }
          }
          if from >= pinned {
            ignore(edges.pop())
          }
          while trail.length() > mark {
            let (k, old) = trail.pop().unwrap()
            placed[k] = old
          }
        }
        return None
      }
    }
    Some(placed.copy())
  }
  let space = available.copy()
  fn assign(pending : Array[Sprite], i : Int32) -> Array[Placement]? {
    if exhausted() {
      return None
    }
    if i == pending.length() {
      if exhausted() {
        return None
      }
      let pinned = placed.length() - i
      return separate(pinned, pinned)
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
