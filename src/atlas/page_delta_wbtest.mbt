///|
test "page recipes preserve physical IDs across two generations without sharing arrays" {
  let b = page_case([3, 36, 16])
  let ids = [17, 411, 82]
  let keep = b.placements
    .filter(p => p.id != "5" && p.id != "37" && p.id != "38")
    .map(p => p.id)
  let cut = reclaim_pages(b, ids, keep, move_budget=3).unwrap()
  let d = page_delta(b, ids, cut.layout, cut.page_ids).unwrap()
  assert_eq(d.moves.length(), 3)
  assert_eq(d.removed.length(), 1)
  cut.page_ids.clear()
  assert_eq(d.page_ids, [82, 411])
  b.placements.sort_by((a, b) => b.id.lexical_compare(a.id))
  let result = replay_pages(b, ids, d).unwrap()
  assert_eq(
    @json.to_json(result).stringify(),
    @json.to_json(cut.layout).stringify(),
  )
  let fresh = reclaim_pages(result, d.page_ids, ["0", "1", "36"], move_budget=3).unwrap()
  let again = page_delta(result, d.page_ids, fresh.layout, fresh.page_ids).unwrap()
  let end = replay_pages(result, d.page_ids, again).unwrap()
  assert_eq(end.pages, 1)
  assert_eq(end.placements.length(), 3)
  let empty : Layout = { ..end, pages: 0, placements: [], }
  let clear = page_delta(end, again.page_ids, empty, []).unwrap()
  assert_eq(clear.removed, [(0, 3)])
  assert_eq(replay_pages(end, again.page_ids, clear).unwrap().pages, 0)
  assert_true(page_delta(empty, [], end, again.page_ids) is Err(_))
}

///|
test "page recipes use UTF-16 ID order with supplementary code points" {
  let b : Layout = {
    width: 2,
    height: 1,
    pages: 1,
    placements: [
      { id: "\u{e001}", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "🍊", page: 0, x: 1, y: 0, w: 1, h: 1, },
    ],
  }
  let one = reclaim_pages(b, [1], ["\u{e001}"]).unwrap()
  let d = page_delta(b, [1], one.layout, [1]).unwrap()
  assert_eq(d.removed, [(0, 1)])
  let end = replay_pages(b, [1], d).unwrap()
  assert_eq(end.placements[0].id, "\u{e001}")
}

///|
test "replay refuses invalid ranges, stale pages, no-ops, overlap and extents" {
  let b = page_case([2, 1])
  let ids = [77, 88]
  let d : PageDelta = { page_ids: ids, removed: [], moves: [], }
  for
    bad in [
      { ..d, page_ids: [77], },
      { ..d, page_ids: [77, 77], },
      { ..d, page_ids: [11, 88], },
      { ..d, removed: [(0, 0)], },
      { ..d, removed: [(-1, 1)], },
      { ..d, removed: [(2, 2147483647)], },
      { ..d, removed: [(2147483647, 1)], },
      { ..d, removed: [(2, 1)], },
      { ..d, removed: [(0, 1), (1, 1)], },
      { ..d, moves: [(-1, 0, 0, 0)], },
      { ..d, moves: [(3, 0, 0, 0)], },
      { ..d, moves: [(0, 0, 0, 0)], },
      { ..d, moves: [(0, 1, 0, 0)], },
      { ..d, moves: [(0, 2, 0, 0)], },
      { ..d, moves: [(0, 0, 81, 0)], },
      { ..d, moves: [(0, 0, 16, 0)], },
      { ..d, moves: [(0, 0, 32, 0), (0, 0, 48, 0)], },
      { ..d, moves: [(1, 0, 32, 0), (0, 0, 48, 0)], },
      { ..d, removed: [(0, 1)], moves: [(0, 0, 32, 0)], },
    ] {
    assert_true(replay_pages(b, ids, bad) is Err(_))
  }
  assert_true(page_delta(b, ids, b, [77, 22]) is Err(_))
  let c = page_case([2, 1])
  c.placements[0] = { ..c.placements[0], w: 13, }
  assert_true(page_delta(b, ids, c, ids) is Err(_))
  c.placements[0] = { ..c.placements[0], id: "other", }
  assert_true(page_delta(b, ids, c, ids) is Err(_))
}
