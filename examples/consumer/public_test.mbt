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

///|
test "consumer can invalidate only changed atlas coordinates" {
  let first = @atlas.pack(8, 8, [{ id: "old", w: 2, h: 2, }], None).unwrap()
  let next = @atlas.pack(8, 8, [{ id: "new", w: 2, h: 2, }], Some(first)).unwrap()
  let delta = @atlas.diff_layout(first, next).unwrap()
  assert_true(@atlas.validate_layout(next) is Ok(_))
  assert_true(delta.added == ["new"] && delta.removed == ["old"])
  assert_true(delta.moved.is_empty() && delta.resized.is_empty())
}
