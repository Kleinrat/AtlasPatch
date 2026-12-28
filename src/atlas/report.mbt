///|
/// The objective is lexicographic: pages, relocated same-size survivors,
/// then their area. A limited search by itself is never an optimality proof.
#derive(ToJson)
pub struct PackReport {
  layout : Layout
  stable_pages : Int32
  page_lower_bound : Int32
  anchor_moves : Int32
  moved_area : Int64
  optimal : Bool
  proof : String
  strategy : String
  trials : Int32
  search_nodes : Int32
  node_limit_hit : Bool
  region_limit_hit : Bool
  cover_nodes : Int32
  cover_limit_hit : Bool
}

///|
pub extend PackReport with @json.ToJson::{to_json}

///|
priv struct SearchStats {
  mut trials : Int32
  mut nodes : Int32
  mut node_limit_hit : Bool
  mut region_limit_hit : Bool
  mut releases : Int32
  mut retries : Int32
  mut cover_nodes : Int32
  mut cover_limit_hit : Bool
}

///|
fn SearchStats::new() -> SearchStats {
  {
    trials: 0,
    nodes: 0,
    node_limit_hit: false,
    region_limit_hit: false,
    releases: 0,
    retries: 0,
    cover_nodes: 0,
    cover_limit_hit: false,
  }
}

///|
fn make_report(
  plan : Layout,
  stable_pages : Int32,
  floor : Int32,
  strategy : String,
  proof : String,
  moves : Int32,
  area : Int64,
  stats : SearchStats,
) -> PackReport {
  {
    layout: plan,
    stable_pages,
    page_lower_bound: floor,
    strategy,
    proof,
    optimal: proof != "none",
    anchor_moves: moves,
    moved_area: area,
    trials: stats.trials,
    search_nodes: stats.nodes + stats.cover_nodes,
    node_limit_hit: stats.node_limit_hit,
    region_limit_hit: stats.region_limit_hit,
    cover_nodes: stats.cover_nodes,
    cover_limit_hit: stats.cover_limit_hit,
  }
}
