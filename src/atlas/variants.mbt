///|
/// A geometric alternative to encode and measure before choosing an update.
/// Only the optional content exchange can move additional survivors.
#derive(ToJson)
pub struct LayoutVariant {
  strategy : String
  layout : Layout
  anchor_moves : Int32
  moved_area : Int64
}

///|
pub extend LayoutVariant with @json.ToJson::{to_json}

///|
fn same_slot(a : Placement, b : Placement) -> Bool {
  a.page == b.page && a.x == b.x && a.y == b.y
}

///|
/// Build distinct alternatives from a valid before/target pair. The target
/// supplies the initially movable set. Only an exchange of occupied slots may
/// move up to extra_moves additional unchanged-size sprites.
/// Optional content keys are opaque hints from the host, never a substitute
/// for encoding, measuring or verifying pixels.
pub fn update_variants(
  before : Layout,
  target : Layout,
  before_keys~ : Map[String, String] = Map([]),
  target_keys~ : Map[String, String] = Map([]),
  extra_moves~ : Int32 = 0,
) -> Result[Array[LayoutVariant], String] {
  if extra_moves < 0 {
    return Err("extra_moves must be nonnegative")
  }
  if before.width != target.width || before.height != target.height {
    return Err("variant layouts require matching page sizes")
  }
  for plan in [before, target] {
    if validate_layout(plan) is Err(message) {
      return Err(message)
    }
  }
  let old : Map[String, Placement] = Map([])
  for p in before.placements {
    old[p.id] = p
  }
  let fixed : Map[String, Bool] = Map([])
  let pins : Array[Placement] = []
  let pending : Array[Sprite] = []
  for p in target.placements {
    if old.get(p.id) is Some(q) && p.w == q.w && p.h == q.h && same_slot(p, q) {
      pins.push(p)
      fixed[p.id] = true
    } else {
      pending.push({ id: p.id, w: p.w, h: p.h, })
    }
  }
  pins.sort_by((a, b) => a.id.lexical_compare(b.id))
  let by_area = sprites_by_area(pending)
  let by_height = sprites_by_height(pending)
  let results : Array[LayoutVariant] = []
  // All trials use the same IDs and dimensions. Compare slots in ID order.
  let sorted = target.placements.copy()
  sorted.sort_by((a, b) => a.id.lexical_compare(b.id))
  fn identical(a : Array[Placement], b : Array[Placement]) -> Bool {
    for i, p in a {
      if !same_slot(p, b[i]) {
        return false
      }
    }
    true
  }
  fn add(label : String, trial : Layout?) -> Unit {
    guard trial is Some(layout) else { return }
    let items = layout.placements
    if (layout.pages == target.pages && identical(items, sorted)) ||
      results.any(v => {
        v.layout.pages == layout.pages && identical(items, v.layout.placements)
      }) {
      return
    }
    let mut moves = 0
    let mut area = 0L
    for p in items {
      if old.get(p.id) is Some(q) &&
        p.w == q.w &&
        p.h == q.h &&
        !same_slot(p, q) {
        moves += 1
        area += (p.w * p.h).to_int64()
      }
    }
    results.push({
      strategy: label,
      layout,
      anchor_moves: moves,
      moved_area: area,
    })
  }
  if extra_moves >= 2 && pins.length() >= 2 {
    exchange_slots(
      { ..target, placements: sorted, },
      pins,
      before_keys,
      target_keys,
      extra_moves,
      add,
    )
  }
  if pending.is_empty() {
    return Ok(results)
  }
  let w = before.width
  let h = before.height
  // Compare a less compact result too. One spare page can avoid rewriting
  // pixels on several old pages. The host enforces hard caps after encoding.
  let limit = @cmp.minimum(65536, target.pages + 1)
  if !before_keys.is_empty() && !target_keys.is_empty() {
    let free = before.placements.filter(p => {
      p.page < target.pages && !fixed.contains(p.id)
    })
    // Equal-sized, equal-content matches form disjoint complete bipartite
    // groups. Pop one old slot per pending sprite for a maximum matching.
    free.sort_by((a, b) => {
      if a.page != b.page {
        b.page - a.page
      } else if a.y != b.y {
        b.y - a.y
      } else {
        b.x - a.x
      }
    })
    let groups : Map[(Int32, Int32, String), Array[Placement]] = Map([])
    for p in free {
      if before_keys.get(p.id) is Some(key) && !key.is_empty() {
        groups.get_or_init((p.w, p.h, key), () => []).push(p)
      }
    }
    let matches = pins.copy()
    for s in by_area {
      if target_keys.get(s.id) is Some(key) &&
        groups.get((s.w, s.h, key)) is Some(slots) &&
        slots.pop() is Some(p) {
        matches.push({ ..p, id: s.id, })
      }
    }
    if matches.length() > pins.length() {
      add("content", arrange(w, h, by_area, matches, Map([]), limit))
      if matches.length() < target.placements.length() {
        add(
          "content_height",
          arrange(w, h, by_height, matches, Map([]), limit, top_left=true),
        )
      }
    }
  }
  add("area", arrange(w, h, by_area, pins, Map([]), limit))
  add("height", arrange(w, h, by_height, pins, Map([]), limit, top_left=true))
  add("area_first", arrange(w, h, by_area, pins, Map([]), limit, top_left=true))
  add("height_fit", arrange(w, h, by_height, pins, Map([]), limit))
  Ok(results)
}

