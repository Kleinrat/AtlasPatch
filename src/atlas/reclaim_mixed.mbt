///|
/// For every integer unit u, each scan line through a width w consumes
/// floor(w/u) slots. Their sum cannot exceed floor(gap/u) in any gap.
/// Test u=1 and each distinct arrival width. Gaps narrower than every
/// arrival contribute nothing, even to the area test. Count identical
/// lines in bands between resident edges, then transpose for columns.
fn cut_band_room(
  live : Array[Placement],
  page : Int32,
  width : Int32,
  height : Int32,
  transpose : Bool,
) -> Bool {
  let home = live.filter(p => p.page == page)
  let units = [1]
  let mut least = width
  for p in live {
    if p.page != page {
      let w = if transpose { p.h } else { p.w }
      least = @cmp.minimum(least, w)
      if !units.contains(w) {
        units.push(w)
      }
    }
  }
  let left = Array::make(units.length(), 0L)
  for p in live {
    if p.page != page {
      for j, u in units {
        let n = if transpose { p.h / u * p.w } else { p.w / u * p.h }
        left[j] += n.to_int64()
      }
    }
  }
  home.sort_by((a, b) => if transpose { a.y - b.y } else { a.x - b.x })
  let mut start = 0
  while start < height {
    let mut end = height
    for p in home {
      let y = if transpose { p.x } else { p.y }
      let bottom = y + (if transpose { p.w } else { p.h })
      if y > start {
        end = @cmp.minimum(end, y)
      } else if bottom > start {
        end = @cmp.minimum(end, bottom)
      }
    }
    fn gap(span : Int32) -> Unit {
      if span >= least {
        for j, u in units {
          left[j] -= (span / u * (end - start)).to_int64()
        }
      }
    }
    let mut edge = 0
    for p in home {
      let y = if transpose { p.x } else { p.y }
      if y <= start && y + (if transpose { p.w } else { p.h }) > start {
        let x = if transpose { p.y } else { p.x }
        gap(x - edge)
        edge = x + (if transpose { p.h } else { p.w })
      }
    }
    gap(width - edge)
    start = end
  }
  left.all(n => n <= 0L)
}

///|
/// The cheapest multi-page cut can force an extra release. Give a
/// tied cut the first trial if it still has a chance to avoid it.
/// No placement, release mask or fit is computed here.
fn rank_last_receiver(
  sets : Array[Array[Int32]],
  before : Layout,
  live : Array[Placement],
  pages : Array[Int32],
  counts : Array[Int32],
  budget : Int32,
  cap : Int64,
) -> Unit {
  let mut best = -1
  let mut impossible = true
  for i, cut in sets {
    if cut.length() + 1 != pages.length() {
      // If even one more move exceeds a hard cap for every such
      // cut, spending the only trial on a smaller cut is safe.
      if impossible {
        cut_promote(sets, i, 0)
      }
      return
    }
    let mut moves = 0
    for k in cut {
      moves += counts[k]
    }
    if i == 0 {
      best = moves
    } else if moves > best && !impossible {
      return
    }
    let mut home = -1
    for k in pages {
      if !cut.contains(k) {
        home = k
        break
      }
    }
    if home < 0 {
      return
    }
    let w = before.width
    let h = before.height
    if cut_band_room(live, home, w, h, false) &&
      cut_band_room(live, home, h, w, true) {
      cut_promote(sets, i, 0)
      return
    }
    if moves < budget {
      let mut left = cap
      let mut least = w * h
      for p in live {
        if p.page == home {
          least = @cmp.minimum(least, p.w * p.h)
        } else {
          left -= (p.w * p.h).to_int64()
        }
      }
      if left >= least.to_int64() {
        impossible = false
      }
    }
  }
}

///|
/// Candidate sets of nonempty pages to evacuate. For up to twelve removable
/// pages every subset is considered. Above that, bound the frontier rather
/// than enumerating it. Retain the old suffix and both cheap rankings.
fn page_victims(
  active : Array[Int32],
  counts : Array[Int32],
  areas : Array[Int32],
  bound : PageBound,
  budget : Int32,
  cap : Int64,
) -> Array[Array[Int32]] {
  let removable = bound.ranked
  let limit = active.length() - bound.minimum
  let sets : Array[Array[Int32]] = []
  // Only the large-input frontier combines rankings. Its few multi-page
  // cuts may coincide even when the pages appear in a different order.
  // The small-input masks and the single-page list are already unique.
  let multi : Array[Array[Int32]] = []
  fn add(items : Array[Int32]) -> Unit {
    if items.is_empty() || items.length() > limit {
      return
    }
    let mut moved = 0
    let mut cost = 0L
    for p in items {
      moved += counts[p]
      cost += areas[p].to_int64()
      if moved > budget || cost > cap {
        return
      }
    }
    if removable.length() > 12 && items.length() > 1 {
      let key = items.copy()
      key.sort()
      if multi.contains(key) {
        return
      }
      multi.push(key)
    }
    sets.push(items)
  }
  if removable.length() <= 12 {
    // A cut contains at most min(limit, removable.length()) disjoint
    // pages. Seven full 16384² pages fit in Int32. For larger cuts
    // bound every summand before using the same path. Any prefix and
    // the difference between two equal-length prefixes then fit too.
    let largest = @cmp.minimum(limit, removable.length())
    let compact = largest <= 7 ||
      removable.all(p => areas[p] <= 2147483647 / largest)
    let max_area = @cmp.minimum(cap, 2147483647L).to_int()
    for mask in 1..<(1 << removable.length()) {
      let length = mask.popcnt()
      if length > limit || length > budget {
        continue
      }
      let victim : Array[Int32] = Array(capacity=length)
      let mut used = 0
      let mut pixels = 0
      let mut rest = mask
      while rest != 0 {
        let p = removable[rest.ctz()]
        rest = rest & (rest - 1)
        victim.push(p)
        if compact {
          used += counts[p]
          pixels += areas[p]
        }
      }
      if compact {
        if used <= budget && pixels <= max_area {
          sets.push(victim)
        }
      } else {
        add(victim)
      }
    }
    // Visit the fewest possible survivors first. Otherwise a dozen
    // sparse pages can exhaust the cut budget on single-page savings.
    // Victims are already ordered by occupants, area, then reverse ID.
    sets.sort_by((a, b) => {
      if a.length() != b.length() {
        return b.length() - a.length()
      }
      let mut diff = 0
      let mut size = 0
      for i, x in a {
        diff += counts[x] - counts[b[i]]
        if compact {
          size += areas[x] - areas[b[i]]
        }
      }
      if diff != 0 {
        return diff
      }
      if !compact {
        let mut pixels = 0L
        for i, x in a {
          pixels += (areas[x] - areas[b[i]]).to_int64()
        }
        if pixels != 0L {
          return if pixels < 0L { -1 } else { 1 }
        }
      } else if size != 0 {
        return size
      }
      for i, x in a {
        if x != b[i] {
          return b[i] - x
        }
      }
      0
    })
    return sets
  }
  let light = removable.copy()
  light.sort_by((a, b) => {
    if areas[a] == areas[b] {
      b - a
    } else {
      areas[a] - areas[b]
    }
  })
  let seen : Map[Int32, Bool] = Map([])
  fn single(i : Int32) -> Unit {
    if !seen.contains(i) {
      seen[i] = true
      add([i])
    }
  }
  fn prefixes(k : Int32) -> Unit {
    if k > 1 && k <= limit {
      add(Array::makei(k, i => removable[i]))
      add(Array::makei(k, i => light[i]))
    }
  }
  // A large atlas can have a budget of just one projection. Try the
  // lowest page count before spending that projection on the old tail.
  prefixes(limit)
  let tail = active[active.length() - 1]
  if removable.contains(tail) {
    single(tail)
  }
  for k in [limit / 2, 3, 2] {
    prefixes(k)
  }
  for i in 0..<@cmp.minimum(removable.length(), 64) {
    single(removable[i])
    single(light[i])
  }
  if limit >= 2 {
    for i in 0..<8 {
      for j in (i + 1)..<9 {
        add([removable[i], removable[j]])
      }
    }
  }
  sets
}

