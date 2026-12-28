///|
/// Maximum weight matching with implicit zero edges. Dual row and column
/// prices are nonnegative, sum to at least each edge weight, and match it
/// on every assigned edge. A free endpoint has price zero. New rows start
/// at their largest weight, restoring feasibility before each search.
/// Only relax positive edges. Ending at any row by paying its remaining
/// price is equivalent to leaving it unmatched. This avoids scanning every
/// missing edge. When one maxima bound is at least a quarter above the
/// other, the tighter side becomes the rows and the working columns are
/// renumbered by ascending positive degree, so equal weights favor the
/// least flexible columns and the heap pops the same order. The working
/// table is flat, allocated once per exact degree; small positive weights
/// use one component-wide stable bucket sort on singly linked chains, wide
/// ranges a comparison fallback, and ordinary rows are shallow-copied and
/// sorted only when needed. Complete bounded prefixes in original
/// coordinates so the fallback never regresses from the original identity.
/// The final zero-price endpoints pair in arbitrary order.
fn sparse_weighted(
  edges : Array[Array[(Int32, Int64)]],
  limit : Int64,
) -> (Array[Int32], Bool) {
  let n = edges.length()
  let left = Array::make(n, 0L)
  let right = Array::make(n, 0L)
  let assigned = Array::make(n, -1)
  let owner = Array::make(n, -1)
  let via = Array::make(n, -1)
  let scanned = Array::make(n, -1)
  let found = Array::make(n, -1)
  let best = Array::make(n, 0L)
  let visits : Array[(Int32, Int64)] = []
  let frontier : @priority_queue.PriorityQueue[(Int64, Int32)] = @priority_queue.PriorityQueue([],
  )
  let (transpose, wcol, row_from, cols, weights) = prepare_weighted_rows(edges)
  let mut remaining = limit
  let mut proved = true
  for start in 0..<n {
    let from = row_from[start]
    if from == row_from[start + 1] {
      continue
    }
    left[start] = weights[from]
    visits.clear()
    frontier.clear()
    let mut i = start
    let mut distance = 0L
    let mut price = left[start]
    let mut released = start
    let mut end = -1
    while true {
      visits.push((i, distance))
      if distance + left[i] < price {
        price = distance + left[i]
        released = i
        end = -1
      }
      for k in row_from[i]..<row_from[i + 1] {
        let col = cols[k]
        let weight = weights[k]
        // All reduced costs are nonnegative. Once a path ends exactly
        // at this distance, no other edge can improve it.
        if price == distance {
          break
        }
        // Ignore the nonnegative column price to bound this entire suffix.
        // The actual reduced costs need not be sorted.
        if distance + left[i] - weight >= price {
          break
        }
        if remaining == 0L {
          proved = false
          break
        }
        remaining -= 1L
        if scanned[col] == start {
          continue
        }
        let d = distance + left[i] + right[col] - weight
        if d >= price {
          continue
        }
        // A free column is already a complete path. An equal-cost path
        // through an occupied column cannot improve this upper bound.
        if owner[col] < 0 {
          price = d
          end = col
          via[col] = i
        } else if found[col] != start || d < best[col] {
          found[col] = start
          best[col] = d
          via[col] = i
          frontier.push((-d, -col))
        }
      }
      if !proved || price == distance {
        break
      }
      let mut next = -1
      while frontier.pop() is Some((neg, c)) {
        if -neg >= price {
          break
        }
        if scanned[-c] != start {
          next = -c
          distance = -neg
          break
        }
      }
      if next < 0 {
        break
      }
      scanned[next] = start
      i = owner[next]
    }
    if !proved {
      break
    }
    // Shifting prices once per search tightens the alternating path.
    for (row, d) in visits {
      left[row] -= price - d
      if assigned[row] >= 0 {
        right[assigned[row]] += price - d
      }
    }
    if end < 0 {
      end = assigned[released]
      assigned[released] = -1
    }
    while end >= 0 {
      let row = via[end]
      let previous = assigned[row]
      owner[end] = row
      assigned[row] = end
      end = previous
    }
  }
  // Map the bounded prefix back to original coordinates before completing
  // it: diagonals first, then the remaining slots in order. The fallback
  // compares against the original identity, never a relabeled one.
  let original = Array::make(n, -1)
  let taken = Array::make(n, -1)
  for row, col in assigned {
    if col < 0 {
      continue
    }
    let old_row = if transpose { wcol[col] } else { row }
    let old_col = if transpose { row } else { wcol[col] }
    original[old_row] = old_col
    taken[old_col] = old_row
  }
  for row, col in original {
    if col < 0 && taken[row] < 0 {
      taken[row] = row
      original[row] = row
    }
  }
  let mut free = 0
  for row, col in original {
    if col < 0 {
      while taken[free] >= 0 {
        free += 1
      }
      original[row] = free
      free += 1
    }
  }
  if !proved {
    let mut delta = 0L
    for row, options in edges {
      for (col, w) in options {
        if col == original[row] {
          delta += w
        }
        if col == row {
          delta -= w
        }
      }
    }
    if delta <= 0L {
      return (Array::makei(n, i => i), false)
    }
  }
  (original, proved)
}

