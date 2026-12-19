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
/// Equal, aligned sprites leave interchangeable slots. Even off-grid packing
/// cannot fit more: two origins in the same cell would overlap on both axes.
/// Keep every placement on the retained pages and fill their holes in ID order.
fn compact_grid(stable : Layout, min_pages : Int32) -> Layout? {
  let items = stable.placements
  let cell = items[0]
  if items.any(p => {
      p.w != cell.w || p.h != cell.h || p.x % cell.w != 0 || p.y % cell.h != 0
    }) {
    return None
  }
  let columns = stable.width / cell.w
  let capacity = columns * (stable.height / cell.h)
  let pages = @cmp.maximum(min_pages, 1 + (items.length() - 1) / capacity)
  if pages == stable.pages {
    return Some(stable)
  }
  // A sparse layout can span more than Int32.MAX_VALUE slots. Only the
  // first N slots can be needed to house N items, even across many pages.
  let occupied = Array::make(items.length(), false)
  for p in items {
    let slot = p.page.to_int64() * capacity.to_int64() +
      (p.y / cell.h * columns + p.x / cell.w).to_int64()
    if p.page < pages && slot < items.length().to_int64() {
      occupied[slot.to_int()] = true
    }
  }
  let mut cursor = 0
  let placements = items.map(p => {
    if p.page < pages {
      return p
    }
    while occupied[cursor] {
      cursor += 1
    }
    let page = cursor / capacity
    let slot = cursor % capacity
    cursor += 1
    { ..p, page, x: slot % columns * cell.w, y: slot / columns * cell.h, }
  })
  Some({ ..stable, pages, placements, })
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
  previous : Layout?,
) -> PackReport {
  let last_page = stable.pages - 1
  let original : Map[String, Placement] = Map([])
  for p in anchors {
    original[p.id] = p
  }
  let mut best = stable
  let mut best_moves = 0
  let mut best_area = 0L
  let mut optimal = false
  let stats = SearchStats::new()
  let mut strategy = "stable"
  fn finish(exhaustive : Bool) -> PackReport {
    let proof = if optimal {
      "lower_bound"
    } else if exhaustive {
      "exhaustive"
    } else {
      "none"
    }
    make_report(
      best,
      stable.pages,
      min_pages,
      strategy,
      proof,
      best_moves,
      best_area,
      stats,
    )
  }
  fn consider(trial : Layout, source : String) -> Unit {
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
      strategy = source
      best = trial
      best_moves = moves
      best_area = area
      // At this floor, the mandatory moves identify the exact set of anchors.
      // Their area is fixed, so further trials cannot improve any tie-breaker.
      optimal = trial.pages == min_pages && moves == required_moves
    }
  }
  // A locked layout may need scratch pages. Evacuate the least costly
  // occupied pages in bounded trials instead of rebuilding 65,536
  // pages from scratch. Only the caller may return a format-valid result.
  if stable.pages > 65536 {
    let counts = Array::make(65536, 0)
    let areas = Array::make(65536, 0)
    for p in anchors {
      counts[p.page] += 1
      areas[p.page] += p.w * p.h
    }
    // At the cap a rearrangement of the additions alone may suffice, or
    // one sprite may have to move within a page rather than off it.
    if ordered.length() - anchors.length() <= 9 {
      let ranked = anchors.copy()
      ranked.sort_by((a, b) => {
        if areas[a.page] != areas[b.page] {
          areas[a.page] - areas[b.page]
        } else if a.page != b.page {
          b.page - a.page
        } else {
          a.id.lexical_compare(b.id)
        }
      })
      if fit_mixed(stable, ordered, ranked, 65536, budget, stats) is Some(plan) {
        consider(plan, "constraints")
        if optimal {
          return finish(false)
        }
      }
    }
    let pages = Array::makei(65536, i => i).filter(i => counts[i] > 0)
    pages.sort_by((a, b) => {
      if counts[a] != counts[b] {
        counts[a] - counts[b]
      } else if areas[a] != areas[b] {
        areas[a] - areas[b]
      } else {
        b - a
      }
    })
    // Equal costs do not imply interchangeable shapes. Retry up to three
    // neighboring groups. Counts are sorted, so stop at the first overrun.
    let n = stable.pages - 65536
    for offset in 0..<@cmp.minimum(4, pages.length() - n + 1) {
      let chosen : Map[Int32, Bool] = Map([])
      let mut count = 0
      for i in offset..<(offset + n) {
        let page = pages[i]
        chosen[page] = true
        count += counts[page]
      }
      if count > budget {
        break
      }
      let released : Map[String, Bool] = Map([])
      for p in anchors {
        if chosen.contains(p.page) {
          released[p.id] = true
        }
      }
      stats.trials += 1
      if arrange(stable.width, stable.height, ordered, anchors, released, 65536)
        is Some(plan) {
        consider(plan, "release")
        break
      }
    }
    return finish(false)
  }
  // Use a fixed set of targets. A larger budget can lower min_pages,
  // but must not discard an earlier feasible projection. Try small atlases
  // and the three nearest tail cuts, at most seven targets in total.
  if required_moves > 0 &&
    previous is Some(old) &&
    ordered.length() > anchors.length() &&
    ordered.length() <= old.placements.length() {
    for offset in 0..<7 {
      let pages = if offset < 4 { offset + 1 } else { last_page - 6 + offset }
      if pages < min_pages || pages > last_page || (offset >= 4 && pages <= 4) {
        continue
      }
      stats.trials += 1
      if reuse_slots(old, ordered, anchors, pages) is Some(plan) {
        consider(plan, "slots")
        if optimal {
          return finish(false)
        }
      }
    }
  }
  // A clean rebuild may already meet the budget. It also gives a useful
  // ordering of candidate anchors even when too many of them moved.
  let priority : Map[String, Bool] = Map([])
  stats.trials += 1
  if arrange(stable.width, stable.height, ordered, [], Map([]), 65536)
    is Some(full) {
    consider(full, "rebuild")
    if optimal {
      return finish(false)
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
    stats.trials += 1
    if arrange(stable.width, stable.height, ordered, anchors, released, limit)
      is Some(candidate) {
      consider(candidate, "release")
    }
  }
  // A sparse atlas may have more pages than items. Once all anchors beyond
  // max(N, floor) are released, even one empty page per loose item suffices.
  // Keep this candidate when a larger budget lowers the floor past N.
  if last_page >= ordered.length() {
    let cutoff = @cmp.maximum(ordered.length(), min_pages)
    let required : Map[String, Bool] = Map([])
    for p in anchors {
      if p.page >= cutoff {
        required[p.id] = true
      }
    }
    attempt(required)
    if optimal {
      return finish(false)
    }
  }
  // Evacuate whole trailing pages even if more than twelve anchors must
  // move. The ranking within a page is irrelevant when all of it must go.
  // Try at most three distinct nonempty suffixes, skipping empty gaps.
  let suffix : Map[String, Bool] = Map([])
  let mut groups = 0
  let mut cursor = last_page
  while cursor >= min_pages && groups < 3 && !optimal {
    let mut next = -1
    for p in anchors {
      if p.page == cursor {
        suffix[p.id] = true
      } else if p.page < cursor {
        next = @cmp.maximum(next, p.page)
      }
    }
    if !suffix.is_empty() {
      groups += 1
      // Only anchors on the actual last page are guaranteed a ranked prefix.
      if cursor != last_page || suffix.length() > 12 {
        attempt(suffix)
      }
    }
    cursor = next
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
  if !optimal && ordered.length() - anchors.length() <= 9 {
    // A feasible fit can use fewer pages than its target. Keep the target
    // range independent of earlier hits when using a bounded search.
    let limit = @cmp.minimum(last_page, ordered.length() - 1)
    let first = if ordered.length() <= 9 {
      min_pages
    } else {
      @cmp.maximum(min_pages, limit - 2)
    }
    for pages in first..<=limit {
      if fit_mixed(stable, ordered, ranked, pages, budget, stats)
        is Some(candidate) {
        consider(candidate, "constraints")
        if optimal || ordered.length() <= 5 {
          break
        }
      }
    }
  }
  if optimal {
    return finish(false)
  }
  // Break objective ties in favor of the earlier placement. Include all
  // items forced off the last page, regardless of the caller's spare budget.
  let loose = ordered.filter(s => {
    match original.get(s.id) {
      None => true
      Some(p) => p.page == last_page
    }
  })
  if loose.length() >= 2 {
    let keep = anchors.filter(p => p.page != last_page)
    let by_height = sprites_by_height(loose)
    let by_side = loose.copy()
    by_side.sort_by((a, b) => {
      let delta = @cmp.maximum(b.w, b.h) - @cmp.maximum(a.w, a.h)
      if delta != 0 {
        delta
      } else if a.w * a.h != b.w * b.h {
        b.w * b.h - a.w * a.h
      } else {
        a.id.lexical_compare(b.id)
      }
    })
    for
      (items, top_left, label) in [
        (by_height, true, "height_top_left"),
        (by_side, false, "long_side_fit"),
        (by_height, false, "height_fit"),
      ] {
      stats.trials += 1
      if arrange(
          stable.width,
          stable.height,
          items,
          keep,
          Map([]),
          last_page,
          top_left~,
        )
        is Some(plan) {
        consider(plan, label)
        if optimal {
          return finish(false)
        }
      }
    }
  }
  if fit_exact_cover(stable, ordered, anchors, min_pages, stats) is Some(plan) {
    consider(plan, "exact_cover")
  }
  // The small-instance solver already enumerates every release set. For
  // larger updates try the entire anchor list, including low-ranked sprites.
  if !optimal && ordered.length() > 9 && anchors.length() <= 64 {
    // A spare page changes the number of corner choices and therefore the
    // order of the search. It may stay empty. A cheaper fit can still be
    // found even if the current best already meets the page lower bound.
    let limit = @cmp.minimum(4, last_page)
    for pages in min_pages..<=limit {
      if fit_corners(stable, ordered, anchors, pages, budget, stats)
        is Some(plan) {
        consider(plan, "corners")
        if optimal {
          break
        }
      }
    }
  }
  // Up to nine items all release sets and all smaller page targets are
  // covered, unless a search was interrupted. The sparse cutoff covers N.
  finish(
    ordered.length() <= 9 && !stats.node_limit_hit && !stats.region_limit_hit,
  )
}
