///|
#derive(@json.FromJson)
priv struct MigrationRequest {
  before : @atlas.Layout
  after : @atlas.Layout
  before_ids : Array[Int32]
  after_ids : Array[Int32]
  before_keys : Map[String, String]
  target_keys : Map[String, String]
  max_staging_bytes : Int64?
  max_step_bytes : Int32?
  allow_copy : Bool?
}

///|
/// Check original numeric tokens. A fraction near an integer can round to
/// that integer before the derived Int32 decoder gets to see it.
fn page_geometry(
  fields : Map[String, Json],
  name : String,
  ids_key : String,
) -> Unit raise {
  guard fields.get(name) is Some(Object(layout)) &&
    layout.get("placements") is Some(Array(items)) &&
    fields.get(ids_key) is Some(Array(ids)) else {
    fail("expected layouts and physical IDs")
  }
  for key in ["width", "height", "pages"] {
    decision_integer(layout, key, wide=false, required=true)
  }
  for item in items {
    guard item is Object(p) else { fail("invalid placement") }
    for key in ["page", "x", "y", "w", "h"] {
      decision_integer(p, key, wide=false, required=true)
    }
  }
  for id in ids {
    guard id is Number(_, repr=Some(s)) &&
      s.iter().all(c => c >= '0' && c <= '9') else {
      fail("invalid physical page ID")
    }
  }
}

///|
/// Return an RGBA8 migration plan with decimal strings for all byte totals.
#export_name("migration_json")
pub fn migration_json(text : String) -> String {
  let cursor : GridCursor = { text, at: 0, rows: None, }
  let req : MigrationRequest = if read_migration_request(cursor) is Some(v) {
    v
  } else {
    try {
      if grid_invalid_surrogate(text) {
        fail("invalid migration token")
      }
      let value = @json.parse(
        text,
        preserve_number_repr=true,
        reject_duplicate_keys=true,
      )
      guard value is Object(fields) else {
        return error_json("expected a migration request")
      }
      page_geometry(fields, "before", "before_ids")
      page_geometry(fields, "after", "after_ids")
      decision_integer(fields, "max_staging_bytes", wide=true, required=false)
      decision_integer(fields, "max_step_bytes", wide=false, required=false)
      if fields.get("allow_copy") is Some(value) &&
        !(value is True || value is False) {
        return error_json("allow_copy must be a boolean")
      }
      @json.from_json(value)
    } catch {
      _ =>
        return error_json(
          "invalid migration request, check integer geometry, page IDs, content keys and limits",
        )
    }
  }
  match
    @atlas.plan_migration(
      req.before,
      req.after,
      before_ids=req.before_ids,
      after_ids=req.after_ids,
      before_keys=req.before_keys,
      target_keys=req.target_keys,
      max_staging_bytes=req.max_staging_bytes.unwrap_or(9223372036854775807L),
      max_step_bytes=req.max_step_bytes.unwrap_or(262144),
      allow_copy=req.allow_copy.unwrap_or(true),
    ) {
    Ok(plan) => @json.to_json(plan).stringify()
    Err(message) => error_json(message)
  }
}
