///|
test "weighted sparse assignment matches all 19683 ternary 3 by 3 matrices" {
  let orders = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]
  let values = [0L, 1L, 4294967299L]
  for code in 0..<19683 {
    let mut x = code
    let matrix = Array::makei(3, _ => Array::make(3, 0L))
    let edges : Array[Array[(Int32, Int64)]] = Array::makei(3, _ => [])
    for row in 0..<3 {
      for col in 0..<3 {
        let weight = values[x % 3]
        x = x / 3
        matrix[row][col] = weight
        if weight != 0L {
          edges[row].push((col, weight))
        }
      }
    }
    fn score(order : Array[Int32]) -> Int64 {
      matrix[0][order[0]] + matrix[1][order[1]] + matrix[2][order[2]]
    }
    let mut best = 0L
    for order in orders {
      best = @cmp.maximum(best, score(order))
    }
    let (answer, exact) = sparse_weighted(edges, 99L)
    assert_true(exact && orders.contains(answer))
    assert_eq(score(answer), best)
    let (early, done) = sparse_weighted(edges, (code % 8).to_int64())
    assert_true(orders.contains(early))
    assert_true(score(early) >= score(orders[0]))
    if done {
      assert_eq(score(early), best)
    }
  }
}

///|
test "bounded matching never publishes half of a path or claims a proof" {
  let n = 640
  let edges = Array::makei(n, i => {
    if i + 1 == n {
      [(0, 9L)]
    } else {
      [(i, 8L), (i + 1, 8L)]
    }
  })
  let (tight, proved) = sparse_weighted(edges, n.to_int64())
  assert_false(proved)
  assert_eq(tight, Array::makei(n, i => i))
  let (full, exact) = sparse_weighted(edges, (4 * n).to_int64())
  assert_true(exact)
  assert_eq(full, Array::makei(n, i => (i + 1) % n))
}

///|
/// The dense lower-triangular conflict graphs that used to exhaust the
/// matching budget: weights grow towards lower columns, so every row
/// contends for the same few columns and the row maxima bound is nearly
/// twice the column maxima bound. The tighter side becomes the rows and
/// the search proves the independent min-cost flow optimum inside the
/// standard 64k + 4E budget. The PRNG mirrors the independent script
/// (Park-Miller 16807), one graph per initial state.
fn dense_case(n : Int32, seed : Int64) -> Array[Array[(Int32, Int64)]] {
  let edges = Array::makei(n, _ => [])
  let mut state = seed
  fn next(divisor : Int64) -> Int64 {
    state = state * 16807 % 2147483647
    state % divisor
  }
  for i in 0..<n {
    for j in 0..<n {
      let pick = next(100)
      ignore(next(9))
      if j <= i && pick < 80 {
        edges[i].push((j, 4L * (n - j).to_int64() + next(3)))
      }
    }
  }
  edges
}

///|
test "dense lower-triangular conflicts are proven optimal by the tighter side" {
  for
    (n, seed, want) in [
      (65, 1734826884L, 8677L),
      (65, 1921714492L, 8675L),
      (65, 1217283685L, 8668L),
      (65, 839558315L, 8683L),
      (83, 1182938134L, 14075L),
      (83, 1901792976L, 14064L),
      (83, 1806062425L, 14071L),
      (83, 114433693L, 14068L),
      (107, 44575093L, 23278L),
      (107, 634479155L, 23273L),
      (107, 1158183787L, 23275L),
      (107, 411849715L, 23280L),
      (131, 2050002159L, 34797L),
      (131, 1998384521L, 34790L),
      (131, 115509287L, 34797L),
      (131, 1698545134L, 34795L),
      (163, 1398983545L, 53739L),
      (163, 1699352254L, 53733L),
      (163, 1895300562L, 53741L),
      (163, 1640943179L, 53743L),
    ] {
    let edges = dense_case(n, seed)
    let mut e = 0
    for options in edges {
      e += options.length()
    }
    let limit = n.to_int64() * 64L + e.to_int64() * 4L
    let (assigned, proved) = sparse_weighted(edges, limit)
    assert_true(proved)
    let used = Array::make(n, false)
    for col in assigned {
      assert_false(used[col])
      used[col] = true
    }
    let mut score = 0L
    for row, col in assigned {
      for (c, w) in edges[row] {
        if c == col {
          score += w
        }
      }
    }
    assert_eq(score, want)
  }
}

