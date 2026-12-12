///|
test "mixed cards can save a page by moving only additions at any scale" {
  for u in [1, 32, 4096] {
    let side = 4 * u
    let a : Sprite = { id: "a", w: u, h: u, }
    let b : Sprite = { id: "b", w: 2 * u, h: 2 * u, }
    let old = pack(side, side, [a, b, { id: "c", w: 2 * u, h: 3 * u, }], None).unwrap()
    let sprites = [
      a,
      b,
      { ..b, id: "n", },
      { id: "o", w: 2 * u, h: u, },
      { id: "p", w: u, h: 3 * u, },
    ]
    assert_eq(pack(side, side, sprites, Some(old)).unwrap().pages, 2)
    assert_eq(pack(side, side, sprites, None).unwrap().pages, 2)
    for budget in [1, 2] {
      let plan = pack(side, side, sprites, Some(old), move_budget=budget).unwrap()
      assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
      assert_true(diff_layout(old, plan).unwrap().moved.is_empty())
    }
  }
}

///|
test "shift a vertical blocker sideways to leave room for a full row" {
  let old : Layout = {
    width: 3,
    height: 4,
    pages: 1,
    placements: [
      { id: "a", page: 0, x: 1, y: 0, w: 1, h: 3, },
      { id: "d", page: 0, x: 0, y: 3, w: 2, h: 1, },
    ],
  }
  let sprites : Array[Sprite] = [
    { id: "a", w: 1, h: 3, },
    { id: "d", w: 2, h: 1, },
    { id: "new", w: 3, h: 1, },
  ]
  for budget in [1, 2] {
    let plan = pack(3, 4, sprites, Some(old), move_budget=budget).unwrap()
    assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
    assert_eq(diff_layout(old, plan).unwrap().moved, ["a"])
    let report = pack_with_report(3, 4, sprites, Some(old), move_budget=budget).unwrap()
    assert_true(report.optimal && report.proof == "exhaustive")
    assert_true(report.stable_pages == 2 && report.page_lower_bound == 1)
    assert_true(report.anchor_moves == 1 && report.moved_area == 3L)
  }
}

///|
test "wide and tall items strengthen the area bound in either direction" {
  for (w, h) in [(6, 4), (4, 6), (6, 6)] {
    let sprites : Array[Sprite] = Array::makei(3, i => {
      id: i.to_string(),
      w,
      h,
    })
    let report = pack_with_report(10, 10, sprites, None).unwrap()
    let expected = if w == h { 3 } else { 2 }
    assert_true(report.optimal && report.proof == "lower_bound")
    assert_eq(report.page_lower_bound, expected)
    assert_eq(report.layout.pages, expected)
  }
}

///|
test "reserve keeps exactly the maximal free rectangles after scattered cuts" {
  let mut free = fresh(7, 6)
  let cuts : Array[Rect] = []
  for (x, y) in [(1, 4), (3, 1), (6, 5), (0, 2), (3, 4), (1, 1), (4, 3)] {
    let cut : Rect = { x, y, w: 1, h: 1, }
    cuts.push(cut)
    free = reserve(free, cut)
    for i, a in free {
      for j, b in free {
        assert_true(i == j || !b.contains(a))
      }
    }
    for left in 0..<7 {
      for top in 0..<6 {
        for w in 1..<(8 - left) {
          for h in 1..<(7 - top) {
            let box : Rect = { x: left, y: top, w, h, }
            assert_eq(
              free.any(r => r.contains(box)),
              !cuts.any(c => c.intersects(box)),
            )
          }
        }
      }
    }
  }
}

///|
test "equal move counts prefer less area and exclude resized survivors" {
  let old = pack(
    4,
    3,
    [
      { id: "a", w: 1, h: 1, },
      { id: "b", w: 2, h: 1, },
      { id: "c", w: 1, h: 1, },
      { id: "d", w: 1, h: 1, },
      { id: "e", w: 3, h: 2, },
      { id: "f", w: 2, h: 1, },
    ],
    None,
  ).unwrap()
  let sprites : Array[Sprite] = [
    { id: "b", w: 2, h: 1, },
    { id: "c", w: 1, h: 1, },
    { id: "e", w: 3, h: 1, },
    { id: "f", w: 1, h: 1, },
    { id: "new", w: 2, h: 2, },
  ]
  let plan = pack(4, 3, sprites, Some(old), move_budget=1).unwrap()
  assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
  let moved = diff_placements(old, plan)
    .unwrap()
    .filter(c => c.moved && !c.resized)
  assert_eq(moved.map(c => c.id), ["c"])
}

///|
test "retire a mixed tail beyond the ranked prefix without disturbing page zero" {
  let sprites : Array[Sprite] = Array::makei(29, i => {
    id: (100 + i).to_string(),
    w: 16,
    h: 16,
  })
  sprites.push({ id: "small", w: 8, h: 8, })
  let old = pack(64, 64, sprites, None).unwrap()
  let kept = sprites[14:].to_owned()
  assert_eq(pack(64, 64, kept, Some(old), move_budget=13).unwrap().pages, 2)
  for budget in [14, 16] {
    let plan = pack(64, 64, kept, Some(old), move_budget=budget).unwrap()
    assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
    assert_eq(diff_layout(old, plan).unwrap().moved, kept[2:].map(s => s.id))
  }
}

///|
test "a larger budget still considers the whole sparse suffix" {
  let placements : Array[Placement] = Array::makei(4, i => {
    id: "low" + i.to_string(),
    page: 0,
    x: i + 4,
    y: 9,
    w: 1,
    h: 1,
  })
  for i in 0..<14 {
    placements.push({
      id: (100 + i).to_string(),
      page: 26 + i,
      x: 5,
      y: 5,
      w: 1,
      h: 1 + i % 2,
    })
  }
  let old : Layout = { width: 10, height: 10, pages: 40, placements, }
  let sprites : Array[Sprite] = placements.map(p => {
    id: p.id,
    w: p.w,
    h: p.h,
  })
  let short = pack(10, 10, sprites, Some(old), move_budget=13).unwrap()
  assert_eq(short.pages, 27)
  for budget in [14, 15, 18, 2147483647] {
    let plan = pack(10, 10, sprites, Some(old), move_budget=budget).unwrap()
    assert_true(plan.pages == 1 && validate_layout(plan) is Ok(_))
    assert_eq(diff_layout(old, plan).unwrap().moved.length(), 14)
  }
}
