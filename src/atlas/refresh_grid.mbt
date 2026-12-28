///|
/// A single update of an aligned equal-cell atlas. Physical moves and dense
/// coordinate invalidations compare surviving IDs with the last visible
/// layout, even when the content provider has an unrelated page table.
#derive(ToJson)
pub struct GridRefresh {
  layout : Layout
  page_ids : Array[Int32]
  retired_ids : Array[Int32]
  added : Array[String]
  removed : Array[String]
  moves : Int32
  moved : Array[String]
  moved_area : Int64
  logical_changes : Int32
  invalidated : Array[String]
  exact_numbering : Bool
}

///|
pub extend GridRefresh with @json.ToJson::{to_json}

///|
/// An aligned cell can only overlap another at the same slot. Use one
/// flag per slot only when bounded by the number of actual placements.
/// Otherwise defer to the general validator, including on malformed input
/// so mixed-failure requests keep their original error precedence.
fn index_grid_cells(
  before : Layout,
  w : Int32,
  h : Int32,
  prior : Map[String, Placement],
) -> Array[Bool]? {
  if before.width > 16384 ||
    before.height > 16384 ||
    w <= 0 ||
    h <= 0 ||
    w > before.width ||
    h > before.height ||
    before.pages < 0 ||
    before.pages > 65536 {
    return None
  }
  let columns = before.width / w
  let capacity = columns * (before.height / h)
  let total = capacity.to_int64() * before.pages.to_int64()
  if total > 4L * before.placements.length().to_int64() || total > 2147483647L {
    return None
  }
  let cells = Array::make(total.to_int(), false)
  for p in before.placements {
    if p.id.is_empty() ||
      p.w != w ||
      p.h != h ||
      p.page < 0 ||
      p.page >= before.pages ||
      p.x < 0 ||
      p.y < 0 ||
      p.x > before.width - w ||
      p.y > before.height - h ||
      p.x % w != 0 ||
      p.y % h != 0 {
      return None
    }
    let slot = p.page * capacity + p.y / h * columns + p.x / w
    if cells[slot] {
      return None
    }
    cells[slot] = true
    prior[p.id] = p
  }
  if prior.length() != before.placements.length() {
    return None
  }
  Some(cells)
}

