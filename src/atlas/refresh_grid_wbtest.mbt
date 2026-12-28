///|
test "admit new sprites before deciding how many pages to retire" {
  let old = page_case([3, 36, 16])
  let keep = old.placements.map(p => p.id)
  let ids = [0, 1, 2]
  let add = Array::makei(18, n => "new/" + n.to_string())
  let planned = refresh_grid(
    old,
    ids,
    keep + add,
    cell_width=16,
    cell_height=16,
    move_budget=3,
  ).unwrap()
  assert_eq(planned.layout.pages, 3)
  assert_eq(planned.page_ids, ids)
  assert_eq(planned.moves, 0)
  assert_eq(planned.added.length(), 18)
  assert_eq(planned.logical_changes, 0)
  assert_true(planned.retired_ids.is_empty())
  assert_true(validate_layout(planned.layout) is Ok(_))
  let shrunk = refresh_grid(
    old,
    ids,
    keep,
    cell_width=16,
    cell_height=16,
    move_budget=3,
    max_moved_area=768L,
  ).unwrap()
  assert_eq(shrunk.page_ids, [2, 1])
  assert_eq(shrunk.moved, ["0", "1", "2"])
  assert_eq(shrunk.moved_area, 768L)
  assert_eq(shrunk.invalidated.length(), 19)
  assert_eq(old.pages, 3)
  assert_eq(old.placements.length(), 55)
  let short = refresh_grid(
    old,
    ids,
    keep,
    cell_width=16,
    cell_height=16,
    move_budget=3,
    max_moved_area=767L,
  ).unwrap()
  assert_eq(short.layout.pages, 3)
  assert_eq(short.moves, 0)
  let locked = refresh_grid(
    old,
    ids,
    keep,
    cell_width=16,
    cell_height=16,
    pinned=["0"],
    move_budget=3,
  ).unwrap()
  assert_eq(locked.layout.pages, 3)
}

///|
test "the old page table may have holes and unoccupied pages, additions have no old slots" {
  let before : Layout = {
    width: 5,
    height: 3,
    pages: 3,
    placements: [
      { id: "x", page: 2, x: 0, y: 0, w: 2, h: 2, },
      { id: "gone", page: 1, x: 2, y: 0, w: 2, h: 2, },
    ],
  }
  let ids = [90, 2147483647, 7]
  let target = ["x", "y", "z"]
  let result = refresh_grid(before, ids, target, cell_width=2, cell_height=2, pinned=[
    "x",
  ]).unwrap()
  assert_eq(result.moves, 0)
  assert_eq(result.added, ["y", "z"])
  assert_eq(result.removed, ["gone"])
  assert_eq(result.page_ids.length(), 2)
  assert_eq(result.invalidated, ["x"])
  let x = result.layout.placements[0]
  assert_eq(result.page_ids[x.page], 7)
  assert_eq(x.x + x.y, 0)
  assert_true(validate_layout(result.layout) is Ok(_))
  let cleared = refresh_grid(before, ids, [], cell_width=2, cell_height=2).unwrap()
  assert_eq(cleared.layout.pages, 0)
  assert_eq(cleared.retired_ids, ids)
  assert_eq(cleared.removed, ["gone", "x"])
  let grown = refresh_grid(
    cleared.layout,
    [],
    target,
    cell_width=2,
    cell_height=2,
    fresh_ids=[13, 17],
  ).unwrap()
  assert_eq(grown.page_ids, [13, 17])
  assert_eq(grown.moves, 0)
  assert_eq(grown.logical_changes, 0)
}

///|
test "sparse grids at the page size limit keep memory proportional to the live set" {
  let before : Layout = {
    width: 16384,
    height: 16384,
    pages: 1,
    placements: [{ id: "last", page: 0, x: 16383, y: 16383, w: 1, h: 1, }],
  }
  let out = refresh_grid(
    before,
    [2147483647],
    ["last", "first"],
    cell_width=1,
    cell_height=1,
  ).unwrap()
  assert_eq(out.layout.placements[0].x, 0)
  assert_eq(out.layout.placements[0].y, 0)
  assert_eq(out.moved_area, 0L)
  assert_true(validate_layout(out.layout) is Ok(_))
  let tiny : Layout = { width: 1, height: 1, pages: 0, placements: [], }
  assert_true(
    refresh_grid(tiny, [], Array::make(65537, "n"), cell_width=1, cell_height=1)
    is Err(_),
  )
}

