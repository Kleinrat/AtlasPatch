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
test "a pixel-only update leaves the MoonBit layout diff empty" {
  let before : @atlas.Layout = {
    width: 8,
    height: 8,
    pages: 1,
    placements: [{ id: "gem", page: 0, x: 1, y: 1, w: 2, h: 2, }],
  }
  let after : @atlas.Layout = { ..before, }
  let changes = @atlas.diff_layout(before, after).unwrap()
  assert_true(changes.retained == 1)
  assert_true(changes.added.is_empty() && changes.removed.is_empty())
  assert_true(changes.moved.is_empty() && changes.resized.is_empty())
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

///|
test "a renderer obtains both page rectangles for a relocated sprite" {
  let icon : @atlas.Placement = {
    id: "cursor",
    page: 0,
    x: 5,
    y: 1,
    w: 2,
    h: 2,
  }
  let old : @atlas.Layout = {
    width: 16,
    height: 8,
    pages: 1,
    placements: [icon],
  }
  let new : @atlas.Layout = {
    ..old,
    pages: 2,
    placements: [{ ..icon, page: 1, x: 0, }],
  }
  let changes = @atlas.diff_placements(old, new).unwrap()
  assert_true(changes.length() == 1)
  let change = changes[0]
  assert_true(change.id == "cursor" && change.moved && !change.resized)
  assert_true(change.before is Some({ page: 0, x: 5, .. }))
  assert_true(change.after is Some({ page: 1, x: 0, .. }))
}

///|
test "a texture uploader obtains one clipped copy rectangle for matching row spans" {
  let runs : Array[@atlas.TileRun] = [
    { row: 0, start: 1, end: 2, },
    { row: 0, start: 2, end: 3, },
    { row: 1, start: 1, end: 3, },
    { row: 3, start: 1, end: 3, },
  ]
  let updates = @atlas.patch_regions(20, 27, 8, runs).unwrap()
  // The empty tile row separates the last upload; right and bottom edges clip.
  assert_true(
    updates is [{ x: 8, y: 0, w: 12, h: 16, }, { x: 8, y: 24, w: 12, h: 3, }],
  )
}
