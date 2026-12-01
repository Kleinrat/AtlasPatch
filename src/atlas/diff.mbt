///|
fn has_overlap(rects : Array[Rect]) -> Bool {
  if rects.length() <= 16 {
    for i, r in rects {
      for j in 0..<i {
        if r.intersects(rects[j]) {
          return true
        }
      }
    }
    return false
  }
  // Sweep from left to right. Until a collision, active vertical intervals
  // are disjoint, so only the nearest intervals above and below can intersect.
  let endings = rects.copy()
  endings.sort_by((a, b) => a.x + a.w - (b.x + b.w))
  rects.sort_by((a, b) => a.x - b.x)
  let active : @sorted_map.SortedMap[Int32, Int32] = @sorted_map.SortedMap([])
  let mut expired = 0
  for r in rects {
    while expired < endings.length() &&
          endings[expired].x + endings[expired].w <= r.x {
      active.remove(endings[expired].y)
      expired += 1
    }
    if active.last_le(r.y) is Some((_, bottom)) && bottom > r.y {
      return true
    }
    if active.first_ge(r.y) is Some((top, _)) && top < r.y + r.h {
      return true
    }
    active[r.y] = r.y + r.h
  }
  false
}

///|
/// Check IDs, page counts, dimensions, bounds and overlaps in an external layout.
pub fn validate_layout(plan : Layout) -> Result[Unit, String] {
  if plan.width <= 0 ||
    plan.height <= 0 ||
    plan.width > 16384 ||
    plan.height > 16384 {
    return Err("page dimensions must be in 1..16384")
  }
  if plan.pages < 0 || plan.pages > 65536 {
    return Err("invalid page count")
  }
  let seen : Map[String, Bool] = Map([])
  let groups : Map[Int32, Array[Rect]] = Map([])
  for p in plan.placements {
    if p.id == "" || seen.contains(p.id) {
      return Err("invalid or duplicate old sprite ID")
    }
    if p.w <= 0 ||
      p.h <= 0 ||
      p.x < 0 ||
      p.y < 0 ||
      p.w > plan.width ||
      p.h > plan.height ||
      p.x > plan.width - p.w ||
      p.y > plan.height - p.h ||
      p.page < 0 ||
      p.page >= plan.pages {
      return Err("old placement is out of bounds")
    }
    seen[p.id] = true
    groups.get_or_init(p.page, () => []).push(p.rect())
  }
  for _, rects in groups {
    if has_overlap(rects) {
      return Err("overlapping old placements")
    }
  }
  Ok(())
}

///|
/// Lists are sorted by ID. A surviving sprite may be both moved and resized.
#derive(ToJson)
pub(all) struct LayoutDiff {
  retained : Int32
  added : Array[String]
  removed : Array[String]
  moved : Array[String]
  resized : Array[String]
}

///|
pub extend LayoutDiff with @json.ToJson::{to_json}

///|
/// Compare geometry independently of file paths, image bytes and renderer.
pub fn diff_layout(
  before : Layout,
  after : Layout,
) -> Result[LayoutDiff, String] {
  if before.width != after.width || before.height != after.height {
    return Err("comparison requires matching page sizes")
  }
  for plan in [before, after] {
    if validate_layout(plan) is Err(message) {
      return Err(message)
    }
  }
  let unmatched : Map[String, Placement] = Map([])
  for p in before.placements {
    unmatched[p.id] = p
  }
  let added = []
  let moved = []
  let resized = []
  for p in after.placements {
    match unmatched.get(p.id) {
      None => added.push(p.id)
      Some(old) => {
        unmatched.remove(p.id)
        if p.page != old.page || p.x != old.x || p.y != old.y {
          moved.push(p.id)
        }
        if p.w != old.w || p.h != old.h {
          resized.push(p.id)
        }
      }
    }
  }
  let removed = unmatched.keys().collect()
  for ids in [added, removed, moved, resized] {
    ids.sort_by((a, b) => a.lexical_compare(b))
  }
  Ok({
    retained: after.placements.length() - added.length(),
    added,
    removed,
    moved,
    resized,
  })
}