///|
/// Fixed sprites may exchange slots when their pixels change. Give each
/// destination at most one source of matching size and content. The resulting
/// partial permutation consists of disjoint paths and cycles. On an open
/// path, the final ID can take the first slot and write its new pixels there.
/// The host must render this candidate just like any other layout.
fn exchange_slots(
  target : Layout,
  pins : Array[Placement],
  before : Map[String, String],
  after : Map[String, String],
  budget : Int32,
  emit : (String, Layout?) -> Unit,
) -> Unit {
  let changed = pins.filter(p => {
    before.get(p.id) is Some(a) &&
    after.get(p.id) is Some(b) &&
    !a.is_empty() &&
    !b.is_empty() &&
    a != b
  })
  if changed.length() < 2 {
    return
  }
  let groups : Map[(Int32, Int32, String), Array[Placement]] = Map([])
  // The input pins are sorted by ID. Pair equal digests in the same order.
  for p in changed.rev() {
    groups.get_or_init((p.w, p.h, before[p.id]), () => []).push(p)
  }
  let next : Map[String, Placement] = Map([])
  let incoming : Map[String, Bool] = Map([])
  for p in changed {
    if groups.get((p.w, p.h, after[p.id])) is Some(slots) &&
      slots.pop() is Some(q) {
      next[p.id] = q
      incoming[q.id] = true
    }
  }
  let seen : Map[String, Bool] = Map([])
  // Walk heads first. The lexical first ID may lie in the middle of a path.
  let chains : Array[Array[Placement]] = []
  for head in changed {
    if incoming.contains(head.id) || !next.contains(head.id) {
      continue
    }
    let path = [head]
    let mut cur = head
    seen[head.id] = true
    while next.get(cur.id) is Some(slot) {
      path.push(slot)
      seen[slot.id] = true
      cur = slot
    }
    chains.push(path)
  }
  let cycles : Array[Array[Placement]] = []
  for start in changed {
    if seen.contains(start.id) {
      continue
    }
    let path = []
    let mut cur = start
    while !seen.contains(cur.id) {
      seen[cur.id] = true
      guard next.get(cur.id) is Some(slot) else { break }
      path.push({ ..slot, id: cur.id, })
      cur = slot
      if cur.id == start.id {
        if path.length() <= budget {
          cycles.push(path)
        }
        break
      }
    }
  }
  if next.is_empty() {
    return
  }
  // Prefer more saved pixels per move, then smaller indivisible groups.
  // This is bounded candidate generation, not a claim of byte optimality.
  cycles.sort_by((a, b) => {
    let delta = b[0].w * b[0].h - a[0].w * a[0].h
    if delta != 0 {
      delta
    } else if a.length() != b.length() {
      a.length() - b.length()
    } else {
      a[0].id.lexical_compare(b[0].id)
    }
  })
  fn offer(name : String, selected : Array[Array[Placement]]) -> Unit {
    let swaps : Map[String, Placement] = Map([])
    for cycle in selected {
      if cycle.length() > budget - swaps.length() {
        return
      }
      for item in cycle {
        swaps[item.id] = item
      }
    }
    let placements = target.placements.map(p => swaps.get(p.id).unwrap_or(p))
    emit(name, Some({ ..target, placements, }))
  }
  // Pixel area is not a proxy for compressed transfer cost. In particular
  // a three-way rotation can beat a pair even when one move costs the same.
  // Encode every subset of up to three groups; cap larger searches.
  let n = @cmp.minimum(3, cycles.length())
  for mask in 1..<(1 << n) {
    let subset = []
    for i in 0..<n {
      if (mask & (1 << i)) != 0 {
        subset.push(cycles[i])
      }
    }
    let label = if mask == 1 {
      "exchange"
    } else {
      "exchange" + mask.to_string()
    }
    offer(label, subset)
  }
  if cycles.length() > n {
    let selected = []
    let mut remaining = budget
    for cycle in cycles {
      if cycle.length() <= remaining {
        remaining -= cycle.length()
        selected.push(cycle)
      }
    }
    offer("exchange_many", selected)
  }

  // At most 6! assignments, with only the best one offered for encoding.
  // A partial rotation can still help when the complete cycle is too costly.
  if changed.length() <= 6 && budget < changed.length() {
    let partial = small_reuse(changed, before, after, budget)
    if !partial.is_empty() {
      offer("partial", [partial])
    }
  }
  if chains.is_empty() {
    return
  }
  // Closing a contiguous segment preserves every slot in that segment and
  // reuses all but one of its old images. Cost is the number of IDs, not edges.
  fn close(
    path : Array[Placement],
    start : Int32,
    count : Int32,
  ) -> Array[Placement] {
    Array::makei(count, i => {
      let slot = path[start + (i + 1) % count]
      { ..slot, id: path[start + i].id, }
    })
  }
  chains.sort_by((a, b) => {
    let d = b[0].w * b[0].h - a[0].w * a[0].h
    if d != 0 {
      d
    } else if a.length() != b.length() {
      b.length() - a.length()
    } else {
      a[0].id.lexical_compare(b[0].id)
    }
  })
  // Bound the number of expensive PNG encodes. For short paths include
  // every contiguous range; for longer ones sample both ends.
  let mut serial = 0
  for i in 0..<@cmp.minimum(3, chains.length()) {
    let path = chains[i]
    let length = path.length()
    let take = @cmp.minimum(length, budget)
    let sizes = if take > 3 {
      [2, 3, take]
    } else if take == 3 {
      [2, 3]
    } else {
      [2]
    }
    for count in sizes {
      let last = length - count
      let offsets = if last == 0 {
        [0]
      } else if last == 2 {
        [0, 1, 2]
      } else {
        [0, last]
      }
      for start in offsets {
        serial += 1
        offer("chain" + serial.to_string(), [close(path, start, count)])
      }
    }
  }
  // Combine independent paths, with and without the existing cycle choices.
  // This leaves the previous closed-cycle candidates untouched.
  fn combine(with_cycles : Bool) -> Unit {
    let mut left = budget
    let groups = []
    if with_cycles {
      for cycle in cycles {
        if cycle.length() <= left {
          groups.push(cycle)
          left -= cycle.length()
        }
      }
    }
    let start = groups.length()
    for path in chains {
      if left < 2 {
        break
      }
      let take = @cmp.minimum(path.length(), left)
      groups.push(close(path, 0, take))
      left -= take
    }
    if groups.length() > start && groups.length() > 1 {
      offer(if with_cycles { "chain_mixed" } else { "chain_many" }, groups)
    }
  }
  if chains.length() > 1 {
    combine(false)
  }
  if !cycles.is_empty() {
    combine(true)
  }
}

