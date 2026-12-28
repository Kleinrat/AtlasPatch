///|
test "migration merges adjacent translated cells without crossing gaps or sources" {
  let cells : Array[Placement] = Array::makei(4, i => {
    id: i.to_string(),
    page: 0,
    x: i % 2 * 2,
    y: i / 2,
    w: 2,
    h: 1,
  })
  let before : Layout = { width: 7, height: 3, pages: 1, placements: cells, }
  let after : Layout = {
    ..before,
    placements: cells.map(p => { ..p, x: p.x + 2, y: p.y + 1, }),
  }
  let keys : Map[String, String] = { "0": "A", "1": "B", "2": "C", "3": "D" }
  fn migrate(
    src : Layout,
    dst : Layout,
    target_keys : Map[String, String],
  ) -> MigrationPlan {
    plan_migration(
      src,
      dst,
      before_ids=[2],
      after_ids=[2],
      before_keys=keys,
      target_keys~,
    ).unwrap()
  }
  let plan = migrate(before, after, keys)
  assert_eq(plan.steps.length(), 1)
  let step = plan.steps[0]
  assert_true(step.kind is Copy && step.sx == 0 && step.sy == 0)
  assert_true(step.w == 4 && step.h == 2 && step.x == 2 && step.y == 1)
  let shuffled = migrate(
    { ..before, placements: cells.rev(), },
    { ..after, placements: after.placements.rev(), },
    keys,
  )
  assert_eq(@json.to_json(plan), @json.to_json(shuffled))
  let split = migrate(before, after, { "0": "B", "1": "A", "2": "E", "3": "F" })
  assert_eq(split.steps.map(s => s.source), [0, 0, -1])
  assert_eq(split.steps.map(s => s.sx), [2, 0, 2])
  assert_true(split.copy_bytes == 16L && split.upload_bytes == 16L)
  let gap = migrate(
    before,
    {
      ..after,
      placements: after.placements.map(p => {
        if p.x == 4 {
          { ..p, x: 5, }
        } else {
          p
        }
      }),
    },
    keys,
  )
  assert_eq(gap.steps.length(), 2)
  assert_eq(gap.copy_bytes, 32L)
  let resized = migrate(
    before,
    { ..after, placements: after.placements.map(p => { ..p, w: 1, }), },
    keys,
  )
  assert_true(resized.copy_bytes == 0L && resized.upload_bytes == 16L)
}

///|
test "migration bounds expansion and accumulates large byte counts without page buffers" {
  let pixels : Array[Placement] = Array::makei(4, i => {
    id: i.to_string(),
    page: i,
    x: 0,
    y: 0,
    w: 16384,
    h: 16384,
  })
  let before : Layout = {
    width: 16384,
    height: 16384,
    pages: 0,
    placements: [],
  }
  let after : Layout = { ..before, pages: 4, placements: pixels, }
  let keys : Map[String, String] = { "0": "A", "1": "B", "2": "C", "3": "D" }
  fn upload(
    max_staging_bytes : Int64,
    max_step_bytes : Int32,
  ) -> Result[MigrationPlan, String] {
    plan_migration(
      before,
      after,
      before_ids=[],
      after_ids=[1, 2, 3, 4],
      before_keys=Map([]),
      target_keys=keys,
      max_staging_bytes~,
      max_step_bytes~,
    )
  }
  let plan = upload(4294967296L, 2147483647).unwrap()
  assert_eq(plan.steps.length(), 4)
  assert_eq(plan.staging_bytes, 4294967296L)
  assert_eq(plan.upload_bytes, 4294967296L)
  assert_true(upload(4294967295L, 2147483647) is Err(_))
  assert_true(upload(4294967296L, 4) is Err(_))
  assert_true(upload(4294967296L, 3) is Err(_))
  assert_true(upload(-1L, 4) is Err(_))
  let copy = plan_migration(
    after,
    after,
    before_ids=[5, 6, 7, 8],
    after_ids=[1, 2, 3, 4],
    before_keys=keys,
    target_keys=keys,
    max_step_bytes=2147483647,
  ).unwrap()
  assert_eq(copy.copy_bytes, 4294967296L)
  assert_eq(copy.upload_bytes, 0L)
  assert_eq(copy.pages.map(p => p.reuse), [-1, -1, -1, -1])
}

///|
test "migration rejects incomplete or ambiguous page, key and geometry inputs" {
  let p : Placement = { id: "A", page: 0, x: 0, y: 0, w: 2, h: 2, }
  let layout : Layout = { width: 4, height: 4, pages: 2, placements: [p], }
  let keys : Map[String, String] = { "A": "same" }
  for ids in [[0], [0, 0], [0, -1], [1, 2, 3]] {
    assert_true(migration_index(layout, ids, keys) is Err(_))
  }
  for
    bad in [
      Map([]),
      { "A": "" },
      { "B": "same" },
      { "A": "same", "B": "other" },
    ] {
    assert_true(migration_index(layout, [1, 2], bad) is Err(_))
  }
  for
    bad in [
      { ..layout, width: 5, },
      { ..layout, placements: [p, p], },
      { ..layout, placements: [p, { ..p, id: "B", }], },
      { ..layout, placements: [{ ..p, x: 2147483647, }], },
    ] {
    for (before, after) in [(bad, layout), (layout, bad)] {
      assert_true(
        plan_migration(
          before,
          after,
          before_ids=[1, 2],
          after_ids=[1, 2],
          before_keys=keys,
          target_keys=keys,
        )
        is Err(_),
      )
    }
  }
}

///|
test "migration follows adjacent duplicate sources when a grid changes physical ID" {
  let cells : Array[Placement] = Array::makei(256, i => {
    id: i.to_string(),
    page: 0,
    x: i % 16 * 8,
    y: i / 16 * 8,
    w: 8,
    h: 8,
  })
  let grid : Layout = { width: 128, height: 128, pages: 1, placements: cells, }
  let keys : Map[String, String] = Map([])
  for cell in cells {
    keys[cell.id] = "repeat"
  }
  let result = plan_migration(
    grid,
    grid,
    before_ids=[1],
    after_ids=[2],
    before_keys=keys,
    target_keys=keys,
  ).unwrap()
  assert_eq(result.steps.length(), 1)
  assert_eq(result.copy_bytes, 65536L)
  assert_eq(result.upload_bytes, 0L)
}
