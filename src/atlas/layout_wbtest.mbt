///|
test "reuse a removed sprite's exact slot" {
  let old = pack(
    8,
    4,
    [{ id: "a", w: 4, h: 4, }, { id: "b", w: 4, h: 4, }],
    None,
  ).unwrap()
  let next = pack(
    8,
    4,
    [{ id: "b", w: 4, h: 4, }, { id: "c", w: 4, h: 4, }],
    Some(old),
  ).unwrap()
  assert_true(next.pages == 1 && next.placements[0].id == "b")
  assert_true(next.placements[0].x == old.placements[1].x)
  assert_true(next.placements[1].x == old.placements[0].x)
}

///|
test "reject overlap even if the next version removes the overlapping pair" {
  let old : Layout = {
    width: 8,
    height: 8,
    pages: 1,
    placements: [
      { id: "a", x: 0, y: 0, w: 5, h: 5, page: 0, },
      { id: "b", x: 3, y: 3, w: 5, h: 5, page: 0, },
    ],
  }
  assert_true(pack(8, 8, [], Some(old)) is Err(_))
}

///|
test "reject size, sprite and previous-page mismatches" {
  assert_true(pack(2, 2, [{ id: "a", w: 3, h: 1, }], None) is Err(_))
  assert_true(pack(0, 2, [], None) is Err(_))
  assert_true(
    pack(2, 2, [{ id: "a", w: 1, h: 1, }, { id: "a", w: 1, h: 1, }], None)
    is Err(_),
  )
  assert_true(
    pack(2, 2, [], Some({ width: 8, height: 8, pages: 0, placements: [], }))
    is Err(_),
  )
}

///|
test "retire trailing pages while preserving interior page indices" {
  let old = pack(
    2,
    2,
    [{ id: "a", w: 2, h: 2, }, { id: "b", w: 2, h: 2, }],
    None,
  ).unwrap()
  let keep_b = pack(2, 2, [{ id: "b", w: 2, h: 2, }], Some(old)).unwrap()
  assert_true(keep_b.pages == 2 && keep_b.placements[0].page == 1)
  assert_true(pack(2, 2, [], Some(keep_b)).unwrap().pages == 0)
}

///|
test "budget moves just one diagonal blocker and saves a page" {
  let old : Layout = {
    width: 8,
    height: 8,
    pages: 1,
    placements: [
      { id: "a", x: 0, y: 0, w: 4, h: 4, page: 0, },
      { id: "b", x: 4, y: 4, w: 4, h: 4, page: 0, },
    ],
  }
  let input : Array[Sprite] = [
    { id: "a", w: 4, h: 4, },
    { id: "b", w: 4, h: 4, },
    { id: "long", w: 4, h: 8, },
  ]
  let strict = pack(8, 8, input, Some(old)).unwrap()
  let compacted = pack(8, 8, input, Some(old), move_budget=1).unwrap()
  assert_true(strict.pages == 2 && compacted.pages == 1)
  let moved = compacted.placements.filter(p => {
    old.placements.any(o => {
      o.id == p.id && (o.x != p.x || o.y != p.y || o.page != p.page)
    })
  })
  assert_true(moved.length() == 1)
}

///|
test "a one-page result retains its original coordinates for any budget" {
  let old : Layout = {
    width: 8,
    height: 8,
    pages: 1,
    placements: [{ id: "a", page: 0, x: 5, y: 5, w: 2, h: 2, }],
  }
  let input : Array[Sprite] = [{ id: "a", w: 2, h: 2, }]
  let next = pack(8, 8, input, Some(old), move_budget=200).unwrap()
  assert_true(
    next.pages == 1 && next.placements[0].x == 5 && next.placements[0].y == 5,
  )
  assert_true(pack(8, 8, input, Some(old), move_budget=-1) is Err(_))
}

///|
test "a retired middle page can be reclaimed when the sole higher anchor moves" {
  let old : Layout = {
    width: 8,
    height: 8,
    pages: 3,
    placements: [
      { id: "a", x: 0, y: 0, w: 8, h: 8, page: 0, },
      { id: "z", x: 0, y: 0, w: 8, h: 8, page: 2, },
    ],
  }
  let sprites : Array[Sprite] = [
    { id: "a", w: 8, h: 8, },
    { id: "z", w: 8, h: 8, },
  ]
  assert_true(pack(8, 8, sprites, Some(old)).unwrap().pages == 3)
  assert_true(pack(8, 8, sprites, Some(old), move_budget=1).unwrap().pages == 2)
}

///|
test "sweep checks equal edges, nested intervals and collisions in a dense page" {
  let items : Array[Placement] = []
  for i in 0..<64 {
    items.push({
      id: i.to_string(),
      page: 0,
      x: i % 8 * 5,
      y: i / 8 * 5,
      w: 5,
      h: 5,
    })
  }
  let grid : Layout = { width: 40, height: 40, pages: 1, placements: items, }
  assert_true(validate_layout(grid) is Ok(_))
  let initial = items[63]
  for
    (x, y, w, h) in [
      (34, 35, 5, 5),
      (35, 34, 5, 5),
      (0, 0, 1, 1),
      (0, 0, 40, 40),
    ] {
    items[63] = { ..initial, x, y, w, h, }
    assert_true(validate_layout(grid) is Err(_))
  }
}

///|
test "geometry diff treats relocation and resize as independent changes" {
  let a : Placement = { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, }
  let b : Placement = { ..a, id: "b", x: 4, }
  let old : Layout = { width: 8, height: 8, pages: 1, placements: [a, b], }
  let next : Layout = {
    ..old,
    placements: [{ ..a, id: "new", }, { ..a, x: 2, w: 3, }],
  }
  let delta = diff_layout(old, next).unwrap()
  assert_true(
    delta.retained == 1 && delta.added == ["new"] && delta.removed == ["b"],
  )
  assert_true(delta.moved == ["a"] && delta.resized == ["a"])
  assert_true(diff_layout(old, { ..next, width: 9, }) is Err(_))
}

///|
test "a deletion-only update cannot retire more anchors than the budget" {
  let cell : Placement = { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, }
  let old : Layout = {
    width: 8,
    height: 8,
    pages: 4,
    placements: [
      cell,
      { ..cell, id: "removed", x: 4, },
      { ..cell, id: "x", page: 2, },
      { ..cell, id: "y", page: 2, x: 2, },
      { ..cell, id: "z", page: 3, },
    ],
  }
  let sprites : Array[Sprite] = ["z", "x", "a", "y"].map(id => {
    id,
    w: 2,
    h: 2,
  })
  let stable = pack(8, 8, sprites, Some(old)).unwrap()
  let (pages, moves) = compaction_floor(stable.pages, stable.placements, 1, 1)
  assert_true(pages == 3 && moves == 1)
  let next = pack(8, 8, sprites, Some(old), move_budget=1).unwrap()
  let delta = diff_layout(stable, next).unwrap()
  assert_true(next.pages == 3 && delta.moved == ["z"])
  let strict = pack(8, 8, sprites, Some(next), move_budget=1).unwrap()
  assert_true(
    strict.pages == 3 && diff_layout(next, strict).unwrap().moved.is_empty(),
  )
  let enough = pack(8, 8, sprites, Some(old), move_budget=3).unwrap()
  assert_true(
    enough.pages == 1 &&
    diff_layout(stable, enough).unwrap().moved == ["x", "y", "z"],
  )
}
