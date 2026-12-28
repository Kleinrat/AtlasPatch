///|
test "commit a filtered atlas using physical page IDs and a shared frame budget" {
  let start : @atlas.Layout = {
    width: 4,
    height: 2,
    pages: 3,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "b", page: 1, x: 0, y: 0, w: 2, h: 2, },
      { id: "c", page: 2, x: 0, y: 0, w: 2, h: 2, },
      { id: "old", page: 2, x: 2, y: 0, w: 2, h: 2, },
    ],
  }
  let ids = [5, 61, 7]
  let keys = Map([
    ("a", "red"),
    ("b", "blue"),
    ("c", "green"),
    ("old", "remove"),
  ])
  let bank = @atlas.AtlasStream::new(start, ids, keys).unwrap()
  let pinned = bank.lookup("c").unwrap()
  let moved = bank.lookup("a").unwrap()
  let cut = @atlas.reclaim_pages(
    start,
    ids,
    ["a", "b", "c"],
    move_budget=1,
    pinned=["b", "c"],
    max_moved_area=4L,
  ).unwrap()
  assert_eq(cut.moved, ["a"])
  assert_eq(cut.retired_ids, [5])
  keys.remove("old")
  let ticket = bank
    .begin(0L, cut.layout, cut.page_ids, keys, max_bytes=8, max_calls=1)
    .unwrap()
  assert_eq(ticket.upload_bytes, 0L)
  assert_eq(ticket.copy_bytes, 32L)
  assert_eq(ticket.staging_bytes, 32L)
  let mut calls = 0
  while bank.next_frame(ticket).unwrap() is Some(part) {
    assert_true(part.bytes <= 8L)
    for op in part.steps() {
      assert_true(op.kind is Copy)
      calls += 1
    }
    assert_true(bank.resolve(pinned) is Some(2))
    bank.acknowledge(ticket, part).unwrap()
  }
  assert_eq(calls, 4)
  assert_eq(bank.commit(ticket).unwrap(), 1L)
  // Only a dense page index changed for c. The physically relocated a
  // needs a fresh handle, and the deleted sprite is no longer available.
  assert_true(bank.resolve(pinned) is Some(0))
  assert_true(bank.resolve(moved) is None)
  assert_true(bank.resolve(bank.lookup("a").unwrap()) is Some(_))
  assert_true(bank.lookup("old") is None)
  let repeat = bank.begin(1L, cut.layout, cut.page_ids, keys).unwrap()
  assert_eq(repeat.step_count, 0)
  assert_eq(repeat.staging_bytes, 0L)
}