///|
fn reclaim_mixed(
  before : Layout,
  ids : Array[Int32],
  live : Array[Placement],
  active : Array[Int32],
  old : Map[String, Placement],
  counts : Array[Int32],
  areas : Array[Int32],
  bound : PageBound,
  locked : Map[String, Bool],
  dirty : Array[Bool],
  budget : Int32,
  cap : Int64,
  max_trials : Int32,
  max_retries : Int32,
  stats : SearchStats,
) -> PagePlan {
  // The caller has already handled empty pages, grid layouts, and
  // proven lower bounds. There is at least one affordable cut here.
  if max_trials == 0 {
    stats.region_limit_hit = true
    return page_report(
      before,
      ids,
      old,
      live,
      bound.minimum,
      "stable",
      "none",
      stats,
    )
  }
  let mut best = live
  let mut best_pages = active.length()
  let mut best_moves = 0
  let mut best_area = 0L
  let mut strategy = "stable"
  fn proven() -> Bool {
    best_pages == bound.minimum &&
    best_moves == bound.moves &&
    best_area == bound.area
  }
  fn record(plan : Layout, order : Array[Int32], label : String) -> Unit {
    // The private view uses compact page offsets even with sparse IDs.
    let mut seen = 0
    let used : Map[Int32, Bool]? = if order.length() > 32 {
      Some(Map([]))
    } else {
      None
    }
    let mut moves = 0
    let mut area = 0L
    for p in plan.placements {
      let prior = old[p.id]
      let page = order[p.page]
      if used is Some(index) {
        index[page] = true
      } else {
        seen = seen | (1 << p.page)
      }
      if page != prior.page || p.x != prior.x || p.y != prior.y {
        moves += 1
        area += (p.w * p.h).to_int64()
        if locked.contains(p.id) || moves > budget || area > cap {
          return
        }
      }
    }
    let pages = if used is Some(index) { index.length() } else { seen.popcnt() }
    if pages < best_pages ||
      (
        pages == best_pages &&
        (moves < best_moves || (moves == best_moves && area < best_area))
      ) {
      best = plan.placements.map(p => { ..p, page: order[p.page], })
      best_pages = pages
      best_moves = moves
      best_area = area
      strategy = label
    }
  }
  let movable = live.length() - locked.length()
  fn eligible(n : Int32) -> Bool {
    (n <= 64 && movable <= 12) || (n <= 256 && movable <= 3)
  }
  // Coalescing is lossless only for pinned residents. Preserve the real
  // input count for all budgets, page bounds, IDs and final reporting.
  let mut search_pages = active
  let geometry = if !eligible(live.length()) &&
    movable <= 12 &&
    !locked.is_empty() {
    let reduced = coalesce_pins(live, locked)
    if eligible(reduced.length()) {
      reduced
    } else {
      // Besides fully pinned pages, a single fixed rectangle suffices
      // if every side strip is too narrow or too short for any mover.
      // Placements are axis-aligned and cannot rotate. A strict gap
      // test keeps exact fits and every page with a movable resident.
      let mut min_w = before.width
      let mut min_h = before.height
      let blocked = areas.map(a => a == before.width * before.height)
      for p in reduced {
        if !locked.contains(p.id) {
          blocked[p.page] = false
          min_w = @cmp.minimum(min_w, p.w)
          min_h = @cmp.minimum(min_h, p.h)
        }
      }
      for p in reduced {
        if locked.contains(p.id) &&
          p.x < min_w &&
          p.y < min_h &&
          before.width - p.x - p.w < min_w &&
          before.height - p.y - p.h < min_h {
          blocked[p.page] = true
        }
      }
      let open = reduced.filter(p => !blocked[p.page])
      if eligible(open.length()) {
        search_pages = active.filter(page => !blocked[page])
        open
      } else {
        live
      }
    }
  } else {
    live
  }
  let exact = eligible(geometry.length())
  let sprites : Array[Sprite] = geometry.map(p => { id: p.id, w: p.w, h: p.h, })
  let ordered = sprites_by_area(sprites)
  let choices = page_victims(active, counts, areas, bound, budget, cap)
  // With only immovable, non-receiving pages outside the view,
  // retiring the entire view leaves no destination for a mover.
  // All such cuts are first (decreasing cardinality, unique subsets).
  if search_pages.length() < active.length() &&
    !choices.is_empty() &&
    choices[0].length() == search_pages.length() {
    ignore(choices.remove(0))
  }
  // Bound the number of complete projections for sparse, large inputs.
  let limit = @cmp.minimum(
    max_trials,
    131072 / @cmp.maximum(live.length(), before.pages),
  )
  // Merging alone can restore exact eligibility. In that case
  // preserve the fit view and ignore entire-page pins only when
  // estimating a truncated prefix. Use this shortcut only when all
  // remaining items are movable. Otherwise the large-layout ranker
  // handles the residual pins and their contact windows.
  let mut rank_items = geometry
  let mut rank_pages = search_pages
  if limit < choices.length() &&
    exact &&
    geometry.length() > 12 &&
    geometry.length() < live.length() &&
    search_pages.length() == active.length() {
    let small = geometry.filter(p => {
      p.w != before.width || p.h != before.height || !locked.contains(p.id)
    })
    if small.length() == movable {
      rank_items = small
      rank_pages = active.filter(k => small.any(p => p.page == k))
    }
  }
  // A coalesced pin can stand in for many different obstacles.
  // Keep the existing large-layout ranker unless entire pages have
  // disappeared or the original input already fit the small path.
  let projected = rank_pages.length() < active.length()
  let small_rank = rank_items.length() <= 12 &&
    (projected || live.length() <= 12)
  let short_prefix = limit <= 2 || (small_rank && projected)
  let mut affordable = budget
  if budget > 3 &&
    short_prefix &&
    limit < choices.length() &&
    (small_rank || (exact && search_pages.length() < active.length())) {
    // If even the cheapest four or five moves exceed the area cap,
    // no legal release mask can use that many items. Apply the same
    // bound in ranking and fitting, including under loose count caps.
    let costs = geometry.filter(p => !locked.contains(p.id)).map(p => p.w * p.h)
    costs.sort()
    let mut spent = 0L
    for i in 0..<@cmp.minimum(5, budget) {
      if i == costs.length() || spent + costs[i].to_int64() > cap {
        affordable = i
        break
      }
      spent += costs[i].to_int64()
    }
  }
  if limit < choices.length() && small_rank {
    // For single-page cuts with at most four mandatory moves we
    // can score a four-move prefix even under a higher allowance.
    // A ranking estimate never limits optional moves in the fit.
    let single = projected &&
      choices[0].length() == 1 &&
      choices.all(c => counts[c[0]] <= 4)
    if single ||
      (
        short_prefix &&
        (affordable <= 3 || (affordable == 4 && rank_items.length() > 6))
      ) {
      sort_victims_with_support(
        choices,
        before,
        rank_items,
        rank_pages,
        locked,
        @cmp.minimum(4, affordable),
        cap,
        areas,
        None,
        first_only=limit == 1,
      )
    } else if rank_items.length() > 6 &&
      choices[0].length() > 1 &&
      choices[0].length() + 1 == rank_pages.length() {
      rank_last_receiver(
        choices, before, rank_items, rank_pages, counts, budget, cap,
      )
    } else if rank_items.length() <= 6 &&
      (
        !projected ||
        affordable <= 4 ||
        // A lone resident makes the estimate useful even with a
        // loose budget. Preserve the original cost order for dense
        // multi-page cuts outside the four-move estimate.
        choices[0].any(k => counts[k] == 1)
      ) {
      sort_victims_with_geometry(
        choices,
        before,
        rank_items,
        rank_pages,
        locked,
        budget,
        cap,
        first_only=limit == 1,
      )
    }
  } else if limit <= 2 &&
    limit < choices.length() &&
    geometry.length() <= 256 &&
    bound.ranked.length() <= 12 {
    // A short frontier can have many residents but only two or
    // three affordable arrivals. Stay within the page mask and avoid
    // building contact windows if the leading cut already fits.
    if movable <= 3 || (exact && affordable <= 3 && search_pages.length() <= 30) {
      if movable <= 3 ||
        !first_cut_fits_strip(choices[0], before, geometry, search_pages) {
        rank_nearly_pinned(
          choices,
          before,
          geometry,
          search_pages,
          locked,
          affordable,
          cap,
          areas,
          counts,
          bounded=movable > 3,
          first_only=limit == 1,
        )
      }
    } else {
      promote_single_move(
        choices, before, geometry, search_pages, counts, affordable, cap, locked,
      )
    }
  }
  for victims in choices {
    if proven() {
      break
    }
    if stats.trials >= limit {
      stats.region_limit_hit = true
      break
    }
    let target = active.length() - victims.length()
    if target > best_pages && victims.length() != 1 {
      continue
    }
    // Do not materialize or charge a projection when the shared
    // node allowance has already been exhausted by an earlier fit.
    if exact && stats.nodes >= 240000 {
      stats.node_limit_hit = true
      break
    }
    let order = if victims.length() <= 6 {
      search_pages.filter(i => !victims.contains(i))
    } else {
      let dropped = Array::make(before.pages, false)
      for p in victims {
        dropped[p] = true
      }
      search_pages.filter(i => !dropped[i])
    }
    for p in victims {
      order.push(p)
    }
    let view = page_view(before, geometry, order)
    stats.trials += 1
    if exact {
      // For each survivor subset try all legal release masks and relative
      // position constraints. A hit at a smaller actual page count will
      // also be covered by its own survivor subset.
      let trace = SearchStats::new()
      if fit_mixed(
          view,
          ordered,
          view.placements,
          search_pages.length() - victims.length(),
          affordable,
          trace,
          pinned_ids=Some(locked),
          original_count=live.length(),
          area_cap=cap,
          short_frontier=limit <= 2,
          node_cap=@cmp.minimum(30000, 240000 - stats.nodes),
        )
        is Some(result) {
        if geometry.length() < live.length() {
          let moved : Map[String, Placement] = Map([])
          for p in result.placements {
            if !locked.contains(p.id) {
              moved[p.id] = { ..p, page: order[p.page], }
            }
          }
          let restored = live.map(p => moved.get(p.id).unwrap_or(p))
          record(
            { ..before, placements: restored, },
            Array::makei(before.pages, i => i),
            "subsets",
          )
        } else {
          record(result, order, "subsets")
        }
      }
      stats.nodes += trace.nodes
      stats.node_limit_hit = stats.node_limit_hit || trace.node_limit_hit
      stats.region_limit_hit = stats.region_limit_hit || trace.region_limit_hit
      continue
    }
    // The stable dense solver can discover extra local releases and cuts
    // beyond the selected page. Keep all original identity/budget checks.
    if victims.length() == 1 && live.length() <= 256 {
      if pack_with_report(
          before.width,
          before.height,
          sprites,
          Some(view),
          move_budget=budget,
        )
        is Ok(rep) {
        stats.nodes += rep.search_nodes
        stats.node_limit_hit = stats.node_limit_hit || rep.node_limit_hit
        stats.region_limit_hit = stats.region_limit_hit ||
          rep.region_limit_hit ||
          rep.cover_limit_hit
        record(rep.layout, order, "project")
        if proven() {
          break
        }
      }
    }
    if target > best_pages {
      continue
    }
    let (cap_moves, tie_area) = if target == best_pages {
      (best_moves, best_area)
    } else {
      (budget, 9223372036854775807L)
    }
    if evacuation_fit(
        view, target, locked, cap_moves, cap, tie_area, max_retries, stats,
      )
      is Some((plan, label)) {
      record(plan, order, label)
    }
  }
  let proof = if proven() {
    "lower_bound"
  } else if exact && !stats.node_limit_hit && !stats.region_limit_hit {
    "exhaustive"
  } else {
    "none"
  }
  if !exact && !proven() && bound.ranked.length() > 12 {
    stats.region_limit_hit = true
  }
  if best_moves > 0 && best_pages > 1 && best.length() <= 256 {
    fold_shadow(before, old, best, counts, areas, dirty, best_pages)
  }
  page_report(before, ids, old, best, bound.minimum, strategy, proof, stats)
}

