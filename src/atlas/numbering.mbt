///|
/// Choose the new dense index for each retained physical page. Keeping a
/// sprite's old x/y and dense page saves the caller one coordinate rewrite.
/// This objective is conditional on the chosen physical placements.
fn dense_indices(
  active : Array[Int32],
  placed : Array[Placement],
  old : Map[String, Placement],
  page_count : Int32,
) -> (Array[Int32], Bool) {
  let n = active.length()
  let out = Array::make(page_count, -1)
  if n == 0 {
    return (out, true)
  }
  if n > 64 {
    let exact = sparse_numbering(active, placed, old, out)
    return (out, exact)
  }

  // Hungarian assignment, one row per physical page, one column per
  // dense index. Breaking equal scores in favor of preserving page numbers
  // must never cost a sprite, hence a sprite is worth n+1. Row zero is the
  // temporary root of an augmenting path. Column zero is the start sentinel.
  let cost = Array::makei(n + 1, _ => Array::make(n + 1, 0L))
  for i, page in active {
    out[page] = i + 1
    if page < n {
      cost[i + 1][page + 1] = -1L
    }
  }
  for p in placed {
    let q = old[p.id]
    if q.page < n && p.x == q.x && p.y == q.y {
      cost[out[p.page]][q.page + 1] -= (n + 1).to_int64()
    }
  }
  let row = assignment_rows(cost)
  for j in 1..<=n {
    out[active[row[j] - 1]] = j - 1
  }
  (out, true)
}

///|
/// Square minimum-cost matching, one-based rows and columns.
fn assignment_rows(cost : Array[Array[Int64]]) -> Array[Int32] {
  let n = cost.length() - 1
  let u = Array::make(n + 1, 0L)
  let v = Array::make(n + 1, 0L)
  let row = Array::make(n + 1, 0)
  let via = Array::make(n + 1, 0)
  for i in 1..<=n {
    row[0] = i
    let mut j = 0
    let slack = Array::make(n + 1, 9223372036854775807L)
    let seen = Array::make(n + 1, false)
    while row[j] != 0 {
      seen[j] = true
      let r = row[j]
      let mut delta = 9223372036854775807L
      let mut next = 0
      for k in 1..<=n {
        if !seen[k] {
          let reduced = cost[r][k] - u[r] - v[k]
          if reduced < slack[k] {
            slack[k] = reduced
            via[k] = j
          }
          if slack[k] < delta {
            delta = slack[k]
            next = k
          }
        }
      }
      for k in 0..<=n {
        if seen[k] {
          u[row[k]] += delta
          v[k] -= delta
        } else {
          slack[k] -= delta
        }
      }
      j = next
    }
    while j != 0 {
      let back = via[j]
      row[j] = row[back]
      j = back
    }
  }
  row
}

