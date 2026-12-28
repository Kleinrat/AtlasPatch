///|
/// The first (fewest occupants, least area) victims provide a lower bound
/// on relocations at a given page count. A separate area ordering bounds
/// how many victims the pixel budget can afford, even with mixed sizes.
priv struct PageBound {
  minimum : Int32
  moves : Int32
  area : Int64
  ranked : Array[Int32]
  grid : Bool
  blocker : String
}

///|
fn reclaim_bound(
  before : Layout,
  live : Array[Placement],
  active : Array[Int32],
  counts : Array[Int32],
  areas : Array[Int32],
  pinned : Map[String, Bool],
  budget : Int32,
  cap : Int64,
) -> PageBound {
  let w = before.width
  let h = before.height
  let w0 = live[0].w
  let h0 = live[0].h
  let half_w = w / 2
  let half_h = h / 2
  let page_area = w * h
  // The layout is validated before this runs: width, height <= 16384, so
  // page_area <= 2^28, every placement fits its page (sprite area <=
  // page_area <= 2^28), and sprites on one page are disjoint (their area
  // sums stay within page_area). Page counts are therefore kept as an
  // exact Int32 quotient and remainder instead of Int64 sums and divisions:
  // a term <= divisor added to a remainder below the divisor stays below
  // 2^29, and ceil(total / divisor) is quotient plus one when the
  // remainder is nonzero. Each page holds at most page_area owned pixels,
  // so every partial count stays at most the active page count (<= 65536)
  // and cannot overflow Int32.
  let mut pix_q = 0
  let mut pix_r = 0
  let mut wide_q = 0
  let mut wide_r = 0
  let mut tall_q = 0
  let mut tall_r = 0
  let mut large = 0
  let mut grid = true
  let pinned_pages : Array[Int32] = []
  for p in live {
    if pinned.contains(p.id) {
      pinned_pages.push(p.page)
    }
    pix_r += p.w * p.h
    if pix_r >= page_area {
      pix_r -= page_area
      pix_q += 1
    }
    if p.w > half_w {
      wide_r += p.h
      if wide_r >= h {
        wide_r -= h
        wide_q += 1
      }
      if p.h > half_h {
        large += 1
      }
    }
    if p.h > half_h {
      tall_r += p.w
      if tall_r >= w {
        tall_r -= w
        tall_q += 1
      }
    }
    if p.w != w0 || p.h != h0 || p.x % p.w != 0 || p.y % p.h != 0 {
      grid = false
    }
  }
  // Wide sprites cannot have intersecting y ranges; likewise tall sprites
  // have disjoint x ranges. The spread across old pages is irrelevant.
  let floor = if grid {
    let capacity = w / w0 * (h / h0)
    let n = live.length()
    n / capacity + (if n % capacity != 0 { 1 } else { 0 })
  } else {
    let pages_pixels = pix_q + (if pix_r > 0 { 1 } else { 0 })
    let pages_wide = wide_q + (if wide_r > 0 { 1 } else { 0 })
    let pages_tall = tall_q + (if tall_r > 0 { 1 } else { 0 })
    @cmp.maximum(
      @cmp.maximum(pages_pixels, large),
      @cmp.maximum(pages_wide, pages_tall),
    )
  }
  // A page can retire only if its full mandatory set fits BOTH budgets.
  // The independent minima can refer to different victims. One pass keeps
  // the candidate order and records both blocker flags; `areas` are at
  // most page_area <= 2^28, so the cap test uses a clamped Int32 limit
  // (cap >= 2^31 - 1 always admits every area).
  let cap32 = if cap >= 2147483647L { 2147483647 } else { cap.to_int() }
  let candidates : Array[Int32] = []
  let ranked : Array[Int32] = []
  let area_values : Array[Int32] = []
  let mut any_move = false
  let mut any_area = false
  let flags = if pinned_pages.length() > 8 {
    let page_flags = Array::make(before.pages, false)
    for page in pinned_pages {
      page_flags[page] = true
    }
    Some(page_flags)
  } else {
    None
  }
  for i in active {
    let blocked = match flags {
      Some(page_flags) => page_flags[i]
      None => pinned_pages.contains(i)
    }
    if blocked {
      continue
    }
    candidates.push(i)
    let fits_move = counts[i] <= budget
    let fits_area = areas[i] <= cap32
    if fits_move {
      any_move = true
    }
    if fits_area {
      any_area = true
    }
    if fits_move && fits_area {
      ranked.push(i)
      area_values.push(areas[i])
    }
  }
  let blocker = if floor == active.length() {
    "capacity"
  } else if candidates.is_empty() {
    "pinned"
  } else if !any_move {
    "move_budget"
  } else if !any_area {
    "max_moved_area"
  } else if ranked.is_empty() {
    "joint_budget"
  } else {
    ""
  }
  ranked.sort_by((a, b) => {
    if counts[a] != counts[b] {
      counts[a] - counts[b]
    } else if areas[a] != areas[b] {
      areas[a] - areas[b]
    } else {
      b - a
    }
  })
  // Only the ascending multiset of ranked areas is needed for the prefix
  // sum, so collect the values directly and sort them natively instead of
  // copying page indices and sorting through an indirection.
  area_values.sort()
  let mut k = 0
  let mut moves = 0
  let mut area = 0L
  let mut least_area = 0L
  // When cap fits Int32, the running minimum-area sum is tracked in Int32
  // and checked with `next > cap_i32 - least_i32`, which stays
  // nonnegative and overflow-free under the invariant least_i32 <=
  // cap_i32 (cap >= 0 is validated by the caller). Larger caps keep the
  // exact Int64 sum.
  let cap_small = cap < 2147483648L
  let cap_i32 = if cap_small { cap.to_int() } else { 0 }
  let mut least_i32 = 0
  while k < ranked.length() && active.length() - k > floor {
    let q = ranked[k]
    let next = area_values[k]
    if counts[q] > budget - moves {
      break
    }
    if cap_small {
      if next > cap_i32 - least_i32 {
        break
      }
      least_i32 += next
    } else {
      least_area += next.to_int64()
      if least_area > cap {
        break
      }
    }
    moves += counts[q]
    area += areas[q].to_int64()
    k += 1
  }
  { minimum: active.length() - k, moves, area, ranked, grid, blocker, }
}

