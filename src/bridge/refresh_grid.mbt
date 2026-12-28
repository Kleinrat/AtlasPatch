///|
#derive(@json.FromJson)
priv struct GridRequest {
  before : @atlas.Layout
  page_ids : Array[Int32]
  desired : Array[String]
  cell_width : Int32
  cell_height : Int32
  fresh_ids : Array[Int32]?
  pinned : Array[String]?
  move_budget : Int32?
  max_moved_area : Int64?
}

///|
/// Reconcile a new set of names against the renderer's last committed
/// physical table. The content keys belong to the subsequent migration.
#export_name("refresh_grid_json")
pub fn refresh_grid_json(text : String) -> String {
  let cursor : GridCursor = { text, at: 0, rows: None, }
  let req : GridRequest = try {
    match fast_grid_request(cursor) {
      Some(req) => req
      None => cursor.fallback()
    }
  } catch {
    NotObject => return error_json("expected a grid update request")
    _ =>
      return error_json(
        "invalid grid request, cell dimensions, page IDs or movement budget",
      )
  }
  match
    @atlas.refresh_grid(
      req.before,
      req.page_ids,
      req.desired,
      cell_width=req.cell_width,
      cell_height=req.cell_height,
      fresh_ids=req.fresh_ids.unwrap_or([]),
      pinned=req.pinned.unwrap_or([]),
      move_budget=req.move_budget.unwrap_or(0),
      max_moved_area=req.max_moved_area.unwrap_or(9223372036854775807L),
    ) {
    Ok(result) => grid_refresh_string(result)
    Err(message) => error_json(message)
  }
}

///|
/// Keep the derived JSON field order, string escaping and quoted Int64
/// without creating a JSON object and map entries for every placement.
fn grid_refresh_string(result : @atlas.GridRefresh) -> String {
  let buf = StringBuilder()
  buf.write_char('{')
  buf.write_string("\"layout\":")
  write_layout(buf, result.layout)
  buf.write_string(",\"page_ids\":")
  write_int_array(buf, result.page_ids)
  buf.write_string(",\"retired_ids\":")
  write_int_array(buf, result.retired_ids)
  buf.write_string(",\"added\":")
  write_string_array(buf, result.added)
  buf.write_string(",\"removed\":")
  write_string_array(buf, result.removed)
  buf.write_string(",\"moves\":")
  buf.write_object(result.moves)
  buf.write_string(",\"moved\":")
  write_string_array(buf, result.moved)
  buf.write_string(",\"moved_area\":")
  buf.write_char('"')
  buf.write_object(result.moved_area)
  buf.write_char('"')
  buf.write_string(",\"logical_changes\":")
  buf.write_object(result.logical_changes)
  buf.write_string(",\"invalidated\":")
  write_string_array(buf, result.invalidated)
  buf.write_string(",\"exact_numbering\":")
  if result.exact_numbering {
    buf.write_string("true")
  } else {
    buf.write_string("false")
  }
  buf.write_char('}')
  buf.to_string()
}

///|
fn write_layout(buf : StringBuilder, layout : @atlas.Layout) -> Unit {
  buf.write_char('{')
  buf.write_string("\"width\":")
  buf.write_object(layout.width)
  buf.write_string(",\"height\":")
  buf.write_object(layout.height)
  buf.write_string(",\"pages\":")
  buf.write_object(layout.pages)
  buf.write_string(",\"placements\":")
  buf.write_char('[')
  for i, p in layout.placements {
    if i > 0 {
      buf.write_char(',')
    }
    write_placement(buf, p)
  }
  buf.write_string("]}")
}

///|
fn write_placement(buf : StringBuilder, p : @atlas.Placement) -> Unit {
  buf.write_string("{\"id\":\"")
  write_id_body(buf, p.id)
  buf.write_string("\",\"page\":")
  buf.write_object(p.page)
  buf.write_string(",\"x\":")
  buf.write_object(p.x)
  buf.write_string(",\"y\":")
  buf.write_object(p.y)
  buf.write_string(",\"w\":")
  buf.write_object(p.w)
  buf.write_string(",\"h\":")
  buf.write_object(p.h)
  buf.write_char('}')
}