///|
/// Start with a complete assignment. Slots that still contain their original
/// physical page keep it. Out-of-range pages take the holes in ascending order.
/// A slot now names *both* its row (the tentative physical page) and column
/// (the proposed dense index). Every component is consequently balanced.
fn sparse_numbering(
  active : Array[Int32],
  placed : Array[Placement],
  old : Map[String, Placement],
  out : Array[Int32],
) -> Bool {
  let n = active.length()
  let page_at = Array::make(n, -1)
  for p in active {
    if p < n {
      out[p] = p
      page_at[p] = p
    }
  }
  let mut first = 0
  for p in active {
    if p >= n {
      while page_at[first] >= 0 {
        first += 1
      }
      out[p] = first
      page_at[first] = p
    }
  }
  // Union the endpoints of every nonzero off-diagonal score. The secondary
  // preference for a physical page's old index is already on the diagonal.
  let parent = Array::make(n, -1)
  fn root(slot : Int32) -> Int32 {
    let mut r = slot
    while parent[r] >= 0 {
      let p = parent[r]
      if parent[p] >= 0 {
        parent[r] = parent[p]
      }
      r = parent[r]
    }
    r
  }
  let diagonal = Array::make(n, 0)
  let votes : Map[Int32, Map[Int32, Int32]] = Map([])
  for p in placed {
    let q = old[p.id]
    if q.page >= n || q.x != p.x || q.y != p.y {
      continue
    }
    let i = out[p.page]
    if i == q.page {
      diagonal[i] += 1
      continue
    }
    let row = votes.get_or_init(i, () => Map([]))
    row[q.page] = row.get(q.page).unwrap_or(0) + 1
    let a = root(i)
    let b = root(q.page)
    if a != b {
      let (big, small) = if parent[a] <= parent[b] { (a, b) } else { (b, a) }
      parent[big] += parent[small]
      parent[small] = big
    }
  }
  if votes.is_empty() {
    return true
  }
  let groups : Map[Int32, Array[Int32]] = Map([])
  for i in 0..<n {
    if parent[i] != -1 {
      groups.get_or_init(root(i), () => []).push(i)
    }
  }
  // Cross-component edges have score zero. Any matching across components
  // can be completed locally without losing score. Solve only the small
  // contested components by Hungarian assignment, never an n-by-n table.
  let index = Array::make(n, 0)
  let mut exact = true
  for _, group in groups {
    let k = group.length()
    for i, slot in group {
      index[slot] = i + 1
    }
    let weight = (k + 1).to_int64()
    if k <= 64 {
      let cost = Array::makei(k + 1, _ => Array::make(k + 1, 0L))
      for i, slot in group {
        let line = cost[i + 1]
        let tie = if page_at[slot] == slot { 1L } else { 0L }
        line[i + 1] = -(diagonal[slot].to_int64() * weight + tie)
        if votes.get(slot) is Some(row) {
          for other, count in row {
            line[index[other]] = -(count.to_int64() * weight)
          }
        }
      }
      let rows = assignment_rows(cost)
      for j in 1..<=k {
        out[page_at[group[rows[j] - 1]]] = group[j - 1]
      }
      continue
    }
    // Attaining the sum of independent row maxima proves optimality.
    // When rows compete for the same column, try the column bound too.
    fn certify(transpose : Bool) -> Bool {
      let best = Array::make(k, 0L)
      let edges : Array[Array[Int32]] = Array::makei(k, _ => [])
      fn offer(i : Int32, j : Int32, score : Int64) -> Unit {
        if score > best[i] {
          best[i] = score
          edges[i] = [j]
        } else if score > 0L && score == best[i] {
          edges[i].push(j)
        }
      }
      for i, slot in group {
        let tie = if page_at[slot] == slot { 1L } else { 0L }
        offer(i, i, diagonal[slot].to_int64() * weight + tie)
        if votes.get(slot) is Some(row) {
          for other, count in row {
            let j = index[other] - 1
            let score = count.to_int64() * weight
            if transpose {
              offer(j, i, score)
            } else {
              offer(i, j, score)
            }
          }
        }
      }
      guard match_maxima(edges) is Some(result) else { return false }
      for i, j in result {
        if transpose {
          out[page_at[group[j]]] = group[i]
        } else {
          out[page_at[group[i]]] = group[j]
        }
      }
      true
    }
    if !certify(false) && !certify(true) {
      // Neither bound need be attainable. Pay for weighted alternating
      // paths only on these components, retaining sparse storage.
      let edges : Array[Array[(Int32, Int64)]] = Array::makei(k, _ => [])
      let mut limit = k.to_int64() * 64L
      for i, slot in group {
        let tie = if page_at[slot] == slot { 1L } else { 0L }
        let keep = diagonal[slot].to_int64() * weight + tie
        if keep > 0L {
          edges[i].push((i, keep))
        }
        if votes.get(slot) is Some(row) {
          for other, count in row {
            edges[i].push((index[other] - 1, count.to_int64() * weight))
          }
        }
        limit += 4L * edges[i].length().to_int64()
      }
      let (matching, proved) = sparse_weighted(edges, limit)
      for i, j in matching {
        out[page_at[group[i]]] = group[j]
      }
      exact = exact && proved
    }
  }
  exact
}

///|
/// Assign every positive maximum to a distinct column. Ties can require
/// reassigning a whole chain. Iterative augmenting paths bound stack use;
/// a shared edge budget prevents a dense tie graph from stalling a frame.
/// Empty rows are indifferent and take the leftovers. Never return a
/// partial assignment when a bound is unattainable or the budget expires.
fn match_maxima(edges : Array[Array[Int32]]) -> Array[Int32]? {
  let n = edges.length()
  let owner = Array::make(n, -1)
  let assigned = Array::make(n, -1)
  let via = Array::make(n, -1)
  let seen = Array::make(n, -1)
  let queue : Array[Int32] = []
  let mut remaining = n * 16
  for start, options in edges {
    if options.is_empty() {
      continue
    }
    queue.clear()
    queue.push(start)
    let mut next = 0
    let mut end = -1
    while next < queue.length() && end < 0 {
      let i = queue[next]
      next += 1
      for col in edges[i] {
        remaining -= 1
        if remaining < 0 {
          return None
        }
        if seen[col] == start {
          continue
        }
        seen[col] = start
        via[col] = i
        if owner[col] < 0 {
          end = col
          break
        }
        queue.push(owner[col])
      }
    }
    if end < 0 {
      return None
    }
    while end >= 0 {
      let row = via[end]
      let previous = assigned[row]
      owner[end] = row
      assigned[row] = end
      end = previous
    }
  }
  let mut free = 0
  for i, col in assigned {
    if col < 0 {
      while owner[free] >= 0 {
        free += 1
      }
      assigned[i] = free
      free += 1
    }
  }
  Some(assigned)
}
