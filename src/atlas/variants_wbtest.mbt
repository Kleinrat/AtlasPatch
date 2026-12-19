///|
fn row_of_slots(ids : Array[String]) -> Layout {
  let placements : Array[Placement] = Array::makei(ids.length(), i => {
    id: ids[i],
    x: i * 2,
    y: 0,
    w: 2,
    h: 2,
    page: 0,
  })
  { width: 16, height: 2, pages: 1, placements, }
}

///|
test "variants keep anchors and match renamed content even with duplicate keys" {
  let old = row_of_slots(["A", "B", "C", "D", "E"])
  let target = row_of_slots(["A", "b", "c", "d", "e"])
  let seen : Map[String, String] = {
    "A": "same",
    "B": "X",
    "C": "Y",
    "D": "X",
    "E": "Z",
  }
  let wanted : Map[String, String] = {
    "A": "X",
    "b": "Y",
    "c": "Z",
    "d": "X",
    "e": "X",
  }
  let choices = update_variants(
    old,
    target,
    before_keys=seen,
    target_keys=wanted,
  ).unwrap()
  let chosen = choices[0]
  assert_eq(chosen.strategy, "content")
  assert_eq(chosen.layout.placements.map(p => p.x), [0, 4, 8, 2, 6])
  assert_eq(chosen.anchor_moves, 0)
  assert_eq(chosen.moved_area, 0L)
  for variant in choices {
    assert_true(validate_layout(variant.layout) is Ok(_))
    assert_true(diff_layout(old, variant.layout).unwrap().moved.is_empty())
  }
  let shuffled = update_variants(
    { ..old, placements: old.placements.rev(), },
    { ..target, placements: target.placements.rev(), },
    before_keys=seen,
    target_keys=wanted,
  ).unwrap()
  assert_eq(
    @json.to_json(shuffled).stringify(),
    @json.to_json(choices).stringify(),
  )
}

///|
test "content exchanges are atomic and compare all subsets of three cycles" {
  let plan = row_of_slots(["a", "b", "c", "d", "e", "f", "g", "h"])
  let old : Map[String, String] = {
    "a": "1",
    "b": "2",
    "c": "3",
    "d": "4",
    "e": "5",
    "f": "6",
    "g": "7",
    "h": "8",
  }
  let next : Map[String, String] = {
    "a": "2",
    "b": "1",
    "c": "4",
    "d": "5",
    "e": "3",
    "f": "7",
    "g": "6",
    "h": "9",
  }
  for
    (budget, count) in [
      (0, 0),
      (1, 0),
      (2, 2),
      (3, 3),
      (4, 4),
      (5, 6),
      (6, 6),
      (7, 7),
      (2147483647, 7),
    ] {
    let choices = update_variants(
      plan,
      plan,
      before_keys=old,
      target_keys=next,
      extra_moves=budget,
    ).unwrap()
    assert_eq(choices.length(), count)
    for v in choices {
      let diff = diff_layout(plan, v.layout).unwrap()
      assert_eq(diff.moved.length(), v.anchor_moves)
      assert_true(v.anchor_moves <= budget)
      assert_eq(v.moved_area, v.anchor_moves.to_int64() * 4L)
      for p in v.layout.placements {
        let prev = plan.placements[p.x / 2]
        if prev.id != p.id {
          assert_eq(old[prev.id], next[p.id])
        }
      }
    }
  }
}

///|
test "variant requests reject invalid inputs and close open paths within budget" {
  let plan = row_of_slots(["a", "b", "c"])
  assert_true(update_variants(plan, plan, extra_moves=-1) is Err(_))
  assert_true(update_variants(plan, { ..plan, width: 17, }) is Err(_))
  assert_true(update_variants(plan, row_of_slots(["a", "a"])) is Err(_))
  assert_true(update_variants({ ..plan, pages: 0, }, plan) is Err(_))
  let options = update_variants(
    plan,
    plan,
    before_keys={ "a": "1", "b": "2", "c": "3" },
    target_keys={ "a": "2", "b": "3", "c": "4" },
    extra_moves=3,
  ).unwrap()
  assert_true(options.any(v => v.layout.placements.map(p => p.x) == [2, 4, 0]))
  assert_true(options.any(v => v.layout.placements.map(p => p.x) == [2, 0, 4]))
  assert_true(options.any(v => v.layout.placements.map(p => p.x) == [0, 4, 2]))
  for v in options {
    assert_true(validate_layout(v.layout) is Ok(_))
    assert_true(v.strategy.has_prefix("chain"))
    assert_eq(v.moved_area, v.anchor_moves.to_int64() * 4L)
  }
}