///|
/// Reconcile a complete set of IDs with the renderer's committed grid.
/// The caller supplies exactly as many unused physical IDs as the live
/// count requires beyond the old capacity. Inserts and deletions cost no
/// moves. Keep the same cell size, including padding, across generations.
/// Minimizes final pages and then physical survivor moves under both caps.
/// Dense numbering is optimized separately for the chosen physical slots.
pub fn refresh_grid(
  before : Layout,
  page_ids : Array[Int32],
  desired : Array[String],
  cell_width~ : Int32,
  cell_height~ : Int32,
  fresh_ids~ : Array[Int32] = [],
  pinned~ : Array[String] = [],
  move_budget~ : Int32 = 0,
  max_moved_area~ : Int64 = 9223372036854775807L,
) -> Result[GridRefresh, String] {
  let prior : Map[String, Placement] = Map(
    [],
    capacity=before.placements.length(),
  )
  let cells = index_grid_cells(before, cell_width, cell_height, prior)
  let index = match cells {
    Some(_) => checked_page_ids(before.pages, page_ids)
    None => physical_index(before, page_ids)
  }
  let physical = match index {
    Err(e) => return Err(e)
    Ok(index) => index
  }
  let w = cell_width
  let h = cell_height
  if w <= 0 || h <= 0 || w > before.width || h > before.height {
    return Err("grid cells must fit inside the page")
  }
  if move_budget < 0 || max_moved_area < 0L {
    return Err("move and area limits must be nonnegative")
  }
  let columns = before.width / w
  let capacity = columns * (before.height / h)
  let need = if desired.is_empty() {
    0
  } else {
    1 + (desired.length() - 1) / capacity
  }
  if need > 65536 {
    return Err("more than 65536 pages required")
  }
  let extra = @cmp.maximum(0, need - before.pages)
  if fresh_ids.length() != extra {
    return Err("expected " + extra.to_string() + " fresh physical page IDs")
  }
  let ids = page_ids.copy()
  if extra > 0 {
    let added : Map[Int32, Bool] = Map([], capacity=extra)
    for id in fresh_ids {
      if id < 0 || physical.contains(id) || added.contains(id) {
        return Err("fresh page IDs must be nonnegative, distinct and unused")
      }
      added[id] = true
      ids.push(id)
    }
  }
  // A sorted request is borrowed, never mutated. Keep all edits to the
  // private copy, even if the request is rejected later.
  let first = ascending_end(desired, 0)
  let sorted = if first == desired.length() {
    desired
  } else {
    let names = desired.copy()
    sort_grid_ids(names, first)
    for i in 1..<names.length() {
      if names[i - 1] == names[i] {
        return Err("invalid or duplicate desired sprite ID")
      }
    }
    names
  }
  if !sorted.is_empty() && sorted[0].is_empty() {
    return Err("invalid or duplicate desired sprite ID")
  }
  if cells is None {
    for p in before.placements {
      if p.w != w || p.h != h || p.x % w != 0 || p.y % h != 0 {
        return Err("expected an aligned layout with matching grid cells")
      }
      prior[p.id] = p
    }
  }
  let n = ids.length()
  let counts = Array::make(n, 0)
  let dirty = Array::makei(n, i => i >= before.pages)
  let mut kept = 0
  let previous = sorted.map(id => {
    let old = prior.get(id)
    if old is Some(p) {
      counts[p.page] += 1
      kept += 1
    }
    old
  })
  let removed = []
  if kept < before.placements.length() {
    match cells {
      Some(slots) => {
        // Reuse the bounded occupancy index instead of building a second
        // hash table. The same bits now answer both pin and vacancy checks.
        slots.fill(false)
        for old in previous {
          if old is Some(p) {
            slots[p.page * capacity + p.y / h * columns + p.x / w] = true
          }
        }
        for p in before.placements {
          if !slots[p.page * capacity + p.y / h * columns + p.x / w] {
            removed.push(p.id)
            dirty[p.page] = true
          }
        }
      }
      None => {
        let wanted : Map[String, Bool] = Map([], capacity=kept)
        for old in previous {
          if old is Some(p) {
            wanted[p.id] = true
          }
        }
        for p in before.placements {
          if !wanted.contains(p.id) {
            removed.push(p.id)
            dirty[p.page] = true
            prior.remove(p.id)
          }
        }
      }
    }
    sort_grid_ids(removed, ascending_end(removed, 0))
  }
  let locked = Array::make(n, false)
  let pins : Map[String, Bool] = Map([])
  for id in pinned {
    guard prior.get(id) is Some(p) && !pins.contains(id) else {
      return Err("pinned IDs must be distinct surviving sprites")
    }
    if cells is Some(slots) &&
      !slots[p.page * capacity + p.y / h * columns + p.x / w] {
      return Err("pinned IDs must be distinct surviving sprites")
    }
    locked[p.page] = true
    pins[id] = true
  }
  // Every removed page forces all its survivors to move. Since all
  // unoccupied cells are interchangeable, the cheapest unlocked pages
  // attain this bound. Stop early enough to fit the additions as well.
  let dropped = Array::make(n, false)
  let ranked = Array::makei(n, i => i).filter(i => !locked[i])
  ranked.sort_by((a, b) => {
    if counts[a] == counts[b] {
      b - a
    } else {
      counts[a] - counts[b]
    }
  })
  let area = (w * h).to_int64()
  let mut used = 0
  let mut remaining = n
  for i in ranked {
    if remaining <= need ||
      used + counts[i] > move_budget ||
      (used + counts[i]).to_int64() * area > max_moved_area {
      break
    }
    dropped[i] = true
    remaining -= 1
    used += counts[i]
  }
  let active = []
  let retired = []
  for i, id in ids {
    if dropped[i] {
      retired.push(id)
    } else {
      active.push(i)
    }
  }
  let order = active.copy()
  // Prefer already changed pages. Among clean pages the largest holes
  // first minimize the number that must receive any new cell.
  order.sort_by((a, b) => {
    if dirty[a] != dirty[b] {
      if dirty[a] {
        -1
      } else {
        1
      }
    } else if counts[a] != counts[b] {
      counts[a] - counts[b]
    } else {
      a - b
    }
  })
  let occupied : Map[(Int32, Int32), Bool] = Map([])
  let live : Array[Placement] = Array(capacity=sorted.length())
  let moved = Array(capacity=used)
  let added = Array(capacity=sorted.length() - kept)
  // The solver must still see survivors first, then moved sprites, and
  // never additions. Store the final gather index rather than sorting
  // every placement a second time.
  let positions = Array::make(sorted.length(), 0)
  for i, old in previous {
    match old {
      None => {
        positions[i] = kept + added.length()
        added.push(sorted[i])
      }
      Some(p) if dropped[p.page] => {
        positions[i] = kept - used + moved.length()
        moved.push(sorted[i])
      }
      Some(p) => {
        positions[i] = live.length()
        live.push(p)
        if cells is None {
          occupied[(p.page, p.y / h * columns + p.x / w)] = true
        }
      }
    }
  }
  fn taken(page : Int32, slot : Int32) -> Bool {
    if page >= before.pages {
      return false
    }
    match cells {
      Some(flags) => flags[page * capacity + slot]
      None => occupied.contains((page, slot))
    }
  }
  let mut cursor = 0
  let mut offset = 0
  fn insert(id : String) -> Placement {
    while offset == capacity || taken(order[cursor], offset) {
      if offset == capacity {
        cursor += 1
        offset = 0
      } else {
        offset += 1
      }
    }
    let slot = offset
    offset += 1
    {
      id,
      page: order[cursor],
      x: slot % columns * w,
      y: slot / columns * h,
      w,
      h,
    }
  }
  for id in moved {
    live.push(insert(id))
  }
  // New sprites have no old handle and cannot earn a numbering score.
  let (dense, exact_numbering) = dense_indices(active, live, prior, n)
  let next_ids = Array::make(active.length(), 0)
  for page in active {
    next_ids[dense[page]] = ids[page]
  }
  for id in added {
    live.push(insert(id))
  }
  let invalidated = []
  let placements = Array::makei(sorted.length(), i => {
    let p = live[positions[i]]
    let page = dense[p.page]
    if previous[i] is Some(old) &&
      (page != old.page || p.x != old.x || p.y != old.y) {
      invalidated.push(p.id)
    }
    { ..p, page, }
  })
  Ok({
    layout: { ..before, pages: next_ids.length(), placements, },
    page_ids: next_ids,
    retired_ids: retired,
    added,
    removed,
    moves: moved.length(),
    moved,
    moved_area: used.to_int64() * area,
    logical_changes: invalidated.length(),
    invalidated,
    exact_numbering,
  })
}

