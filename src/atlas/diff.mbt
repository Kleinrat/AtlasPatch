///|
fn has_overlap(rects : Array[Rect], width : Int32, height : Int32) -> Bool {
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
  // A dense, aligned cell atlas has a cheap exact overlap test.
  // The bounds check preceding this call makes each cell index valid.
  // A mixed size or off-grid origin falls back with all rectangles intact.
  let w = rects[0].w
  let h = rects[0].h
  let columns = width / w
  let cells = columns * (height / h)
  if cells <= 4 * rects.length() && rects[1].w == w && rects[1].h == h {
    let occupied = Array::make(cells, false)
    for r in rects {
      if r.w != w || r.h != h || r.x % w != 0 || r.y % h != 0 {
        break
      }
      let index = r.y / h * columns + r.x / w
      if occupied[index] {
        return true
      }
      occupied[index] = true
    } nobreak {
      return false
    }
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
  match validated_placements(plan) {
    Ok(_) => Ok(())
    Err(e) => Err(e)
  }
}

///|
/// Keep the proven-unique IDs as a placement index for callers that need it.
fn validated_placements(
  plan : Layout,
) -> Result[Map[String, Placement], String] {
  if plan.width <= 0 ||
    plan.height <= 0 ||
    plan.width > 16384 ||
    plan.height > 16384 {
    return Err("page dimensions must be in 1..16384")
  }
  if plan.pages < 0 || plan.pages > 65536 {
    return Err("invalid page count")
  }
  let seen : Map[String, Placement] = Map([], capacity=plan.placements.length())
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
    seen[p.id] = p
    groups.get_or_init(p.page, () => []).push(p.rect())
  }
  for _, rects in groups {
    if has_overlap(rects, plan.width, plan.height) {
      return Err("overlapping old placements")
    }
  }
  Ok(seen)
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
/// One changed sprite in ID order. A missing side denotes addition or removal.
/// Both flags describe a surviving sprite and may be true together.
pub struct PlacementChange {
  id : String
  before : Placement?
  after : Placement?
  moved : Bool
  resized : Bool
}

///|
/// Encode each present side as a placement object and each absent side as null.
pub impl @json.ToJson for PlacementChange with fn to_json(self) {
  fn side(p : Placement?) -> Json {
    match p {
      Some(value) => @json.to_json(value)
      None => @json.null
    }
  }
  {
    "id": self.id,
    "before": side(self.before),
    "after": side(self.after),
    "moved": self.moved,
    "resized": self.resized,
  }
}

///|
/// Compare layout geometry by stable ID. Each changed ID occurs once in the
/// result, sorted lexically. Pixel edits with unchanged geometry are omitted.
pub fn diff_placements(
  before : Layout,
  after : Layout,
) -> Result[Array[PlacementChange], String] {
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
  let changes : Array[PlacementChange] = []
  for p in after.placements {
    match unmatched.get(p.id) {
      None =>
        changes.push({
          id: p.id,
          before: None,
          after: Some(p),
          moved: false,
          resized: false,
        })
      Some(old) => {
        unmatched.remove(p.id)
        let moved = old.page != p.page || old.x != p.x || old.y != p.y
        let resized = old.w != p.w || old.h != p.h
        if moved || resized {
          changes.push({
            id: p.id,
            before: Some(old),
            after: Some(p),
            moved,
            resized,
          })
        }
      }
    }
  }
  for id, old in unmatched {
    changes.push({
      id,
      before: Some(old),
      after: None,
      moved: false,
      resized: false,
    })
  }
  changes.sort_by((a, b) => a.id.lexical_compare(b.id))
  Ok(changes)
}

///|
/// Compare geometry independently of file paths, image bytes and renderer.
pub fn diff_layout(
  before : Layout,
  after : Layout,
) -> Result[LayoutDiff, String] {
  let changes = match diff_placements(before, after) {
    Err(message) => return Err(message)
    Ok(items) => items
  }
  let added = []
  let removed = []
  let moved = []
  let resized = []
  for change in changes {
    if change.before is None {
      added.push(change.id)
    } else if change.after is None {
      removed.push(change.id)
    } else {
      if change.moved {
        moved.push(change.id)
      }
      if change.resized {
        resized.push(change.id)
      }
    }
  }
  Ok({
    retained: after.placements.length() - added.length(),
    added,
    removed,
    moved,
    resized,
  })
}
