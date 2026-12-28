///|
/// Expand exactly one release count after the cheaper count failed.
/// Mandatory items occupy the low bits. Adding a strictly higher bit
/// visits each superset once, in order of (count, area, mask) after
/// sorting this layer. Positive areas make an over-cap prefix useless.
fn release_masks(
  pool : Array[Placement],
  prior : Array[(Int64, Int32)],
  cap : Int64,
) -> Array[(Int64, Int32)] {
  let next = []
  for (area, mask) in prior {
    for i in (32 - mask.clz())..<pool.length() {
      let p = pool[i]
      let cost = area + (p.w * p.h).to_int64()
      if cost <= cap {
        next.push((cost, mask | (1 << i)))
      }
    }
  }
  next.sort()
  next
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
  pinned_ids~ : Map[String, Bool]? = None,
  area_cap~ : Int64 = 9223372036854775807L,
  node_cap~ : Int32 = 30000,
  short_frontier~ : Bool = false,
  original_count~ : Int32 = 0,
) -> Layout? {
  // Include every mandatory release before filling the optional pool.
  // Extra anchors remain obstacles, never bits in an oversized mask.
  let pool = ranked.filter(p => p.page >= pages)
  let mandatory = pool.length()
  // Reclamation has no new items. Pinned survivors are obstacles, not
  // candidates. In this mode the call site supplies a shared node limit
  // and we can afford up to 2^12 masks per cut, even with many pins.
  let capacity_bits = if pinned_ids is Some(_) { 12 } else { 9 }
  let allowance = @cmp.minimum(
    budget,
    capacity_bits - (ordered.length() - ranked.length()),
  )
  if pool.length() > allowance {
    return None
  }
  let fixed : Array[Placement] = []
  for p in ranked {
    if p.page < pages {
      if pool.length() < capacity_bits &&
        !(pinned_ids is Some(lock) && lock.contains(p.id)) {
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
  let space = Array::make(pages, capacity)
  let free = Array::makei(pages, _ => fresh(stable.width, stable.height))
  let permanent : Map[String, Bool] = Map([])
  for p in fixed {
    permanent[p.id] = true
    space[p.page] -= p.w * p.h
    free[p.page] = reserve(free[p.page], p.rect())
  }
  let active = ordered.filter(s => !permanent.contains(s.id))
  let open : Array[Int32] = []
  for page, remaining_space in space {
    if remaining_space > 0 {
      open.push(page)
    }
  }
  let regions : Array[Rect] = []
  // A permanent obstacle can make a page impossible even after every
  // optional resident leaves. No release mask can enlarge either gap.
  // Store only impossibility, never a feasible span from a different mask.
  let excluded = if pinned_ids is Some(_) &&
    !fixed.is_empty() &&
    pool.length() > 1 {
    let bits = Array::make(pages, 0)
    for p in fixed {
      let dx = @cmp.maximum(p.x, stable.width - p.x - p.w)
      let dy = @cmp.maximum(p.y, stable.height - p.y - p.h)
      for i, q in pool {
        if q.w > dx && q.h > dy {
          bits[p.page] = bits[p.page] | (1 << i)
        }
      }
    }
    bits
  } else {
    []
  }
  let mut probes = 0
  let charged_size = @cmp.maximum(ordered.length(), original_count)
  let mut remaining = if ordered.length() <= 9 || pinned_ids is Some(_) {
    node_cap
  } else {
    8000
  }
  fn exhausted() -> Bool {
    if charged_size > 5 {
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
  let mut windows : Array[Array[Rect]] = []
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
  let mut contacts : Array[Int32]? = None
  let mut regions_by_page = free
  let loose : Array[Placement] = []
  let spans : Array[Array[Rect]] = []
  let forced : Array[Int32] = []
  let pin_spans : Array[Array[Rect?]] = []
  // An earlier arrival must stay in its chosen window. An unassigned
  // arrival must use this page only if no other page can accept it.
  // Test their outer bounds before entering the window product.
  fn supported(i : Int32, page : Int32, u : Rect) -> Bool {
    let mut other = -1
    let mut v = u
    for k, p in loose {
      if k == i {
        continue
      }
      let assigned = k < i
      let target = if assigned {
        placed[placed.length() - i + k].page
      } else {
        forced[k]
      }
      if target == page {
        let z = if assigned { regions[k] } else { spans[k][page] }
        if other >= 0 {
          return cut_triple(None, loose[i], loose[other], p, u, v, z)
        }
        v = z
        other = k
      }
    }
    other < 0 || cut_pair(loose[i], loose[other], u, v)
  }
  fn assign(pending : Array[Sprite], i : Int32) -> Array[Placement]? {
    if exhausted() {
      return None
    }
    if i == 0 && !spans.is_empty() && forced[forced.length() - 1] == -2 {
      return None
    }
    // A projected cut can strand many arrivals on one fragmented
    // receiver. Every feasible rectangle lies in some maximal window.
    // A window fits at most floor(W/w) * floor(H/h) items of minimum
    // size w by h (shrink to w by h, then count lattice points).
    // Overlapping windows can only overestimate capacity. Charge each
    // window visited and skip this bound when probes are scarce.
    if i == 0 &&
      pages == 1 &&
      original_count > 12 &&
      ordered.length() <= 12 &&
      pending.length() > 4 &&
      pinned_ids is Some(_) &&
      !placed.is_empty() {
      let mut w = stable.width
      let mut h = stable.height
      for p in pending {
        w = @cmp.minimum(w, p.w)
        h = @cmp.minimum(h, p.h)
      }
      if w > 1 || h > 1 {
        let mut gaps = fresh(stable.width, stable.height)
        for p in placed {
          gaps = reserve(gaps, p.rect())
        }
        if probes + gaps.length() < 120000 {
          let mut need = pending.length()
          for r in gaps {
            probes += 1
            need -= r.w / w * (r.h / h)
            if need <= 0 {
              break
            }
          }
          if need > 0 {
            return None
          }
        }
      }
    }
    if i == pending.length() {
      if exhausted() {
        return None
      }
      let pinned = placed.length() - i
      if !windows.is_empty() && !cut_assigned(windows, placed, pinned) {
        return None
      }
      return separate(pinned, pinned)
    }
    let s = pending[i]
    let area = s.w * s.h
    let mut tried_empty = false
    for page in open {
      if remaining == 0 && charged_size > 5 {
        stats.node_limit_hit = true
        return None
      }
      if space[page] < area {
        continue
      }
      if !spans.is_empty() {
        let u = spans[i][page]
        if u.w < s.w || !supported(i, page, u) {
          continue
        }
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
      for r in regions_by_page[page] {
        if probes >= 120000 && charged_size > 9 {
          stats.region_limit_hit = true
          return None
        }
        probes += 1
        if r.w < s.w || r.h < s.h {
          continue
        }
        if !spans.is_empty() && !supported(i, page, r) {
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
  // A feasible fit that leaves an optional released item unmoved also
  // occurs under the smaller release set. Pinned items and the area cap
  // can therefore prune masks before starting the geometric search.
  let mut pixels = 0L
  for i in 0..<mandatory {
    let p = pool[i]
    if pinned_ids is Some(locked) && locked.contains(p.id) {
      return None
    }
    pixels += (p.w * p.h).to_int64()
  }
  if pixels > area_cap {
    return None
  }
  let mut layer = [(pixels, (1 << mandatory) - 1)]
  // Reclamation adds no sprites. Resolve the pool bits in the solver's
  // area order once, instead of matching ID strings for every mask.
  let in_order = []
  let moving = []
  if pinned_ids is Some(_) {
    for s in active {
      for i, p in pool {
        if p.id == s.id {
          in_order.push((1 << i, s))
          break
        }
      }
    }
  }
  for p in pins {
    space[p.page] -= p.w * p.h
    placed.push(p)
  }
  for p in pool {
    if p.page < pages {
      space[p.page] -= p.w * p.h
    }
  }
  let mut count = mandatory
  let mut index = 0
  while !layer.is_empty() {
    if index == layer.length() {
      // Ordinary packing shares statistics across page targets.
      // A previous target's flags must not end this one's search.
      if (
          pinned_ids is Some(_) &&
          (stats.node_limit_hit || stats.region_limit_hit)
        ) ||
        count == allowance ||
        count == pool.length() {
        break
      }
      if short_frontier &&
        count == 1 &&
        mandatory == 1 &&
        allowance <= 4 &&
        pinned_ids is Some(_) &&
        ordered.length() >= 7 &&
        ordered.length() <= 12 {
        contacts = Some(cut_clearance(stable, pool, pins, pages, allowance))
      }
      layer = release_masks(pool, layer, area_cap)
      count += 1
      index = 0
      continue
    }
    let (_, mask) = layer[index]
    index += 1
    if remaining == 0 {
      stats.node_limit_hit = true
      break
    }
    if probes >= 120000 && charged_size > 9 {
      stats.region_limit_hit = true
      break
    }
    stats.trials += 1
    // Reject an obstructed release before rebuilding the assignments.
    // It still consumes its root node and one release mask.
    if contacts is Some(needs) && !needs.any(bits => (bits & mask) == bits) {
      ignore(exhausted())
      continue
    }
    placed.truncate(pins.length())
    for i in mandatory..<pool.length() {
      let p = pool[i]
      if (mask & (1 << i)) == 0 {
        placed.push(p)
      } else {
        space[p.page] += p.w * p.h
      }
    }
    let pending = if pinned_ids is Some(_) {
      moving.clear()
      for (bit, s) in in_order {
        if (mask & bit) != 0 {
          moving.push(s)
        }
      }
      moving
    } else {
      active.filter(s => !placed.any(p => p.id == s.id))
    }
    // On large cuts, rebuild the vacancy for this release mask only.
    // Keeping the clipped windows across masks could hide a newly freed
    // position. Bound all scans by the same region counter as assign().
    regions_by_page = free
    spans.clear()
    if ordered.length() > 12 &&
      pinned_ids is Some(_) &&
      (
        pool.length() <= 3 ||
        allowance <= 3 ||
        (short_frontier && count == mandatory && count <= 2)
      ) {
      if !placed.is_empty() {
        regions_by_page = free.copy()
        for p in placed {
          regions_by_page[p.page] = reserve(regions_by_page[p.page], p.rect())
        }
      }
      if count > 1 {
        let scans = regions_by_page.fold(init=0, (acc, rs) => acc + rs.length())
        if probes + count * scans < 120000 {
          loose.clear()
          forced.clear()
          for (bit, _) in in_order {
            if (mask & bit) == 0 {
              continue
            }
            let p = pool[bit.ctz()]
            loose.push(p)
            // A page without optional occupants has the same windows
            // across masks. Cache only these pin-only spans, never a
            // value clipped by another resident. Probe each read once.
            if pin_spans.is_empty() {
              for _ in pool {
                pin_spans.push(Array::make(pages, None))
              }
            }
            let saved = pin_spans[bit.ctz()]
            let row : Array[Rect] = Array::makei(pages, j => {
              if space[j] < p.w * p.h ||
                (!excluded.is_empty() && (excluded[j] & bit) != 0) {
                Rect::{ x: 0, y: 0, w: 0, h: 0, }
              } else if saved[j] is Some(r) && !placed.any(q => q.page == j) {
                r
              } else {
                probes += regions_by_page[j].length()
                let span = cut_span(regions_by_page[j], p)
                if !placed.any(q => q.page == j) {
                  saved[j] = Some(span)
                }
                span
              }
            })
            // -2 means no receiver, -1 means several, otherwise
            // the value is the sole feasible destination page.
            let mut only = -2
            for j, span in row {
              if span.w >= p.w {
                if only >= 0 {
                  only = -1
                  break
                }
                only = j
              }
            }
            forced.push(only)
            spans.push(row)
            // No assignment can use this mask. Do not pay again for
            // the other arrivals. The root still charges its node.
            if only == -2 {
              break
            }
          }
        }
      }
    }
    // A difficult cut can spend its entire node allowance moving the
    // same sprites past anchors. After the first 2048 nodes, clip by
    // each mask's fixed obstacles. This filters impossible assignments
    // without changing the order of shifts or generating new branches.
    if stats.nodes >= 2048 &&
      pinned_ids is Some(_) &&
      ordered.length() <= 12 &&
      allowance <= 4 {
      windows = Array::makei(pages, _ => fresh(stable.width, stable.height))
      for p in placed {
        windows[p.page] = reserve(windows[p.page], p.rect())
      }
    }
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
    // assign restores its tentative allocations. Only the released
    // optional occupants need to be charged to their old pages again.
    let mut undo = mask >> mandatory
    while undo != 0 {
      let p = pool[mandatory + undo.ctz()]
      space[p.page] -= p.w * p.h
      undo = undo & (undo - 1)
    }
  }
  None
}