///|
/// Keep direction selection and ordering separate from the bounded
/// augmenting search. Only positive edges are supplied by sparse_numbering.
fn prepare_weighted_rows(
  edges : Array[Array[(Int32, Int64)]],
) -> (Bool, Array[Int32], Array[Int32], Array[Int32], Array[Int64]) {
  let n = edges.length()
  // One linear pass over the original rows: row maxima plus per-column
  // maxima, degrees and the largest edge weight. Nothing is rewritten; the
  // flat working table gets its final labels below. This preprocessing
  // spends no matching budget.
  let mut row_sum = 0L
  let col_max = Array::make(n, 0L)
  let col_deg = Array::make(n, 0)
  let mut max_w = 0L
  for options in edges {
    if options.is_empty() {
      continue
    }
    let mut row_max = 0L
    for (col, weight) in options {
      row_max = @cmp.maximum(row_max, weight)
      if weight > col_max[col] {
        col_max[col] = weight
      }
      col_deg[col] += 1
    }
    max_w = @cmp.maximum(max_w, row_max)
    row_sum += row_max
  }
  let mut col_sum = 0L
  for m in col_max {
    col_sum += m
  }
  // Solve with the tighter maxima bound as the rows: transpose only when
  // the column bound is clearly tighter. 5*small <= 4*large means the
  // larger bound is at least a quarter above the smaller; near-balanced
  // bounds keep the original rows.
  let transpose = col_sum * 5L <= row_sum * 4L
  let reorder = transpose || row_sum * 5L <= col_sum * 4L
  // Final column labels in the working table. Renumber by ascending
  // positive degree, ties by old label: equal weights then favor the least
  // flexible columns, and heap ties pop the same order. wcol maps a working
  // column back to its original index (original row when transposed,
  // original column when not).
  let wcol : Array[Int32] = if reorder {
    let deg : Array[Int32] = if transpose {
      Array::makei(n, c => edges[c].length())
    } else {
      col_deg
    }
    let rank = Array::makei(n, i => i)
    rank.sort_by((a, b) => {
      if deg[a] == deg[b] {
        a - b
      } else {
        deg[a] - deg[b]
      }
    })
    rank
  } else {
    Array::makei(n, i => i)
  }
  let new_of : Array[Int32] = if reorder && !transpose {
    let inverse = Array::make(n, 0)
    for c, old in wcol {
      inverse[old] = c
    }
    inverse
  } else {
    []
  }
  // Each working row occupies one contiguous interval. Never sort or
  // relabel the caller's rows: bounded results are scored on that input.
  let row_from = Array::make(n + 1, 0)
  if transpose {
    for j in 0..<n {
      row_from[j + 1] = row_from[j] + col_deg[j]
    }
  } else {
    for i in 0..<n {
      row_from[i + 1] = row_from[i] + edges[i].length()
    }
  }
  let e = row_from[n]
  let cols = Array::make(e, 0)
  let weights = Array::make(e, 0L)
  // Order the working table once, heaviest first, columns ascending on
  // ties. Relabeled tables with small positive weights use one
  // component-wide stable bucket sort: singly linked buckets indexed by
  // weight, filled by walking the final columns in descending order, then
  // written back per bucket in descending weight order. The bucket arrays
  // use at most 4e + 2 slots and each bucket converts its weight once. Ordinary
  // inputs copy only rows with more than two runs. Larger weights keep
  // the comparison fallback.
  let bucket = reorder &&
    e > 0 &&
    max_w > 0L &&
    max_w <= 65536L &&
    max_w <= 4L * e.to_int64() + 1L
  if bucket {
    let put_row = Array::make(e, 0)
    let put_col = Array::make(e, 0)
    let next = Array::make(e, -1)
    let head = Array::make(max_w.to_int() + 1, -1)
    if transpose {
      // Walk the final columns in descending order and head-insert each
      // edge into its weight bucket; every chain then holds columns in
      // ascending order.
      let mut k = 0
      let mut c = n - 1
      while c >= 0 {
        let i = wcol[c]
        for (col, weight) in edges[i] {
          let b = weight.to_int()
          next[k] = head[b]
          head[b] = k
          put_row[k] = col
          put_col[k] = c
          k += 1
        }
        c -= 1
      }
    } else {
      // Chain by column first (cols temporarily holds the weight index),
      // then re-hang into weight buckets while walking columns in
      // descending order, leaving equal weights in ascending column order.
      let head_col = Array::make(n, -1)
      let mut k = 0
      for i in 0..<n {
        for (col, weight) in edges[i] {
          let c = new_of[col]
          next[k] = head_col[c]
          head_col[c] = k
          put_row[k] = i
          put_col[k] = c
          cols[k] = weight.to_int()
          k += 1
        }
      }
      let mut c = n - 1
      while c >= 0 {
        let mut k2 = head_col[c]
        while k2 >= 0 {
          let nxt = next[k2]
          let b = cols[k2]
          next[k2] = head[b]
          head[b] = k2
          k2 = nxt
        }
        c -= 1
      }
    }
    let cursor2 = row_from.copy()
    let mut b = max_w.to_int()
    while b >= 1 {
      let w = b.to_int64()
      let mut k2 = head[b]
      while k2 >= 0 {
        let pos = cursor2[put_row[k2]]
        cursor2[put_row[k2]] = pos + 1
        cols[pos] = put_col[k2]
        weights[pos] = w
        k2 = next[k2]
      }
      b -= 1
    }
  } else if reorder {
    // Wide weights after relabeling: fill in edge order, then comparison
    // sort the unsorted rows via an index array.
    let cursor = row_from.copy()
    if transpose {
      for c, i in wcol {
        for (col, weight) in edges[i] {
          cols[cursor[col]] = c
          weights[cursor[col]] = weight
          cursor[col] += 1
        }
      }
    } else {
      for i, options in edges {
        for (col, weight) in options {
          cols[cursor[i]] = new_of[col]
          weights[cursor[i]] = weight
          cursor[i] += 1
        }
      }
    }
    // Only one segment needs temporary storage at a time.
    let mut longest = 0
    for i in 0..<n {
      longest = @cmp.maximum(longest, row_from[i + 1] - row_from[i])
    }
    let scratch_c = Array::make(longest, 0)
    let scratch_w = Array::make(longest, 0L)
    for i in 0..<n {
      let from = row_from[i]
      let to = row_from[i + 1]
      if to - from < 2 || already_sorted(cols, weights, from, to) {
        continue
      }
      sort_segment(cols, weights, scratch_c, scratch_w, from, to)
    }
  } else {
    // Copy a row only if it needs a full comparison sort.
    for i in 0..<n {
      let options = edges[i]
      let from = row_from[i]
      let size = options.length()
      let split = run_end(options, 0)
      if split == size {
        for k, (col, weight) in options {
          cols[from + k] = col
          weights[from + k] = weight
        }
        continue
      }
      // Merge two ordered runs directly into the output. This includes
      // a sorted row followed by a batch of newly appended votes.
      if run_end(options, split) == size {
        let mut a = 0
        let mut b = split
        for k in 0..<size {
          let j = if b == size ||
            (a < split && edge_order(options[a], options[b]) <= 0) {
            a += 1
            a - 1
          } else {
            b += 1
            b - 1
          }
          cols[from + k] = options[j].0
          weights[from + k] = options[j].1
        }
        continue
      }
      let temp = options.copy()
      temp.sort_by(edge_order)
      for k, (col, weight) in temp {
        cols[from + k] = col
        weights[from + k] = weight
      }
    }
  }
  (transpose, wcol, row_from, cols, weights)
}

