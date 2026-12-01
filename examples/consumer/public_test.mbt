///|
test "independent consumer updates atlas through the public API" {
  let first = @atlas.pack(32, 32, [{ id: "cursor", w: 16, h: 16, }], None).unwrap()
  let second = @atlas.pack(
    32,
    32,
    [{ id: "cursor", w: 16, h: 16, }, { id: "icon", w: 4, h: 4, }],
    Some(first),
    move_budget=1,
  ).unwrap()
  let cursor = second.placements[second.placements
    .search_by(p => p.id == "cursor")
    .unwrap()]
  assert_true(
    cursor.page == first.placements[0].page &&
    cursor.x == first.placements[0].x &&
    cursor.y == first.placements[0].y,
  )
}
