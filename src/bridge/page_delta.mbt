///|
#derive(@json.FromJson)
priv struct DeltaRequest {
  before : @atlas.Layout
  before_ids : Array[Int32]
  after : @atlas.Layout
  after_ids : Array[Int32]
}

///|
#export_name("page_delta_json")
pub fn page_delta_json(text : String) -> String {
  let req : DeltaRequest = try {
    let data = @json.parse(
      text,
      preserve_number_repr=true,
      reject_duplicate_keys=true,
    )
    guard data is Object(fields) else {
      return error_json("expected two page tables")
    }
    page_geometry(fields, "before", "before_ids")
    page_geometry(fields, "after", "after_ids")
    @json.from_json(data)
  } catch {
    _ => return error_json("invalid page delta request")
  }
  match
    @atlas.page_delta(req.before, req.before_ids, req.after, req.after_ids) {
    Ok(v) => @json.to_json(v).stringify()
    Err(e) => error_json(e)
  }
}

///|
#derive(@json.FromJson)
priv struct ReplayRequest {
  before : @atlas.Layout
  before_ids : Array[Int32]
  delta : @atlas.PageDelta
}

///|
fn delta_numbers(numbers : Array[Json]) -> Unit raise {
  for v in numbers {
    guard v is Number(_, repr=Some(s)) &&
      s.iter().all(c => c >= '0' && c <= '9') else {
      fail("expected nonnegative integer")
    }
  }
}

///|
#export_name("replay_pages_json")
pub fn replay_pages_json(text : String) -> String {
  let req : ReplayRequest = try {
    let data = @json.parse(
      text,
      preserve_number_repr=true,
      reject_duplicate_keys=true,
    )
    guard data is Object(fields) &&
      fields.get("delta") is Some(Object(d)) &&
      d.length() == 3 &&
      d.get("page_ids") is Some(Array(ids)) else {
      return error_json("expected a page delta")
    }
    page_geometry(fields, "before", "before_ids")
    delta_numbers(ids)
    for (name, count) in [("removed", 2), ("moves", 4)] {
      guard d.get(name) is Some(Array(rows)) else {
        return error_json("expected a list of page changes")
      }
      for row in rows {
        guard row is Array(values) && values.length() == count else {
          return error_json("expected a page change tuple")
        }
        delta_numbers(values)
      }
    }
    @json.from_json(data)
  } catch {
    _ => return error_json("invalid page replay request")
  }
  match @atlas.replay_pages(req.before, req.before_ids, req.delta) {
    Ok(v) => @json.to_json(v).stringify()
    Err(e) => error_json(e)
  }
}
