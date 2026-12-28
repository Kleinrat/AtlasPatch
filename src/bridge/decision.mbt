///|
/// Check the original token without allocating a scalar iterator per
/// coordinate. Only ASCII digits are allowed, including in wide strings.
fn decimal_token(s : String) -> Bool {
  for i in 0..<s.length() {
    let u = s.at(i)
    if u < 48 || u > 57 {
      return false
    }
  }
  !s.is_empty()
}

///|
/// Normalize numeric JSON input before the standard Int64 string decoder.
/// Checking digit tokens preserves exact costs at the JS number boundary.
fn decision_integer(
  fields : Map[String, Json],
  key : String,
  wide~ : Bool,
  required~ : Bool,
) -> Unit raise {
  guard fields.get(key) is Some(value) else {
    if required {
      fail("missing " + key)
    }
    return
  }
  let digits = match value {
    Number(n, repr=Some(s)) if n <= 9007199254740991.0 => s
    String(s) if wide => s
    _ => fail("invalid integer " + key)
  }
  if !decimal_token(digits) {
    fail("expected nonnegative integer " + key)
  }
  if wide {
    fields[key] = @json.to_json(digits)
  }
}

///|
#derive(@json.FromJson)
priv struct DecisionRequest {
  strategy : String
  candidates : Array[@atlas.UpdateCandidate]
  max_pages : Int32?
  max_anchor_moves : Int32?
  max_moved_area : Int64?
  max_transfer_bytes : Int64?
}

///|
#export_name("decision_json")
pub fn decision_json(text : String) -> String {
  let req : DecisionRequest = try {
    let value = @json.parse(
      text,
      preserve_number_repr=true,
      reject_duplicate_keys=true,
    )
    guard value is Object(fields) &&
      fields.get("candidates") is Some(Array(items)) else {
      return error_json("expected a candidates array")
    }
    for item in items {
      guard item is Object(costs) else {
        return error_json("invalid candidate")
      }
      for key in ["pages", "anchor_moves", "moved_area", "transfer_bytes"] {
        decision_integer(
          costs,
          key,
          wide=key == "moved_area" || key == "transfer_bytes",
          required=true,
        )
      }
    }
    for
      key in [
        "max_pages", "max_anchor_moves", "max_moved_area", "max_transfer_bytes",
      ] {
      decision_integer(
        fields,
        key,
        wide=key == "max_moved_area" || key == "max_transfer_bytes",
        required=false,
      )
    }
    @json.from_json(value)
  } catch {
    _ =>
      return error_json(
        "invalid decision request; check integer costs, limits and IDs",
      )
  }
  let policy : @atlas.UpdatePolicy = match req.strategy {
    "memory" => Memory
    "traffic" => Traffic
    "stable" => Stable
    "balanced" => Balanced
    _ => return error_json("unknown decision strategy")
  }
  match
    @atlas.choose_update(
      req.candidates,
      policy,
      max_pages=req.max_pages.unwrap_or(2147483647),
      max_anchor_moves=req.max_anchor_moves.unwrap_or(2147483647),
      max_moved_area=req.max_moved_area.unwrap_or(9223372036854775807L),
      max_transfer_bytes=req.max_transfer_bytes.unwrap_or(9223372036854775807L),
    ) {
    Ok(result) => @json.to_json(result).stringify()
    Err(message) => error_json(message)
  }
}
