///|
test "choose between real delivery costs and plan a clipped update" {
  let options : Array[@atlas.UpdateCandidate] = [
    {
      id: "retain",
      pages: 2,
      anchor_moves: 0,
      moved_area: 0L,
      transfer_bytes: 100L,
    },
    {
      id: "merge",
      pages: 1,
      anchor_moves: 1,
      moved_area: 16L,
      transfer_bytes: 180L,
    },
  ]
  let choice = @atlas.choose_update(options, Traffic).unwrap()
  assert_true(
    choice.selected == Some("retain") && choice.frontier.length() == 2,
  )
  let limited = @atlas.choose_update(options, Traffic, max_pages=1).unwrap()
  assert_true(limited.selected == Some("merge"))
  let update = @atlas.plan_uploads(10, 9, 4, [{ row: 2, start: 2, end: 3, }]).unwrap()
  assert_true(update.bytes == 8L && update.full_bytes == 360L)
  assert_true(update.regions[0].w == 2 && update.regions[0].h == 1)
}
