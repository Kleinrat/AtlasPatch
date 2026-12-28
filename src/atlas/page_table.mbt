///|
/// Page tables are immutable during a request. Keep just the dense
/// offsets in a flat index, borrowing the validated IDs for comparisons.
/// If a cluster gets long, rebuild with the ordinary Map instead.
priv enum PageIndex {
  Direct(Array[Int32], FixedArray[Int32])
  General(Map[Int32, Int32])
}

///|
/// Use high product bits so that adjacent and regularly spaced IDs
/// can both use the table. The capacity is always a power of two.
fn page_slot(id : Int32, mask : Int32) -> Int32 {
  ((id * -1640531527) >> mask.clz()) & mask
}

///|
fn PageIndex::get(self : PageIndex, id : Int32) -> Int32? {
  match self {
    General(index) => index.get(id)
    Direct(ids, slots) => {
      let mask = slots.length() - 1
      let mut slot = page_slot(id, mask)
      for _ in 0..<32 {
        let page = slots[slot]
        if page < 0 {
          break
        }
        if ids[page] == id {
          return Some(page)
        }
        slot = (slot + 1) & mask
      }
      None
    }
  }
}

///|
fn PageIndex::contains(self : PageIndex, id : Int32) -> Bool {
  self.get(id) is Some(_)
}

///|
fn compact_index(ids : Array[Int32]) -> PageIndex? {
  let slots = FixedArray::make(1 << (33 - (ids.length() - 1).clz()), -1)
  let mask = slots.length() - 1
  for page, id in ids {
    if id < 0 {
      return None
    }
    let mut slot = page_slot(id, mask)
    let mut probes = 0
    while slots[slot] >= 0 {
      probes += 1
      if probes == 32 || ids[slots[slot]] == id {
        return None
      }
      slot = (slot + 1) & mask
    }
    slots[slot] = page
  }
  Some(Direct(ids, slots))
}

///|
fn physical_index(
  layout : Layout,
  ids : Array[Int32],
) -> Result[PageIndex, String] {
  if validate_layout(layout) is Err(message) {
    return Err(message)
  }
  checked_page_ids(layout.pages, ids)
}

///|
/// Validate the physical IDs once the layout has passed geometry checks.
fn checked_page_ids(
  pages : Int32,
  ids : Array[Int32],
) -> Result[PageIndex, String] {
  if ids.length() != pages {
    return Err("one physical ID is required per page")
  }
  if pages >= 128 && compact_index(ids) is Some(index) {
    return Ok(index)
  }
  let index : Map[Int32, Int32] = Map([], capacity=pages)
  for page, id in ids {
    // A duplicate overwrites an existing entry and cannot grow the map.
    index[id] = page
    if id < 0 || index.length() != page + 1 {
      return Err("physical page IDs must be nonnegative and unique")
    }
  }
  Ok(General(index))
}

///|
/// Retire pages after deleting sprites. New dense page i is backed by
/// page_ids[i]. "moved" measures physical relocations. "invalidated" lists
/// changed dense coordinates among survivors. Removed IDs are in neither.
/// Optimality concerns only (pages, moves, moved_area), in that order.
#derive(ToJson)
pub struct PagePlan {
  layout : Layout
  page_ids : Array[Int32]
  retired_ids : Array[Int32]
  moves : Int32
  moved : Array[String]
  moved_area : Int64
  logical_changes : Int32
  invalidated : Array[String]
  exact_numbering : Bool
  saved_bytes : Int64
  staging_upper_bytes : Int64
  page_lower_bound : Int32
  optimal : Bool
  proof : String
  status : String
  strategy : String
  trials : Int32
  local_releases : Int32
  retries : Int32
  search_nodes : Int32
  limit_hit : Bool
}

///|
pub extend PagePlan with @json.ToJson::{to_json}

///|
/// During search, placements carry the *old index* of their physical page.
/// Remap exactly once, after the physical objective has been decided.
fn page_report(
  before : Layout,
  ids : Array[Int32],
  old : Map[String, Placement],
  physical : Array[Placement],
  lower : Int32,
  source : String,
  proof : String,
  stats : SearchStats,
  blocker~ : String = "",
) -> PagePlan {
  let used = Array::make(before.pages, false)
  let changed = Array::make(before.pages, false)
  let moved = []
  let mut area = 0L
  // The checked lookup is a subset of unique input IDs. With no
  // deletions only actual relocations can make a page dirty.
  if old.length() != before.placements.length() {
    for p in before.placements {
      if !old.contains(p.id) {
        changed[p.page] = true
      }
    }
  }
  for p in physical {
    used[p.page] = true
    let q = old[p.id]
    if p.page != q.page || p.x != q.x || p.y != q.y {
      changed[p.page] = true
      changed[q.page] = true
      moved.push(p.id)
      area += (p.w * p.h).to_int64()
    }
  }
  let active = []
  // On sparse tables most IDs are retired, regardless of the cut.
  let retired : Array[Int32] = if physical.length() < before.pages / 2 {
    Array(capacity=before.pages)
  } else {
    []
  }
  let mut shadows = 0L
  for page, id in ids {
    if used[page] {
      active.push(page)
      if changed[page] {
        shadows += 1L
      }
    } else {
      retired.push(id)
    }
  }
  let (slots, exact_numbering) = dense_indices(
    active,
    physical,
    old,
    before.pages,
  )
  let page_ids = Array::make(active.length(), 0)
  for page in active {
    page_ids[slots[page]] = ids[page]
  }
  let invalidated = []
  let placements = physical.map(p => {
    let q = old[p.id]
    let page = slots[p.page]
    if page != q.page || p.x != q.x || p.y != q.y {
      invalidated.push(p.id)
    }
    { ..p, page, }
  })
  let bytes = (before.width * before.height).to_int64() * 4L
  {
    layout: { ..before, pages: active.length(), placements, },
    page_ids,
    retired_ids: retired,
    moves: moved.length(),
    moved,
    moved_area: area,
    logical_changes: invalidated.length(),
    invalidated,
    exact_numbering,
    saved_bytes: retired.length().to_int64() * bytes,
    staging_upper_bytes: shadows * bytes,
    page_lower_bound: lower,
    optimal: proof != "none",
    proof,
    status: if !retired.is_empty() {
      if moved.is_empty() {
        "empty_pages"
      } else {
        "reclaimed"
      }
    } else if blocker != "" {
      blocker
    } else if proof == "exhaustive" {
      "geometry"
    } else if stats.node_limit_hit || stats.region_limit_hit {
      "search_limit"
    } else {
      "unresolved"
    },
    strategy: source,
    trials: stats.trials,
    local_releases: stats.releases,
    retries: stats.retries,
    search_nodes: stats.nodes,
    limit_hit: stats.node_limit_hit || stats.region_limit_hit,
  }
}
