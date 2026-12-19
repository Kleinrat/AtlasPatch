///|
#derive(@json.FromJson)
priv struct VariantRequest {
  before : @atlas.Layout
  after : @atlas.Layout
  extra_moves : Int32?
  before_keys : Map[String, String]?
  target_keys : Map[String, String]?
}

///|
/// Return additional layouts for the host's measured decision, excluding
/// the caller's input target. Fingerprints are opaque host-supplied hints.
#export_name("variants_json")
pub fn variants_json(text : String) -> String {
  let req : VariantRequest = try {
    let value = @json.parse(text, reject_duplicate_keys=true)
    guard value is Object(fields) &&
      fields.get("before") is Some(before) &&
      fields.get("after") is Some(after) &&
      integer_fields(value, ["extra_moves"]) &&
      integer_layout(before) &&
      integer_layout(after) else {
      return error_json("invalid variant geometry")
    }
    @json.from_json(value)
  } catch {
    _ => return error_json("invalid variant request")
  }
  match
    @atlas.update_variants(
      req.before,
      req.after,
      extra_moves=req.extra_moves.unwrap_or(0),
      before_keys=req.before_keys.unwrap_or(Map([])),
      target_keys=req.target_keys.unwrap_or(Map([])),
    ) {
    Ok(variants) => @json.to_json(variants).stringify()
    Err(message) => error_json(message)
  }
}
