///|
/// A maximal free rectangle offers up to four distinct pinned corners.
/// Count positions, not supporting rectangles (MaxRects spaces overlap).
/// Stop as soon as this sprite cannot beat the current branching factor.
fn corner_sites(
  free : Array[Array[Rect]],
  s : Sprite,
  cutoff : Int32,
  narrow : Bool,
) -> Array[(Int32, Int32, Int32, Int32)] {
  let sites = []
  let seen : Map[Int32, Bool] = Map([])
  for page, spaces in free {
    for r in spaces {
      let dx = r.w - s.w
      let dy = r.h - s.h
      if dx < 0 || dy < 0 {
        continue
      }
      for i in 0..<4 {
        if (dx == 0 && (i & 1) != 0) || (dy == 0 && i >= 2) {
          continue
        }
        let x = if (i & 1) == 0 { r.x } else { r.x + dx }
        let y = if i < 2 { r.y } else { r.y + dy }
        // Each coordinate fits 14 bits and the search visits at most four pages.
        let key = (page << 28) | (y << 14) | x
        if !seen.contains(key) {
          seen[key] = true
          let slack = if narrow { dx } else { @cmp.minimum(dx, dy) }
          sites.push((slack, page, y, x))
          if sites.length() >= cutoff {
            return sites
          }
        }
      }
    }
  }
  sites
}

///|
/// Fill fragmented holes without expanding the relative-position search.
/// Always try the forced releases alone, then unlock one additional anchor
/// in ascending area order. A failed corner search is never a proof.
fn fit_corners(
  stable : Layout,
  ordered : Array[Sprite],
  anchors : Array[Placement],
  pages : Int32,
  budget : Int32,
  stats : SearchStats,
) -> Layout? {
  let keep = anchors.filter(p => p.page < pages)
  let forced = anchors.length() - keep.length()
  let loose = ordered.length() - keep.length()
  if forced > budget || loose > 24 {
    return None
  }
  let options = keep.copy()
  options.sort_by((a, b) => {
    let delta = a.w * a.h - b.w * b.h
    if delta == 0 {
      a.id.lexical_compare(b.id)
    } else {
      delta
    }
  })
  let last = if forced == budget || loose >= 13 { 0 } else { options.length() }
  for trial in 0..<=last {
    let free = Array::makei(pages, _ => fresh(stable.width, stable.height))
    let fixed : Map[String, Bool] = Map([])
    let placed : Array[Placement] = []
    for p in keep {
      if trial > 0 && p.id == options[trial - 1].id {
        continue
      }
      fixed[p.id] = true
      free[p.page] = reserve(free[p.page], p.rect())
      placed.push(p)
    }
    stats.trials += 1
    let primary = 256
    let mut left = primary
    fn visit(todo : Array[Sprite], narrow : Bool) -> Bool {
      if todo.is_empty() {
        return true
      }
      if left == 0 {
        stats.node_limit_hit = true
        return false
      }
      stats.nodes += 1
      left -= 1
      // Minimum remaining values. On the second pass prefer taller ties.
      let mut item = todo[0]
      let mut sites = corner_sites(free, item, 2147483647, narrow)
      for i in 1..<todo.length() {
        if sites.is_empty() {
          return false
        }
        let other = todo[i]
        // For a preferred tie we need one more site to rule it out.
        let cutoff = if narrow && other.h > item.h {
          sites.length() + 1
        } else {
          sites.length()
        }
        let choices = corner_sites(free, other, cutoff, narrow)
        if choices.length() < cutoff {
          sites = choices
          item = other
        }
      }
      sites.sort()
      let rest = todo.filter(s => s.id != item.id)
      for (_, page, y, x) in sites {
        let p : Placement = { id: item.id, page, x, y, w: item.w, h: item.h, }
        let previous = free[page]
        free[page] = reserve(previous, p.rect())
        if visit(rest, narrow) {
          placed.push(p)
          return true
        }
        free[page] = previous
        if left == 0 {
          stats.node_limit_hit = true
          return false
        }
      }
      false
    }
    let todo = ordered.filter(s => !fixed.contains(s.id))
    let mut found = visit(todo, false)
    // A failed visit rolls back every reservation. Retry the same release
    // with horizontal slack first, only if the root had a legal placement
    // and a full path could fit within the extra 16 visits.
    let retry = 16
    if !found && todo.length() <= retry && left < primary - 1 {
      left = retry
      stats.trials += 1
      found = visit(todo, true)
    }
    if found {
      placed.sort_by((a, b) => a.id.lexical_compare(b.id))
      let mut used = 0
      for p in placed {
        used = @cmp.maximum(used, p.page + 1)
      }
      return Some({ ..stable, pages: used, placements: placed, })
    }
  }
  None
}
