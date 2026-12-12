///|
test "independent consumer checks both the result and the grid certificate" {
  let old : @atlas.Layout = {
    width: 8,
    height: 8,
    pages: 3,
    placements: [
      { id: "cursor", page: 0, x: 0, y: 0, w: 4, h: 4, },
      { id: "book", page: 2, x: 0, y: 0, w: 4, h: 4, },
    ],
  }
  let sprites : Array[@atlas.Sprite] = [
    { id: "cursor", w: 4, h: 4, },
    { id: "book", w: 4, h: 4, },
  ]
  let report = @atlas.pack_with_report(8, 8, sprites, Some(old), move_budget=1).unwrap()
  assert_true(report.optimal && report.proof == "grid")
  assert_true(report.stable_pages == 3 && report.layout.pages == 1)
  assert_true(report.anchor_moves == 1 && report.moved_area == 16L)
  assert_true(@atlas.diff_layout(old, report.layout).unwrap().moved == ["book"])
}
