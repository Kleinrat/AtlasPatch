///|
#derive(@json.FromJson)
priv struct UploadRequest {
  width : Int32
  height : Int32
  tile : Int32
  runs : Array[@atlas.TileRun]
  call_cost : Int32?
  max_calls : Int32?
}

///|
#export_name("uploads_json")
pub fn uploads_json(text : String) -> String {
  let req : UploadRequest = try {
    let value = @json.parse(text)
    if !integer_fields(value, [
        "width", "height", "tile", "call_cost", "max_calls",
      ]) ||
      !integer_items(value, "runs", ["row", "start", "end"]) {
      return error_json("invalid integer in upload request")
    }
    @json.from_json(value)
  } catch {
    _ => return error_json("invalid upload request JSON")
  }
  match
    @atlas.plan_uploads(
      req.width,
      req.height,
      req.tile,
      req.runs,
      call_cost=req.call_cost.unwrap_or(256),
      max_calls=req.max_calls.unwrap_or(32),
    ) {
    Ok(plan) => @json.to_json(plan).stringify()
    Err(message) => error_json(message)
  }
}