///|
test "a path can start at the last lexical ID, cross pages and leave the other slots alone" {
  let plan = row_of_slots(["z", "b", "a", "t", "u", "v"])
  let plan = {
    ..plan,
    width: 4,
    pages: 3,
    placements: plan.placements.map(p => { ..p, page: p.x / 4, x: p.x % 4, }),
  }
  let before = { "z": "Z", "b": "B", "a": "A", "t": "T", "u": "U", "v": "V" }
  let after = { "z": "B", "b": "A", "a": "new", "t": "U", "u": "T", "v": "V" }
  for budget in [0, 1, 2, 3, 4, 5, 2147483647] {
    let variants = update_variants(
      plan,
      plan,
      before_keys=before,
      target_keys=after,
      extra_moves=budget,
    ).unwrap()
    let reversed = { ..plan, placements: plan.placements.rev(), }
    let shuffled = update_variants(
      reversed,
      reversed,
      before_keys=before,
      target_keys=after,
      extra_moves=budget,
    ).unwrap()
    assert_eq(
      @json.to_json(variants).stringify(),
      @json.to_json(shuffled).stringify(),
    )
    assert_eq(variants.is_empty(), budget < 2)
    assert_eq(variants.any(v => v.anchor_moves == 5), budget >= 5)
    assert_eq(variants.any(v => v.anchor_moves == 3), budget >= 3)
    for v in variants {
      assert_true(validate_layout(v.layout) is Ok(_))
      let diff = diff_layout(plan, v.layout).unwrap()
      assert_eq(diff.moved.length(), v.anchor_moves)
      assert_true(!diff.moved.contains("v"))
      assert_true(v.anchor_moves <= budget)
      assert_eq(v.moved_area, v.anchor_moves.to_int64() * 4L)
      if v.anchor_moves == 5 {
        let slots = v.layout.placements.map(p => {
          plan.placements[p.page * 2 + p.x / 2].id
        })
        // Sorted target IDs a,b,t,u,v,z. Only a must receive new pixels.
        assert_eq(slots, ["z", "a", "u", "t", "v", "b"])
      }
    }
  }
}

///|
test "an open path needs at least one match of both dimensions and content" {
  let row = row_of_slots(["a", "b", "c"])
  let old = {
    ..row,
    placements: row.placements.map(p => {
      if p.id == "b" {
        { ..p, w: 1, }
      } else {
        p
      }
    }),
  }
  let options = update_variants(
    old,
    old,
    before_keys={ "a": "a", "b": "b", "c": "c" },
    target_keys={ "a": "b", "b": "c", "c": "unknown" },
    extra_moves=3,
  ).unwrap()
  assert_true(options.is_empty())
}

///|
test "partial exchange matches the best pixel reuse on short cycles and duplicate targets" {
  let old = row_of_slots(["a", "b", "c", "d"])
  let keys = { "a": "0", "b": "1", "c": "2", "d": "3" }
  for
    (new_keys, budget) in [
      ({ "a": "0", "b": "2", "c": "3", "d": "1" }, 2),
      ({ "a": "1", "b": "0", "c": "0", "d": "1" }, 3),
    ] {
    let rows = update_variants(
      old,
      old,
      before_keys=keys,
      target_keys=new_keys,
      extra_moves=budget,
    ).unwrap()
    let mut best = 0
    for v in rows {
      assert_true(validate_layout(v.layout) is Ok(_))
      assert_true(v.anchor_moves <= budget)
      let kept = v.layout.placements.filter(p => {
        keys[old.placements[p.x / 2].id] == new_keys[p.id]
      })
      best = @cmp.maximum(best, kept.length())
    }
    assert_eq(best, 2)
  }
}
