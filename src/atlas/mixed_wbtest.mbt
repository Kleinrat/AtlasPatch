///|
test "a reflected search recovers a dense tail move without rotating sprites" {
  let shapes = [
    (1, 7),
    (4, 6),
    (2, 11),
    (6, 3),
    (1, 13),
    (2, 2),
    (1, 8),
    (1, 1),
    (5, 7),
    (2, 4),
    (3, 2),
    (3, 1),
    (6, 13),
    (1, 3),
    (1, 6),
    (2, 1),
    (6, 3),
  ]
  for scale in [1, 1024] {
    let side = 16 * scale
    let old : Layout = {
      width: side,
      height: side,
      pages: 2,
      placements: [
        {
          id: "r0",
          page: 1,
          x: 9 * scale,
          y: 9 * scale,
          w: scale,
          h: 7 * scale,
        },
        {
          id: "r1",
          page: 0,
          x: 3 * scale,
          y: 3 * scale,
          w: 4 * scale,
          h: 6 * scale,
        },
        {
          id: "retired",
          page: 0,
          x: scale,
          y: 3 * scale,
          w: 2 * scale,
          h: 11 * scale,
        },
        {
          id: "r3",
          page: 0,
          x: 10 * scale,
          y: 13 * scale,
          w: 6 * scale,
          h: 2 * scale,
        },
      ],
    }
    let sprites : Array[Sprite] = Array::makei(shapes.length(), i => {
      let (w, h) = shapes[i]
      { id: "r" + i.to_string(), w: w * scale, h: h * scale, }
    })
    let r = pack_with_report(side, side, sprites, Some(old), move_budget=1).unwrap()
    assert_true(r.optimal && r.layout.pages == 1 && r.anchor_moves == 1)
    assert_true(r.cover_limit_hit && r.cover_nodes <= 24000)
    assert_true(validate_layout(r.layout) is Ok(_))
    assert_eq(diff_layout(old, r.layout).unwrap().resized, ["r3"])
    assert_eq(r.moved_area, (7 * scale * scale).to_int64())
  }
}

///|
test "fragmented sprite sheet can fit by releasing the ninth anchor" {
  // Retained coordinates from the 184px Kenney sweep. Names are local.
  let slots = [
    (0, 136, 40, 20),
    (89, 71, 40, 40),
    (0, 69, 47, 67),
    (89, 0, 41, 71),
    (156, 0, 20, 52),
    (156, 78, 21, 16),
    (0, 0, 51, 69),
    (130, 0, 26, 84),
    (47, 69, 42, 74),
  ]
  let placements : Array[Placement] = Array::makei(slots.length(), i => {
    let (x, y, w, h) = slots[i]
    { id: i.to_string(), page: 0, x, y, w, h, }
  })
  let old : Layout = { width: 184, height: 184, pages: 1, placements, }
  let sprites : Array[Sprite] = placements.map(p => {
    id: p.id,
    w: p.w,
    h: p.h,
  })
  for (id, w, h) in [("a", 47, 67), ("b", 26, 84), ("c", 42, 67)] {
    sprites.push({ id, w, h, })
  }
  assert_eq(pack(184, 184, sprites, Some(old)).unwrap().pages, 2)
  for budget in [1, 2, 2147483647] {
    let r = pack_with_report(184, 184, sprites, Some(old), move_budget=budget).unwrap()
    assert_eq(r.layout.pages, 1)
    assert_true(validate_layout(r.layout) is Ok(_))
    assert_true(r.anchor_moves <= 1 && r.moved_area <= 3108L)
    assert_eq(r.optimal, r.anchor_moves == 0)
  }
}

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

///|
test "height tie-break saves a page on a fragmented 240px sheet" {
  // Reduced Kenney case 20-81. One release suffices with the old slots fixed.
  let slots = [
    ("s01", 134, 138, 42, 67),
    ("s02", 136, 84, 40, 40),
    ("s03", 48, 80, 47, 67),
    ("s05", 93, 147, 41, 71),
    ("s06", 93, 0, 47, 67),
    ("s07", 95, 67, 41, 71),
    ("s09", 202, 0, 20, 52),
    ("s11", 176, 0, 26, 84),
    ("s12", 0, 150, 51, 69),
    ("s13", 140, 0, 26, 84),
    ("s15", 0, 0, 51, 75),
    ("s16", 51, 147, 42, 74),
  ]
  let placements : Array[Placement] = slots.map(t => {
    let (id, x, y, w, h) = t
    { id, page: 0, x, y, w, h, }
  })
  let side = 240
  let old : Layout = { width: side, height: side, pages: 1, placements, }
  let sprites : Array[Sprite] = placements.map(p => {
    id: p.id,
    w: p.w,
    h: p.h,
  })
  for
    (id, w, h) in [
      ("s10", 43, 83),
      ("s00", 60, 61),
      ("s08", 20, 41),
      ("s14", 45, 78),
      ("s04", 47, 67),
    ] {
    sprites.push({ id, w, h, })
  }
  assert_eq(pack(side, side, sprites, Some(old)).unwrap().pages, 2)
  let r = pack_with_report(side, side, sprites, Some(old), move_budget=1).unwrap()
  assert_true(validate_layout(r.layout) is Ok(_))
  assert_eq(r.layout.pages, 1)
  assert_eq(r.anchor_moves, 1)
  assert_true(r.moved_area <= 2814L)
}

