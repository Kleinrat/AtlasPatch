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

///|
test "retire thirteen grid anchors without moving any other sprite" {
  let sprites : Array[Sprite] = Array::makei(32, i => {
    id: (100 + i).to_string(),
    w: 16,
    h: 16,
  })
  let old = pack(64, 64, sprites, None).unwrap()
  let kept = sprites[13:29].to_owned()
  let short = pack(64, 64, kept, Some(old), move_budget=12).unwrap()
  assert_true(
    short.pages == 2 && diff_layout(old, short).unwrap().moved.is_empty(),
  )
  for budget in [13, 16, 2147483647] {
    let plan = pack(64, 64, kept, Some(old), move_budget=budget).unwrap()
    assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
    let delta = diff_layout(old, plan).unwrap()
    assert_true(delta.moved == kept[3:].map(s => s.id))
  }
}

///|
test "grid compaction counts whole cells and respects off-grid blockers" {
  let cell : Placement = { id: "a", page: 0, x: 0, y: 0, w: 2, h: 2, }
  let tail = { ..cell, id: "b", page: 1, }
  let sprites : Array[Sprite] = [
    { id: "a", w: 2, h: 2, },
    { id: "b", w: 2, h: 2, },
  ]
  // 3x3 has enough area but cannot contain two 2x2 cells.
  let small : Layout = {
    width: 3,
    height: 3,
    pages: 2,
    placements: [cell, tail],
  }
  assert_true(
    pack(3, 3, sprites, Some(small), move_budget=2).unwrap().pages == 2,
  )
  let blocked = { ..small, width: 4, placements: [{ ..cell, x: 1, }, tail], }
  assert_true(
    pack(4, 3, sprites, Some(blocked), move_budget=1).unwrap().pages == 2,
  )
  assert_true(
    pack(4, 3, sprites, Some(blocked), move_budget=2).unwrap().pages == 1,
  )
}

///|
test "sparse grid with more than 32 bits of address space" {
  let first : Placement = { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, }
  let old : Layout = {
    width: 16384,
    height: 16384,
    pages: 65536,
    placements: [first, { ..first, id: "b", page: 65535, }],
  }
  let items : Array[Sprite] = old.placements.map(p => { id: p.id, w: 1, h: 1, })
  let plan = pack(16384, 16384, items, Some(old), move_budget=1).unwrap()
  assert_true(plan.pages == 1 && plan.placements[1].x == 1)
  assert_true(validate_layout(plan) is Ok(_))
}

///|
test "detailed diff records are ordered and preserve both sides" {
  let cell : Placement = { id: "still", page: 0, x: 0, y: 0, w: 2, h: 2, }
  let a = { ..cell, id: "move", x: 2, }
  let b = { ..cell, id: "resize", x: 4, }
  let c = { ..cell, id: "both", x: 6, }
  let gone = { ..cell, id: "gone", x: 8, }
  let new = { ..cell, id: "added", x: 10, }
  let before : Layout = {
    width: 16,
    height: 8,
    pages: 1,
    placements: [c, cell, b, gone, a],
  }
  let after : Layout = {
    ..before,
    pages: 2,
    placements: [
      new,
      { ..c, page: 1, w: 3, },
      { ..a, page: 1, },
      cell,
      { ..b, h: 3, },
    ],
  }
  let changes = diff_placements(before, after).unwrap()
  assert_true(
    changes.map(item => item.id) == ["added", "both", "gone", "move", "resize"],
  )
  assert_true(
    changes[0].before is None && changes[0].after is Some({ x: 10, .. }),
  )
  assert_true(!changes[0].moved && !changes[0].resized)
  assert_true(
    changes[1].before is Some({ page: 0, w: 2, .. }) &&
    changes[1].after is Some({ page: 1, w: 3, .. }),
  )
  assert_true(changes[1].moved && changes[1].resized)
  assert_true(
    changes[2].before is Some({ id: "gone", .. }) && changes[2].after is None,
  )
  assert_true(!changes[2].moved && !changes[2].resized)
  assert_true(changes[3].moved && !changes[3].resized)
  assert_true(!changes[4].moved && changes[4].resized)
  assert_true(diff_placements(before, before).unwrap().is_empty())
  let old_summary = diff_layout(before, after).unwrap()
  assert_true(
    old_summary.retained == 4 && old_summary.moved == ["both", "move"],
  )
  assert_true(
    old_summary.resized == ["both", "resize"] &&
    old_summary.added == ["added"] &&
    old_summary.removed == ["gone"],
  )
  let added = @json.to_json(changes[0])
  let removed = @json.to_json(changes[2])
  assert_true(
    added is Object(fields) &&
    fields.get("before") is Some(Null) &&
    fields.get("after") is Some(Object(_)),
  )
  assert_true(
    removed is Object(fields) &&
    fields.get("after") is Some(Null) &&
    fields.get("before") is Some(Object(_)),
  )
}

///|
test "detailed and summary diff reject the same invalid layouts" {
  let p : Placement = { id: "x", page: 0, x: 0, y: 0, w: 4, h: 4, }
  let good : Layout = { width: 16, height: 8, pages: 1, placements: [p], }
  let overlap = { ..good, placements: [p, { ..p, id: "collision", x: 2, }], }
  for
    (a, b) in [
      (good, overlap),
      (overlap, good),
      (good, { ..good, height: 12, }),
    ] {
    guard diff_layout(a, b) is Err(summary) else {
      fail("expected invalid summary input")
    }
    assert_true(diff_placements(a, b) is Err(detail) && summary == detail)
  }
}