///|
/// End of the strictly increasing prefix. Equal IDs must enter duplicate
/// validation even when all the other pairs are already ordered.
fn ascending_end(ids : Array[String], start : Int32) -> Int32 {
  let n = ids.length()
  if start == n {
    return n
  }
  let mut i = start + 1
  while i < n && grid_compare(ids[i - 1], ids[i]) < 0 {
    i += 1
  }
  i
}

///|
/// Merge natural runs. Reverse descending runs before merging, and use
/// insertion sort to extend short runs. Stack sizes decrease towards the
/// top, so no input can force a recursive walk through the strings.
fn sort_grid_ids(names : Array[String], first : Int32) -> Unit {
  let n = names.length()
  if first == n {
    return
  }
  let scratch : Array[String] = []
  let begin : Array[Int32] = []
  let len : Array[Int32] = []
  fn merge_top() -> Unit {
    let top = begin.length() - 1
    let mut s1 = begin[top - 1]
    let s2 = begin[top]
    let end = s2 + len[top]
    if grid_compare(names[s2 - 1], names[s2]) > 0 {
      // A small edit near the end of a large sorted list should not copy
      // the unchanged prefix. Find the first left ID greater than the
      // first right ID. Short runs are cheaper to merge directly.
      if s2 - s1 > 32 {
        let mut hi = s2 - 1
        while s1 < hi {
          let mid = s1 + (hi - s1) / 2
          if grid_compare(names[mid], names[s2]) <= 0 {
            s1 = mid + 1
          } else {
            hi = mid
          }
        }
      }
      let left = s2 - s1
      while scratch.length() < left {
        scratch.push("")
      }
      names[s1:s2].blit_to(scratch)
      let mut i = 0
      let mut j = s2
      let mut k = s1
      while i < left && j < end {
        if grid_compare(scratch[i], names[j]) <= 0 {
          names[k] = scratch[i]
          i += 1
        } else {
          names[k] = names[j]
          j += 1
        }
        k += 1
      }
      while i < left {
        names[k] = scratch[i]
        i += 1
        k += 1
      }
    }
    len[top - 1] = len[top - 1] + len[top]
    ignore(begin.pop())
    ignore(len.pop())
  }
  fn push_run(start : Int32, length : Int32) -> Unit {
    begin.push(start)
    len.push(length)
    // Keep each pending run larger than the sum of the following two.
    while len.length() > 1 {
      let top = len.length() - 1
      if len[top - 1] > len[top] &&
        (top == 1 || len[top - 2] > len[top - 1] + len[top]) {
        break
      }
      merge_top()
    }
  }
  let mut start = 0
  while start < n {
    let mut stop = if start == 0 { first } else { ascending_end(names, start) }
    if stop == start + 1 {
      while stop < n && grid_compare(names[stop - 1], names[stop]) > 0 {
        stop += 1
      }
      for i in 0..<((stop - start) / 2) {
        names.swap(start + i, stop - 1 - i)
      }
    }
    while stop < n && stop - start < 16 {
      let item = names[stop]
      let mut pos = stop
      while pos > start && grid_compare(names[pos - 1], item) > 0 {
        names[pos] = names[pos - 1]
        pos -= 1
      }
      names[pos] = item
      stop += 1
    }
    push_run(start, stop - start)
    start = stop
  }
  while begin.length() > 1 {
    merge_top()
  }
}

///|
/// Use lexical UTF-16 order, independent of the lengths of the IDs.
fn grid_compare(a : String, b : String) -> Int32 {
  let n = @cmp.minimum(a.length(), b.length())
  for i in 0..<n {
    let d = a.at(i).to_int() - b.at(i).to_int()
    if d != 0 {
      return d
    }
  }
  a.length() - b.length()
}
