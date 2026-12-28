///|
/// Keep one maximal-free-rectangle list per retained page. A local release
/// changes only one list. Each placement creates a fresh list via reserve,
/// so failed orderings can share every untouched list with the next trial.
fn evacuation_fit(
  view : Layout,
  target : Int32,
  locked : Map[String, Bool],
  move_cap : Int32,
  area_cap : Int64,
  tie_cap : Int64,
  max_retries : Int32,
  stats : SearchStats,
) -> (Layout, String)? {
  let anchors : Array[Array[Placement]] = Array::makei(target, _ => [])
  let forced : Array[Sprite] = []
  let mut pixels = 0L
  for p in view.placements {
    if p.page < target {
      anchors[p.page].push(p)
    } else {
      forced.push({ id: p.id, w: p.w, h: p.h, })
      pixels += (p.w * p.h).to_int64()
    }
  }
  // A cut tying the incumbent's page and move counts must save area.
  fn useful(n : Int32, area : Int64) -> Bool {
    n <= move_cap && area <= area_cap && (n < move_cap || area < tie_cap)
  }
  if !useful(forced.length(), pixels) {
    return None
  }
  let w = view.width
  let h = view.height
  fn gaps(page : Int32, exclude : String) -> Array[Rect] {
    if anchors[page].length() > 256 {
      stats.region_limit_hit = true
      return []
    }
    let mut free = fresh(w, h)
    for p in anchors[page] {
      if p.id != exclude {
        free = reserve(free, p.rect())
      }
    }
    free
  }
  let space = Array::makei(target, i => gaps(i, ""))
  // Restarting the dense search at page zero for every sprite can require
  // billions of probes. A single monotone pass handles repeated shapes
  // without lifting that limit. No optional releases on this path.
  if forced.length() > 512 || forced.length() > 131072 / target {
    if sweep_cut(view, space, forced) is Some(plan) {
      return Some((plan, "sweep"))
    }
    stats.region_limit_hit = true
    return None
  }
  fn try_release(loose : Array[Sprite], rank : Int32) -> (Layout, String)? {
    // A sprite that fits no initial gap cannot fit after another insert.
    for s in loose {
      if !space.any(rs => rs.any(r => r.w >= s.w && r.h >= s.h)) {
        return None
      }
    }
    for k in 0..<6 {
      let by_size = loose.copy()
      by_size.sort_by((a, b) => {
        let cmp = match k {
          1 => @cmp.maximum(b.w, b.h) - @cmp.maximum(a.w, a.h)
          2 | 4 => b.h - a.h
          3 => b.w - a.w
          _ => b.w * b.h - a.w * a.h
        }
        if cmp != 0 {
          cmp
        } else if k == 1 && a.w * a.h != b.w * b.h {
          b.w * b.h - a.w * a.h
        } else if (k == 2 || k == 4) && a.w != b.w {
          b.w - a.w
        } else {
          a.id.lexical_compare(b.id)
        }
      })
      let pages = space.copy()
      let relocated : Map[String, Placement] = Map([])
      for s in by_size {
        let p = place(pages, 0, s, w, h, top_left=k >= 4)
        if p.page >= target {
          break
        }
        relocated[p.id] = p
      }
      if relocated.length() == loose.length() {
        let placements = view.placements.map(p => {
          relocated.get(p.id).unwrap_or(p)
        })
        return Some(
          (
            { ..view, pages: target, placements, },
            if rank == 0 {
              "evacuate"
            } else {
              "repair"
            },
          ),
        )
      }
    }
    if loose.length() <= 24 && target <= 12 && view.placements.length() <= 160 {
      // Spread trials across many candidate anchors while looking for
      // a page saving. When an incumbent already ties this cut and a
      // release ties its move count, only cheaper releases matter.
      let refine = loose.length() == move_cap && tie_cap != 9223372036854775807L
      let per_fit = if rank == 0 || refine { 512 } else { 96 }
      let quota = @cmp.minimum(per_fit, max_retries - stats.retries)
      if quota == 0 {
        stats.node_limit_hit = true
        return None
      }
      if corner_fit(space, loose, quota, stats) is Some(out) {
        let placements = view.placements.map(p => out.get(p.id).unwrap_or(p))
        return Some(({ ..view, pages: target, placements, }, "corners"))
      }
      if stats.retries >= max_retries {
        stats.node_limit_hit = true
      }
    }
    None
  }
  if try_release(forced, 0) is Some(result) {
    return Some(result)
  }
  if forced.length() >= move_cap {
    return None
  }
  if view.placements.length() > 256 {
    stats.region_limit_hit = true
    return None
  }
  // Try the cheapest movable neighbours first. Count the forced pixels
  // once and refuse a release before any packing if it exceeds a hard cap.
  let optional = view.placements.filter(p => {
    p.page < target &&
    !locked.contains(p.id) &&
    useful(forced.length() + 1, pixels + (p.w * p.h).to_int64())
  })
  optional.sort_by((a, b) => {
    let d = a.w * a.h - b.w * b.h
    if d != 0 {
      d
    } else {
      a.id.lexical_compare(b.id)
    }
  })
  for i, p in optional {
    if i >= 96 || stats.releases >= 512 {
      stats.region_limit_hit = true
      break
    }
    stats.releases += 1
    let original = space[p.page]
    space[p.page] = gaps(p.page, p.id)
    forced.push({ id: p.id, w: p.w, h: p.h, })
    if try_release(forced, i + 1) is Some(result) {
      return Some(result)
    }
    ignore(forced.pop())
    space[p.page] = original
  }
  None
}

///|
/// Group equal dimensions together. Within one group, a page that did not
/// fit an earlier sprite cannot fit a later one, since gaps only shrink.
/// Charge actual rejected gaps instead of the full pages x sprites product.
fn sweep_cut(
  view : Layout,
  space : Array[Array[Rect]],
  forced : Array[Sprite],
) -> Layout? {
  let relocated : Map[String, Placement] = Map([])
  let mut first = 0
  let mut last_w = 0
  let mut last_h = 0
  let mut remaining = 131072
  for s in sprites_by_height(forced) {
    if s.w != last_w || s.h != last_h {
      first = 0
      last_w = s.w
      last_h = s.h
    }
    while first < space.length() {
      let gaps = space[first]
      if gaps.any(r => r.w >= s.w && r.h >= s.h) {
        break
      }
      remaining -= 1 + gaps.length()
      if remaining < 0 {
        return None
      }
      first += 1
    }
    // A bounded list also limits the work of splitting maximal rectangles
    // on one exceptionally fragmented destination.
    if first == space.length() || space[first].length() > 512 {
      return None
    }
    relocated[s.id] = place(
      space,
      first,
      s,
      view.width,
      view.height,
      top_left=true,
    )
  }
  let placements = view.placements.map(p => relocated.get(p.id).unwrap_or(p))
  Some({ ..view, pages: space.length(), placements, })
}