///|
/// A run moved from one row to a page with one unchanged resident
/// can often still be copied as a run. Pack in source order, closing
/// holes so the upload-only path also gets a single horizontal span.
/// Don't change a coordinate vote in dense page assignment.
fn align_arrivals(
  before : Layout,
  old : Map[String, Placement],
  physical : Array[Placement],
  target : Int32,
  pages : Int32,
) -> Unit {
  let row : Array[Int32] = []
  let mut anchor = -1
  let mut width = 0
  for i, p in physical {
    if p.page != target {
      continue
    }
    let q = old[p.id]
    if q.page == target {
      anchor = i
    } else {
      if !row.is_empty() {
        let from = old[physical[row[0]].id]
        if q.page != from.page || q.y != from.y || q.h != from.h {
          return
        }
      }
      width += p.w
      row.push(i)
    }
  }
  if anchor < 0 || row.length() < 2 {
    return
  }
  let base = physical[anchor]
  let y = base.y + base.h
  if (width != base.w && width != before.width) ||
    y + physical[row[0]].h > before.height {
    return
  }
  row.sort_by((i, j) => old[physical[i].id].x - old[physical[j].id].x)
  let mut x = if width == base.w { base.x } else { 0 }
  let start = x
  for i in row {
    let p = physical[i]
    let q = old[p.id]
    if q.page < pages && (q.x == x && q.y == y) != (q.x == p.x && q.y == p.y) {
      return
    }
    x += p.w
  }
  x = start
  for i in row {
    let p = physical[i]
    physical[i] = { ..p, x, y, }
    x += p.w
  }
}

