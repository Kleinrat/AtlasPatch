///|
/// Four fixed slots on two pages. Zero means absent. Every other key
/// produces a 3x3 asymmetric image, surrounded by transparent gaps.
fn scene(
  prefix : String,
  tokens : Array[Int32],
) -> (@atlas.Layout, Map[String, String], Array[Array[Int32]]) {
  let placements : Array[@atlas.Placement] = []
  let keys : Map[String, String] = Map([])
  let pixels = Array::makei(2, _ => Array::make(32, 0))
  for i, token in tokens {
    if token == 0 {
      continue
    }
    let id = prefix + i.to_string()
    let page = i / 2
    let x = i % 2 * 4
    placements.push({ id, page, x, y: 1, w: 3, h: 3, })
    keys[id] = token.to_string()
    for dy in 0..<3 {
      for dx in 0..<3 {
        pixels[page][(dy + 1) * 8 + x + dx] = token * 100 + dy * 10 + dx
      }
    }
  }
  ({ width: 8, height: 4, pages: 2, placements, }, keys, pixels)
}

///|
test "migration replays every combination of gaps, repeats, moves and new pixels" {
  let (before, before_keys, old) = scene("old", [1, 2, 3, 1])
  // Reverse physical order and rename every sprite. Keys 1..3 can be
  // copied, key 4 must be uploaded. Include cycles and emptied pages.
  for mask in 0..<625 {
    let target = [mask % 5, mask / 5 % 5, mask / 25 % 5, mask / 125]
    let (after, target_keys, expected) = scene("new", target)
    for allow_copy in [true, false] {
      let limit = 4 + mask % 37
      let plan = @atlas.plan_migration(
        before,
        after,
        before_ids=[91, 23],
        after_ids=[23, 91],
        before_keys~,
        target_keys~,
        max_step_bytes=limit,
        allow_copy~,
      ).unwrap()
      assert_eq(plan.pages.length(), 2)
      let actual = Array::makei(2, _ => Array::make(32, 0))
      let mut staging = 0L
      let mut copies = 0L
      let mut uploads = 0L
      for page, mapping in plan.pages {
        assert_eq(mapping.page, page)
        if old[1 - page] == expected[page] {
          assert_eq(mapping.reuse, 1 - page)
          actual[page] = old[1 - page].copy()
        } else {
          assert_eq(mapping.reuse, -1)
          staging += 128L
          for i in (page * 2)..<(page * 2 + 2) {
            if target[i] != 0 {
              if allow_copy && target[i] <= 3 {
                copies += 36L
              } else {
                uploads += 36L
              }
            }
          }
        }
      }
      assert_eq(plan.staging_bytes, staging)
      assert_eq(plan.copy_bytes, copies)
      assert_eq(plan.upload_bytes, uploads)
      let mut moved = 0L
      // Reverse execution is safe because all reads are immutable and
      // destinations are disjoint. No step may write a retained page.
      for s in plan.steps.rev() {
        assert_eq(plan.pages[s.page].reuse, -1)
        assert_true(s.w > 0 && s.h > 0 && s.w * s.h * 4 <= limit)
        assert_true(s.x >= 0 && s.y >= 0 && s.x + s.w <= 8 && s.y + s.h <= 4)
        assert_true(
          s.sx >= 0 && s.sy >= 0 && s.sx + s.w <= 8 && s.sy + s.h <= 4,
        )
        let src = match s.kind {
          Copy => {
            assert_true(allow_copy)
            old[s.source]
          }
          Upload => {
            assert_true(s.source == -1 && s.sx == s.x && s.sy == s.y)
            expected[s.page]
          }
        }
        for dy in 0..<s.h {
          for dx in 0..<s.w {
            let index = (s.y + dy) * 8 + s.x + dx
            assert_eq(actual[s.page][index], 0)
            actual[s.page][index] = src[(s.sy + dy) * 8 + s.sx + dx]
            moved += 4L
          }
        }
      }
      assert_eq(moved, copies + uploads)
      assert_eq(actual, expected)
    }
  }
}

///|
test "migration handles a three-page cycle, zero-byte replay and staging refusal" {
  let placements : Array[@atlas.Placement] = Array::makei(3, i => {
    id: i.to_string(),
    page: i,
    x: 1,
    y: 1,
    w: 4,
    h: 3,
  })
  let atlas : @atlas.Layout = { width: 6, height: 4, pages: 3, placements, }
  let ids = [2147483647, 0, 219]
  let keys : Map[String, String] = { "0": "red", "1": "blue", "2": "green" }
  let target : Map[String, String] = { "0": "blue", "1": "green", "2": "red" }
  fn rotate(
    old : Map[String, String],
    cap : Int64,
  ) -> Result[@atlas.MigrationPlan, String] {
    @atlas.plan_migration(
      atlas,
      atlas,
      before_ids=ids,
      after_ids=ids,
      before_keys=old,
      target_keys=target,
      max_staging_bytes=cap,
    )
  }
  assert_true(rotate(keys, 287L) is Err(_))
  let plan = rotate(keys, 288L).unwrap()
  assert_eq(plan.steps.map(s => s.source), [1, 2, 0])
  assert_eq(plan.copy_bytes, 144L)
  assert_eq(plan.upload_bytes, 0L)
  assert_eq(plan.staging_bytes, 288L)
  let replay = rotate(target, 0L).unwrap()
  assert_eq(replay.steps.length(), 0)
  assert_eq(replay.pages.map(p => p.reuse), [0, 1, 2])
  assert_true(
    replay.copy_bytes == 0L &&
    replay.upload_bytes == 0L &&
    replay.staging_bytes == 0L,
  )
}
