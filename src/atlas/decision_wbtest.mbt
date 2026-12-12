///|
test "frontier, four policies, identical costs and independent hard limits" {
  let a : UpdateCandidate = {
    id: "a",
    pages: 1,
    anchor_moves: 2,
    moved_area: 16L,
    transfer_bytes: 99L,
  }
  let b : UpdateCandidate = {
    id: "b",
    pages: 2,
    anchor_moves: 1,
    moved_area: 8L,
    transfer_bytes: 11L,
  }
  let c : UpdateCandidate = {
    id: "c",
    pages: 3,
    anchor_moves: 0,
    moved_area: 0L,
    transfer_bytes: 22L,
  }
  let d : UpdateCandidate = { ..a, id: "d", transfer_bytes: 100L, }
  let e : UpdateCandidate = { ..b, id: "e", }
  let candidates = [e, c, d, b, a]
  for
    (policy, winner) in [
      (Memory, "a"),
      (Traffic, "b"),
      (Stable, "c"),
      (Balanced, "b"),
    ] {
    let result = choose_update(candidates, policy).unwrap()
    assert_eq(result.frontier, ["a", "b", "c", "e"])
    assert_eq(result.feasible, ["a", "b", "c", "d", "e"])
    assert_eq(result.selected, Some(winner))
  }
  for
    result in [
      choose_update(candidates, Traffic, max_pages=1),
      choose_update(candidates, Memory, max_anchor_moves=0),
      choose_update(candidates, Stable, max_moved_area=7L),
      choose_update(candidates, Stable, max_transfer_bytes=12L),
    ].map(r => r.unwrap()) {
    assert_true(result.frontier.length() < 4 && result.selected is Some(_))
  }
  let none = choose_update(candidates, Stable, max_transfer_bytes=10L).unwrap()
  assert_eq(none.frontier, [])
  assert_eq(none.selected, None)
}

///|
test "large exact costs, duplicate ids and invalid limits" {
  let a : UpdateCandidate = {
    id: "a",
    pages: 1,
    anchor_moves: 1,
    moved_area: 9223372036854775807L,
    transfer_bytes: 9007199254740993L,
  }
  let b : UpdateCandidate = { ..a, id: "b", transfer_bytes: 9007199254740992L, }
  assert_eq(choose_update([a, b], Balanced).unwrap().selected, Some("b"))
  assert_true(choose_update([a, a], Memory) is Err(_))
  assert_true(choose_update([a], Traffic, max_anchor_moves=-1) is Err(_))
  assert_true(choose_update([{ ..a, moved_area: -1L, }], Stable) is Err(_))
}
