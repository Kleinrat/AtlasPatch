///|
test "after private compaction measure the next budget against visible slots" {
  // The host kept 10 and 20. The renderer previously retired 10 and
  // drew both a and b on 20. The next host version adds c to 10.
  let visible : @atlas.Layout = {
    width: 2,
    height: 1,
    pages: 1,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "b", page: 0, x: 1, y: 0, w: 1, h: 1, },
    ],
  }
  let incoming : @atlas.Layout = {
    width: 2,
    height: 1,
    pages: 2,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "c", page: 0, x: 1, y: 0, w: 1, h: 1, },
      { id: "b", page: 1, x: 1, y: 0, w: 1, h: 1, },
    ],
  }
  let names = incoming.placements.map(p => p.id)
  let rebased = @atlas.reclaim_pages(incoming, [10, 20], names).unwrap()
  assert_eq(rebased.moves, 0)
  let a = rebased.layout.placements.iter().find_first(p => p.id == "a").unwrap()
  assert_eq(rebased.page_ids[a.page], 10)
  let grid = @atlas.refresh_grid(
    visible,
    [20],
    names,
    cell_width=1,
    cell_height=1,
    fresh_ids=[21],
    pinned=["a"],
  ).unwrap()
  assert_eq(grid.added, ["c"])
  assert_eq(grid.moves + grid.logical_changes, 0)
  assert_eq(grid.page_ids, [20, 21])
  let keys = Map([("a", "red"), ("b", "green")])
  let bank = @atlas.AtlasStream::new(visible, [20], keys).unwrap()
  let handle = bank.lookup("a").unwrap()
  let latest = Map([("a", "red"), ("b", "green"), ("c", "blue")])
  let ticket = bank
    .begin(0L, grid.layout, grid.page_ids, latest, max_bytes=4)
    .unwrap()
  assert_eq(ticket.upload_bytes, 4L)
  assert_eq(ticket.copy_bytes, 0L)
  while bank.next_frame(ticket).unwrap() is Some(batch) {
    bank.acknowledge(ticket, batch).unwrap()
  }
  assert_eq(bank.commit(ticket).unwrap(), 1L)
  assert_eq(bank.resolve(handle), Some(0))
  let retry = @atlas.refresh_grid(
    grid.layout,
    grid.page_ids,
    names,
    cell_width=1,
    cell_height=1,
  ).unwrap()
  assert_eq(retry.moves + retry.logical_changes, 0)
  assert_eq(retry.page_ids, grid.page_ids)
}
