///|
/// A deletion/relocation recipe relative to an immutable, identified base.
/// Indices refer to the base placements sorted by ID (UTF-16 code units).
/// Removed ranges are (start, length), moves are (index, dense page, x, y).
/// A caller must bind the base and result to their RGBA and page-table
/// identities. This metadata alone cannot detect a stale image.
#derive(ToJson, @json.FromJson)
pub(all) struct PageDelta {
  page_ids : Array[Int32]
  removed : Array[(Int32, Int32)]
  moves : Array[(Int32, Int32, Int32, Int32)]
}

///|
pub extend PageDelta with @json.ToJson::{to_json}

///|
pub extend PageDelta with @json.FromJson::{from_json}

///|
fn by_sprite_id(placements : Array[Placement]) -> Array[Placement] {
  let ranked = placements.copy()
  ranked.sort_by((a, b) => a.id.lexical_compare(b.id))
  ranked
}

///|
/// Encode only removals and physical changes. Surviving pages can be
/// renumbered without transmitting every sprite on them.
pub fn page_delta(
  before : Layout,
  before_ids : Array[Int32],
  after : Layout,
  after_ids : Array[Int32],
) -> Result[PageDelta, String] {
  let index = match physical_index(before, before_ids) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  if physical_index(after, after_ids) is Err(e) {
    return Err(e)
  }
  if after.width != before.width ||
    after.height != before.height ||
    after_ids.any(id => !index.contains(id)) {
    return Err("reclamation must retain a subset of the old physical pages")
  }
  let next : Map[String, Placement] = Map([])
  let used : Map[Int32, Bool] = Map([])
  for p in after.placements {
    next[p.id] = p
    used[p.page] = true
  }
  if used.length() != after.pages {
    return Err("target page table has empty pages")
  }
  let removed : Array[(Int32, Int32)] = []
  let moves : Array[(Int32, Int32, Int32, Int32)] = []
  let mut run = 0
  for i, old in by_sprite_id(before.placements) {
    guard next.get(old.id) is Some(p) else {
      run += 1
      continue
    }
    next.remove(old.id)
    if run > 0 {
      removed.push((i - run, run))
      run = 0
    }
    if p.w != old.w || p.h != old.h {
      return Err("reclamation cannot resize sprites")
    }
    if after_ids[p.page] != before_ids[old.page] || old.x != p.x || old.y != p.y {
      moves.push((i, p.page, p.x, p.y))
    }
  }
  if !next.is_empty() {
    return Err("reclamation cannot add sprites")
  }
  if run > 0 {
    removed.push((before.placements.length() - run, run))
  }
  Ok({ page_ids: after_ids.copy(), removed, moves, })
}

///|
/// Reconstruct a dense layout without re-running search. Publish it with
/// delta.page_ids only after replaying and verifying the destination pixels.
pub fn replay_pages(
  before : Layout,
  before_ids : Array[Int32],
  delta : PageDelta,
) -> Result[Layout, String] {
  let index = match physical_index(before, before_ids) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  let ids = delta.page_ids
  let slots : Map[Int32, Int32] = Map([])
  for i, id in ids {
    if slots.contains(id) || !index.contains(id) {
      return Err("invalid retained page ID")
    }
    slots[id] = i
  }
  let n = before.placements.length()
  let drop = Array::make(n, false)
  let mut end = -1
  for (first, count) in delta.removed {
    if first <= end || count < 1 || first < 0 || count > n - first {
      return Err("invalid or noncanonical removal range")
    }
    end = first + count
    for i in first..<end {
      drop[i] = true
    }
  }
  let mut prev = -1
  for (i, page, _, _) in delta.moves {
    if i <= prev || i >= n || drop[i] || page < 0 || page >= ids.length() {
      return Err("invalid or repeated relocation")
    }
    prev = i
  }
  let placements : Array[Placement] = []
  let used : Map[Int32, Bool] = Map([])
  let mut cursor = 0
  for i, old in by_sprite_id(before.placements) {
    if drop[i] {
      continue
    }
    let from = before_ids[old.page]
    if cursor < delta.moves.length() && delta.moves[cursor].0 == i {
      let (_, page, x, y) = delta.moves[cursor]
      if ids[page] == from && old.x == x && old.y == y {
        return Err("redundant physical relocation")
      }
      placements.push({ ..old, page, x, y, })
      used[page] = true
      cursor += 1
    } else {
      guard slots.get(from) is Some(page) else {
        return Err("sprite was left on a retired page")
      }
      placements.push({ ..old, page, })
      used[page] = true
    }
  }
  if used.length() != ids.length() {
    return Err("target page table has empty pages")
  }
  let target = { ..before, placements, pages: ids.length(), }
  if validate_layout(target) is Err(e) {
    return Err(e)
  }
  Ok(target)
}
