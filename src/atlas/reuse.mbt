///|
/// A renamed or trimmed asset can fit inside a retired slot. Never take a
/// slot from a surviving, same-sized ID.
/// Project only mandatory tail moves and verify the result before use.
fn reuse_slots(
  old : Layout,
  ordered : Array[Sprite],
  anchors : Array[Placement],
  pages : Int32,
) -> Layout? {
  if pages <= 0 ||
    ordered.length() > old.placements.length() ||
    ordered.length() == anchors.length() {
    return None
  }
  let kept : Map[String, Bool] = Map([])
  for p in anchors {
    kept[p.id] = true
  }
  let free = old.placements.filter(p => p.page < pages && !kept.contains(p.id))
  if free.length() < ordered.length() - anchors.length() {
    return None
  }
  // Sweep by decreasing width. All available slots also fit every later
  // width. Taking the shortest sufficient slot is safe: if another sprite
  // needed it, it can use the taller slot we would have taken instead.
  // This is complete for one sprite per slot, before any tail projection.
  let pending = ordered.filter(s => !kept.contains(s.id))
  pending.sort_by((a, b) => {
    if a.w != b.w {
      b.w - a.w
    } else if a.h != b.h {
      b.h - a.h
    } else {
      a.id.lexical_compare(b.id)
    }
  })
  // With equal heights, pop the narrowest eligible slot, then the lowest
  // page, then topmost and leftmost. No dependence on manifest order.
  free.sort_by((a, b) => {
    if a.w != b.w {
      b.w - a.w
    } else if a.page != b.page {
      b.page - a.page
    } else if a.y != b.y {
      b.y - a.y
    } else {
      b.x - a.x
    }
  })
  let slots : @sorted_map.SortedMap[Int32, Array[Placement]] = @sorted_map.SortedMap([],
  )
  let mut cursor = 0
  let placed : Array[Placement] = []
  let mut used = 0
  for s in pending {
    while cursor < free.length() && free[cursor].w >= s.w {
      let p = free[cursor]
      slots.get_or_init(p.h, () => []).push(p)
      cursor += 1
    }
    guard slots.first_ge(s.h) is Some((height, group)) else { return None }
    guard group.pop() is Some(p) else { return None }
    if group.is_empty() {
      slots.remove(height)
    }
    placed.push({ ..p, id: s.id, w: s.w, h: s.h, })
    used = @cmp.maximum(used, p.page + 1)
  }
  let mut projected = false
  for p in anchors {
    let page = p.page % pages
    projected = projected || p.page != page
    placed.push({ ..p, page, })
    used = @cmp.maximum(used, page + 1)
  }
  placed.sort_by((a, b) => a.id.lexical_compare(b.id))
  let result = { ..old, pages: used, placements: placed, }
  if projected && validate_layout(result) is Err(_) {
    return None
  }
  Some(result)
}