///|
test "invalid grid settings, aliases, duplicate or unknown IDs are rejected up front" {
  let before = page_case([1])
  let ids = [9]
  let wanted = Array::makei(38, i => i.to_string())
  for fresh in [[], [9], [-1], [10, 11]] {
    assert_true(
      refresh_grid(
        before,
        ids,
        wanted,
        cell_width=16,
        cell_height=16,
        fresh_ids=fresh,
      )
      is Err(_),
    )
  }
  assert_true(
    refresh_grid(before, ids, ["0", "0"], cell_width=16, cell_height=16)
    is Err(_),
  )
  assert_true(
    refresh_grid(before, ids, ["0"], cell_width=15, cell_height=16) is Err(_),
  )
  assert_true(
    refresh_grid(before, ids, [], cell_width=16, cell_height=16, pinned=["0"])
    is Err(_),
  )
  assert_true(
    refresh_grid(before, ids, ["0", "1"], cell_width=16, cell_height=16, pinned=[
      "1",
    ])
    is Err(_),
  )
  let p = before.placements[0]
  let off : Layout = { ..before, placements: [{ ..p, x: 1, }], }
  assert_true(
    refresh_grid(off, ids, ["0"], cell_width=16, cell_height=16) is Err(_),
  )
  assert_true(
    refresh_grid(
      before,
      ids,
      ["0"],
      cell_width=16,
      cell_height=16,
      move_budget=-1,
    )
    is Err(_),
  )
  assert_true(
    refresh_grid(
      before,
      ids,
      ["0"],
      cell_width=16,
      cell_height=16,
      max_moved_area=-1L,
    )
    is Err(_),
  )
}

///|
test "crossing 64 pages preserves the optimum even when both maxima conflict" {
  // Each retiring page contributes its first three slots. The three
  // permutations give overlapping votes for the same compact index.
  for n in [64, 65, 257] {
    let perms = Array::makei(3, _ => Array::makei(n, i => i))
    for j in 0..<3 {
      for v in [0, 4] {
        perms[j][v] = v + j + 1
        perms[j][v + j + 1] = v
      }
    }
    perms[0][4] = 0
    perms[0][1] = 8
    for i in 8..<n {
      perms[0][i] = if i + 1 == n { 5 } else { i + 1 }
    }
    let placements : Array[Placement] = []
    let pinned = []
    for row in 0..<n {
      for j in 0..<3 {
        let id = (10000 + row * 3 + j).to_string()
        placements.push({
          id,
          page: (perms[j][row] + 17) % n,
          x: j,
          y: 0,
          w: 1,
          h: 1,
        })
      }
      let id = "s" + row.to_string()
      placements.push({ id, page: n + row, x: 3, y: 0, w: 1, h: 1, })
      pinned.push(id)
    }
    let answer = refresh_grid(
      { width: 4, height: 1, pages: 2 * n, placements, },
      Array::makei(2 * n, i => i),
      placements.map(p => p.id),
      cell_width=1,
      cell_height=1,
      pinned~,
      move_budget=n * 3,
    ).unwrap()
    assert_eq(answer.layout.pages, n)
    assert_eq(answer.moves, 3 * n)
    assert_eq(answer.logical_changes, 2 * n + 3)
    assert_true(answer.exact_numbering)
  }
}

