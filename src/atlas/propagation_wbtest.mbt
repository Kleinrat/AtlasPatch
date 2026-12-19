///|
test "successive cuts retain maximal fragments in traversal order" {
  // Several source rectangles are split by the same cut. A containing
  // fragment can appear either before or after the one it replaces.
  let mut free = fresh(8, 8)
  for (x, y, w, h) in [(2, 3, 2, 2), (1, 1, 4, 2), (5, 2, 2, 4), (0, 5, 3, 2)] {
    free = reserve(free, { x, y, w, h, })
  }
  assert_eq(free.map(r => (r.x, r.y, r.w, r.h)), [
    (0, 0, 1, 5),
    (0, 3, 2, 2),
    (7, 0, 1, 8),
    (5, 0, 3, 2),
    (4, 3, 1, 5),
    (0, 0, 8, 1),
    (3, 5, 2, 3),
    (3, 6, 5, 2),
    (0, 7, 8, 1),
  ])
}

///|
test "failed separation chains roll back before exploring their siblings" {
  // The original full-sweep solver first found this layout at node 834.
  // Include the largest legal page to exercise coordinate bounds.
  for u in [1, 2048] {
    let pin : Placement = {
      id: "p",
      page: 0,
      x: 2 * u,
      y: 2 * u,
      w: 2 * u,
      h: 2 * u,
    }
    let stable : Layout = {
      width: 8 * u,
      height: 8 * u,
      pages: 1,
      placements: [pin],
    }
    let sprites : Array[Sprite] = [
      { id: "p", w: 2 * u, h: 2 * u, },
      { id: "a", w: 3 * u, h: u, },
      { id: "b", w: 2 * u, h: 2 * u, },
      { id: "c", w: u, h: 3 * u, },
      { id: "d", w: u, h: 4 * u, },
      { id: "e", w: 4 * u, h: 6 * u, },
    ]
    let stats = SearchStats::new()
    let plan = fit_mixed(stable, sprites, [pin], 1, 0, stats).unwrap()
    assert_true(validate_layout(plan) is Ok(_))
    assert_eq(stats.nodes, 834)
    assert_eq(stats.trials, 1)
    assert_true(!stats.node_limit_hit && !stats.region_limit_hit)
    assert_eq(plan.placements.map(p => (p.id, p.x, p.y)), [
      ("a", 0, 0),
      ("b", 3 * u, 0),
      ("c", 3 * u, 4 * u),
      ("d", 0, u),
      ("e", 4 * u, 2 * u),
      ("p", 2 * u, 2 * u),
    ])
  }
}