///|
/// A 3 by 3 graph where the row maxima bound is clearly tighter and the
/// column labels get remapped. The working table must never rewrite the
/// caller's edges (reusing the same input twice keeps working), and a
/// tight budget must still return a matching at least as good as the
/// identity, which scores 4 + 4 + 0 = 8.
test "column relabeling never rewrites the input and tight budgets keep identity" {
  let edges : Array[Array[(Int32, Int64)]] = [
    [(0, 4L), (1, 4L), (2, 4L)],
    [(0, 1L), (1, 4L)],
    [(0, 1L)],
  ]
  fn score(answer : Array[Int32]) -> Int64 {
    let mut total = 0L
    for row, col in answer {
      for (c, w) in edges[row] {
        if c == col {
          total += w
        }
      }
    }
    total
  }
  let (answer, exact) = sparse_weighted(edges, 99L)
  assert_true(exact)
  assert_eq(score(answer), 9L)
  let (early, done) = sparse_weighted(edges, 1L)
  assert_false(done)
  assert_true(score(early) >= 8L)
  // The same input, reused, behaves identically and stays intact.
  let (again, exact2) = sparse_weighted(edges, 99L)
  assert_true(exact2)
  assert_eq(again, answer)
  assert_eq(edges, [[(0, 4L), (1, 4L), (2, 4L)], [(0, 1L), (1, 4L)], [(0, 1L)]])
}

///|
/// Equal weights through the transposed direction: the row maxima bound is
/// clearly looser than the column bound, the columns are renumbered by
/// degree, and ties stay column ascending through the component-wide
/// bucket sort. Rows take the first free column in column order and the
/// diagonal-priority completion keeps the original identity intact.
test "equal weights keep column ascending ties and the fallback identity" {
  let edges : Array[Array[(Int32, Int64)]] = [
    [(0, 10L), (1, 10L)],
    [(0, 10L)],
    [(0, 10L)],
    [(0, 10L)],
  ]
  let (assigned, proved) = sparse_weighted(edges, 32L)
  assert_true(proved)
  assert_eq(assigned, [1, 0, 2, 3])
  assert_eq(edges, [[(0, 10L), (1, 10L)], [(0, 10L)], [(0, 10L)], [(0, 10L)]])
}

///|
/// A relabeled table with a clearly tighter row bound exercises the
/// two-pass bucket path: chain by column first, re-hang by weight walking
/// columns in descending order, write back per bucket. Equal weights keep
/// ascending columns and the answer maps back through wcol.
test "relabeled bucket path keeps ties and maps the answer back" {
  let edges : Array[Array[(Int32, Int64)]] = [
    [(0, 10L), (1, 10L)],
    [(2, 10L), (3, 10L)],
    [(0, 1L)],
    [(1, 1L)],
  ]
  let (assigned, proved) = sparse_weighted(edges, 64L)
  assert_true(proved)
  assert_eq(assigned, [1, 2, 0, 3])
  assert_eq(edges, [
    [(0, 10L), (1, 10L)],
    [(2, 10L), (3, 10L)],
    [(0, 1L)],
    [(1, 1L)],
  ])
}

///|
/// Keep the minimum counterexample for a nonzero row offset and exercise
/// the same ordering on both sides of the narrow-weight cutoff.
test "a later row with increasing weights stays inside its segment" {
  for top in [3L, 65535L, 65536L, 65537L, 4294967299L] {
    let edges : Array[Array[(Int32, Int64)]] = [
      [(0, top), (1, 1L)],
      [(0, top), (1, top)],
      [(0, top)],
    ]
    let original = edges.map(row => row.copy())
    let (order, exact) = sparse_weighted(edges, 212L)
    assert_true(exact)
    assert_eq(order[1], 1)
    assert_true(order[0] == 0 || order[2] == 0)
    assert_eq(edges, original)
  }
}

///|
/// The two runs interleave. Ordering equal weights by column must produce
/// the same complete or bounded result as full sorting.
test "ordinary rows can merge runs without changing the caller's order" {
  let row = [(2, 7L), (0, 4L), (1, 7L), (3, 2L)]
  let sorted = [(1, 7L), (2, 7L), (0, 4L), (3, 2L)]
  let rest = [[(1, 7L)], [(2, 7L)], [(3, 7L)]]
  let graph = [row] + rest
  let expected = [sorted] + rest
  for limit in [0L, 1L, 2L, 3L, 5L, 40L] {
    assert_eq(sparse_weighted(graph, limit), sparse_weighted(expected, limit))
  }
  assert_eq(row, [(2, 7L), (0, 4L), (1, 7L), (3, 2L)])
}