///|
test "grid occupancy reuses deleted cells and gathers three queues in ID order" {
  let before : Layout = {
    width: 9,
    height: 3,
    pages: 2,
    placements: [
      { id: "keep", page: 0, x: 0, y: 0, w: 2, h: 2, },
      { id: "gone", page: 0, x: 2, y: 0, w: 2, h: 2, },
      { id: "zz", page: 1, x: 4, y: 0, w: 2, h: 2, },
    ],
  }
  let names = ["new", "zz", "keep", "a"]
  let a = refresh_grid(
    before,
    [8, 7],
    names,
    cell_width=2,
    cell_height=2,
    move_budget=1,
    pinned=["keep"],
  ).unwrap()
  assert_eq(a.page_ids, [8])
  assert_eq(a.removed, ["gone"])
  assert_eq(a.added, ["a", "new"])
  assert_eq(a.moved, ["zz"])
  assert_eq(a.invalidated, ["zz"])
  assert_eq(a.layout.placements.map(p => (p.id, p.x)), [
    ("a", 4),
    ("keep", 0),
    ("new", 6),
    ("zz", 2),
  ])
  assert_eq(names, ["new", "zz", "keep", "a"])
  assert_true(
    refresh_grid(before, [8, 7], names, cell_width=2, cell_height=2, pinned=[
      "gone",
    ])
    is Err(_),
  )
  let b = refresh_grid(
    a.layout,
    a.page_ids,
    ["a", "keep", "new", "zz", "zzz"],
    cell_width=2,
    cell_height=2,
    fresh_ids=[9],
  ).unwrap()
  assert_eq(b.page_ids, [8, 9])
  assert_eq(b.layout.placements[4].page, 1)
  assert_eq(b.layout.placements[4].x, 0)
}

///|
test "compact and sparse cell checks agree and preserve validation errors" {
  let p : Placement = { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, }
  let q : Placement = { ..p, id: "b", x: 1, }
  for width in [8, 9, 16384] {
    let before : Layout = { width, height: 1, pages: 1, placements: [p, q], }
    let checked = index_grid_cells(before, 1, 1, Map([]))
    assert_eq(checked is Some(_), width == 8)
    let update = refresh_grid(
      before,
      [9],
      ["b", "c"],
      cell_width=1,
      cell_height=1,
    ).unwrap()
    assert_eq(update.layout.placements.map(p => (p.id, p.x)), [
      ("b", 1),
      ("c", 0),
    ])
    let overlap = { ..before, placements: [p, { ..q, x: 0, }], }
    assert_true(
      refresh_grid(overlap, [], [], cell_width=1, cell_height=1)
      is Err("overlapping old placements"),
    )
    let duplicate = { ..before, placements: [p, { ..q, id: "a", }], }
    assert_true(
      refresh_grid(duplicate, [], [], cell_width=1, cell_height=1)
      is Err("invalid or duplicate old sprite ID"),
    )
    let invalid = { ..before, placements: [p, { ..q, x: width, }], }
    assert_true(
      refresh_grid(invalid, [], [], cell_width=1, cell_height=1)
      is Err("old placement is out of bounds"),
    )
  }
  let huge : Layout = {
    width: 16384,
    height: 16384,
    pages: 65536,
    placements: [p],
  }
  assert_true(index_grid_cells(huge, 1, 1, Map([])) is None)
}