///|
/// A clean page receiving just one arrival costs an entire shadow plus a
/// copy of all residents. Fold at most one such arrival into a known
/// empty edge or corner of an already edited page. Linear in sprites and
/// pages. For a single destination, also recognize short rows that can
/// be copied together. No new fit, cut, retry or search branch.
/// Keep the dense assignment matrix identical, including coordinate ties.
fn fold_shadow(
  before : Layout,
  old : Map[String, Placement],
  physical : Array[Placement],
  counts : Array[Int32],
  areas : Array[Int32],
  dirty : Array[Bool],
  pages : Int32,
) -> Unit {
  // -1 means no arrival, -2 means several. A page losing a sprite
  // already needs a shadow even if we redirect an arrival elsewhere.
  let incoming = Array::make(before.pages, -1)
  let right = Array::make(before.pages, 0)
  let bottom = Array::make(before.pages, 0)
  let mut target = -1
  let mut moves = 0
  for i, p in physical {
    let q = old[p.id]
    if p.page != q.page || p.x != q.x || p.y != q.y {
      moves += 1
      target = if target == -1 || target == p.page { p.page } else { -2 }
      dirty[q.page] = true
      incoming[p.page] = if incoming[p.page] == -1 { i } else { -2 }
    }
    right[p.page] = @cmp.maximum(right[p.page], p.x + p.w)
    bottom[p.page] = @cmp.maximum(bottom[p.page], p.y + p.h)
  }
  if moves >= 2 && moves <= 12 && target >= 0 {
    // All arrivals are on this one page, so no single shadow can
    // be folded. A clean destination retains its old slots.
    if !dirty[target] && counts[target] == 1 {
      align_arrivals(before, old, physical, target, pages)
    }
    return
  }
  // For each potential receiver use the most expensive clean shadow
  // *other* than itself. The two largest resident areas suffice.
  let mut first = -1
  let mut second = -1
  for i, p in physical {
    if incoming[p.page] != i || dirty[p.page] || counts[p.page] == 0 {
      continue
    }
    let q = old[p.id]
    if q.page < pages && p.x == q.x && p.y == q.y {
      continue
    }
    if first < 0 || areas[p.page] > areas[physical[first].page] {
      second = first
      first = i
    } else if second < 0 || areas[p.page] > areas[physical[second].page] {
      second = i
    }
  }
  if first < 0 {
    return
  }
  let primary = physical[first]
  let prior = old[primary.id]
  let mut fallback = false
  // Keep the full-edge fast path. Reuse its scratch table for free
  // corners on edited pages when there is no such strip.
  for j, edge in right {
    if edge == 0 ||
      (!dirty[j] && incoming[j] == -1) ||
      (j == primary.page && second < 0) {
      right[j] = 0
      continue
    }
    fallback = true
    right[j] = 15
    if j == primary.page || j == prior.page {
      continue
    }
    let (x, y) = if edge + primary.w <= before.width {
      (edge, 0)
    } else if bottom[j] + primary.h <= before.height {
      (0, bottom[j])
    } else {
      continue
    }
    if prior.page < pages && x == prior.x && y == prior.y {
      continue
    }
    physical[first] = { ..primary, page: j, x, y, }
    return
  }
  if !fallback {
    return
  }
  // Bits 0..3 stand for TL/TR/BL/BR. Intersect each resident's
  // horizontal and vertical projections to remove blocked corners.
  let corners = right
  for r in physical {
    if corners[r.page] != 0 {
      let p = if r.page == primary.page { physical[second] } else { primary }
      let cols = (if r.x < p.w { 5 } else { 0 }) |
        (if r.x + r.w > before.width - p.w { 10 } else { 0 })
      let rows = (if r.y < p.h { 3 } else { 0 }) |
        (if r.y + r.h > before.height - p.h { 12 } else { 0 })
      corners[r.page] = corners[r.page] & (15 ^ (cols & rows))
    }
  }
  let mut receiver = -1
  let mut bit = 0
  for j, free in corners {
    if free == 0 {
      continue
    }
    let p = if j == primary.page { physical[second] } else { primary }
    let q = old[p.id]
    // A return to the source must still move. Exclude every alias of a
    // coordinate that would restore a dense vote, even for full spans.
    let excluded = if j == q.page || q.page < pages {
      (
        (if q.x == 0 { 5 } else { 0 }) |
        (if q.x + p.w == before.width { 10 } else { 0 })
      ) &
      (
        (if q.y == 0 { 3 } else { 0 }) |
        (if q.y + p.h == before.height { 12 } else { 0 })
      )
    } else {
      0
    }
    let available = free & (15 ^ excluded)
    if available != 0 {
      receiver = j
      bit = available.ctz()
      if j != primary.page {
        break
      }
    }
  }
  if receiver >= 0 {
    let index = if receiver == primary.page { second } else { first }
    let p = physical[index]
    // A deleted ID need not invalidate a page: another ID may inherit
    // precisely its rectangle and content. Without content keys we can
    // only rule out reuse by a count mismatch or a missing old slot.
    let x = if (bit & 1) == 0 { 0 } else { before.width - p.w }
    let y = if bit < 2 { 0 } else { before.height - p.h }
    let mut joined = 0
    let mut slot = -1
    let mut count = 0
    for i, r in physical {
      if r.page == receiver && dirty[receiver] {
        count += 1
        if slot < 0 {
          let prev = old[r.id]
          if prev.page != receiver || prev.x != r.x || prev.y != r.y {
            slot = i
          }
        }
      }
      // Compare opportunities to coalesce uploads on simultaneous edits.
      if r.page == p.page || r.page == receiver {
        let (u, v) = if r.page == p.page { (p.x, p.y) } else { (x, y) }
        if (r.x == u && r.w == p.w && (r.y + r.h == v || v + p.h == r.y)) ||
          (r.y == v && r.h == p.h && (r.x + r.w == u || u + p.w == r.x)) {
          joined += if r.page == receiver { 1 } else { -1 }
        }
      }
    }
    if joined < 0 {
      return
    }
    if slot >= 0 {
      let s = physical[slot]
      let mut matched = false
      for r in before.placements {
        if r.page == receiver {
          count -= 1
          if r.x == s.x && r.y == s.y && r.w == s.w && r.h == s.h {
            matched = true
          }
        }
      }
      if count == 0 && matched {
        return
      }
    }
    physical[index] = { ..p, page: receiver, x, y, }
  }
}

