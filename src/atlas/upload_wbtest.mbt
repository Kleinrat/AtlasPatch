///|
test "relaxing the call limit keeps a cheaper column partition" {
  let runs : Array[TileRun] = []
  for row in [0, 2, 4, 6, 8] {
    for x in [0, 5] {
      runs.push({ row, start: x, end: x + 1, })
    }
  }
  for cap in [2, 3, 4, 5, 32, 2147483647] {
    let p = plan_uploads(24, 36, 4, runs, max_calls=cap).unwrap()
    assert_eq(p.bytes, 1152L)
    assert_eq(p.regions.length(), 2)
  }
}

///|
test "upload batches cover all 512 clipped masks at every tested call price" {
  for mask in 0..<512 {
    let runs : Array[TileRun] = []
    for i in 0..<9 {
      if ((mask >> i) & 1) == 1 {
        runs.push({ row: i / 3, start: i % 3, end: i % 3 + 1, })
      }
    }
    for (cost, cap) in [(0, 20), (1, 1), (8, 3), (256, 16), (2147483647, 2)] {
      let plan = plan_uploads(7, 8, 3, runs, call_cost=cost, max_calls=cap).unwrap()
      assert_true(
        plan.regions.length() <= cap &&
        plan.regions.length() <= plan.dirty_regions,
      )
      let copied = Array::make(7 * 8, false)
      let mut bytes = 0L
      for r in plan.regions {
        assert_true(
          r.x >= 0 &&
          r.y >= 0 &&
          r.w > 0 &&
          r.h > 0 &&
          r.x + r.w <= 7 &&
          r.y + r.h <= 8,
        )
        for y in r.y..<(r.y + r.h) {
          for x in r.x..<(r.x + r.w) {
            copied[y * 7 + x] = true
            bytes += 4L
          }
        }
      }
      assert_true(bytes == plan.bytes && bytes <= plan.full_bytes)
      assert_eq(plan.full_bytes, 224L)
      for y in 0..<8 {
        for x in 0..<7 {
          let dirty = ((mask >> (y / 3 * 3 + x / 3)) & 1) == 1
          assert_true(!dirty || copied[y * 7 + x])
          if cost == 0 {
            assert_eq(copied[y * 7 + x], dirty)
          }
        }
      }
    }
  }
}

///|
test "transfer cost merges small gaps but keeps far-apart pixels separate" {
  let runs : Array[TileRun] = [
    { row: 0, start: 0, end: 1, },
    { row: 0, start: 2, end: 3, },
    { row: 0, start: 99, end: 100, },
  ]
  let plan = plan_uploads(100, 1, 1, runs, call_cost=8).unwrap()
  assert_eq(plan.regions.length(), 2)
  assert_eq(plan.bytes, 16L)
  assert_eq(plan_uploads(100, 1, 1, runs, max_calls=1).unwrap().bytes, 400L)
  assert_eq(plan_uploads(16384, 16384, 1, []).unwrap().bytes, 0L)
  assert_eq(plan_uploads(16384, 16384, 1, []).unwrap().full_bytes, 1073741824L)
  assert_true(plan_uploads(8, 9, 1, [], max_calls=0) is Err(_))
  assert_true(plan_uploads(8, 9, 1, [], call_cost=-1) is Err(_))
  assert_true(plan_uploads(8, 9, 1, runs) is Err(_))
}

///|
test "a two-call ceiling need not force one bounding upload" {
  let runs : Array[TileRun] = [
    { row: 0, start: 0, end: 1, },
    { row: 0, start: 99, end: 100, },
    { row: 2, start: 0, end: 1, },
    { row: 2, start: 99, end: 100, },
  ]
  let plan = plan_uploads(100, 3, 1, runs, call_cost=0, max_calls=2).unwrap()
  assert_eq(plan.bytes, 24L)
  assert_eq(plan.regions.length(), 2)
  assert_eq(
    plan_uploads(100, 3, 1, runs, call_cost=1200, max_calls=2).unwrap().regions.length(),
    1,
  )
}

///|
test "bounded partitions can separate columns even for long interleaved runs" {
  for rows in [5, 31, 49, 2049] {
    let runs : Array[TileRun] = []
    for i in 0..<rows {
      for x in [0, 255] {
        runs.push({ row: i * 2, start: x, end: x + 1, })
      }
    }
    let h = 2 * rows - 1
    let plan = plan_uploads(256, h, 1, runs, call_cost=0, max_calls=2).unwrap()
    assert_eq(plan.bytes, 8L * h.to_int64())
    assert_eq(plan.regions.length(), 2)
  }
}