///|
test "natural merge ordering matches a plain lexical sort on runs, reversals and shuffles" {
  let ids = Array::makei(400, i => {
    match i % 4 {
      0 => "n\{i}"
      1 => "字\{i}"
      2 => "😀\{i}"
      _ => "id-\{i}"
    }
  })
  let oracle = ids.copy()
  oracle.sort_by((a, b) => a.lexical_compare(b))
  let rotated = []
  for i in 17..<oracle.length() {
    rotated.push(oracle[i])
  }
  for i in 0..<17 {
    rotated.push(oracle[i])
  }
  let blocks = []
  let mut i = 0
  while i < oracle.length() {
    let end = @cmp.minimum(i + 4, oracle.length())
    let mut j = end - 1
    while j >= i {
      blocks.push(oracle[j])
      j -= 1
    }
    i = end
  }
  let swaps = oracle.copy()
  let mut k = 3
  while k + 1 < swaps.length() {
    let t = swaps[k]
    swaps[k] = swaps[k + 1]
    swaps[k + 1] = t
    k += 4
  }
  let fresh = Array::makei(7, p => 1000 + p)
  let before : Layout = { width: 8, height: 8, pages: 0, placements: [], }
  for variant in [rotated, oracle.rev(), blocks, swaps] {
    let saved = variant.copy()
    let answer = refresh_grid(
      before,
      [],
      variant,
      cell_width=1,
      cell_height=1,
      fresh_ids=fresh,
    ).unwrap()
    assert_eq(answer.added, oracle)
    assert_eq(answer.layout.placements.map(p => p.id), oracle)
    assert_eq(answer.moves, 0)
    assert_eq(answer.logical_changes, 0)
    assert_eq(variant, saved)
    assert_true(validate_layout(answer.layout) is Ok(_))
  }
  // Unordered payloads keep the original rejection messages and priority.
  let base : Layout = { width: 8, height: 8, pages: 0, placements: [], }
  assert_true(
    refresh_grid(base, [], ["z", "a", "z"], cell_width=1, cell_height=1, fresh_ids=[
      1,
    ])
    is Err("invalid or duplicate desired sprite ID"),
  )
  assert_true(
    refresh_grid(base, [], ["z", "", "a"], cell_width=1, cell_height=1, fresh_ids=[
      1,
    ])
    is Err("invalid or duplicate desired sprite ID"),
  )
  // Astral and control code units keep UTF-16 code-unit ordering untouched.
  let astral = ["\u{10FFFF}", "😀", "\u{FFFF}", "中", "a", "\u{7F}"]
  let astral_sorted = astral.copy()
  astral_sorted.sort_by((a, b) => a.lexical_compare(b))
  let astral_out = refresh_grid(base, [], astral, cell_width=1, cell_height=1, fresh_ids=[
    1,
  ]).unwrap()
  assert_eq(astral_out.added, astral_sorted)
  // Removed survivors still come out in lexical order.
  let with_slots : Layout = {
    width: 4,
    height: 1,
    pages: 1,
    placements: [
      { id: "z", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "a", page: 0, x: 1, y: 0, w: 1, h: 1, },
      { id: "m", page: 0, x: 2, y: 0, w: 1, h: 1, },
    ],
  }
  let cleared = refresh_grid(with_slots, [5], [], cell_width=1, cell_height=1).unwrap()
  assert_eq(cleared.removed, ["a", "m", "z"])
  assert_eq(cleared.layout.pages, 0)
}

///|
test "late edits, cross-run duplicates and uneven long-prefix runs" {
  let prefix = "相同前缀🌕/glyphs/assets/key-"
  for n in [1, 2, 15, 16, 17, 31, 32, 33, 63, 64, 65, 511, 4096] {
    let ids = Array::makei(n, i => prefix + (i * 257 % n).to_string())
    let expected = ids.copy()
    expected.sort_by((a, b) => a.lexical_compare(b))
    let late = expected.copy()
    if n > 1 {
      late.swap(n - 2, n - 1)
    }
    for names in [ids, late, expected.rev()] {
      sort_grid_ids(names, ascending_end(names, 0))
      assert_eq(names, expected)
    }
  }
  let base : Layout = { width: 256, height: 1, pages: 0, placements: [], }
  let split = Array::makei(160, i => prefix + (1000 + i).to_string())
  split.push(split[57])
  let saved = split.copy()
  assert_true(
    refresh_grid(base, [], split, cell_width=1, cell_height=1, fresh_ids=[9])
    is Err("invalid or duplicate desired sprite ID"),
  )
  assert_eq(split, saved)
}

///|
test "deleted cells cannot be pinned even when reused by an insertion" {
  let p : Placement = { id: "gone", page: 0, x: 2, y: 0, w: 2, h: 1, }
  let q : Placement = { ..p, x: 0, id: "keep", }
  for width in [16, 18] {
    let before : Layout = { width, height: 1, pages: 1, placements: [p, q], }
    let next = ["new", "keep"]
    assert_true(
      refresh_grid(before, [9], next, cell_width=2, cell_height=1, pinned=[
        "gone",
      ])
      is Err("pinned IDs must be distinct surviving sprites"),
    )
    let ok = refresh_grid(before, [9], next, cell_width=2, cell_height=1, pinned=[
      "keep",
    ]).unwrap()
    assert_eq(ok.removed, ["gone"])
    assert_eq(ok.layout.placements[1].x, 2)
    assert_eq(before.placements.map(v => v.id), ["gone", "keep"])
  }
}
