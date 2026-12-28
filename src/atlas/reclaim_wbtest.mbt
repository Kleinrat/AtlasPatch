///|
fn page_case(counts : Array[Int32]) -> Layout {
  let placements : Array[Placement] = []
  for page, n in counts {
    for i in 0..<n {
      placements.push({
        id: (page * 36 + i).to_string(),
        page,
        x: i % 6 * 16,
        y: i / 6 * 16,
        w: 16,
        h: 16,
      })
    }
  }
  { width: 96, height: 96, pages: counts.length(), placements, }
}

///|
test "a sparse first page can retire without relocating the full middle page" {
  let before = page_case([3, 36, 16])
  let ids = [17, 411, 82]
  let keep = before.placements.map(p => p.id)
  let report = reclaim_pages(before, ids, keep, move_budget=3).unwrap()
  assert_eq(report.layout.pages, 2)
  assert_eq(report.moves, 3)
  assert_eq(report.moved_area, 768L)
  assert_eq(report.page_ids, [82, 411])
  assert_eq(report.retired_ids, [17])
  assert_eq(report.moved, ["0", "1", "2"])
  assert_eq(report.logical_changes, 19)
  assert_eq(report.invalidated.length(), 19)
  assert_eq(report.saved_bytes, 36864L)
  assert_eq(report.staging_upper_bytes, 36864L)
  assert_true(report.optimal && report.exact_numbering)
  assert_true(validate_layout(report.layout) is Ok(_))
  let limited = reclaim_pages(
    before,
    ids,
    keep,
    move_budget=100,
    max_moved_area=767L,
  ).unwrap()
  assert_eq(limited.layout.pages, 3)
  assert_eq(limited.moves, 0)
  assert_eq(limited.logical_changes, 0)
  let pinned = reclaim_pages(before, ids, keep, move_budget=16, pinned=["0"]).unwrap()
  assert_eq(pinned.moves, 16)
  assert_eq(pinned.page_ids, [17, 411])
  assert_eq(ids, [17, 411, 82])
  assert_eq(before.placements[0].page, 0)
}

///|
test "pinned survivors can keep a physical reference while logical pages change" {
  let old = page_case([1, 1, 35, 35])
  let ids = [100, 101, 102, 103]
  let keep = old.placements.map(p => p.id)
  let p = reclaim_pages(old, ids, keep, move_budget=2).unwrap()
  assert_eq(p.layout.pages, 2)
  assert_eq(p.retired_ids, [100, 101])
  assert_eq(p.moved, ["0", "36"])
  assert_eq(p.logical_changes, 72)
  let q = reclaim_pages(old, ids, keep, move_budget=2, pinned=["0"]).unwrap()
  assert_eq(q.layout.pages, 3)
  assert_eq(q.moved, ["36"])
  assert_eq(q.page_ids[0], 100)
  assert_true(q.optimal)
  let kept = reclaim_pages(p.layout, p.page_ids, keep, move_budget=2).unwrap()
  assert_eq(kept.logical_changes, 0)
  assert_eq(kept.staging_upper_bytes, 0L)
  assert_eq(kept.saved_bytes, 0L)
}

///|
test "sparse and empty tables never allocate in proportion to the pixel area" {
  let old : Layout = {
    width: 16384,
    height: 16384,
    pages: 65536,
    placements: [{ id: "top", page: 65535, x: 0, y: 0, w: 1, h: 1, }],
  }
  let ids = Array::makei(65536, i => 2147483647 - i)
  let p = reclaim_pages(old, ids, ["top"]).unwrap()
  assert_eq(p.page_ids, [2147418112])
  assert_eq(p.moves, 0)
  assert_eq(p.logical_changes, 1)
  assert_eq(p.staging_upper_bytes, 0L)
  assert_eq(p.saved_bytes, 65535L * 1073741824L)
  let empty = reclaim_pages(old, ids, []).unwrap()
  assert_eq(empty.page_ids, [])
  assert_eq(empty.layout.pages, 0)
  assert_eq(empty.saved_bytes, 70368744177664L)
  assert_true(reclaim_pages(empty.layout, [], []) is Ok(_))
}

///|
test "reject invalid physical IDs, malformed subsets and stale pins" {
  let b = page_case([1, 1])
  for ids in [[1], [1, 1], [-1, 2], [1, 2, 3]] {
    assert_true(reclaim_pages(b, ids, []) is Err(_))
  }
  for keep in [["0", "0"], ["0", "missing"], [""]] {
    assert_true(reclaim_pages(b, [1, 2], keep) is Err(_))
  }
  for pinned in [["0", "0"], ["36"]] {
    assert_true(reclaim_pages(b, [1, 2], ["0"], pinned~) is Err(_))
  }
  assert_true(reclaim_pages(b, [1, 2], [], move_budget=-1) is Err(_))
  assert_true(reclaim_pages(b, [1, 2], [], max_moved_area=-1L) is Err(_))
  assert_true(reclaim_pages(b, [1, 2], [], max_trials=1025) is Err(_))
}

///|
test "pinned mixed layouts honor the work cap and pixel limit" {
  let b : Layout = {
    width: 5,
    height: 4,
    pages: 3,
    placements: [
      { id: "a", page: 0, x: 1, y: 0, w: 1, h: 4, },
      { id: "b", page: 1, x: 0, y: 0, w: 3, h: 4, },
      { id: "c", page: 2, x: 2, y: 0, w: 3, h: 4, },
    ],
  }
  let ids = [41, 200, 43]
  let keep = ["b", "c", "a"]
  let cut = reclaim_pages(b, ids, keep, move_budget=2, max_trials=0).unwrap()
  assert_true(cut.limit_hit && !cut.optimal && cut.layout.pages == 3)
  let full = reclaim_pages(b, ids, keep, move_budget=1, max_moved_area=4L).unwrap()
  assert_eq(full.moves, 1)
  assert_eq(full.layout.pages, 2)
  assert_eq(full.moved, ["a"])
  assert_eq(full.moved_area, 4L)
  assert_true(full.optimal)
  let too_small = reclaim_pages(
    b,
    ids,
    keep,
    move_budget=3,
    pinned=["a"],
    max_moved_area=11L,
  ).unwrap()
  assert_true(too_small.optimal && too_small.layout.pages == 3)
}

///|
test "weighted dense assignment maximizes saved coordinates after real moves" {
  // Each survivor keeps its x and y. Four map to physical 0, six map to 1.
  // A local preference for slot 0 on the first page would save only 3.
  let prior : Map[String, Placement] = Map([])
  let input : Array[Placement] = []
  for i in 0..<10 {
    let p : Placement = {
      id: i.to_string(),
      x: i,
      y: 0,
      w: 1,
      h: 1,
      page: if i == 3 {
        1
      } else {
        0
      },
    }
    prior[p.id] = p
    input.push({ ..p, page: if i < 4 { 0 } else { 1 }, })
  }
  assert_eq(dense_indices([0, 1], input, prior, 2), ([1, 0], true))
}

///|
test "a cheaper illegal local release must not crowd out a legal one" {
  let b : Layout = {
    width: 4,
    height: 4,
    pages: 3,
    placements: [
      { id: "H0", page: 0, x: 1, y: 2, w: 3, h: 1, },
      { id: "H1", page: 2, x: 1, y: 1, w: 3, h: 2, },
      { id: "H10", page: 0, x: 1, y: 1, w: 1, h: 1, },
      { id: "H11", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "H3", page: 1, x: 1, y: 3, w: 1, h: 1, },
      { id: "H4", page: 1, x: 0, y: 1, w: 1, h: 1, },
      { id: "H6", page: 1, x: 2, y: 0, w: 1, h: 1, },
      { id: "H7", page: 1, x: 2, y: 3, w: 1, h: 1, },
      { id: "H8", page: 1, x: 1, y: 2, w: 1, h: 1, },
      { id: "H9", page: 1, x: 1, y: 0, w: 1, h: 1, },
    ],
  }
  let keep = b.placements.map(p => p.id)
  for pins in [["H8"], ["H8", "H3"]] {
    let result = reclaim_pages(
      b,
      [0, 1, 2],
      keep,
      move_budget=2,
      pinned=pins,
      max_moved_area=7L,
    ).unwrap()
    assert_true(result.optimal)
    assert_eq(result.layout.pages, 2)
    assert_eq(result.moves, 2)
    assert_eq(result.moved_area, 7L)
    assert_eq(result.moved, ["H1", "H10"])
    let short = reclaim_pages(
      b,
      [0, 1, 2],
      keep,
      move_budget=2,
      pinned=pins,
      max_moved_area=6L,
    ).unwrap()
    assert_eq(short.layout.pages, 3)
    assert_true(short.optimal)
  }
}

///|
test "report the binding constraint even when two separate minima would fit" {
  let b : Layout = {
    width: 8,
    height: 8,
    pages: 2,
    placements: [
      { id: "large", page: 0, x: 1, y: 0, w: 4, h: 5, },
      { id: "s", page: 1, x: 0, y: 0, w: 1, h: 1, },
      { id: "t", page: 1, x: 1, y: 1, w: 1, h: 1, },
    ],
  }
  let keep = ["s", "t", "large"]
  let r = reclaim_pages(b, [5, 99], keep, move_budget=1, max_moved_area=2L).unwrap()
  assert_eq(r.status, "joint_budget")
  assert_true(r.optimal && r.trials == 0)
  assert_eq(
    reclaim_pages(b, [5, 99], keep, move_budget=2, pinned=["s", "large"]).unwrap().status,
    "pinned",
  )
  assert_eq(
    reclaim_pages(b, [5, 99], keep, move_budget=2, max_moved_area=1L).unwrap().status,
    "max_moved_area",
  )
  assert_eq(reclaim_pages(b, [5, 99], keep).unwrap().status, "move_budget")
  assert_eq(
    reclaim_pages(b, [5, 99], keep, move_budget=2, max_retries=0).unwrap().status,
    "reclaimed",
  )
  assert_true(reclaim_pages(b, [5, 99], keep, max_retries=-1) is Err(_))
  assert_true(reclaim_pages(b, [5, 99], keep, max_retries=65537) is Err(_))
}