///|
/// For a small set of changed IDs, find a permutation that maximizes
/// unchanged pixel area, then minimizes movements. This objective is only a
/// hint: the caller still encodes every distinct proposal to compare bytes.
fn small_reuse(
  changed : Array[Placement],
  before : Map[String, String],
  after : Map[String, String],
  budget : Int32,
) -> Array[Placement] {
  let n = changed.length()
  let order = Array::make(n, 0)
  let mut best = []
  let mut saved = 0L
  let mut moves = 0
  fn visit(i : Int32, used : Int32, cost : Int32, gain : Int64) -> Unit {
    if i == n {
      if gain > saved || (gain == saved && cost < moves) {
        saved = gain
        moves = cost
        best = order.copy()
      }
      return
    }
    let item = changed[i]
    for j, slot in changed {
      let flag = 1 << j
      if (used & flag) != 0 || slot.w != item.w || slot.h != item.h {
        continue
      }
      let next_cost = if i == j { cost } else { cost + 1 }
      if next_cost <= budget {
        let area = if before[slot.id] == after[item.id] {
          (item.w * item.h).to_int64()
        } else {
          0L
        }
        order[i] = j
        visit(i + 1, used | flag, next_cost, gain + area)
      }
    }
  }
  visit(0, 0, 0, 0L)
  if saved == 0L {
    return []
  }
  let result = []
  for i, j in best {
    if i != j {
      result.push({ ..changed[j], id: changed[i].id, })
    }
  }
  result
}
