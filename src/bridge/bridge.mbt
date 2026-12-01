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
pub fn layout_json(text : String) -> String {
  let req : Request = try {
    let value = @json.parse(text)
    if value is Object(fields) && fields.get("previous") is Some(Null) {
      fields.remove("previous")
    }
    if value is Object(fields) && fields.get("move_budget") is Some(raw) {
      let n : Double = @json.from_json(raw)
      if n != n.trunc() {
        return ({ "error": "move_budget must be an integer" } : Json).stringify()
      }
    }
    @json.from_json(value)
  } catch {
    _ => return ({ "error": "invalid request JSON" } : Json).stringify()
  }
  match
    @atlas.pack(
      req.width,
      req.height,
      req.sprites,
      req.previous,
      move_budget=req.move_budget.unwrap_or(0),
    ) {
    Ok(layout) => @json.to_json(layout).stringify()
    Err(message) => ({ "error": message } : Json).stringify()
  }
}