///|
test "the first cut tries a reachable floor even with twelve sparse pages" {
  let b : Layout = {
    width: 24,
    height: 16,
    pages: 12,
    placements: Array::makei(12, i => {
      id: i.to_string(),
      page: i,
      x: 1,
      y: 0,
      w: 1 + i % 2,
      h: 1,
    }),
  }
  let ids = Array::makei(12, i => 2 * i)
  let r = reclaim_pages(
    b,
    ids,
    b.placements.map(p => p.id),
    move_budget=11,
    max_trials=1,
  ).unwrap()
  assert_eq(r.layout.pages, 1)
  assert_eq(r.moves, 11)
  assert_eq(r.moved_area, 16L)
  assert_true(r.optimal && r.trials == 1)
}

///|
test "coincident light and sparse cuts charge the page budget only once" {
  let b : Layout = {
    width: 10,
    height: 10,
    pages: 13,
    placements: Array::makei(13, i => {
      let (w, h) = match i {
        0 => (4, 8)
        1 => (6, 6)
        2 => (10, 5)
        _ => (7, 7)
      }
      { id: i.to_string(), page: i, x: 0, y: 0, w, h, }
    }),
  }
  let ids = Array::makei(13, i => i)
  let keep = b.placements.map(p => p.id)
  // The only affordable pair, the tail, then page zero. The third
  // trial can put the 4x8 sprite alongside the 6x6 one on page one.
  let r = reclaim_pages(
    b,
    ids,
    keep,
    move_budget=2,
    max_moved_area=68L,
    max_trials=3,
  ).unwrap()
  assert_eq(r.trials, 3)
  assert_eq(r.layout.pages, 12)
  assert_eq(r.moved, ["0"])
  assert_eq(r.moved_area, 32L)
  assert_true(validate_layout(r.layout) is Ok(_))
  let all = reclaim_pages(b, ids, keep, move_budget=2, max_moved_area=68L).unwrap()
  assert_true(all.trials <= 14)
}

///|
test "large reindexing isolates small conflicts and certifies a long permutation" {
  // Each row retains its source x, so switching the dense number reuses
  // the old logical coordinate. The last 65 form a single component.
  let n = 67
  let active = Array::makei(n, i => i)
  let after : Array[Placement] = Array::makei(n, i => {
    id: i.to_string(),
    page: i,
    x: i,
    y: 0,
    w: 1,
    h: 1,
  })
  let desired = Array::makei(n, i => {
    if i < 2 {
      1 - i
    } else if i + 1 == n {
      2
    } else {
      i + 1
    }
  })
  let before : Map[String, Placement] = Map([])
  for i, p in after {
    before[p.id] = { ..p, page: desired[i], }
  }
  assert_eq(dense_indices(active, after, before, n), (desired, true))
  // Two rows now prefer column 3. The column bound is still attainable
  // by letting the last row claim 3 and letting row 2 keep its number.
  let last = after[n - 1]
  before[last.id] = { ..last, page: 3, }
  let (repaired, certified) = dense_indices(active, after, before, n)
  assert_true(certified)
  assert_eq(repaired[2], 2)
  assert_eq(repaired[n - 1], 3)
  // One extra vote breaks that tie. Neither bound is attainable now.
  // Weighted alternating paths resolve it independently of the first pair.
  let extra : Placement = { ..after[2], id: "extra", x: n, }
  after.push(extra)
  before[extra.id] = { ..extra, page: 3, }
  let (slots, exact) = dense_indices(active, after, before, n)
  assert_true(exact)
  assert_eq(slots[2], 3)
  assert_eq(slots[n - 1], 2)
  assert_eq(slots[0], 1)
  assert_eq(slots[1], 0)
  slots.sort()
  assert_eq(slots, active)
}

///|
test "ties may require an augmenting path or impossible match" {
  let n = 640
  // The last request must free slot zero by displacing every previous
  // row once, without using the call stack or allocating a square matrix.
  let edges = Array::makei(n, i => if i + 1 == n { [0] } else { [i, i + 1] })
  let matched = match_maxima(edges).unwrap()
  for i, col in matched {
    assert_eq(col, (i + 1) % n)
  }
  assert_true(match_maxima([[1], [1], []]) is None)
  assert_eq(match_maxima([[], [0], []]).unwrap(), [1, 0, 2])
  let dense = Array::makei(64, _ => Array::makei(64, i => i))
  assert_true(match_maxima(dense) is None)
}

///|
test "two shapes sweep a thousand holes with one large-page trial" {
  let n = 2048
  let before : Layout = {
    width: 6,
    height: 1,
    pages: n,
    placements: Array::makei(n, i => {
      let w = match i % 4 {
        0 => 1
        1 => 2
        2 => 4
        _ => 5
      }
      { id: i.to_string(), page: i, x: 0, y: 0, w, h: 1, }
    }),
  }
  let table = Array::makei(n, i => 17 * i + 1)
  let keep = before.placements.map(p => p.id)
  let cut = reclaim_pages(
    before,
    table,
    keep,
    move_budget=1024,
    max_moved_area=1536L,
    max_trials=1,
  ).unwrap()
  assert_eq(cut.layout.pages, 1024)
  assert_eq(cut.moves, 1024)
  assert_eq(cut.moved_area, 1536L)
  assert_true(cut.optimal && cut.exact_numbering)
  assert_eq(cut.trials, 1)
  assert_eq(cut.strategy, "sweep")
  assert_true(validate_layout(cut.layout) is Ok(_))
  let delta = page_delta(before, table, cut.layout, cut.page_ids).unwrap()
  let replay = replay_pages(before, table, delta).unwrap()
  assert_eq(replay.placements.length(), n)
  let tight = reclaim_pages(
    before,
    table,
    keep,
    move_budget=1024,
    max_moved_area=1535L,
    max_trials=1,
  ).unwrap()
  assert_true(tight.layout.pages > 1024 && tight.moved_area <= 1535L)
}

///|
test "small-budget cuts rank unblocked arrivals and feasible page counts first" {
  // a is 2x2 on page 0; page 1 has a full middle row of 1x1 anchors on a
  // 3x3 page. Evacuating page 0 arrives 2x2 with no free 2x2 spot; moving
  // page 1's three 1x1 sprites fits around a in three moves. One trial
  // must pick the page-1 cut.
  let b1 : Layout = {
    width: 3,
    height: 3,
    pages: 2,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "b", page: 1, x: 0, y: 1, w: 1, h: 1, },
      { id: "c", page: 1, x: 1, y: 1, w: 1, h: 1, },
      { id: "d", page: 1, x: 2, y: 1, w: 1, h: 1, },
    ],
  }
  let cut = reclaim_pages(
    b1,
    [10, 11],
    ["a", "b", "c", "d"],
    move_budget=3,
    max_trials=1,
  ).unwrap()
  assert_eq(cut.layout.pages, 1)
  assert_eq(cut.moves, 3)
  assert_eq(cut.moved_area, 3L)
  assert_eq(cut.trials, 1)
  assert_true(validate_layout(cut.layout) is Ok(_))
  // 3x2 and 2x3 shapes cannot share a 4x4 page, so one page is impossible.
  // The old first cut moved both large sprites at once; the estimate puts
  // the 1x1 cut first, which reaches two pages in a single trial.
  let b2 : Layout = {
    width: 4,
    height: 4,
    pages: 3,
    placements: [
      { id: "A", page: 0, x: 0, y: 0, w: 3, h: 2, },
      { id: "B", page: 1, x: 0, y: 0, w: 2, h: 3, },
      { id: "C", page: 2, x: 0, y: 0, w: 1, h: 1, },
    ],
  }
  let cut2 = reclaim_pages(
    b2,
    [20, 21, 22],
    ["A", "B", "C"],
    move_budget=2,
    max_trials=1,
  ).unwrap()
  assert_eq(cut2.layout.pages, 2)
  assert_eq(cut2.moves, 1)
  assert_eq(cut2.moved_area, 1L)
  assert_eq(cut2.trials, 1)
  assert_true(validate_layout(cut2.layout) is Ok(_))
}

///|
test "geometric estimate only reorders victim candidates" {
  let b : Layout = {
    width: 3,
    height: 3,
    pages: 2,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "b", page: 1, x: 0, y: 1, w: 1, h: 1, },
      { id: "c", page: 1, x: 1, y: 1, w: 1, h: 1, },
      { id: "d", page: 1, x: 2, y: 1, w: 1, h: 1, },
    ],
  }
  let active = [0, 1]
  let counts = [1, 3]
  let areas = [4, 3]
  let live : Array[Placement] = b.placements
  let locked : Map[String, Bool] = Map([])
  let bound : PageBound = {
    minimum: 1,
    moves: 1,
    area: 4L,
    ranked: [0, 1],
    grid: false,
    blocker: "",
  }
  let plain = page_victims(
    active, counts, areas, bound, 3, 9223372036854775807L,
  )
  let guessed = plain.copy()
  sort_victims_with_geometry(
    guessed, b, live, active, locked, 3, 9223372036854775807L,
  )
  assert_eq(plain, [[0], [1]])
  assert_eq(guessed, [[1], [0]])
}