///|
/// Re-index a private view. Neither the input layout nor its page table is
/// mutated, and all relocation comparisons below use the original index.
fn page_view(
  before : Layout,
  live : Array[Placement],
  order : Array[Int32],
) -> Layout {
  let index = Array::make(before.pages, 0)
  for i, p in order {
    index[p] = i
  }
  {
    ..before,
    pages: order.length(),
    placements: live.map(p => { ..p, page: index[p.page], }),
  }
}

///|
/// Return a compact layout for a subset of an existing atlas. Physical
/// page IDs, sprite IDs and x/y determine whether a sprite actually moved.
/// Pinned IDs cannot change physical page or origin. Logical indices may
/// change even with zero moves. Publish layout and page_ids together.
pub fn reclaim_pages(
  before : Layout,
  page_ids : Array[Int32],
  keep : Array[String],
  move_budget~ : Int32 = 0,
  max_moved_area~ : Int64 = 9223372036854775807L,
  pinned~ : Array[String] = [],
  max_trials~ : Int32 = 128,
  max_retries~ : Int32 = 8192,
) -> Result[PagePlan, String] {
  let old = match validated_placements(before) {
    Ok(by_id) => by_id
    Err(e) => return Err(e)
  }
  if checked_page_ids(before.pages, page_ids) is Err(e) {
    return Err(e)
  }
  if move_budget < 0 ||
    max_moved_area < 0L ||
    max_trials < 0 ||
    max_trials > 1024 ||
    max_retries < 0 ||
    max_retries > 65536 {
    return Err(
      "nonnegative move and area limits with 0..1024 page trials and 0..65536 retries required",
    )
  }
  let wanted : Map[String, Bool] = Map([], capacity=keep.length())
  for id in keep {
    if wanted.contains(id) {
      return Err("duplicate retained sprite")
    }
    wanted[id] = true
  }
  let locks : Map[String, Bool] = Map([], capacity=pinned.length())
  for id in pinned {
    if !wanted.contains(id) || locks.contains(id) {
      return Err("pinned IDs must be distinct retained sprites")
    }
    locks[id] = true
  }
  let counts = Array::make(before.pages, 0)
  let areas = Array::make(before.pages, 0)
  let dirty = Array::make(before.pages, false)
  let live : Array[Placement] = []
  for p in before.placements {
    if wanted.contains(p.id) {
      live.push(p)
      counts[p.page] += 1
      areas[p.page] += p.w * p.h
    } else {
      old.remove(p.id)
      dirty[p.page] = true
    }
  }
  if live.length() != keep.length() {
    return Err("unknown retained sprite")
  }
  let active = []
  for page, n in counts {
    if n > 0 {
      active.push(page)
    }
  }
  live.sort_by((a, b) => a.id.lexical_compare(b.id))
  let stats = SearchStats::new()
  if active.length() <= 1 {
    return Ok(
      page_report(
        before,
        page_ids,
        old,
        live,
        active.length(),
        "stable",
        "lower_bound",
        stats,
        blocker=if active.is_empty() { "empty" } else { "single_page" },
      ),
    )
  }
  let bound = reclaim_bound(
    before, live, active, counts, areas, locks, move_budget, max_moved_area,
  )
  if bound.minimum == active.length() {
    return Ok(
      page_report(
        before,
        page_ids,
        old,
        live,
        bound.minimum,
        "stable",
        "lower_bound",
        stats,
        blocker=bound.blocker,
      ),
    )
  }
  if bound.grid {
    // Equal cells have interchangeable holes. Remove the cheapest whole
    // pages. Prefer holes on pages that already need a new texture.
    let cut = active.length() - bound.minimum
    let drop = Array::make(before.pages, false)
    for i in 0..<cut {
      drop[bound.ranked[i]] = true
    }
    let order = active.filter(i => !drop[i])
    order.sort_by((a, b) => {
      if dirty[a] != dirty[b] {
        if dirty[a] {
          -1
        } else {
          1
        }
      } else if counts[a] != counts[b] {
        counts[a] - counts[b]
      } else {
        a - b
      }
    })
    for i in 0..<cut {
      order.push(bound.ranked[i])
    }
    let view = page_view(before, live, order)
    let result = compact_grid(view, bound.minimum).unwrap()
    let physical = result.placements.map(p => { ..p, page: order[p.page], })
    return Ok(
      page_report(
        before,
        page_ids,
        old,
        physical,
        bound.minimum,
        "grid",
        "grid",
        stats,
      ),
    )
  }
  Ok(
    reclaim_mixed(
      before, page_ids, live, active, old, counts, areas, bound, locks, dirty, move_budget,
      max_moved_area, max_trials, max_retries, stats,
    ),
  )
}
