///|
fn mock_grid(
  ids : Array[Int32],
  tiles : Array[(String, Int32, Int32, Byte)],
) -> Snapshot {
  let assets : Map[String, Bytes] = Map([])
  let placements : Array[@ap.Placement] = []
  for tile in tiles {
    let (id, page, x, red) = tile
    assets[id] = Bytes::from_array([red, 0, 0, 0])
    placements.push({ id, page, x, y: 0, w: 1, h: 1, })
  }
  let geometry : @ap.Layout = {
    width: 2,
    height: 1,
    pages: ids.length(),
    placements,
  }
  { geometry, physical: ids, assets, rgba: bake(geometry, assets).unwrap(), }
}

///|
test "same pixels do not transfer ownership, even with reordered page IDs" {
  let old = mock_grid([8], [("a", 0, 0, 1), ("b", 0, 1, 2)])
  let next = mock_grid([9, 8], [("x", 1, 0, 3), ("y", 0, 0, 1), ("b", 1, 1, 2)])
  let base = View::new(old).unwrap()
  assert_eq(base.update(0L, next).unwrap().staging_bytes, 16L)
  let view = View::new(old).unwrap()
  let a = view.lookup("a").unwrap()
  let b = view.lookup("b").unwrap()
  let kept = view.prefer_reuse(0L, next, max_bytes=4, max_calls=1).unwrap()
  assert_eq(kept.pages()[1], old.pages()[0])
  assert_true(next.pages()[1] != old.pages()[0])
  assert_true(view.update(0L, kept, max_staging_bytes=7L) is Err(_))
  assert_false(view.update(0L, kept, proceed=_ => false).unwrap().committed)
  assert_true(view.resolve(a) is Some(_))
  assert_true(view.lookup("y") is None)
  let changed = view.update(0L, kept, max_bytes=4, max_calls=1).unwrap()
  assert_eq(changed.staging_bytes, 8L)
  assert_true(view.resolve(a) is None)
  assert_true(view.resolve(b) is Some(_))
  assert_true(view.lookup("y") is Some(_))
  assert_true(view.prefer_reuse(0L, next) is Err(_))
  assert_eq(view.update(changed.revision, kept).unwrap().calls, 0)
}

///|
test "another changed cell blocks reuse, as does a hidden RGB difference" {
  let view = View::new(mock_grid([8], [("a", 0, 0, 1), ("b", 0, 1, 2)])).unwrap()
  for
    next in [
      mock_grid([8, 9], [("x", 0, 0, 3), ("b", 0, 1, 4), ("y", 1, 0, 1)]),
      mock_grid([8, 9], [("x", 0, 0, 3), ("b", 0, 1, 2), ("y", 1, 0, 5)]),
      mock_grid([8], [("y", 0, 0, 1), ("b", 0, 1, 2)]),
    ] {
    assert_eq(view.prefer_reuse(0L, next).unwrap().pages(), next.pages())
    assert_true(view.prefer_reuse(0L, next, max_calls=0) is Err(_))
  }
}

///|
test "skip an unsalvageable match before rescuing a page with an empty slot" {
  let old = mock_grid([7, 8], [
    ("a", 0, 0, 1),
    ("b", 0, 1, 2),
    ("c", 1, 0, 3),
    ("d", 1, 1, 4),
  ])
  let next = mock_grid([7, 8, 9], [
    ("b", 0, 1, 5),
    ("d", 1, 1, 4),
    ("y", 2, 0, 1),
    ("z", 2, 1, 3),
  ])
  let view = View::new(old).unwrap()
  let kept = view.prefer_reuse(0L, next).unwrap()
  assert_eq(kept.pages()[1], old.pages()[1])
  assert_eq(kept.pages()[0], next.pages()[0])
  assert_eq(view.update(0L, kept).unwrap().staging_bytes, 16L)
}
