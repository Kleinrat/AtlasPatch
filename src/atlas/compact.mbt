///|
/// Dropping a suffix of pages forces every surviving anchor in it to move.
/// Combine that budget constraint with the lower bound from total sprite area.
fn compaction_floor(
  pages : Int32,
  anchors : Array[Placement],
  area_floor : Int32,
  budget : Int32,
) -> (Int32, Int32) {
  let counts = Array::make(pages, 0)
  for p in anchors {
    counts[p.page] += 1
  }
  let mut remaining = pages
  let mut required = 0
  while remaining > area_floor && counts[remaining - 1] <= budget - required {
    remaining -= 1
    required += counts[remaining]
  }
  (remaining, required)
}

///|
/// Compare page counts first, then the number and total area of moved
/// same-sized sprites. The former is a hard budget, the latter a tie-breaker.
fn compact(
  stable : Layout,
  ordered : Array[Sprite],
  anchors : Array[Placement],
  budget : Int32,
  min_pages : Int32,
  required_moves : Int32,
) -> Layout {
  let last_page = stable.pages - 1
  let original : Map[String, Placement] = Map([])
  for p in anchors {
    original[p.id] = p
  }
  let mut best = stable
  let mut best_moves = 0
  let mut best_area = 0L
  let mut optimal = false
  fn consider(trial : Layout) -> Unit {
    if trial.pages >= stable.pages || trial.pages > best.pages {
      return
    }
    let mut moves = 0
    let mut area = 0L
    for p in trial.placements {
      if original.get(p.id) is Some(old) &&
        (old.x != p.x || old.y != p.y || old.page != p.page) {
        moves += 1
        if moves > budget {
          return
        }
        area += (p.w * p.h).to_int64()
      }
    }
    if trial.pages < best.pages ||
      moves < best_moves ||
      (moves == best_moves && area < best_area) {
      best = trial
      best_moves = moves
      best_area = area
      // At this floor, the mandatory moves identify the exact set of anchors.
      // Their area is fixed, so further trials cannot improve any tie-breaker.
      optimal = trial.pages == min_pages && moves == required_moves
    }
  }
  // A clean rebuild may already meet the budget. It also gives a useful
  // ordering of candidate anchors even when too many of them moved.
  let priority : Map[String, Bool] = Map([])
  if arrange(stable.width, stable.height, ordered, [], Map([]), 65536)
    is Some(full) {
    consider(full)
    if optimal {
      return best
    }
    for p in full.placements {
      if original.get(p.id) is Some(old) &&
        (p.page != old.page || p.x != old.x || p.y != old.y) {
        priority[p.id] = true
      }
    }
  }
  let ranked = anchors.copy()
  ranked.sort_by((a, b) => {
    if (a.page == last_page) != (b.page == last_page) {
      if a.page == last_page {
        -1
      } else {
        1
      }
    } else if priority.contains(a.id) != priority.contains(b.id) {
      if priority.contains(a.id) {
        -1
      } else {
        1
      }
    } else if a.page != b.page {
      b.page - a.page
    } else {
      a.id.lexical_compare(b.id)
    }
  })
  fn attempt(released : Map[String, Bool]) -> Unit {
    if optimal {
      return
    }
    let limit = @cmp.minimum(stable.pages - 1, best.pages)
    if anchors.any(p => p.page >= limit && !released.contains(p.id)) {
      return
    }
    if arrange(stable.width, stable.height, ordered, anchors, released, limit)
      is Some(candidate) {
      consider(candidate)
    }
  }
  // Fixed candidate families keep work bounded and nest as budgets increase.
  // Every subset is tried against the same original layout.
  for i in 0..<@cmp.minimum(24, ranked.length()) {
    attempt(Map([(ranked[i].id, true)]))
  }
  if budget >= 2 {
    let n = @cmp.minimum(8, ranked.length())
    for i in 0..<n {
      for j in (i + 1)..<n {
        attempt(Map([(ranked[i].id, true), (ranked[j].id, true)]))
      }
    }
  }
  if budget >= 3 {
    let prefix : Map[String, Bool] = Map([])
    let n = @cmp.minimum(@cmp.minimum(budget, 12), ranked.length())
    for i in 0..<n {
      prefix[ranked[i].id] = true
      if i >= 2 {
        attempt(prefix)
      }
    }
  }
  best
}
