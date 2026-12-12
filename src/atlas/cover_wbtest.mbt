///|
/// Small independent oracle: try each remaining piece in a fixed order at
/// every integer origin on a 3x3 board. No skyline, corner rule or pruning.
fn tiny_cover(items : Array[Sprite], i : Int32, occupied : Int32) -> Bool {
  if i == items.length() {
    return occupied == 511
  }
  let s = items[i]
  for y in 0..<(4 - s.h) {
    for x in 0..<(4 - s.w) {
      let mask = tiny_cells(x, y, s.w, s.h)
      if (mask & occupied) == 0 && tiny_cover(items, i + 1, occupied | mask) {
        return true
      }
    }
  }
  false
}

///|
fn tiny_cells(x : Int32, y : Int32, w : Int32, h : Int32) -> Int32 {
  let mut mask = 0
  for j in y..<(y + h) {
    for i in x..<(x + w) {
      mask = mask | (1 << (3 * j + i))
    }
  }
  mask
}

///|
test "exact cover agrees with all origins for small pinned tilings" {
  let shapes = Array::makei(9, i => (1 + i % 3, 1 + i / 3))
  let mut solved = 0
  let mut impossible = 0
  for (w, h) in shapes {
    for x in 0..<(4 - w) {
      for y in 0..<(4 - h) {
        let old : Placement = { id: "pin", x, y, w, h, page: 0, }
        let stable : Layout = {
          width: 3,
          height: 3,
          pages: 1,
          placements: [old],
        }
        let rest : Array[Sprite] = []
        fn choose(first : Int32, left : Int32) -> Unit raise {
          if left == 0 {
            let stats = SearchStats::new()
            let items = rest.copy()
            items.push({ id: "pin", w, h, })
            let result = fit_exact_cover(stable, items, [old], 1, stats)
            let oracle = tiny_cover(rest, 0, tiny_cells(x, y, w, h))
            assert_eq(result is Some(_), oracle)
            assert_false(stats.cover_limit_hit)
            if result is Some(plan) {
              assert_true(
                plan.placements.any(p => {
                  p.id == old.id &&
                  p.x == x &&
                  p.y == y &&
                  p.w == w &&
                  p.h == h &&
                  p.page == 0
                }),
              )
              assert_true(validate_layout(plan) is Ok(_))
              assert_eq(plan.placements.length(), items.length())
              solved += 1
            } else {
              impossible += 1
            }
            return
          }
          for j in first..<shapes.length() {
            let (rw, rh) = shapes[j]
            if rw * rh <= left {
              rest.push({ id: rest.length().to_string(), w: rw, h: rh, })
              choose(j, left - rw * rh)
              ignore(rest.pop())
            }
          }
        }
        if w * h < 9 {
          choose(0, 9 - w * h)
        }
      }
    }
  }
  assert_true(solved > 300 && impossible > 300)
}
