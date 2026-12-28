///|
#derive(@json.FromJson)
priv struct ReclaimRequest {
  before : @atlas.Layout
  page_ids : Array[Int32]
  keep : Array[String]
  pinned : Array[String]?
  move_budget : Int32?
  max_moved_area : Int64?
  max_trials : Int32?
  max_retries : Int32?
}

///|
/// Decode the same compact layout and physical IDs as a grid refresh.
/// Only consume known, unique fields. Extra fields, unusual number forms
/// and malformed input go back through the original decoder from byte zero.
fn read_reclaim_request(c : GridCursor) -> ReclaimRequest? {
  c.skip_ws()
  guard c.peek() == '{' else { return None }
  c.at += 1
  let mut before : @atlas.Layout? = None
  let mut page_ids : Array[Int32]? = None
  let mut keep : Array[String]? = None
  let mut max_trials : Int32? = None
  let mut max_retries : Int32? = None
  let mut pinned : Array[String]? = None
  let mut move_budget : Int32? = None
  let mut max_moved_area : Int64? = None
  c.skip_ws()
  for ;; {
    guard c.field() is Some(key) else { return None }
    match key {
      "before" if before is None => {
        guard read_grid_layout(c) is Some(layout) else { return None }
        before = Some(layout)
      }
      "keep" if keep is None => {
        guard grid_array(c, GridCursor::read_string) is Some(names) else {
          return None
        }
        keep = Some(names)
      }
      "page_ids" if page_ids is None => {
        guard read_page_ids(c, before) is Some(ids) else { return None }
        page_ids = Some(ids)
      }
      "pinned" if pinned is None => {
        guard grid_array(c, GridCursor::read_string) is Some(names) else {
          return None
        }
        pinned = Some(names)
      }
      "move_budget" if move_budget is None => {
        guard read_grid_int(c) is Some(v) else { return None }
        move_budget = Some(v)
      }
      "max_moved_area" if max_moved_area is None => {
        guard read_grid_area(c) is Some(v) else { return None }
        max_moved_area = Some(v)
      }
      "max_trials" if max_trials is None => {
        guard read_grid_int(c) is Some(v) else { return None }
        max_trials = Some(v)
      }
      "max_retries" if max_retries is None => {
        guard read_grid_int(c) is Some(v) else { return None }
        max_retries = Some(v)
      }
      _ => return None
    }
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  c.skip_ws()
  guard c.at == c.text.length() else { return None }
  guard before is Some(layout) && page_ids is Some(ids) && keep is Some(names) else {
    return None
  }
  Some({
    before: layout,
    page_ids: ids,
    keep: names,
    pinned,
    move_budget,
    max_moved_area,
    max_trials,
    max_retries,
  })
}

///|
/// Explicit page table. Physical IDs need not be contiguous or sorted.
#export_name("reclaim_json")
pub fn reclaim_json(text : String) -> String {
  let cursor : GridCursor = { text, at: 0, rows: None, }
  let req : ReclaimRequest = if read_reclaim_request(cursor) is Some(request) {
    request
  } else {
    try {
      // The rc2 lexer can panic on a trailing surrogate outside a string.
      if grid_invalid_surrogate(text) {
        fail("invalid page token")
      }
      let value = @json.parse(
        text,
        preserve_number_repr=true,
        reject_duplicate_keys=true,
      )
      guard value is Object(fields) else {
        return error_json("expected a page request")
      }
      page_geometry(fields, "before", "page_ids")
      for name in ["move_budget", "max_trials", "max_moved_area", "max_retries"] {
        decision_integer(
          fields,
          name,
          wide=name == "max_moved_area",
          required=false,
        )
      }
      @json.from_json(value)
    } catch {
      _ =>
        return error_json(
          "invalid page request, check integer geometry, IDs, limits and keep list",
        )
    }
  }
  match
    @atlas.reclaim_pages(
      req.before,
      req.page_ids,
      req.keep,
      move_budget=req.move_budget.unwrap_or(0),
      max_moved_area=req.max_moved_area.unwrap_or(9223372036854775807L),
      pinned=req.pinned.unwrap_or([]),
      max_trials=req.max_trials.unwrap_or(128),
      max_retries=req.max_retries.unwrap_or(8192),
    ) {
    Ok(plan) => page_plan_string(plan)
    Err(message) => error_json(message)
  }
}

///|
/// Share the refresh writer for layout, IDs and escaping. Preserve the
/// derived PagePlan field order and the quoted Int64 wire format without
/// building a JSON tree for every placement.
fn page_plan_string(plan : @atlas.PagePlan) -> String {
  let buf = StringBuilder()
  buf.write_string("{\"layout\":")
  write_layout(buf, plan.layout)
  buf.write_string(",\"page_ids\":")
  write_int_array(buf, plan.page_ids)
  buf.write_string(",\"retired_ids\":")
  write_int_array(buf, plan.retired_ids)
  buf.write_string(",\"moves\":")
  buf.write_object(plan.moves)
  buf.write_string(",\"moved\":")
  write_string_array(buf, plan.moved)
  buf.write_string(",\"moved_area\":\"")
  buf.write_object(plan.moved_area)
  buf.write_string("\",\"logical_changes\":")
  buf.write_object(plan.logical_changes)
  buf.write_string(",\"invalidated\":")
  write_string_array(buf, plan.invalidated)
  buf.write_string(",\"exact_numbering\":")
  buf.write_object(plan.exact_numbering)
  buf.write_string(",\"saved_bytes\":\"")
  buf.write_object(plan.saved_bytes)
  buf.write_string("\",\"staging_upper_bytes\":\"")
  buf.write_object(plan.staging_upper_bytes)
  buf.write_string("\",\"page_lower_bound\":")
  buf.write_object(plan.page_lower_bound)
  buf.write_string(",\"optimal\":")
  buf.write_object(plan.optimal)
  buf.write_string(",\"proof\":\"")
  write_id_body(buf, plan.proof)
  buf.write_string("\",\"status\":\"")
  write_id_body(buf, plan.status)
  buf.write_string("\",\"strategy\":\"")
  write_id_body(buf, plan.strategy)
  buf.write_string("\",\"trials\":")
  buf.write_object(plan.trials)
  buf.write_string(",\"local_releases\":")
  buf.write_object(plan.local_releases)
  buf.write_string(",\"retries\":")
  buf.write_object(plan.retries)
  buf.write_string(",\"search_nodes\":")
  buf.write_object(plan.search_nodes)
  buf.write_string(",\"limit_hit\":")
  buf.write_object(plan.limit_hit)
  buf.write_char('}')
  buf.to_string()
}