///|
/// Pairwise overlapping y projections require disjoint x projections.
/// Use each member as the shortest in such a group, and vice versa.
fn cut_projection(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  bits : Int32,
  i : Int32,
) -> (Int32, Int32) {
  let p = live[i]
  let mut width = p.w
  let mut height = p.h
  for j, q in live {
    if j == i || (bits & (1 << j)) == 0 {
      continue
    }
    if q.h >= p.h && q.h > h - p.h {
      width += q.w
    }
    if q.w >= p.w && q.w > w - p.w {
      height += q.h
    }
  }
  (width, height)
}

///|
/// Intersect the horizontal and vertical limits imposed by anchors when
/// separation on the other axis is impossible. No corners are tried.
fn cut_envelope(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  pw : Int32,
  ph : Int32,
  anchors : Int32,
) -> (Int32, Int32, Int32, Int32) {
  let mut left = 0
  let mut right = w
  let mut top = 0
  let mut bottom = h
  for _ in 0..<live.length() {
    let prev = (left, top, right, bottom)
    for j, q in live {
      if (anchors & (1 << j)) == 0 {
        continue
      }
      if ph > q.y - top && ph > bottom - q.y - q.h {
        if pw > q.x - left {
          left = @cmp.maximum(left, q.x + q.w)
        }
        if pw > right - q.x - q.w {
          right = @cmp.minimum(right, q.x)
        }
      }
      if pw > q.x - left && pw > right - q.x - q.w {
        if ph > q.y - top {
          top = @cmp.maximum(top, q.y + q.h)
        }
        if ph > bottom - q.y - q.h {
          bottom = @cmp.minimum(bottom, q.y)
        }
      }
    }
    if prev == (left, top, right, bottom) {
      break
    }
  }
  (left, top, right - left, bottom - top)
}