///|
test "one cut respects compulsory moves and the two-page conflict groups" {
  let b : Layout = {
    width: 3,
    height: 4,
    pages: 4,
    placements: [
      { id: "bar", page: 2, x: 1, y: 0, w: 1, h: 4, },
      { id: "a", page: 0, x: 0, y: 1, w: 3, h: 2, },
      { id: "b", page: 1, x: 0, y: 2, w: 3, h: 2, },
      { id: "c", page: 1, x: 1, y: 0, w: 2, h: 1, },
      { id: "d", page: 3, x: 1, y: 1, w: 1, h: 1, },
    ],
  }
  let ids = [11, 91, 1, 5]
  let keep = ["d", "a", "b", "bar", "c"]
  let stable = reclaim_pages(b, ids, keep, move_budget=5, max_trials=0).unwrap()
  assert_eq(stable.layout.pages, 4)
  assert_eq(stable.moves, 0)
  assert_eq(stable.trials, 0)
  assert_eq(stable.search_nodes, 0)
  let one = reclaim_pages(b, ids, keep, move_budget=5, max_trials=1).unwrap()
  assert_eq(one.trials, 1)
  assert_eq(one.layout.pages, 2)
  assert_eq(one.moves, 3)
  assert_eq(one.moved_area, 12L)
  assert_true(!one.optimal && one.limit_hit)
  let full = reclaim_pages(b, ids, keep, move_budget=5).unwrap()
  assert_true(full.optimal)
  assert_eq((full.layout.pages, full.moves, full.moved_area), (2, 3, 12L))
}

///|
test "a pinned column and two full-height strips leave no two-page target" {
  let b : Layout = {
    width: 3,
    height: 4,
    pages: 5,
    placements: [
      { id: "square", page: 0, x: 0, y: 2, w: 2, h: 2, },
      { id: "first", page: 1, x: 2, y: 0, w: 1, h: 4, },
      { id: "second", page: 4, x: 2, y: 0, w: 1, h: 4, },
      { id: "row", page: 2, x: 0, y: 0, w: 3, h: 1, },
      { id: "p", page: 2, x: 1, y: 1, w: 1, h: 3, },
      { id: "q", page: 2, x: 2, y: 1, w: 1, h: 2, },
    ],
  }
  let keep = b.placements.map(p => p.id)
  let r = reclaim_pages(
    b,
    [9, 20, 30, 4, 0],
    keep,
    pinned=["p", "q"],
    move_budget=6,
    max_trials=1,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area, r.trials), (3, 1, 4L, 1))
  assert_true(validate_layout(r.layout) is Ok(_))
}

///|
test "full-height arrivals compete with a shorter sprite for the same strip" {
  // The two bars leave three columns in total. Keeping the 2x3 at its
  // current height leaves no way to stack the 2x2 above or below it.
  let b : Layout = {
    width: 5,
    height: 5,
    pages: 4,
    placements: [
      { id: "a", page: 0, x: 4, y: 0, w: 1, h: 5, },
      { id: "b", page: 0, x: 2, y: 1, w: 2, h: 2, },
      { id: "c", page: 1, x: 0, y: 1, w: 2, h: 3, },
      { id: "d", page: 3, x: 2, y: 0, w: 1, h: 5, },
    ],
  }
  let keep = ["a", "b", "c", "d"]
  for trials in [1, 2, 128] {
    let r = reclaim_pages(
      b,
      [91, 88, 3, 0],
      keep,
      move_budget=3,
      max_trials=trials,
      max_moved_area=19L,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (1, 3, 15L))
    assert_true(r.trials <= trials)
    assert_true(validate_layout(r.layout) is Ok(_))
  }
}

///|
test "single-trial selection keeps the same stable first cut" {
  let b : Layout = {
    width: 3,
    height: 3,
    pages: 2,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "b", page: 1, x: 0, y: 1, w: 1, h: 1, },
      { id: "c", page: 1, x: 1, y: 1, w: 1, h: 1, },
      { id: "d", page: 1, x: 2, y: 1, w: 1, h: 1, },
    ],
  }
  let active = [0, 1]
  let counts = [1, 3]
  let areas = [4, 3]
  let live : Array[Placement] = b.placements
  let locked : Map[String, Bool] = Map([])
  let bound : PageBound = {
    minimum: 1,
    moves: 1,
    area: 4L,
    ranked: [0, 1],
    grid: false,
    blocker: "",
  }
  let plain = page_victims(
    active, counts, areas, bound, 3, 9223372036854775807L,
  )
  let full = plain.copy()
  sort_victims_with_geometry(
    full, b, live, active, locked, 3, 9223372036854775807L,
  )
  let one = plain.copy()
  sort_victims_with_geometry(
    one,
    b,
    live,
    active,
    locked,
    3,
    9223372036854775807L,
    first_only=true,
  )
  assert_eq(full, [[1], [0]])
  assert_eq(one[0], full[0])
  assert_eq(one.length(), plain.length())
  assert_eq(one[1], [0])
}

///|
test "victim sorting across the Int32 area boundary preserves exact budget" {
  let active = Array::makei(10, i => i)
  let ranked = Array::makei(10, i => 9 - i)
  let bound : PageBound = {
    minimum: 1,
    moves: 9,
    area: 0L,
    ranked,
    grid: false,
    blocker: "",
  }
  for size in [30, 238609294, 238609295, 268435456] {
    let counts = Array::make(10, 1)
    let areas = Array::make(10, size)
    let exact = size.to_int64() * 9L
    let full = page_victims(active, counts, areas, bound, 9, exact)
    let short = page_victims(active, counts, areas, bound, 9, exact - 1L)
    assert_eq(full[0], [9, 8, 7, 6, 5, 4, 3, 2, 1])
    assert_eq(short[0], [9, 8, 7, 6, 5, 4, 3, 2])
    assert_eq(full.length() - short.length(), 10)
  }
}

///|
test "one-trial mixed cuts demote area-over-budget, clique and pinned blockers" {
  // Area estimate exceeds cap while moves still have slack: the two-page
  // candidate must rank behind the feasible three-page cuts.
  let a : Layout = {
    width: 3,
    height: 3,
    pages: 4,
    placements: [
      { id: "r0", page: 1, x: 1, y: 0, w: 1, h: 2, },
      { id: "r1", page: 1, x: 0, y: 2, w: 3, h: 1, },
      { id: "r2", page: 2, x: 0, y: 0, w: 1, h: 3, },
      { id: "r3", page: 0, x: 0, y: 0, w: 3, h: 1, },
      { id: "r4", page: 3, x: 1, y: 2, w: 1, h: 1, },
    ],
  }
  let ids = [0, 1, 2, 3]
  let keep = ["r0", "r1", "r2", "r3", "r4"]
  let one = reclaim_pages(
    a,
    ids,
    keep,
    move_budget=5,
    max_moved_area=5L,
    max_trials=1,
  ).unwrap()
  assert_eq((one.layout.pages, one.moves, one.moved_area), (3, 1, 1L))
  assert_true(validate_layout(one.layout) is Ok(_))
  let zero = reclaim_pages(
    a,
    ids,
    keep,
    move_budget=5,
    max_moved_area=5L,
    max_trials=0,
  ).unwrap()
  assert_eq((zero.layout.pages, zero.moves, zero.trials), (4, 0, 0))
  // Four pairwise-incompatible sprites force four pages; the three-page
  // cuts are demoted before the single trial.
  let b : Layout = {
    width: 2,
    height: 4,
    pages: 5,
    placements: [
      { id: "r0", page: 2, x: 0, y: 1, w: 1, h: 3, },
      { id: "r1", page: 4, x: 0, y: 3, w: 2, h: 1, },
      { id: "r2", page: 1, x: 0, y: 1, w: 1, h: 3, },
      { id: "r3", page: 4, x: 0, y: 0, w: 2, h: 3, },
      { id: "r4", page: 3, x: 0, y: 0, w: 2, h: 3, },
      { id: "r5", page: 0, x: 0, y: 1, w: 2, h: 2, },
    ],
  }
  let ids5 = [0, 1, 2, 3, 4]
  let keep6 = ["r0", "r1", "r2", "r3", "r4", "r5"]
  let two = reclaim_pages(
    b,
    ids5,
    keep6,
    move_budget=6,
    max_moved_area=40L,
    max_trials=1,
  ).unwrap()
  assert_eq((two.layout.pages, two.moves, two.moved_area), (4, 1, 3L))
  // Both evacuees are forced onto the only pinned receiver page and cannot
  // share it; no movable anchor and no alternative page means the cut is
  // impossible and a feasible single-page cut wins the trial.
  let c : Layout = {
    width: 2,
    height: 4,
    pages: 5,
    placements: [
      { id: "r0", page: 4, x: 1, y: 1, w: 1, h: 3, },
      { id: "r1", page: 0, x: 1, y: 0, w: 1, h: 2, },
      { id: "r2", page: 3, x: 1, y: 1, w: 1, h: 2, },
    ],
  }
  let three = reclaim_pages(
    c,
    [0, 1, 2, 3, 4],
    ["r0", "r1", "r2"],
    move_budget=3,
    max_moved_area=40L,
    pinned=["r2"],
    max_trials=1,
  ).unwrap()
  assert_eq((three.layout.pages, three.moves, three.moved_area), (2, 1, 2L))
  // A tight receiver whose only freeable anchor is pinned is unusable; the
  // cut that needs it must rank behind the feasible single-page cut.
  let d : Layout = {
    width: 2,
    height: 3,
    pages: 4,
    placements: [
      { id: "r0", page: 0, x: 1, y: 0, w: 1, h: 1, },
      { id: "r1", page: 0, x: 0, y: 2, w: 2, h: 1, },
      { id: "r2", page: 3, x: 1, y: 0, w: 1, h: 1, },
      { id: "r3", page: 1, x: 0, y: 0, w: 2, h: 2, },
      { id: "r4", page: 2, x: 1, y: 0, w: 1, h: 3, },
    ],
  }
  let four = reclaim_pages(
    d,
    [0, 1, 2, 3],
    ["r0", "r1", "r2", "r3", "r4"],
    move_budget=4,
    max_moved_area=6L,
    pinned=["r0", "r4"],
    max_trials=1,
  ).unwrap()
  assert_eq((four.layout.pages, four.moves, four.moved_area), (3, 1, 1L))
}

