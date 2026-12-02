///|
test "every 3x3 tile pattern covers exactly its clipped dirty pixels once" {
  let width = 7
  let height = 8
  let tile = 3
  for mask in 0..<512 {
    let runs : Array[TileRun] = []
    for row in 0..<3 {
      for column in 0..<3 {
        if ((mask >> (row * 3 + column)) & 1) == 1 {
          runs.push({ row, start: column, end: column + 1, })
        }
      }
    }
    let regions = patch_regions(width, height, tile, runs).unwrap()
    let copies = Array::make(width * height, 0)
    for i, r in regions {
      assert_true(r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0)
      assert_true(r.x + r.w <= width && r.y + r.h <= height)
      if i > 0 {
        let prev = regions[i - 1]
        assert_true(prev.y < r.y || (prev.y == r.y && prev.x < r.x))
      }
      for y in r.y..<(r.y + r.h) {
        for x in r.x..<(r.x + r.w) {
          copies[y * width + x] += 1
        }
      }
    }
    for y in 0..<height {
      for x in 0..<width {
        let bit = y / tile * 3 + x / tile
        assert_true(copies[y * width + x] == ((mask >> bit) & 1))
      }
    }
  }
}

///|
test "reject bad dimensions, overlapping, empty, unordered and out-of-bounds tile runs" {
  let unit : TileRun = { row: 0, start: 0, end: 1, }
  for
    runs in [
      [unit, unit],
      [{ ..unit, row: 1, }, unit],
      [{ ..unit, start: -1, }],
      [{ ..unit, end: 0, }],
      [{ ..unit, end: 4, }],
      [{ ..unit, row: 2, }],
      [{ ..unit, row: -1, }],
    ] {
    assert_true(patch_regions(20, 16, 8, runs) is Err(_))
  }
  for
    (w, h, tile) in [
      (0, 1, 8),
      (1, 0, 8),
      (16385, 1, 8),
      (1, 16385, 8),
      (2, 2, 0),
    ] {
    assert_true(patch_regions(w, h, tile, []) is Err(_))
  }
  assert_true(patch_regions(16384, 16384, 1, []).unwrap().is_empty())
  let oversized = patch_regions(1, 2, 2147483647, [unit]).unwrap()
  assert_true(oversized is [{ x: 0, y: 0, w: 1, h: 2, }])
}