///|
/// If all members of a group are taller than half the page, their x
/// projections must be disjoint. Anchors that leave no vertical escape
/// exclude their entire x interval. Merge those intervals before charging
/// capacity so two stacked anchors cannot be counted twice.
fn cut_strip(
  live : Array[Placement],
  w : Int32,
  h : Int32,
  anchors : Int32,
  size : Int32,
  vertical : Bool,
  spans : Array[(Int32, Int32)],
) -> Int32 {
  spans.clear()
  let length = if vertical { h } else { w }
  for j, q in live {
    if (anchors & (1 << j)) == 0 {
      continue
    }
    let (a, b, l, r) = if vertical {
      (q.y, q.y + q.h, q.x, q.x + q.w)
    } else {
      (q.x, q.x + q.w, q.y, q.y + q.h)
    }
    if a >= size {
      continue
    }
    if length - b < size {
      spans.push((l, r))
      continue
    }
    /// Two aligned obstacles can also close a strip collectively.
    for k, p in live {
      if (anchors & (1 << k)) == 0 {
        continue
      }
      let (u, v, x, z) = if vertical {
        (p.y, p.y + p.h, p.x, p.x + p.w)
      } else {
        (p.x, p.x + p.w, p.y, p.y + p.h)
      }
      if u >= b && u - b < size && length - v < size && x < r && l < z {
        spans.push((@cmp.maximum(x, l), @cmp.minimum(z, r)))
      }
    }
  }
  // Stable insertion sort keeps the same start ordering as the generic
  // sort without a comparator call on this tiny span list.
  for i in 1..<spans.length() {
    let item = spans[i]
    let mut j = i
    while j > 0 && spans[j - 1].0 > item.0 {
      spans[j] = spans[j - 1]
      j -= 1
    }
    spans[j] = item
  }
  let mut end = 0
  let mut free = if vertical { w } else { h }
  for span in spans {
    if span.1 > end {
      free -= span.1 - @cmp.maximum(end, span.0)
      end = span.1
    }
  }
  free
}

///|
/// Lexicographic candidate order on (pages, moves, area, releases). Every
/// field fits Int32: the caller bounds this pass to six live sprites of at
/// most 16384x16384, so even with one extra release estimate the score
/// is at most 7 * 268435456 < 2^31 and
/// a field difference cannot overflow either.
fn score_cmp(
  a : (Int32, Int32, Int32, Int32),
  b : (Int32, Int32, Int32, Int32),
) -> Int32 {
  if a.0 != b.0 {
    return a.0 - b.0
  }
  if a.1 != b.1 {
    return a.1 - b.1
  }
  if a.2 != b.2 {
    return a.2 - b.2
  }
  a.3 - b.3
}

