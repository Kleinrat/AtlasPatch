///|
/// The first half of the pages can be emptied. In the second half, one
/// pinned cell per page forces that page to survive. Each band permutes
/// the movable cells independently using the Park-Miller generator.
fn next_perm(count : Int32, state : Int64) -> (Array[Int32], Int64) {
  let perm = Array::makei(count, i => i)
  let mut st = state
  for i = count - 1; i > 0; i = i - 1 {
    st = st * 16807 % 2147483647
    let k = (st % (i + 1).to_int64()).to_int()
    let t = perm[i]
    perm[i] = perm[k]
    perm[k] = t
  }
  (perm, st)
}

///|
fn pad6(n : Int32) -> String {
  let s = n.to_string()
  if s.length() >= 6 {
    return s
  }
  let zeros = ["", "0", "00", "000", "0000", "00000"]
  zeros[6 - s.length()] + s
}

///|
fn heldout_case(
  count : Int32,
  bands : Int32,
  seed : Int64,
) -> (Layout, Array[Int32], Array[String], Array[String]) {
  let placements : Array[Placement] = []
  let desired : Array[String] = []
  let pinned : Array[String] = []
  // The PRNG state carries across bands, exactly as in the independent
  // script, so every band gets a fresh permutation of the pages.
  let mut state = seed
  for j in 0..<bands {
    let (perm, st) = next_perm(count, state)
    state = st
    for row in 0..<count {
      let m_id = "m" + pad6(row * bands + j)
      let s_id = "s" + (row * bands + j).to_string()
      placements.push({ id: m_id, page: perm[row], x: j, y: 0, w: 1, h: 1, })
      placements.push({
        id: s_id,
        page: count + row,
        x: j + bands,
        y: 0,
        w: 1,
        h: 1,
      })
      desired.push(m_id)
      desired.push(s_id)
      if j == 0 {
        pinned.push(s_id)
      }
    }
  }
  let ids = Array::makei(2 * count, i => 1000 + 17 * i)
  (
    { width: bands * 2, height: 1, pages: 2 * count, placements, },
    ids,
    desired,
    pinned,
  )
}

///|
/// An independent min-cost flow assigned the surviving physical pages to
/// logical slots, maximizing the number of unchanged sprite coordinates.
/// The old search exhausted its budget and missed by 2, 3 and 4 sprites.
test "held-out large page tables match the independent min-cost flow optimum" {
  // (count, bands, seed, oracle logical changes).
  for
    (count, bands, seed, want) in [
      (157, 48, 111L, 14700),
      (157, 48, 113L, 14701),
      (193, 48, 112L, 18076),
    ] {
    let (before, ids, desired, pinned) = heldout_case(count, bands, seed)
    let answer = refresh_grid(
      before,
      ids,
      desired,
      cell_width=1,
      cell_height=1,
      pinned~,
      move_budget=bands * count,
    ).unwrap()
    assert_eq(answer.layout.pages, count)
    assert_eq(answer.moves, bands * count)
    assert_eq(answer.moved_area, (bands * count).to_int64())
    assert_eq(answer.logical_changes, want)
    assert_true(answer.exact_numbering)
    assert_true(validate_layout(answer.layout) is Ok(_))
  }
}