///|
test "height tie-break reduces moved area on a fragmented 344px sheet" {
  // Reduced Kenney case 40-24. One release suffices with the old slots fixed.
  let slots = [
    ("s00", 89, 216, 29, 29),
    ("s01", 141, 209, 43, 23),
    ("s02", 0, 0, 51, 75),
    ("s03", 51, 0, 60, 61),
    ("s05", 51, 144, 42, 67),
    ("s07", 111, 0, 60, 61),
    ("s08", 81, 303, 40, 40),
    ("s09", 137, 142, 47, 67),
    ("s10", 303, 216, 41, 71),
    ("s12", 261, 78, 47, 67),
    ("s14", 0, 75, 51, 75),
    ("s15", 68, 234, 16, 36),
    ("s16", 93, 144, 37, 72),
    ("s17", 219, 69, 42, 80),
    ("s18", 51, 61, 43, 83),
    ("s21", 94, 61, 43, 83),
    ("s22", 0, 150, 51, 75),
    ("s23", 261, 145, 42, 74),
    ("s24", 270, 0, 45, 78),
    ("s25", 0, 225, 51, 75),
    ("s27", 184, 149, 42, 74),
  ]
  let placements : Array[Placement] = slots.map(t => {
    let (id, x, y, w, h) = t
    { id, page: 0, x, y, w, h, }
  })
  let side = 344
  let old : Layout = { width: side, height: side, pages: 1, placements, }
  let sprites : Array[Sprite] = placements.map(p => {
    id: p.id,
    w: p.w,
    h: p.h,
  })
  for
    (id, w, h) in [
      ("s13", 42, 67),
      ("s20", 42, 80),
      ("s06", 51, 75),
      ("s26", 51, 69),
      ("s11", 60, 61),
      ("s19", 37, 72),
      ("s04", 48, 75),
    ] {
    sprites.push({ id, w, h, })
  }
  assert_eq(pack(side, side, sprites, Some(old)).unwrap().pages, 2)
  let r = pack_with_report(side, side, sprites, Some(old), move_budget=1).unwrap()
  assert_true(validate_layout(r.layout) is Ok(_))
  assert_eq(r.layout.pages, 1)
  assert_eq(r.anchor_moves, 1)
  assert_true(r.moved_area <= 841L)
}

///|
test "release layers match independent bit enumeration and Int64 caps" {
  let pool : Array[Placement] = Array::makei(12, i => {
    id: i.to_string(),
    page: i,
    x: 0,
    y: 0,
    w: 16384,
    h: 16384 - i % 3,
  })
  for cap in [536854528L, 2147483648L, 3221225472L] {
    for mandatory in [0, 1, 2] {
      let mask = (1 << mandatory) - 1
      let layers : Array[Array[(Int64, Int32)]] = Array::makei(13, _ => [])
      for bits in 0..<4096 {
        if (bits & mask) != mask {
          continue
        }
        let mut cost = 0L
        for i, p in pool {
          if (bits & (1 << i)) != 0 {
            cost += (p.w * p.h).to_int64()
          }
        }
        if cost <= cap {
          layers[bits.popcnt()].push((cost, bits))
        }
      }
      for i in mandatory..<12 {
        let expected = layers[i + 1]
        expected.sort()
        assert_eq(release_masks(pool, layers[i], cap), expected)
      }
    }
  }
}

///|
test "a previous pack target hitting its node cap must not prune the next target" {
  let rows = [
    ("a0", 0, 0, 0, 1, 1),
    ("a1", 0, 1, 1, 1, 1),
    ("a2", 0, 3, 0, 1, 1),
    ("a3", 0, 2, 2, 1, 1),
    ("a4", 0, 3, 3, 1, 1),
    ("a5", 0, 1, 4, 1, 1),
    ("a6", 0, 4, 6, 1, 1),
    ("a7", 0, 0, 6, 1, 1),
    ("z", 1, 3, 0, 1, 1),
  ]
  let placements : Array[Placement] = rows.map(t => {
    let (id, page, x, y, w, h) = t
    { id, page, x, y, w, h, }
  })
  let previous : Layout = { width: 7, height: 12, pages: 2, placements, }
  let sprites : Array[Sprite] = placements.map(p => {
    id: p.id,
    w: p.w,
    h: p.h,
  })
  sprites.push({ id: "big", w: 4, h: 6, })
  sprites.push({ id: "big2", w: 4, h: 6, })
  let r = pack_with_report(7, 12, sprites, Some(previous), move_budget=5).unwrap()
  assert_true(r.node_limit_hit)
  assert_eq((r.search_nodes, r.trials), (8669, 138))
  assert_true(validate_layout(r.layout) is Ok(_))
}