///|
/// Estimate the cost of the already generated cuts, without projecting a
/// page, trying a release mask or packing anything. The caller bounds this
/// pass to six live sprites and at most 62 cuts. Masks below index sprites,
/// not physical pages (physical IDs can be sparse).
///
/// All tables are request-local and exact: mask counts, mask areas and
/// cheapest fixed area come from mask lookups, crowded flags are memoized, and every area stays in Int32 because six sprites
/// of at most 16384x16384 sum below 2^31. Int64 appears only at the `cap`
/// boundary. With `first_only`, only the stable minimum first element is
/// placed at index zero — the only cut a one-trial budget can reach —
/// instead of sorting and rewriting the whole list.
fn sort_victims_with_geometry(
  sets : Array[Array[Int32]],
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
  locked : Map[String, Bool],
  budget : Int32,
  cap : Int64,
  first_only~ : Bool = false,
) -> Unit {
  let count = sets.length()
  if count == 0 {
    return
  }
  let w = before.width
  let h = before.height
  let page_area = w * h
  let pixel_limit = @cmp.minimum(cap, 2147483647L).to_int()
  let live_count = live.length()
  let all = (1 << live_count) - 1
  let slots = 1 << live_count
  let mut pins = 0
  let homes = Array::make(active.length(), 0)
  let costs = Array::make(live_count, 0)
  for i, p in live {
    costs[i] = p.w * p.h
  }
  // A stationary anchor rules out a sprite if none of the four
  // separating directions leaves a wide or tall enough strip.
  let blocked = Array::make(live_count, 0)
  for i, p in live {
    if locked.contains(p.id) {
      pins = pins | (1 << i)
    }
    for j, page in active {
      if page == p.page {
        homes[j] = homes[j] | (1 << i)
      }
    }
    for j, q in live {
      if i != j &&
        p.w > q.x &&
        p.w > w - q.x - q.w &&
        p.h > q.y &&
        p.h > h - q.y - q.h {
        blocked[i] = blocked[i] | (1 << j)
      }
    }
  }
  // Request-local tables: sprites, area and cheapest single area per mask.
  let mask_count = Array::make(slots, 0)
  let mask_area = Array::make(slots, 0)
  let min_cost = Array::make(slots, page_area)
  // Each nonempty mask is populated once, by adding its highest bit.
  for i, c in costs {
    let bit = 1 << i
    for prior in 0..<bit {
      let mask = prior + bit
      mask_count[mask] = mask_count[prior] + 1
      mask_area[mask] = mask_area[prior] + c
      min_cost[mask] = @cmp.minimum(min_cost[prior], c)
    }
  }
  let crowd_cache = Array::make(slots, -1)
  fn crowded(bits : Int32) -> Bool {
    let cached = crowd_cache[bits]
    if cached >= 0 {
      return cached == 1
    }
    let mut result = mask_area[bits] > page_area
    if !result {
      for i in 0..<live_count {
        if (bits & (1 << i)) == 0 {
          continue
        }
        if (blocked[i] & pins & bits) != 0 {
          result = true
          break
        }
        let (width, height) = cut_projection(live, w, h, bits, i)
        if width > w || height > h {
          result = true
          break
        }
      }
    }
    if !result && mask_count[bits] >= 4 {
      result = cut_overfull(live, w, h, bits)
    }
    crowd_cache[bits] = if result { 1 } else { 0 }
    result
  }
  fn envelope(i : Int32, anchors : Int32) -> (Int32, Int32, Int32, Int32) {
    if anchors == 0 {
      return (0, 0, w, h)
    }
    let p = live[i]
    cut_envelope(live, w, h, p.w, p.h, anchors)
  }
  let strip_spans : Array[(Int32, Int32)] = []
  // With just two survivors, all sprites incompatible with i must be
  // together on the opposite page. Anything that cannot join that group
  // has to stay on i's side. Pins on a given page are inseparable.
  let opposite_sides : Array[(Int32, Int32)] = []
  let min_target = active.length() - sets[0].length()
  let mut floor = if min_target == 1 && crowded(all) { 2 } else { 1 }
  // A clique of incompatible sprites needs one survivor per member.
  // Include the actual position of a locked anchor. At most six sprites
  // enter this ranking estimate, which cannot confer a public proof.
  if min_target >= 3 && min_target < live_count {
    let conflict = Array::make(live_count, 0)
    for i, p in live {
      for j in 0..<i {
        let q = live[j]
        if (p.w + q.w > w && p.h + q.h > h) ||
          (blocked[i] & pins & (1 << j)) != 0 ||
          (blocked[j] & pins & (1 << i)) != 0 {
          conflict[i] = conflict[i] | (1 << j)
          conflict[j] = conflict[j] | (1 << i)
        }
      }
    }
    fn grow_clique(size : Int32, candidates : Int32) -> Unit {
      let mut left = candidates
      while size + left.popcnt() > @cmp.maximum(floor, min_target) {
        let i = left.ctz()
        left = left & (left - 1)
        floor = @cmp.maximum(floor, size + 1)
        grow_clique(size + 1, left & conflict[i])
      }
    }
    grow_clique(0, all)
  }
  let mut single_moves = 0
  let mut pair_moves = 0
  // No two-page split can affect an atlas whose cheapest target is larger.
  // The original first cut is fixed while this pass runs, so the condition
  // is loop-invariant and checked once.
  if min_target <= 2 {
    for i, p in live {
      single_moves = single_moves | blocked[i]
      if active.length() == 2 {
        continue
      }
      let mut other = 0
      for j, q in live {
        if i != j &&
          (
            (q.w > w - p.w && q.h > h - p.h) ||
            (pins & blocked[i] & (1 << j)) != 0 ||
            (pins & blocked[j] & (1 << i)) != 0
          ) {
          other = other | (1 << j)
        }
      }
      if other == 0 {
        continue
      }
      let mut same = 1 << i
      for home in homes {
        if (home & pins & other) != 0 {
          other = other | (home & pins)
        }
      }
      if crowded(other) {
        floor = 3
        break
      }
      for j in 0..<live_count {
        let bit = 1 << j
        if (bit & other) != 0 {
          continue
        }
        let mut group = bit
        if (bit & pins) != 0 {
          for home in homes {
            if (home & bit) != 0 {
              group = home & pins
            }
          }
        }
        if crowded(other | group) {
          same = same | group
        }
      }
      if crowded(same) {
        floor = 3
        break
      }
      for j in 0..<live_count {
        let bit = 1 << j
        if (same & bit) != 0 {
          pair_moves = pair_moves | (blocked[j] & same)
        }
        if (other & bit) != 0 {
          pair_moves = pair_moves | (blocked[j] & other)
        }
      }
      opposite_sides.push((same, other))
    }
  }
  fn tight(i : Int32, anchors : Int32, home : Int32) -> Bool {
    if (home & (1 << i)) == 0 && (anchors & (anchors - 1)) == 0 {
      // Any individual blocker is already included in the release cost.
      return false
    }
    let p = live[i]
    let (left, top, width, height) = envelope(i, anchors)
    if width < p.w || height < p.h {
      return true
    }
    // A forced relocation cannot end at the same physical position.
    width == p.w &&
    height == p.h &&
    left == p.x &&
    top == p.y &&
    (home & (1 << i)) != 0
  }
  // A short member can also be part of a disjoint projection group
  // if each of its companions is too tall to stack with it (or vice versa).
  fn competing(bits : Int32, anchors : Int32) -> Bool {
    if (bits & (bits - 1)) == 0 {
      return false
    }
    for i, p in live {
      if (bits & (1 << i)) == 0 {
        continue
      }
      // Two forced arrivals need at least one separating direction
      // within their respective envelopes, even if their total area fits.
      let (x, y, dx, dy) = envelope(i, anchors)
      for j in 0..<i {
        if (bits & (1 << j)) == 0 {
          continue
        }
        let q = live[j]
        let (u, v, du, dv) = envelope(j, anchors)
        if p.w + q.w > @cmp.maximum(x + dx - u, u + du - x) &&
          p.h + q.h > @cmp.maximum(y + dy - v, v + dv - y) {
          return true
        }
      }
      let (width, height) = cut_projection(live, w, h, bits, i)
      if (
          width > p.w &&
          width > cut_strip(live, w, h, anchors, p.h, true, strip_spans)
        ) ||
        (
          height > p.h &&
          height > cut_strip(live, w, h, anchors, p.w, false, strip_spans)
        ) {
        return true
      }
    }
    false
  }
  let allowed = Array::make(active.length(), 0)
  let forced = Array::make(active.length(), 0)
  fn head(items : Array[Int32]) -> (Int32, Int32, Int32, Int32, Int32) {
    let pages = active.length() - items.length()
    let mut away = 0
    for s, home in homes {
      if items.contains(active[s]) {
        away = away | home
      }
    }
    let must = away |
      (if pages == 1 {
        single_moves
      } else if pages == 2 {
        pair_moves
      } else {
        0
      })
    (pages, away, must, mask_count[must], mask_area[must])
  }
  // Keys: target pages (penalize unlikely cuts), estimated relocations,
  // estimated area, then the number of non-mandatory releases. Every area
  // stays in Int32: at most six live sprites are scored here, so a total
  // including a surcharge is at most 7 * 16384 * 16384 < 2^31.
  fn finish(
    pages : Int32,
    away : Int32,
    must : Int32,
    m : Int32,
    area : Int32,
  ) -> (Int32, Int32, Int32, Int32) {
    let fixed = all ^ must
    if pages < floor || (must & pins) != 0 || m > budget || area > pixel_limit {
      return (pages + active.length(), m, area, 0)
    }
    // Additional releases can be shared by several arrivals. Take the
    // largest individual requirement, never sum it across arrivals.
    let mut extra_moves = 0
    let mut extra_area = 0
    if pages == 2 {
      // A surviving page cannot keep both sides of a forced split.
      for sides in opposite_sides {
        let mut n = 0
        let mut add = 0
        for home in homes {
          let a = home & fixed & sides.0
          let b = home & fixed & sides.1
          if a != 0 && b != 0 {
            let an = mask_count[a]
            let aa = mask_area[a]
            let bn = mask_count[b]
            let ba = mask_area[b]
            if an < bn || (an == bn && aa <= ba) {
              n += an
              add += aa
            } else {
              n += bn
              add += ba
            }
          }
        }
        if n > extra_moves || (n == extra_moves && add > extra_area) {
          extra_moves = n
          extra_area = add
        }
      }
    }
    // One arrival and one stationary sprite need just one separating strip.
    // This is the exact zero-extra key whenever any such receiver exists.
    if m == 1 && extra_moves == 0 {
      let i = must.ctz()
      for home in homes {
        if (home & away) == 0 &&
          (home & (home - 1)) == 0 &&
          (blocked[i] & home) == 0 {
          return (pages, m, area, 0)
        }
      }
    }
    // Only the original anchors are consulted. No receiver, coordinate or
    // release combination is selected here.
    for s in 0..<active.length() {
      allowed[s] = 0
      forced[s] = 0
    }
    let cheap = min_cost[fixed]
    for i in 0..<live_count {
      if (must & (1 << i)) == 0 {
        continue
      }
      let mut best_moves = live_count + 1
      let mut best_area = 0
      let mut free = 0
      let mut dest = 0
      for s, home in homes {
        if (home & away) != 0 {
          continue
        }
        let anchors = fixed & home
        let obstacles = blocked[i] & anchors
        if (obstacles & pins) != 0 {
          continue
        }
        let mut pen_moves = mask_count[obstacles]
        let mut pen_area = mask_area[obstacles]
        if tight(i, anchors ^ obstacles, home) {
          pen_moves += 1
          pen_area += cheap
        }
        if pen_moves == 0 {
          allowed[s] = allowed[s] | (1 << i)
          free += 1
          dest = s
        }
        if pen_moves < best_moves ||
          (pen_moves == best_moves && pen_area < best_area) {
          best_moves = pen_moves
          best_area = pen_area
        }
      }
      if free == 1 {
        forced[dest] = forced[dest] | (1 << i)
      }
      if best_moves > extra_moves ||
        (best_moves == extra_moves && best_area > extra_area) {
        extra_moves = best_moves
        extra_area = best_area
      }
    }
    for s, bits in forced {
      if bits != 0 &&
        (
          crowded(bits | (homes[s] & fixed)) ||
          competing(bits, homes[s] & fixed)
        ) {
        if 1 > extra_moves || (1 == extra_moves && cheap > extra_area) {
          extra_moves = 1
          extra_area = cheap
        }
      }
    }
    // All arrivals need enough collective area on the pages that can
    // receive at least one. Count a blocked page only after a release.
    if extra_moves == 0 {
      let mut space = 0
      let mut width = 0
      let mut height = 0
      let mut min_h = h
      let mut min_w = w
      for i, p in live {
        if (must & (1 << i)) == 0 {
          continue
        }
        if p.h > h / 2 {
          width -= p.w
          min_h = @cmp.minimum(min_h, p.h)
        }
        if p.w > w / 2 {
          height -= p.h
          min_w = @cmp.minimum(min_w, p.w)
        }
      }
      for s, home in homes {
        if allowed[s] == 0 {
          continue
        }
        let anchors = home & fixed
        let mut tall = false
        let mut wide = false
        let mut mw = w
        let mut mh = h
        for i, p in live {
          if (allowed[s] & (1 << i)) == 0 {
            continue
          }
          if forced[s] != 0 && crowded(anchors | forced[s] | (1 << i)) {
            continue
          }
          mw = @cmp.minimum(mw, p.w)
          mh = @cmp.minimum(mh, p.h)
          tall = tall || p.h > h / 2
          wide = wide || p.w > w / 2
        }
        // Even the smallest possible arrival is confined to this box.
        let (_, _, dx, dy) = cut_envelope(live, w, h, mw, mh, anchors)
        let usable = @cmp.maximum(0, dx) * @cmp.maximum(0, dy)
        space += @cmp.minimum(usable, page_area - mask_area[anchors])
        if tall {
          width += cut_strip(live, w, h, anchors, min_h, true, strip_spans)
        }
        if wide {
          height += cut_strip(live, w, h, anchors, min_w, false, strip_spans)
        }
      }
      if area > space || width < 0 || height < 0 {
        extra_moves = 1
        extra_area = cheap
      }
    }
    // With a spare move, two small releases may be cheaper in pixels than
    // the single cheapest-by-count release.
    let total_moves = m + extra_moves
    let possible = total_moves < budget ||
      (total_moves == budget && extra_area <= pixel_limit - area)
    (
      if possible {
        pages
      } else {
        pages + active.length()
      },
      total_moves,
      area + extra_area,
      total_moves - mask_count[away],
    )
  }
  // Preserve the original deterministic order on ties.
  if first_only {
    // A one-trial budget reaches only the first candidate: select the same
    // stable minimum the full sort would place first, skipping the
    // expensive tail when the cheap lower bound cannot beat the incumbent.
    let (fp, fa, fm, fmo, far) = head(sets[0])
    let first = finish(fp, fa, fm, fmo, far)
    let mut best = first
    let mut best_idx = 0
    for idx in 1..<count {
      let (pages, away, must, m, area) = head(sets[idx])
      if score_cmp((pages, m, area, 0), best) >= 0 {
        continue
      }
      let score = finish(pages, away, must, m, area)
      if score_cmp(score, best) < 0 {
        best = score
        best_idx = idx
      }
    }
    if first.0 == best.0 && first.1 == best.1 && first.3 > 0 && best.3 > 0 {
      return
    }
    if best_idx != 0 {
      let swap = sets[0]
      sets[0] = sets[best_idx]
      sets[best_idx] = swap
    }
    return
  }
  let scores : Array[(Int32, Int32, Int32, Int32)] = Array::make(
    count,
    (0, 0, 0, 0),
  )
  for idx, items in sets {
    let (pages, away, must, m, area) = head(items)
    scores[idx] = finish(pages, away, must, m, area)
  }
  let order = Array::makei(count, i => i)
  order.sort_by((a, b) => {
    let diff = score_cmp(scores[a], scores[b])
    if diff != 0 {
      diff
    } else {
      a - b
    }
  })
  // If both cuts require estimated releases, a lower estimate of
  // *area alone* is weak evidence. Keep the first cut in that case.
  let first = scores[0]
  let best = scores[order[0]]
  if first.0 == best.0 && first.1 == best.1 && first.3 > 0 && best.3 > 0 {
    return
  }
  let original = sets.copy()
  for i, j in order {
    sets[i] = original[j]
  }
}
