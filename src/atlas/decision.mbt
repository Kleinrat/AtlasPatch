///|
/// Host-measured costs for one distinct layout of the same atlas update.
/// Count and area include only relocated, same-sized surviving sprites.
/// The host supplies the bytes of the delivery it would actually send.
#derive(@json.FromJson)
pub(all) struct UpdateCandidate {
  id : String
  pages : Int32
  anchor_moves : Int32
  moved_area : Int64
  transfer_bytes : Int64
}

///|
pub extend UpdateCandidate with @json.FromJson::{from_json}

///|
pub(all) enum UpdatePolicy {
  Memory
  Traffic
  Stable
  Balanced
}

///|
pub struct UpdateDecision {
  selected : String?
  frontier : Array[String]
  feasible : Array[String]
  rule : String
}

///|
pub impl @json.ToJson for UpdateDecision with fn to_json(self) {
  {
    "selected": match self.selected {
      Some(id) => @json.to_json(id)
      None => @json.null
    },
    "frontier": @json.to_json(self.frontier),
    "feasible": @json.to_json(self.feasible),
    "rule": @json.to_json(self.rule),
  }
}

///|
fn UpdateCandidate::dominates(a : UpdateCandidate, b : UpdateCandidate) -> Bool {
  a.pages <= b.pages &&
  a.anchor_moves <= b.anchor_moves &&
  a.moved_area <= b.moved_area &&
  a.transfer_bytes <= b.transfer_bytes &&
  (
    a.pages < b.pages ||
    a.anchor_moves < b.anchor_moves ||
    a.moved_area < b.moved_area ||
    a.transfer_bytes < b.transfer_bytes
  )
}

///|
fn dense_ranks(values : Array[Int64]) -> Map[Int64, Int32] {
  values.sort()
  let ranks : Map[Int64, Int32] = Map([])
  for value in values {
    if !ranks.contains(value) {
      ranks[value] = ranks.length()
    }
  }
  ranks
}

///|
/// Return the feasible Pareto frontier and one reproducible choice. All four
/// costs are minimized. Caps are inclusive. Equal metric vectors retain
/// separate IDs. The empty feasible set has no selected candidate.
pub fn choose_update(
  candidates : Array[UpdateCandidate],
  policy : UpdatePolicy,
  max_pages~ : Int32 = 2147483647,
  max_anchor_moves~ : Int32 = 2147483647,
  max_moved_area~ : Int64 = 9223372036854775807L,
  max_transfer_bytes~ : Int64 = 9223372036854775807L,
) -> Result[UpdateDecision, String] {
  if max_pages < 0 ||
    max_anchor_moves < 0 ||
    max_moved_area < 0L ||
    max_transfer_bytes < 0L {
    return Err("decision limits must be nonnegative")
  }
  let ids : Map[String, Bool] = Map([])
  let feasible = []
  for c in candidates {
    if c.id.is_empty() || ids.contains(c.id) {
      return Err("candidate IDs must be nonempty and unique")
    }
    ids[c.id] = true
    if c.pages < 0 ||
      c.anchor_moves < 0 ||
      c.moved_area < 0L ||
      c.transfer_bytes < 0L {
      return Err("candidate costs must be nonnegative")
    }
    if c.pages <= max_pages &&
      c.anchor_moves <= max_anchor_moves &&
      c.moved_area <= max_moved_area &&
      c.transfer_bytes <= max_transfer_bytes {
      feasible.push(c)
    }
  }
  feasible.sort_by((a, b) => a.id.lexical_compare(b.id))
  let frontier = feasible.filter(c => !feasible.any(other => other.dominates(c)))
  let (rule, order) : (String, Array[Int32]) = match policy {
    Memory =>
      ("pages, transfer_bytes, anchor_moves, moved_area, id", [0, 3, 1, 2])
    Traffic =>
      ("transfer_bytes, pages, anchor_moves, moved_area, id", [3, 0, 1, 2])
    Stable =>
      ("anchor_moves, moved_area, pages, transfer_bytes, id", [1, 2, 0, 3])
    Balanced =>
      (
        "worst dense rank, sum of dense ranks, transfer_bytes, pages, anchor_moves, moved_area, id",
        [3, 0, 1, 2],
      )
  }
  let metrics = frontier.map(c => {
    [
      c.pages.to_int64(),
      c.anchor_moves.to_int64(),
      c.moved_area,
      c.transfer_bytes,
    ]
  })
  let ranks = match policy {
    Balanced => Array::makei(4, k => dense_ranks(metrics.map(m => m[k])))
    _ => []
  }
  let mut best : Array[Int64]? = None
  let mut selected = None
  for i, values in metrics {
    let key = []
    if !ranks.is_empty() {
      let mut worst = 0
      let mut total = 0L
      for k, table in ranks {
        let rank = table[values[k]]
        worst = @cmp.maximum(worst, rank)
        total += rank.to_int64()
      }
      key.push(worst.to_int64())
      key.push(total)
    }
    for index in order {
      key.push(values[index])
    }
    // Frontier iteration already orders ties by ID.
    if best is Some(old) && key.lexical_compare(old) >= 0 {
      continue
    }
    best = Some(key)
    selected = Some(frontier[i].id)
  }
  Ok({
    selected,
    feasible: feasible.map(c => c.id),
    frontier: frontier.map(c => c.id),
    rule,
  })
}