///|
/// True when the segment is already heaviest first with columns ascending
/// among equal weights.
fn already_sorted(
  cols : Array[Int32],
  weights : Array[Int64],
  from : Int32,
  to : Int32,
) -> Bool {
  for k in (from + 1)..<to {
    if weights[k] > weights[k - 1] {
      return false
    }
    if weights[k] == weights[k - 1] && cols[k] < cols[k - 1] {
      return false
    }
  }
  true
}

///|
fn edge_order(a : (Int32, Int64), b : (Int32, Int64)) -> Int32 {
  if a.1 == b.1 {
    a.0 - b.0
  } else if a.1 > b.1 {
    -1
  } else {
    1
  }
}

///|
/// Return the exclusive end of a run in weight and column order.
fn run_end(options : Array[(Int32, Int64)], start : Int32) -> Int32 {
  for k in (start + 1)..<options.length() {
    if edge_order(options[k - 1], options[k]) > 0 {
      return k
    }
  }
  options.length()
}

///|
/// Comparison sort of one segment: heaviest first, columns ascending on
/// ties. The fallback for wide weight ranges.
fn sort_segment(
  cols : Array[Int32],
  weights : Array[Int64],
  scratch_c : Array[Int32],
  scratch_w : Array[Int64],
  from : Int32,
  to : Int32,
) -> Unit {
  let index = Array::makei(to - from, k => from + k)
  index.sort_by((a, b) => {
    if weights[a] == weights[b] {
      cols[a] - cols[b]
    } else if weights[a] > weights[b] {
      -1
    } else {
      1
    }
  })
  for k, p in index {
    scratch_c[k] = cols[p]
    scratch_w[k] = weights[p]
  }
  for k in from..<to {
    cols[k] = scratch_c[k - from]
    weights[k] = scratch_w[k - from]
  }
}