///|
test "a short frontier preserves a useful release behind cheap obstructions" {
  fn run(
    w : Int32,
    h : Int32,
    pages : Array[Int32],
    rows : Array[(String, Int32, Int32, Int32, Int32, Int32)],
    budget : Int32,
    trials : Int32,
    goal : (Int32, Int32, Int64),
    pins : Array[String],
  ) -> Unit raise {
    let placements : Array[Placement] = rows.map(t => {
      let (id, page, x, y, w, h) = t
      { id, page, x, y, w, h, }
    })
    let before : Layout = {
      width: w,
      height: h,
      pages: pages.length(),
      placements,
    }
    let keep = placements.map(p => p.id)
    let zero = reclaim_pages(
      before,
      pages,
      keep,
      pinned=pins,
      move_budget=budget,
      max_trials=0,
    ).unwrap()
    assert_eq(
      (zero.layout.pages, zero.trials, zero.search_nodes),
      (pages.length(), 0, 0),
    )
    let plan = reclaim_pages(
      before,
      pages,
      keep,
      pinned=pins,
      move_budget=budget,
      max_trials=trials,
      max_retries=0,
    ).unwrap()
    assert_eq((plan.layout.pages, plan.moves, plan.moved_area), goal)
    assert_true(
      plan.trials <= trials &&
      plan.search_nodes <= 30000 * plan.trials &&
      plan.retries == 0,
    )
    assert_true(validate_layout(plan.layout) is Ok(_))
    for id in pins {
      assert_false(plan.moved.contains(id))
    }
  }
  // Two residents have to move before the arriving sprite fits.
  run(
    11,
    5,
    [2147483647, 2147482670, 2147481693],
    [
      ("a", 0, 2, 0, 6, 4),
      ("b", 1, 0, 1, 10, 2),
      ("c", 2, 0, 2, 6, 1),
      ("d", 2, 6, 2, 4, 2),
      ("e", 2, 9, 1, 1, 1),
      ("f", 2, 3, 0, 4, 2),
      ("h", 2, 3, 4, 3, 1),
    ],
    3,
    1,
    (2, 3, 38L),
    [],
  )
  // A narrow gap survives only one of the candidate cuts.
  run(
    6,
    3,
    [75, 76, 77, 78],
    [
      ("a", 0, 1, 0, 4, 3),
      ("b", 1, 0, 0, 5, 1),
      ("c", 2, 0, 0, 5, 3),
      ("d", 2, 5, 0, 1, 1),
      ("e", 3, 1, 0, 2, 2),
      ("f", 3, 3, 2, 3, 1),
      ("g", 3, 4, 0, 2, 2),
    ],
    3,
    1,
    (3, 3, 19L),
    [],
  )
  // Each row fits at most three even-width neighbors on a 7-pixel page.
  run(
    7,
    4,
    [2147483647, 4099, 73],
    [
      ("a", 0, 1, 0, 2, 4),
      ("b", 1, 0, 1, 6, 2),
      ("c", 2, 3, 2, 2, 2),
      ("d", 2, 2, 0, 2, 2),
      ("e", 2, 5, 2, 2, 2),
      ("f", 2, 4, 0, 2, 2),
      ("g", 2, 0, 0, 2, 2),
    ],
    3,
    1,
    (2, 3, 20L),
    [],
  )
  // Without clipping the old search spent all 30000 nodes on anchors.
  run(
    8,
    14,
    [0, 1],
    [
      ("A", 0, 0, 0, 2, 4),
      ("B", 0, 5, 0, 3, 4),
      ("C", 0, 6, 10, 2, 4),
      ("D", 0, 0, 4, 3, 4),
      ("E", 0, 3, 5, 2, 4),
      ("F", 0, 3, 0, 2, 4),
      ("G", 0, 0, 9, 2, 5),
      ("H", 0, 2, 9, 3, 5),
      ("I", 1, 0, 0, 3, 2),
      ("J", 0, 5, 4, 3, 5),
    ],
    3,
    1,
    (1, 3, 33L),
    [],
  )
  // Twelve sprites near the search threshold.
  run(
    14,
    11,
    [231, 244],
    [
      ("A", 0, 4, 8, 5, 2),
      ("B", 0, 0, 0, 4, 1),
      ("C", 0, 1, 8, 3, 3),
      ("D", 0, 1, 5, 3, 3),
      ("E", 0, 9, 4, 5, 3),
      ("F", 0, 4, 5, 5, 3),
      ("G", 0, 0, 2, 3, 3),
      ("H", 0, 9, 7, 5, 4),
      ("I", 0, 4, 0, 5, 2),
      ("J", 0, 9, 2, 5, 2),
      ("K", 0, 4, 2, 4, 3),
      ("L", 1, 0, 0, 10, 1),
    ],
    3,
    1,
    (1, 3, 40L),
    [],
  )
  // The preferred evacuation must survive both move budgets.
  for budget in [3, 4] {
    run(
      21,
      21,
      [0, 1, 2],
      [
        ("A", 0, 0, 0, 6, 4),
        ("B", 0, 0, 11, 7, 3),
        ("C", 0, 14, 0, 5, 5),
        ("D", 0, 0, 4, 8, 7),
        ("E", 2, 0, 0, 21, 1),
        ("F", 0, 8, 6, 5, 7),
        ("G", 1, 6, 0, 1, 21),
        ("H", 0, 8, 0, 6, 6),
        ("I", 0, 14, 9, 7, 5),
        ("J", 0, 14, 14, 7, 7),
        ("K", 0, 1, 14, 7, 4),
        ("L", 0, 8, 13, 6, 8),
      ],
      budget,
      2,
      (2, 3, 105L),
      [],
    )
  }
  // Only three 2x2 tiles fit around the fixed point (1,1) on page zero.
  run(
    5,
    5,
    [11, 901, 43, 75193, 204, 19],
    [
      ("A", 0, 1, 1, 1, 1),
      ("B", 1, 0, 0, 4, 5),
      ("C", 1, 4, 0, 1, 5),
      ("D", 2, 0, 0, 2, 2),
      ("E", 3, 0, 0, 2, 2),
      ("F", 4, 0, 0, 2, 2),
      ("G", 5, 0, 0, 2, 2),
    ],
    4,
    1,
    (3, 3, 12L),
    ["A", "B", "C"],
  )
}

///|
test "a release must recompute clipped windows and keep fixed physical IDs" {
  // A spans the only usable width. Leaving either blocker in place
  // leaves two strips of height 40, too short for the incoming sprite.
  for n in [25, 62, 97] {
    let anchors : Array[Placement] = Array::makei(n, i => {
      id: "wall" + i.to_string(),
      page: 0,
      x: 100,
      y: i,
      w: 100,
      h: if i + 1 == n {
        100 - i
      } else {
        1
      },
    })
    let pins = anchors.map(p => p.id)
    let placements = anchors +
      [
        { id: "A", page: 1, x: 0, y: 0, w: 100, h: 45, },
        { id: "B", page: 0, x: 0, y: 40, w: 20, h: 20, },
        { id: "C", page: 0, x: 20, y: 40, w: 20, h: 20, },
      ]
    let before : Layout = { width: 200, height: 100, pages: 2, placements, }
    let keep = placements.map(p => p.id)
    for area in [5299L, 5300L] {
      let plan = reclaim_pages(
        before,
        [911, 37],
        keep,
        move_budget=3,
        max_moved_area=area,
        pinned=pins,
        max_trials=1,
        max_retries=0,
      ).unwrap()
      assert_true(validate_layout(plan.layout) is Ok(_))
      assert_eq(plan.trials, 1)
      if area == 5300L {
        assert_eq(plan.page_ids, [911])
        assert_eq(plan.moved, ["A", "B", "C"])
        assert_eq(plan.moved_area, area)
      } else {
        assert_eq(plan.moves, 0)
        assert_eq(plan.layout.pages, 2)
      }
    }
  }
}