///|
fn write_int_array(buf : StringBuilder, ids : Array[Int32]) -> Unit {
  buf.write_char('[')
  for i, id in ids {
    if i > 0 {
      buf.write_char(',')
    }
    buf.write_object(id)
  }
  buf.write_char(']')
}

///|
fn write_string_array(buf : StringBuilder, ids : Array[String]) -> Unit {
  if ids.is_empty() {
    buf.write_string("[]")
    return
  }
  buf.write_string("[\"")
  for i, id in ids {
    if i > 0 {
      buf.write_string("\",\"")
    }
    write_id_body(buf, id)
  }
  buf.write_string("\"]")
}

///|
/// Keep raw UTF-16 runs, including lone units accepted by the decoder.
/// rc2 stringify can panic when a run starts with a trailing surrogate
/// after an escape. Boundaries below are scanned ASCII units, so a valid
/// surrogate pair is never split. Plain IDs need no temporary JSON value.
fn write_id_body(buf : StringBuilder, id : String) -> Unit {
  let mut start = 0
  for i in 0..<id.length() {
    let u = id.at(i)
    if u < 32 || u == 34 || u == 92 {
      if start < i {
        buf.write_view(id.unsafe_view(start~, end=i))
      }
      match u {
        34 => buf.write_string("\\\"")
        92 => buf.write_string("\\\\")
        8 => buf.write_string("\\b")
        9 => buf.write_string("\\t")
        10 => buf.write_string("\\n")
        12 => buf.write_string("\\f")
        13 => buf.write_string("\\r")
        _ => {
          buf.write_string("\\u00")
          buf.write_string(u.to_byte().to_hex())
        }
      }
      start = i + 1
    }
  }
  if start == 0 {
    buf.write_string(id)
  } else if start < id.length() {
    buf.write_view(id.unsafe_view(start~, end=id.length()))
  }
}

///|
/// Marks the one failure the original decoder reported with its own message:
/// a top-level JSON value that is not an object.
priv suberror GridDecodeReject {
  NotObject
}

///|
/// The reference decoder still sees every key outside the checked rows,
/// both array brackets and the complete first unsupported row. Append the
/// remaining rows only after the entire document has passed validation.
fn GridCursor::fallback(c : GridCursor) -> GridRequest raise {
  guard c.rows is Some((start, end, placements)) else {
    return decode_grid_request(c.text)
  }
  let prefix = c.text.unsafe_substring(start=0, end=start)
  let suffix = c.text.unsafe_substring(start=end, end=c.text.length())
  let req = decode_grid_request(prefix + suffix)
  for p in req.before.placements {
    placements.push(p)
  }
  { ..req, before: { ..req.before, placements, }, }
}

///|
fn decode_grid_request(text : String) -> GridRequest raise {
  if grid_invalid_surrogate(text) {
    fail("invalid grid token")
  }
  let value = @json.parse(
    text,
    preserve_number_repr=true,
    reject_duplicate_keys=true,
  )
  guard value is Object(fields) else { raise NotObject }
  page_geometry(fields, "before", "page_ids")
  for key in ["cell_width", "cell_height"] {
    decision_integer(fields, key, wide=false, required=true)
  }
  decision_integer(fields, "move_budget", wide=false, required=false)
  decision_integer(fields, "max_moved_area", wide=true, required=false)
  for name in ["pinned", "fresh_ids"] {
    if fields.get(name) is Some(items) {
      guard items is Array(ids) else { fail("expected ID array") }
      if name == "fresh_ids" {
        delta_numbers(ids)
      }
    }
  }
  @json.from_json(value)
}

///|
/// The rc2 lexer can panic on a raw trailing surrogate at a token boundary.
/// Reject those outside quoted strings before calling the fallback parser.
/// Inside strings the standard decoder owns escaping and raw UTF-16 policy.
fn grid_invalid_surrogate(text : String) -> Bool {
  let mut quoted = false
  let mut escaped = false
  for i in 0..<text.length() {
    let u = text.at(i)
    if escaped {
      escaped = false
    } else if u == 34 {
      quoted = !quoted
    } else if quoted {
      escaped = u == 92
    } else if u.is_trailing_surrogate() {
      return true
    }
  }
  false
}
