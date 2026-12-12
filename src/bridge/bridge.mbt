///|
#derive(@json.FromJson)
priv struct Request {
  width : Int32
  height : Int32
  sprites : Array[@atlas.Sprite]
  previous : @atlas.Layout?
  move_budget : Int32?
}

///|
#derive(@json.FromJson)
priv struct CompareRequest {
  before : @atlas.Layout
  after : @atlas.Layout
}

///|
/// Derived Int32 decoding permits fractional input. Pixel coordinates and
/// budget fields must be integral; leave extension fields to their owners.
fn integer_fields(value : Json, keys : Array[String]) -> Bool {
  guard value is Object(fields) else { return false }
  for key in keys {
    if fields.get(key) is Some(Number(n, ..)) && n != n.trunc() {
      return false
    }
  }
  true
}

///|
fn integer_items(value : Json, field : String, keys : Array[String]) -> Bool {
  guard value is Object(fields) && fields.get(field) is Some(Array(items)) else {
    return false
  }
  items.all(item => integer_fields(item, keys))
}

///|
fn integer_layout(value : Json) -> Bool {
  integer_fields(value, ["width", "height", "pages"]) &&
  integer_items(value, "placements", ["page", "x", "y", "w", "h"])
}

///|
fn error_json(message : String) -> String {
  ({ "error": message } : Json).stringify()
}

///|
#export_name("layout_json")
pub fn layout_json(text : String) -> String {
  layout_response(text, false)
}

///|
#export_name("layout_report_json")
pub fn layout_report_json(text : String) -> String {
  layout_response(text, true)
}

///|
fn layout_response(text : String, report : Bool) -> String {
  let req : Request = try {
    let value = @json.parse(text)
    if value is Object(fields) && fields.get("previous") is Some(Null) {
      fields.remove("previous")
    }
    if !integer_fields(value, ["width", "height", "move_budget"]) ||
      !integer_items(value, "sprites", ["w", "h"]) {
      return error_json("dimensions and move_budget must be integers")
    }
    if value is Object(fields) &&
      fields.get("previous") is Some(old) &&
      !integer_layout(old) {
      return error_json("invalid previous layout geometry")
    }
    @json.from_json(value)
  } catch {
    _ => return error_json("invalid request JSON")
  }
  match
    @atlas.pack_with_report(
      req.width,
      req.height,
      req.sprites,
      req.previous,
      move_budget=req.move_budget.unwrap_or(0),
    ) {
    Ok(result) =>
      if report {
        @json.to_json(result).stringify()
      } else {
        @json.to_json(result.layout).stringify()
      }
    Err(message) => error_json(message)
  }
}

///|
fn read_comparison(text : String) -> Result[CompareRequest, String] {
  let req : CompareRequest = try {
    let value = @json.parse(text)
    guard value is Object(fields) &&
      fields.get("before") is Some(before) &&
      fields.get("after") is Some(after) &&
      integer_layout(before) &&
      integer_layout(after) else {
      return Err("invalid comparison geometry")
    }
    @json.from_json(value)
  } catch {
    _ => return Err("invalid comparison JSON")
  }
  Ok(req)
}

///|
#export_name("diff_json")
pub fn diff_json(text : String) -> String {
  let req = match read_comparison(text) {
    Ok(req) => req
    Err(message) => return error_json(message)
  }
  match @atlas.diff_layout(req.before, req.after) {
    Ok(delta) => @json.to_json(delta).stringify()
    Err(message) => error_json(message)
  }
}

///|
#export_name("changes_json")
pub fn changes_json(text : String) -> String {
  let req = match read_comparison(text) {
    Ok(req) => req
    Err(message) => return error_json(message)
  }
  match @atlas.diff_placements(req.before, req.after) {
    Ok(changes) => @json.to_json(changes).stringify()
    Err(message) => error_json(message)
  }
}

///|
/// Return JSON null for a valid layout, or an object with an error message.
#export_name("validate_json")
pub fn validate_json(text : String) -> String {
  let plan : @atlas.Layout = try {
    let value = @json.parse(text)
    if !integer_layout(value) {
      return error_json("invalid layout geometry")
    }
    @json.from_json(value)
  } catch {
    _ => return error_json("invalid layout JSON")
  }
  match @atlas.validate_layout(plan) {
    Ok(_) => "null"
    Err(message) => error_json(message)
  }
}

///|
#derive(@json.FromJson)
priv struct RegionsRequest {
  width : Int32
  height : Int32
  tile : Int32
  runs : Array[@atlas.TileRun]
}

///|
/// Plan a page's pixel copy operations from its dirty tile runs.
#export_name("regions_json")
pub fn regions_json(text : String) -> String {
  let req : RegionsRequest = try {
    let value = @json.parse(text)
    if !integer_fields(value, ["width", "height", "tile"]) ||
      !integer_items(value, "runs", ["row", "start", "end"]) {
      return error_json(
        "page dimensions, tile and run coordinates must be integers",
      )
    }
    @json.from_json(value)
  } catch {
    _ => return error_json("invalid tile run request JSON")
  }
  match @atlas.patch_regions(req.width, req.height, req.tile, req.runs) {
    Ok(regions) => @json.to_json(regions).stringify()
    Err(message) => error_json(message)
  }
}