///|
test "three pairwise compatible arrivals cannot all use the same receiver" {
  // All heights exceed half the page. A+B+C need 130 horizontal pixels
  // on page zero, where only 100 are available. Only A can use page one.
  let anchors : Array[Placement] = [
    { id: "right", page: 1, x: 60, y: 0, w: 80, h: 55, },
    { id: "short", page: 1, x: 0, y: 55, w: 140, h: 45, },
  ]
  for i in 0..<30 {
    anchors.push({
      id: "wall" + i.to_string(),
      page: 0,
      x: 100,
      y: i,
      w: 40,
      h: if i == 29 {
        71
      } else {
        1
      },
    })
  }
  for i in 0..<15 {
    anchors.push({
      id: "x" + i.to_string(),
      page: 0,
      x: i,
      y: 14 - i,
      w: 1,
      h: 1,
    })
    anchors.push({
      id: "y" + i.to_string(),
      page: 0,
      x: 85 + i,
      y: 99 - i,
      w: 1,
      h: 1,
    })
  }
  let placements = anchors +
    [
      { id: "A", page: 2, x: 0, y: 0, w: 60, h: 55, },
      { id: "B", page: 2, x: 60, y: 0, w: 35, h: 65, },
      { id: "C", page: 2, x: 95, y: 0, w: 35, h: 65, },
    ]
  let before : Layout = { width: 140, height: 100, pages: 3, placements, }
  let plan = reclaim_pages(
    before,
    [900, 5026, 1],
    placements.map(p => p.id),
    move_budget=3,
    pinned=anchors.map(p => p.id),
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_true(validate_layout(plan.layout) is Ok(_))
  assert_eq((plan.layout.pages, plan.moves, plan.moved_area), (2, 3, 7850L))
  assert_eq(plan.trials, 1)
  assert_eq(plan.retired_ids, [1])
  assert_true(plan.optimal)
}

///|
test "the shared reclaim limit does not charge an unvisited page cut" {
  let placements : Array[Placement] = Array::makei(9, i => {
    id: i.to_string(),
    page: i,
    x: 1,
    y: 1,
    w: 4,
    h: 4,
  })
  let before : Layout = { width: 10, height: 10, pages: 9, placements, }
  let p = reclaim_pages(
    before,
    Array::makei(9, i => i),
    placements.map(p => p.id),
    move_budget=9,
  ).unwrap()
  assert_eq((p.trials, p.search_nodes), (8, 240000))
  assert_true(p.limit_hit)
  assert_eq(p.proof, "none")
}

///|
test "unreachable first arrivals leave region probes for the last legal mask" {
  // The first 66 masks all leave a blocker on page one. Scanning the
  // other arrivals on those masks used to exhaust the region allowance.
  let placements : Array[Placement] = [
    { id: "w", page: 0, x: 100, y: 0, w: 40, h: 100, },
  ]
  for i in 0..<25 {
    placements.push({
      id: "t" + i.to_string(),
      page: if i == 0 {
        1
      } else {
        0
      },
      x: if i == 0 {
        139
      } else {
        i
      },
      y: if i == 0 {
        99
      } else {
        24 - i
      },
      w: 1,
      h: 1,
    })
    placements.push({
      id: "z" + i.to_string(),
      page: 0,
      x: 75 + i,
      y: 99 - i,
      w: 1,
      h: 1,
    })
  }
  let pins = placements[:42].to_owned().map(p => p.id)
  placements.push({ id: "A", page: 2, x: 0, y: 0, w: 140, h: 45, })
  placements.push({ id: "B", page: 1, x: 0, y: 40, w: 20, h: 20, })
  placements.push({ id: "C", page: 1, x: 20, y: 40, w: 20, h: 20, })
  let before : Layout = { width: 140, height: 100, pages: 3, placements, }
  let plan = reclaim_pages(
    before,
    [900, 5026, 83],
    placements.map(p => p.id),
    move_budget=3,
    max_moved_area=7100L,
    pinned=pins,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_true(validate_layout(plan.layout) is Ok(_))
  assert_eq((plan.layout.pages, plan.moves, plan.moved_area), (2, 3, 7100L))
  assert_eq(plan.trials, 1)
  assert_eq(plan.moved, ["A", "B", "C"])
  assert_true(plan.optimal)
}

///|
test "adjacent pins compress for fitting but keep every public identity" {
  let anchors : Array[Placement] = Array::makei(254, i => {
    id: "pin" + i.to_string(),
    page: 0,
    x: 100 + i,
    y: 0,
    w: 1,
    h: 100,
  })
  let placements = anchors +
    [
      { id: "A", page: 1, x: 0, y: 0, w: 100, h: 45, },
      { id: "B", page: 0, x: 0, y: 40, w: 20, h: 20, },
      { id: "C", page: 0, x: 20, y: 40, w: 20, h: 20, },
    ]
  let before : Layout = { width: 354, height: 100, pages: 2, placements, }
  for cap in [5299L, 5300L] {
    let p = reclaim_pages(
      before,
      [93, 12],
      placements.map(x => x.id),
      move_budget=3,
      max_moved_area=cap,
      pinned=anchors.map(x => x.id),
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq(p.trials, 1)
    assert_eq(p.layout.placements.length(), 257)
    assert_true(validate_layout(p.layout) is Ok(_))
    assert_eq(
      p.layout.placements.filter(x => x.id.has_prefix("pin")).length(),
      254,
    )
    for q in anchors {
      assert_true(
        p.layout.placements.any(x => {
          x.id == q.id &&
          x.page == q.page &&
          x.x == q.x &&
          x.y == q.y &&
          x.w == q.w &&
          x.h == q.h
        }),
      )
    }
    if cap == 5300L {
      assert_eq((p.layout.pages, p.moves, p.moved_area), (1, 3, 5300L))
    } else {
      assert_eq((p.layout.pages, p.moves), (2, 0))
    }
  }
}

///|
test "two retirements need a separating axis even with a loose count cap" {
  let ps : Array[Placement] = [
    { id: "left", page: 0, x: 0, y: 0, w: 1, h: 23, },
    { id: "top", page: 0, x: 1, y: 0, w: 23, h: 1, },
    { id: "end", page: 0, x: 0, y: 23, w: 1, h: 1, },
    { id: "x", page: 1, x: 0, y: 0, w: 12, h: 12, },
    { id: "y", page: 2, x: 12, y: 0, w: 12, h: 12, },
  ]
  for i in 0..<4 {
    ps.push({
      id: "a" + i.to_string(),
      page: 0,
      x: 1 + i,
      y: 4 - i,
      w: 1,
      h: 1,
    })
    ps.push({
      id: "b" + i.to_string(),
      page: 0,
      x: 20 + i,
      y: 23 - i,
      w: 1,
      h: 1,
    })
  }
  let before : Layout = { width: 24, height: 24, pages: 3, placements: ps, }
  for n in [2, 3, 2147483647] {
    let p = reclaim_pages(
      before,
      [9, 4, 5],
      ps.map(x => x.id),
      pinned=["left", "top", "end"],
      move_budget=n,
      max_moved_area=288L,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((p.layout.pages, p.moves, p.moved_area), (2, 1, 144L))
    assert_eq(p.trials, 1)
    assert_true(validate_layout(p.layout) is Ok(_))
  }
}

///|
test "a permanent wall rules out a receiver even with a movable resident" {
  let ps : Array[Placement] = [
    { id: "wall0", page: 0, x: 100, y: 0, w: 1300, h: 100, },
    { id: "wall", page: 1, x: 0, y: 91, w: 1400, h: 9, },
  ]
  for i in 0..<25 {
    ps.push({ id: "t" + i.to_string(), page: 0, x: i, y: 24 - i, w: 1, h: 1, })
    ps.push({
      id: "z" + i.to_string(),
      page: 0,
      x: 75 + i,
      y: 99 - i,
      w: 1,
      h: 1,
    })
  }
  let pins = ps.filter(p => p.id != "t0").map(p => p.id)
  ps.push({ id: "A", page: 2, x: 0, y: 0, w: 1400, h: 7, })
  for i in 1..<12 {
    ps.push({
      id: "r" + i.to_string(),
      page: 1,
      x: 0,
      y: 8 * i - 6,
      w: 1400,
      h: 6,
    })
  }
  pins.push("r1")
  let before : Layout = { width: 1400, height: 100, pages: 3, placements: ps, }
  let p = reclaim_pages(
    before,
    [1, 2, 3],
    ps.map(x => x.id),
    pinned=pins,
    move_budget=3,
    max_moved_area=26600L,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((p.layout.pages, p.moves, p.moved_area), (2, 3, 26600L))
  assert_eq(p.trials, 1)
  assert_true(validate_layout(p.layout) is Ok(_))
}

///|
test "a deleted slot can accept a mover without staging an untouched texture" {
  let before : Layout = {
    width: 8,
    height: 8,
    pages: 3,
    placements: [
      { id: "A", page: 0, x: 0, y: 0, w: 6, h: 8, },
      { id: "B", page: 1, x: 0, y: 0, w: 6, h: 8, },
      { id: "old", page: 1, x: 6, y: 0, w: 2, h: 2, },
      { id: "C", page: 2, x: 0, y: 0, w: 2, h: 2, },
    ],
  }
  let ids = [8, 5, 1]
  let report = reclaim_pages(
    before,
    ids,
    ["A", "B", "C"],
    pinned=["A", "B"],
    move_budget=1,
    max_trials=1,
  ).unwrap()
  assert_eq(
    (report.layout.pages, report.moves, report.staging_upper_bytes),
    (2, 1, 256L),
  )
  let plan = plan_migration(
    before,
    report.layout,
    before_ids=ids,
    after_ids=report.page_ids,
    before_keys=Map([("A", "a"), ("B", "b"), ("old", "o"), ("C", "c")]),
    target_keys=Map([("A", "a"), ("B", "b"), ("C", "c")]),
    max_staging_bytes=256L,
  ).unwrap()
  assert_eq((plan.copy_bytes, plan.upload_bytes), (208L, 0L))
}

///|
test "folding shadows must keep the only slot for a later arrival free" {
  for triple in [false, true] {
    let ps : Array[Placement] = if triple {
      [
        { id: "a", page: 0, x: 0, y: 7, w: 10, h: 3, },
        { id: "b", page: 1, x: 0, y: 8, w: 10, h: 2, },
        { id: "c", page: 1, x: 3, y: 4, w: 7, h: 4, },
        { id: "d", page: 2, x: 3, y: 0, w: 7, h: 10, },
        { id: "A", page: 3, x: 0, y: 0, w: 10, h: 4, },
        { id: "B", page: 3, x: 0, y: 4, w: 10, h: 3, },
        { id: "R", page: 4, x: 0, y: 0, w: 3, h: 8, },
      ]
    } else {
      [
        { id: "a", page: 0, x: 0, y: 4, w: 10, h: 6, },
        { id: "b", page: 1, x: 0, y: 6, w: 10, h: 4, },
        { id: "c", page: 2, x: 5, y: 0, w: 5, h: 10, },
        { id: "d", page: 2, x: 0, y: 6, w: 5, h: 4, },
        { id: "A", page: 3, x: 0, y: 0, w: 8, h: 4, },
        { id: "B", page: 3, x: 0, y: 4, w: 5, h: 6, },
      ]
    }
    let keep = ps.map(p => p.id)
    ps.push({ id: "gone", page: 1, x: 0, y: 0, w: 1, h: 1, })
    let ids = if triple { [0, 1, 2, 3, 4] } else { [0, 1, 2, 3] }
    let before : Layout = {
      width: 10,
      height: 10,
      pages: ids.length(),
      placements: ps,
    }
    let (moves, area, copied) = if triple {
      (3, 94L, 688L)
    } else {
      (2, 62L, 648L)
    }
    let r = reclaim_pages(
      before,
      ids,
      keep,
      pinned=["a", "b", "c", "d"],
      move_budget=moves,
      max_moved_area=area,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (3, moves, area))
    let src = Map([])
    let dst = Map([])
    for p in ps {
      src[p.id] = p.id
    }
    for id in keep {
      dst[id] = id
    }
    let plan = plan_migration(
      before,
      r.layout,
      before_ids=ids,
      after_ids=r.page_ids,
      before_keys=src,
      target_keys=dst,
      max_staging_bytes=800L,
    ).unwrap()
    assert_eq(
      (plan.copy_bytes, plan.staging_bytes, plan.upload_bytes),
      (copied, 800L, 0L),
    )
  }
}

///|
test "a dirty page behind diagonal pins must not starve a cheap fit" {
  for count in [1, 3] {
    let width = if count == 1 { 39 } else { 78 }
    let ps : Array[Placement] = [
      { id: "floor", page: 0, x: 0, y: 29, w: width, h: 1, },
    ]
    let pins = ["floor"]
    for i in 0..<13 {
      let id = "pin" + i.to_string()
      ps.push({ id, page: 1, x: i, y: i, w: 1, h: 1, })
      if i < 11 {
        pins.push(id)
      }
    }
    ps.push({
      id: "wall",
      page: 1,
      x: 26,
      y: 13,
      w: if count == 1 {
        4
      } else {
        52
      },
      h: 17,
    })
    for i in 0..<count {
      ps.push({
        id: "m" + i.to_string(),
        page: 2,
        x: 26 * i,
        y: 0,
        w: 26,
        h: 17,
      })
    }
    let keep = ps.map(p => p.id)
    ps.push({ id: "gone", page: 1, x: 0, y: 29, w: 1, h: 1, })
    let before : Layout = { width, height: 30, pages: 3, placements: ps, }
    let area = 442L * count.to_int64()
    let r = reclaim_pages(
      before,
      [0, 1, 2],
      keep,
      pinned=pins,
      move_budget=4,
      max_moved_area=area,
      max_trials=if count == 1 { 128 } else { 1 },
      max_retries=0,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (2, count, area))
    assert_eq(r.proof, "lower_bound")
    assert_true(r.search_nodes <= 8)
    assert_true(validate_layout(r.layout) is Ok(_))
  }
}

///|
test "keep a moved sprite's dense index when it still identifies the same pixels" {
  let before : Layout = {
    width: 5,
    height: 5,
    pages: 4,
    placements: [
      { id: "A", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "C", page: 2, x: 0, y: 2, w: 5, h: 3, },
      { id: "D", page: 3, x: 0, y: 0, w: 5, h: 1, },
      { id: "drop", page: 3, x: 0, y: 1, w: 1, h: 1, },
    ],
  }
  let r = reclaim_pages(
    before,
    [0, 1, 2, 3],
    ["A", "C", "D"],
    pinned=["C", "D"],
    move_budget=1,
    max_moved_area=4L,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.logical_changes), (2, 1, 2))
  assert_false(r.invalidated.contains("A"))
}

///|
test "retire a feasible page in one trial behind two full pinned pages" {
  let ps : Array[Placement] = [
    { id: "k5", page: 3, x: 2, y: 4, w: 3, h: 1, },
    { id: "k2", page: 3, x: 2, y: 0, w: 1, h: 2, },
    { id: "k0", page: 4, x: 0, y: 1, w: 4, h: 2, },
    { id: "k4", page: 4, x: 1, y: 5, w: 2, h: 1, },
    { id: "k1", page: 3, x: 1, y: 1, w: 1, h: 6, },
    { id: "k3", page: 2, x: 0, y: 1, w: 5, h: 6, },
  ]
  let pins : Array[String] = []
  for page in [0, 1] {
    for i in 0..<35 {
      let id = "pin" + page.to_string() + "/" + i.to_string()
      ps.push({ id, page, x: i % 5, y: i / 5, w: 1, h: 1, })
      pins.push(id)
    }
  }
  let before : Layout = { width: 5, height: 7, pages: 5, placements: ps, }
  let r = reclaim_pages(
    before,
    [2147483410, 2147483647, 2147482699, 2147482936, 2147483173],
    ps.map(p => p.id),
    pinned=pins,
    move_budget=3,
    max_moved_area=43L,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area), (4, 3, 11L))
  assert_eq((r.trials, r.retries), (1, 0))
  assert_true(r.limit_hit && !r.optimal && r.proof == "none")
  assert_true(validate_layout(r.layout) is Ok(_))
}

///|
test "rank two cuts around a partially pinned receiver" {
  let ps : Array[Placement] = [
    { id: "t2", page: 3, x: 2, y: 1, w: 1, h: 1, },
    { id: "t1", page: 3, x: 0, y: 0, w: 1, h: 1, },
    { id: "k1", page: 2, x: 0, y: 1, w: 6, h: 4, },
    { id: "k3", page: 1, x: 0, y: 0, w: 3, h: 4, },
    { id: "k0", page: 4, x: 0, y: 0, w: 6, h: 5, },
    { id: "k2", page: 1, x: 3, y: 2, w: 1, h: 3, },
    { id: "k4", page: 3, x: 0, y: 5, w: 5, h: 1, },
  ]
  let pins = ["t1", "t2"]
  for page in [0, 5] {
    for i in 0..<36 {
      let id = "pin" + page.to_string() + "/" + i.to_string()
      ps.push({ id, page, x: i % 6, y: i / 6, w: 1, h: 1, })
      pins.push(id)
    }
  }
  let before : Layout = { width: 6, height: 6, pages: 6, placements: ps, }
  let r = reclaim_pages(
    before,
    [2147482462, 2147483647, 2147482699, 2147483173, 2147483410, 2147482936],
    ps.map(p => p.id),
    pinned=pins,
    move_budget=2,
    max_moved_area=60L,
    max_trials=2,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area), (5, 2, 15L))
  assert_eq((r.trials, r.retries), (2, 0))
  assert_true(r.limit_hit && !r.optimal && r.proof == "none")
  assert_true(validate_layout(r.layout) is Ok(_))
}

///|
fn window_conflict_placements() -> Array[Placement] {
  [
    { id: "A", page: 0, x: 0, y: 0, w: 4, h: 6, },
    { id: "B", page: 1, x: 0, y: 0, w: 5, h: 5, },
    { id: "left", page: 2, x: 0, y: 0, w: 4, h: 6, },
    { id: "bottom", page: 2, x: 0, y: 6, w: 8, h: 1, },
    { id: "c", page: 2, x: 4, y: 1, w: 1, h: 1, },
    { id: "d", page: 2, x: 4, y: 3, w: 1, h: 1, },
    { id: "e", page: 2, x: 4, y: 7, w: 1, h: 1, },
    { id: "rim", page: 3, x: 5, y: 0, w: 3, h: 5, },
    { id: "low", page: 3, x: 0, y: 5, w: 8, h: 2, },
    { id: "f", page: 3, x: 2, y: 1, w: 2, h: 1, },
    { id: "g", page: 3, x: 2, y: 3, w: 2, h: 1, },
    { id: "full", page: 4, x: 0, y: 0, w: 8, h: 8, },
    { id: "full2", page: 5, x: 0, y: 0, w: 8, h: 8, },
  ]
}

///|
test "obstacle bands must intersect inside the same pin-free window" {
  let ps = window_conflict_placements()
  // A clears two single pixels. B would need to clear two two-pixel
  // obstacles. The spare row below the pins cannot help either move.
  for flip in [false, true] {
    let placements = if flip {
      ps.map(p => { ..p, x: 8 - p.x - p.w, })
    } else {
      ps
    }
    let before : Layout = { width: 8, height: 8, pages: 6, placements, }
    let r = reclaim_pages(
      before,
      [7, 11, 13, 15, 17, 19],
      ps.map(p => p.id),
      pinned=["left", "bottom", "rim", "low", "full", "full2"],
      move_budget=3,
      max_moved_area=29L,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (5, 3, 26L))
    assert_eq(r.trials, 1)
    assert_true(validate_layout(r.layout) is Ok(_))
  }
}

///|
test "fragmented pin masks still promote the feasible single move" {
  let ps : Array[Placement] = [
    { id: "y", page: 0, x: 0, y: 0, w: 20, h: 20, },
    { id: "x", page: 1, x: 20, y: 0, w: 20, h: 20, },
    { id: "top", page: 2, x: 0, y: 0, w: 39, h: 1, },
    { id: "right", page: 2, x: 39, y: 0, w: 1, h: 40, },
  ]
  let pins = ["top", "right"]
  for i in 0..<12 {
    let a = "a" + i.to_string()
    let b = "b" + i.to_string()
    ps.push({ id: a, page: 2, x: 38 - i, y: 12 - i, w: 1, h: 1, })
    ps.push({ id: b, page: 2, x: 11 - i, y: 39 - i, w: 1, h: 1, })
    pins.push(a)
    if i < 2 {
      pins.push(b)
    }
  }
  let before : Layout = { width: 40, height: 40, pages: 3, placements: ps, }
  let r = reclaim_pages(
    before,
    [0, 1, 2],
    ps.map(p => p.id),
    pinned=pins,
    move_budget=2,
    max_moved_area=800L,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area), (2, 1, 400L))
  assert_eq(r.trials, 1)
  assert_true(validate_layout(r.layout) is Ok(_))
}

///|
test "dense cell validation covers trailing pixels and irregular rectangles" {
  let ps : Array[Placement] = []
  for i in 0..<20 {
    ps.push({
      id: i.to_string(),
      page: 0,
      x: i % 5 * 2,
      y: i / 5 * 2,
      w: 2,
      h: 2,
    })
  }
  let b : Layout = { width: 11, height: 9, pages: 1, placements: ps, }
  let last = ps[19]
  assert_true(validate_layout(b) is Ok(_))
  ps[19] = { ..last, x: 0, }
  assert_true(validate_layout(b) is Err(_))
  ps[19] = { ..last, x: 9, }
  assert_true(validate_layout(b) is Ok(_))
  ps[19] = { ..last, x: 7, }
  assert_true(validate_layout(b) is Err(_))
  ps[19] = { ..last, x: 7, w: 3, }
  assert_true(validate_layout(b) is Err(_))
  ps[19] = { ..last, w: 3, h: 3, }
  assert_true(validate_layout(b) is Ok(_))
  ps[19] = { ..last, x: 10, }
  assert_true(validate_layout(b) is Err(_))
}

///|
test "sealed pages keep physical IDs while the reduced frontier uses the original trial cap" {
  for pages in 58..<62 {
    let ps = window_conflict_placements()
    let pins = ["left", "bottom", "rim", "low", "full", "full2"]
    let ids = Array::makei(pages, i => 2147483647 - 39 * i)
    for page in 6..<pages {
      let id = "pin/" + page.to_string()
      ps.push({ id, page, x: 0, y: 0, w: 8, h: 8, })
      pins.push(id)
    }
    let before : Layout = { width: 8, height: 8, pages, placements: ps, }
    for k in [1, 2] {
      let r = reclaim_pages(
        before,
        ids,
        ps.map(p => p.id),
        pinned=pins,
        move_budget=3,
        max_moved_area=29L,
        max_trials=k,
        max_retries=0,
      ).unwrap()
      assert_eq((r.layout.pages, r.moves, r.moved_area), (pages - 1, 3, 26L))
      assert_eq(r.moved, ["A", "c", "d"])
      assert_eq(r.retired_ids, [ids[0]])
      assert_eq((r.trials, r.retries, r.local_releases), (k, 0, 0))
      assert_eq((r.limit_hit, r.optimal), (k == 1, k == 2))
      assert_eq(r.proof, if k == 1 { "none" } else { "exhaustive" })
      assert_eq(r.layout.placements.length(), ps.length())
      assert_true(validate_layout(r.layout) is Ok(_))
      for p in ps {
        if pins.contains(p.id) {
          assert_true(
            r.layout.placements.any(q => {
              p.id == q.id &&
              r.page_ids[q.page] == ids[p.page] &&
              (p.x, p.y, p.w, p.h) == (q.x, q.y, q.w, q.h)
            }),
          )
        }
      }
    }
  }
}

///|
test "a full page with movers and a deleted vacancy remain in a reduced fit" {
  // Only page 1 can retire. A needs the whole right side of page 70.
  // B and C must first leave it for pages 260 and 0 respectively.
  let ps : Array[Placement] = [
    { id: "A", page: 1, x: 0, y: 0, w: 3, h: 4, },
    { id: "B", page: 70, x: 1, y: 0, w: 1, h: 4, },
    { id: "C", page: 70, x: 2, y: 0, w: 2, h: 4, },
  ]
  let pins = []
  for page in 0..<261 {
    if page == 1 {
      continue
    }
    let id = "fixed/" + page.to_string()
    let w = match page {
      0 => 2
      70 => 1
      260 => 3
      _ => 4
    }
    ps.push({ id, page, x: 0, y: 0, w, h: 4, })
    pins.push(id)
  }
  let keep = ps.map(p => p.id)
  ps.push({ id: "deleted", page: 260, x: 3, y: 0, w: 1, h: 4, })
  let ids = Array::makei(261, i => 7 + 123 * i)
  let before : Layout = { width: 4, height: 4, pages: 261, placements: ps, }
  for cap in [23L, 24L] {
    let r = reclaim_pages(
      before,
      ids,
      keep,
      pinned=pins,
      move_budget=3,
      max_moved_area=cap,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((r.trials, r.retries, r.proof), (1, 0, "exhaustive"))
    assert_eq(r.layout.placements.length(), keep.length())
    assert_true(validate_layout(r.layout) is Ok(_))
    if cap == 24L {
      assert_eq((r.layout.pages, r.moves, r.moved_area), (260, 3, 24L))
      assert_eq(r.retired_ids, [ids[1]])
      for (id, page) in [("A", 70), ("B", 260), ("C", 0)] {
        assert_true(
          r.layout.placements.any(p => {
            p.id == id && r.page_ids[p.page] == ids[page]
          }),
        )
      }
    } else {
      assert_eq((r.layout.pages, r.moves), (261, 0))
    }
  }
}

///|
test "a corner survives after both full edges are blocked" {
  let before : Layout = {
    width: 8,
    height: 8,
    pages: 3,
    placements: [
      { id: "A", page: 0, x: 0, y: 0, w: 6, h: 8, },
      { id: "B", page: 1, x: 0, y: 0, w: 6, h: 8, },
      { id: "D", page: 1, x: 6, y: 0, w: 2, h: 6, },
      { id: "old", page: 1, x: 6, y: 6, w: 2, h: 2, },
      { id: "C", page: 2, x: 0, y: 0, w: 2, h: 2, },
    ],
  }
  let ids = [8, 5, 1]
  let r = reclaim_pages(
    before,
    ids,
    ["A", "B", "C", "D"],
    pinned=["A", "B", "D"],
    move_budget=1,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area), (2, 1, 4L))
  assert_eq((r.trials, r.retries, r.logical_changes), (1, 0, 1))
  assert_eq(r.staging_upper_bytes, 256L)
  let plan = plan_migration(
    before,
    r.layout,
    before_ids=ids,
    after_ids=r.page_ids,
    before_keys=Map([
      ("A", "a"),
      ("B", "b"),
      ("C", "c"),
      ("D", "d"),
      ("old", "o"),
    ]),
    target_keys=Map([("A", "a"), ("B", "b"), ("C", "c"), ("D", "d")]),
    max_staging_bytes=256L,
  ).unwrap()
  assert_eq(plan.pages.map(p => p.reuse), [0, -1])
  assert_eq((plan.copy_bytes, plan.upload_bytes), (256L, 0L))
}

///|
test "the most expensive recipient can accept the other arrival" {
  let ps : Array[Placement] = [
    { id: "a", page: 0, x: 0, y: 1, w: 8, h: 4, },
    { id: "b", page: 1, x: 0, y: 0, w: 6, h: 7, },
    { id: "pin", page: 1, x: 4, y: 7, w: 1, h: 1, },
    { id: "strip", page: 2, x: 3, y: 3, w: 1, h: 4, },
    { id: "tile", page: 2, x: 1, y: 5, w: 2, h: 2, },
  ]
  let before : Layout = { width: 8, height: 8, pages: 3, placements: ps, }
  let ids = [10, 7, 99]
  let r = reclaim_pages(
    before,
    ids,
    ps.map(p => p.id),
    pinned=["a", "b", "pin"],
    move_budget=2,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((r.layout.pages, r.moves, r.moved_area), (2, 2, 8L))
  assert_eq((r.trials, r.retries, r.staging_upper_bytes), (1, 0, 256L))
  let keys = Map([])
  for p in ps {
    keys[p.id] = p.id
  }
  let plan = plan_migration(
    before,
    r.layout,
    before_ids=ids,
    after_ids=r.page_ids,
    before_keys=keys,
    target_keys=keys,
    max_staging_bytes=256L,
  ).unwrap()
  assert_eq(plan.pages.map(p => p.reuse), [0, -1])
  assert_eq((plan.copy_bytes, plan.upload_bytes), (204L, 0L))
}

///|
test "a full-width arrival cannot return to an alias of its old origin" {
  let resident : Placement = { id: "a", page: 0, x: 0, y: 2, w: 8, h: 6, }
  let other : Placement = { id: "b", page: 1, x: 0, y: 0, w: 8, h: 6, }
  let strip : Placement = { id: "c", page: 0, x: 0, y: 0, w: 8, h: 2, }
  let before : Layout = {
    width: 8,
    height: 8,
    pages: 2,
    placements: [resident, other, strip],
  }
  let old = Map([("a", resident), ("b", other), ("c", strip)])
  let arrival = { ..strip, page: 1, y: 6, }
  let ps = [resident, other, arrival]
  fold_shadow(before, old, ps, [2, 1], [64, 48], [false, false], 2)
  assert_eq((ps[2].page, ps[2].y), (1, 6))
  ps[0] = { ..resident, y: 0, }
  fold_shadow(before, old, ps, [2, 1], [64, 48], [false, false], 2)
  assert_eq((ps[2].page, ps[2].y), (0, 6))
}

///|
test "corner folding protects slot replacement and contiguous uploads" {
  let keep : Array[Placement] = [
    { id: "b", page: 1, x: 0, y: 0, w: 6, h: 7, },
    { id: "pin", page: 1, x: 4, y: 7, w: 1, h: 1, },
    { id: "strip", page: 2, x: 3, y: 3, w: 1, h: 4, },
    { id: "tile", page: 2, x: 1, y: 5, w: 2, h: 2, },
  ]
  for takeover in [true, false] {
    let parts : Array[Placement] = if takeover {
      [
        { id: "a", page: 0, x: 0, y: 1, w: 8, h: 4, },
        { id: "old", page: 1, x: 6, y: 0, w: 1, h: 4, },
      ]
    } else {
      [
        { id: "a", page: 0, x: 0, y: 2, w: 2, h: 6, },
        { id: "aa", page: 0, x: 2, y: 2, w: 6, h: 6, },
      ]
    }
    let ps = parts + keep
    let before : Layout = { width: 8, height: 8, pages: 3, placements: ps, }
    let ids = [10, 7, 99]
    let live = ps.map(p => p.id).filter(id => id != "old")
    let r = reclaim_pages(
      before,
      ids,
      live,
      pinned=live.filter(id => id != "strip" && id != "tile"),
      move_budget=2,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (2, 2, 8L))
    let src = Map([])
    let dst = Map([])
    for p in ps {
      src[p.id] = if p.id == "old" { "strip" } else { p.id }
      if p.id != "old" {
        dst[p.id] = if p.id == "a" || (!takeover && p.id == "tile") {
          "new" + p.id
        } else {
          p.id
        }
      }
    }
    let plan = plan_migration(
      before,
      r.layout,
      before_ids=ids,
      after_ids=r.page_ids,
      before_keys=src,
      target_keys=dst,
      max_staging_bytes=if takeover { 256L } else { 512L },
      max_step_bytes=32,
    ).unwrap()
    if takeover {
      assert_eq(
        (plan.copy_bytes, plan.upload_bytes, plan.staging_bytes),
        (16L, 128L, 256L),
      )
    } else {
      assert_eq(plan.steps.length(), 16)
    }
  }
}

///|
test "reduced projections rank by effective trial and area limits" {
  for w in [3, 4] {
    let pages = if w == 3 { 68 } else { 43691 }
    let ps : Array[Placement] = [
      { id: "a", page: 0, x: 0, y: 1, w: 1, h: 1, },
      { id: "b", page: 0, x: 1, y: 1, w: 1, h: 1, },
      { id: "c", page: 0, x: w - 1, y: 1, w: 1, h: 1, },
      { id: "d", page: 1, x: 0, y: 0, w: w - 1, h: 2, },
      { id: "e", page: 2, x: 1, y: 0, w: w - 1, h: 2, },
    ]
    let pinned = Array::makei(65, i => "pin-" + i.to_string())
    for i, id in pinned {
      ps.push({ id, page: i + 3, x: 0, y: 0, w, h: 3, })
    }
    let before : Layout = { width: w, height: 3, pages, placements: ps, }
    let plan = reclaim_pages(
      before,
      Array::makei(pages, i => i),
      ps.map(p => p.id),
      pinned~,
      move_budget=if w == 3 { 4 } else { 3 },
      max_moved_area=if w == 3 { 5L } else { 100L },
      max_trials=if w == 3 { 1 } else { 128 },
      max_retries=0,
    ).unwrap()
    assert_eq((plan.layout.pages, plan.moves, plan.moved_area), (67, 3, 3L))
    assert_true(plan.trials <= 2 && plan.retries == 0)
  }
}

///|
test "rank the open pages of a sparse atlas before spending a single trial" {
  // A locked dot rules out retiring its page. The two remaining
  // pages cannot both retire without moving that dot.
  // The strip fits above the dots without disturbing them.
  let ps : Array[Placement] = [
    { id: "square", page: 2, x: 0, y: 0, w: 2, h: 2, },
    { id: "strip", page: 0, x: 1, y: 0, w: 2, h: 1, },
  ]
  for i in 0..<3 {
    ps.push({ id: "dot" + i.to_string(), page: 1, x: i, y: 1, w: 1, h: 1, })
  }
  let pinned = Array::makei(65, i => "pin-" + i.to_string())
  for i, id in pinned {
    ps.push({ id, page: i + 3, x: 0, y: 0, w: 3, h: 3, })
  }
  pinned.push("dot1")
  let before : Layout = { width: 3, height: 3, pages: 65536, placements: ps, }
  let plan = reclaim_pages(
    before,
    Array::makei(65536, i => 2147483647 - i * 39),
    ps.map(p => p.id),
    pinned~,
    move_budget=4,
    max_trials=1,
    max_retries=0,
  ).unwrap()
  assert_eq((plan.layout.pages, plan.moves, plan.moved_area), (67, 1, 2L))
  assert_eq(plan.moved, ["strip"])
  assert_eq((plan.trials, plan.retries, plan.proof), (1, 0, "none"))
}

///|
test "a single remaining receiver can have too few usable gaps" {
  // Each fixed page leaves just one column. The first release needs
  // five 2x1 rectangles on page 0, whose separate gaps hold at most
  // four. Ranking the cut that leaves page 2 first saves one move.
  let items = [
    (0, 0, 2, 6),
    (0, 0, 1, 2),
    (0, 3, 0, 2),
    (0, 3, 1, 3),
    (1, 4, 3, 2),
    (2, 2, 2, 2),
    (2, 0, 2, 2),
    (2, 1, 1, 2),
    (2, 2, 0, 2),
  ]
  let ps : Array[Placement] = []
  for i, entry in items {
    let (page, x, y, w) = entry
    ps.push({ id: "m" + i.to_string(), page, x, y, w, h: 1, })
  }
  let pinned = Array::makei(65, i => "P" + i.to_string())
  for i, id in pinned {
    ps.push({ id, page: i + 3, x: 0, y: 0, w: 5, h: 4, })
  }
  let before : Layout = { width: 6, height: 4, pages: 68, placements: ps, }
  for
    (trials, moves, area, split, want) in [
      (1, 8, 36L, false, (66, 5, 15L)),
      (2, 8, 36L, false, (66, 5, 15L)),
      (1, 5, 15L, false, (66, 5, 15L)),
      (1, 5, 14L, false, (67, 1, 2L)),
      (1, 8, 36L, true, (66, 6, 12L)),
    ] {
    // Shifting m6 down one row leaves enough short gaps but no
    // place for the full-width bar. Keep the cheaper cut then.
    ps[6] = { ..ps[6], y: if split { 3 } else { 2 }, }
    let r = reclaim_pages(
      before,
      Array::makei(68, i => i),
      ps.map(p => p.id),
      pinned~,
      move_budget=moves,
      max_moved_area=area,
      max_trials=trials,
      max_retries=0,
    ).unwrap()
    assert_eq((r.trials, r.retries), (trials, 0))
    assert_eq((r.layout.pages, r.moves, r.moved_area), want)
    assert_true(r.search_nodes < 30000 && !r.optimal)
    assert_true(validate_layout(r.layout) is Ok(_))
  }
}

///|
test "do not drop an exact strip or spend a trial retiring the last receiver" {
  for gap in [1, 2] {
    let ps : Array[Placement] = [
      { id: "tile", page: 0, x: 0, y: 0, w: 2, h: 2, },
    ]
    let pinned = Array::makei(257, i => "pin-" + i.to_string())
    for i, id in pinned {
      ps.push({
        id,
        page: i + 1,
        x: 0,
        y: 0,
        w: 4 - (if i == 0 { gap } else { 1 }),
        h: 3,
      })
    }
    let before : Layout = { width: 4, height: 3, pages: 258, placements: ps, }
    let plan = reclaim_pages(
      before,
      Array::makei(258, i => 1000 + i),
      ps.map(p => p.id),
      pinned~,
      move_budget=1,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    if gap == 1 {
      assert_eq(
        (plan.trials, plan.layout.pages, plan.proof),
        (0, 258, "exhaustive"),
      )
    } else {
      assert_eq(
        (plan.trials, plan.layout.pages, plan.retired_ids),
        (1, 257, [1000]),
      )
    }
    assert_true(plan.optimal)
  }
}

///|
test "compact a fragmented source row without changing dense votes" {
  for width in [3, 4] {
    let ps : Array[Placement] = [
      { id: "left", page: 0, x: 0, y: 0, w: width - 1, h: 2, },
      { id: "right", page: 1, x: 1, y: 0, w: width - 1, h: 2, },
      { id: "b", page: 2, x: 1, y: 1, w: 1, h: 1, },
      { id: "a", page: 2, x: 0, y: 1, w: 1, h: 1, },
      { id: "c", page: 2, x: width - 1, y: 1, w: 1, h: 1, },
    ]
    let before : Layout = { width, height: 3, pages: 3, placements: ps, }
    let ids = [100, 99, 57]
    let r = reclaim_pages(
      before,
      ids,
      ps.map(p => p.id),
      pinned=["left", "right"],
      move_budget=3,
      max_trials=1,
      max_retries=0,
    ).unwrap()
    assert_eq((r.layout.pages, r.moves, r.moved_area), (2, 3, 3L))
    assert_eq(r.invalidated, ["a", "b", "c"])
    let keys = Map([])
    for p in ps {
      keys[p.id] = p.id
    }
    for allow_copy in [true, false] {
      let plan = plan_migration(
        before,
        r.layout,
        before_ids=ids,
        after_ids=r.page_ids,
        before_keys=keys,
        target_keys=keys,
        allow_copy~,
      ).unwrap()
      assert_eq(plan.staging_bytes, (width * 12).to_int64())
      assert_eq(
        plan.copy_bytes + plan.upload_bytes,
        ((width * 2 + 1) * 4).to_int64(),
      )
      assert_eq(
        plan.steps.length(),
        if allow_copy {
          width - 1
        } else {
          5 - width
        },
      )
    }
  }
}

///|
test "page index resolves the last probe and rebuilds on long clusters" {
  let ids : Array[Int32] = []
  let filled : Array[Bool] = Array::make(256, false)
  for id in 0..<65536 {
    if page_slot(id, 255) == 255 {
      ids.push(id)
      if ids.length() == 33 {
        break
      }
    }
  }
  let extra = ids.pop().unwrap()
  for id in 0..<65536 {
    let slot = page_slot(id, 255)
    if slot >= 32 && slot < 255 && !filled[slot] {
      filled[slot] = true
      ids.push(id)
      if ids.length() == 128 {
        break
      }
    }
  }
  let direct = checked_page_ids(128, ids).unwrap()
  assert_true(direct is Direct(_, _))
  for i, id in ids {
    assert_eq(direct.get(id), Some(i))
  }
  assert_eq(direct.get(extra), None)
  let crowded = ids.copy()
  crowded[127] = extra
  let rebuilt = checked_page_ids(128, crowded).unwrap()
  assert_true(rebuilt is General(_))
  for i, id in crowded {
    assert_eq(rebuilt.get(id), Some(i))
  }
  assert_eq(rebuilt.get(ids[127]), None)
  crowded[127] = crowded[31]
  assert_true(checked_page_ids(128, crowded) is Err(_))
  crowded[127] = -1
  assert_true(checked_page_ids(128, crowded) is Err(_))
}

///|
test "physical ID bounds at the maximum page count" {
  let ids = Array::makei(65536, i => {
    if i == 65535 {
      2147483647
    } else {
      i * 8192
    }
  })
  let index = checked_page_ids(65536, ids).unwrap()
  assert_eq(index.get(0), Some(0))
  assert_eq(index.get(2147483647), Some(65535))
  assert_eq(index.get(8193), None)
  assert_true(checked_page_ids(65535, ids) is Err(_))
}
