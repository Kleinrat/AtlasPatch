///|
test "tall additions can reach the lower bound without moving a single pin" {
  let pin : Placement = { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, }
  let old : Layout = { width: 3, height: 3, pages: 1, placements: [pin], }
  let items : Array[Sprite] = [
    { id: "a", w: 1, h: 1, },
    { id: "b", w: 3, h: 1, },
    { id: "c", w: 1, h: 2, },
  ]
  for budget in [0, 1, 2147483647] {
    let plan = pack_with_report(3, 3, items, Some(old), move_budget=budget).unwrap()
    assert_true(validate_layout(plan.layout) is Ok(_))
    assert_eq(plan.stable_pages, 1)
    assert_eq(plan.layout.pages, 1)
    assert_true(plan.optimal && plan.anchor_moves == 0)
    assert_eq(diff_layout(old, plan.layout).unwrap().moved, [])
  }
}

///|
test "a short wide replacement must leave the tall slot for a narrower image" {
  let old : Layout = {
    width: 8,
    height: 6,
    pages: 1,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 4, h: 6, },
      { id: "b", page: 0, x: 4, y: 0, w: 4, h: 3, },
      { id: "c", page: 0, x: 4, y: 3, w: 3, h: 3, },
    ],
  }
  let items : Array[Sprite] = [
    { id: "short", w: 4, h: 2, },
    { id: "tall", w: 3, h: 5, },
    { id: "tiny", w: 2, h: 3, },
  ]
  let trial = reuse_slots(old, sprites_by_area(items), [], 1).unwrap()
  assert_true(validate_layout(trial) is Ok(_))
  assert_eq(trial.placements.map(p => (p.x, p.y, p.w, p.h)), [
    (4, 0, 4, 2),
    (0, 0, 3, 5),
    (4, 3, 2, 3),
  ])
  items[2] = { id: "too tall", w: 2, h: 4, }
  assert_true(reuse_slots(old, sprites_by_area(items), [], 1) is None)
}

///|
test "a full page table still has reusable slots, but cannot grow" {
  let pins : Array[Placement] = Array::makei(65535, i => {
    id: "p" + i.to_string(),
    page: i + 1,
    x: 0,
    y: 0,
    w: 2,
    h: 3,
  })
  pins.push({ id: "keep", page: 0, x: 0, y: 0, w: 1, h: 1, })
  pins.push({ id: "a", page: 0, x: 0, y: 2, w: 2, h: 1, })
  pins.push({ id: "b", page: 0, x: 1, y: 0, w: 1, h: 2, })
  let old : Layout = { width: 2, height: 3, pages: 65536, placements: pins, }
  let sprites : Array[Sprite] = pins.map(p => {
    id: if p.id == "a" || p.id == "b" {
      "new" + p.id
    } else {
      p.id
    },
    w: p.w,
    h: p.h,
  })
  let r = pack_with_report(2, 3, sprites, Some(old)).unwrap()
  assert_eq(r.layout.pages, 65536)
  assert_true(validate_layout(r.layout) is Ok(_))
  assert_eq(diff_layout(old, r.layout).unwrap().moved, [])
  sprites.push({ id: "excess", w: 2, h: 3, })
  assert_true(
    pack(2, 3, sprites, Some(old), move_budget=2147483647)
    is Err("too many pages"),
  )
}

///|
test "a scratch page can be reclaimed by a budgeted move at the format limit" {
  let pins : Array[Placement] = Array::makei(65536, i => {
    id: i.to_string(),
    page: i,
    x: 0,
    y: 0,
    w: 1,
    h: 1,
  })
  let old : Layout = { width: 1, height: 2, pages: 65536, placements: pins, }
  let sprites : Array[Sprite] = pins.map(p => { id: p.id, w: p.w, h: p.h, })
  sprites.push({ id: "new", w: 1, h: 2, })
  assert_true(pack(1, 2, sprites, Some(old)) is Err("too many pages"))
  let r = pack_with_report(1, 2, sprites, Some(old), move_budget=1).unwrap()
  assert_eq(r.layout.pages, 65536)
  assert_eq(r.stable_pages, 65537)
  assert_true(validate_layout(r.layout) is Ok(_))
  assert_eq(diff_layout(old, r.layout).unwrap().moved, ["65535"])
  assert_eq(r.anchor_moves, 1)
  assert_eq(r.moved_area, 1L)
  assert_false(r.optimal)
}

///|
test "replace a mixed set of IDs at zero budget without spilling into a new page" {
  let old : Layout = {
    width: 12,
    height: 12,
    pages: 1,
    placements: [
      { id: "a", page: 0, x: 2, y: 7, w: 10, h: 5, },
      { id: "old1", page: 0, x: 0, y: 0, w: 2, h: 12, },
      { id: "old2", page: 0, x: 2, y: 0, w: 4, h: 7, },
      { id: "old3", page: 0, x: 6, y: 0, w: 6, h: 7, },
    ],
  }
  let sprites : Array[Sprite] = [
    { id: "a", w: 10, h: 5, },
    { id: "item1", w: 2, h: 12, },
    { id: "item2", w: 4, h: 7, },
    { id: "item3", w: 6, h: 7, },
  ]
  for budget in [0, 1, 2147483647] {
    let r = pack_with_report(12, 12, sprites, Some(old), move_budget=budget).unwrap()
    assert_eq(r.stable_pages, 1)
    assert_eq(r.layout.pages, 1)
    assert_true(validate_layout(r.layout) is Ok(_))
    assert_true(r.optimal && r.anchor_moves == 0)
    let delta = diff_layout(old, r.layout).unwrap()
    assert_eq(delta.moved, [])
    assert_eq(delta.added, ["item1", "item2", "item3"])
    assert_eq(delta.removed, ["old1", "old2", "old3"])
  }
}

///|
test "matched holes and projected tail must not reuse occupied pixels" {
  let old : Layout = {
    width: 8,
    height: 4,
    pages: 2,
    placements: [
      { id: "pin", page: 0, x: 0, y: 0, w: 4, h: 4, },
      { id: "b", page: 0, x: 4, y: 2, w: 4, h: 2, },
      { id: "c", page: 0, x: 4, y: 0, w: 4, h: 2, },
      { id: "tail", page: 1, x: 4, y: 2, w: 4, h: 2, },
    ],
  }
  let sprites : Array[Sprite] = [
    { id: "tail", w: 4, h: 2, },
    { id: "pin", w: 4, h: 4, },
    { id: "new", w: 4, h: 2, },
  ]
  let sorted = sprites_by_area(sprites)
  let anchors = [old.placements[0], old.placements[3]]
  let trial = reuse_slots(old, sorted, anchors, 1).unwrap()
  assert_true(validate_layout(trial) is Ok(_))
  assert_eq(trial.placements[0].y, 0)
  let blocked : Placement = { ..anchors[1], y: 0, }
  let collision : Layout = {
    ..old,
    placements: [anchors[0], old.placements[1], old.placements[2], blocked],
  }
  assert_true(reuse_slots(collision, sorted, [anchors[0], blocked], 1) is None)
  let r = pack_with_report(8, 4, sprites, Some(collision), move_budget=1).unwrap()
  assert_true(validate_layout(r.layout) is Ok(_))
  assert_eq(r.layout.pages, 1)
  assert_eq(r.anchor_moves, 1)
  assert_eq(r.moved_area, 8L)
}
