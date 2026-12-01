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
