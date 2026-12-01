///|
#derive(@json.FromJson)
priv struct Request {
  width : Int32
  height : Int32
  sprites : Array[@atlas.Sprite]
  previous : @atlas.Layout?
}

///|
pub fn layout_json(text : String) -> String {
  let req : Request = try {
    let value = @json.parse(text)
    if value is Object(fields) && fields.get("previous") is Some(Null) {
      fields.remove("previous")
    }
    @json.from_json(value)
  } catch {
    _ => return ({ "error": "invalid request JSON" } : Json).stringify()
  }
  match @atlas.pack(req.width, req.height, req.sprites, req.previous) {
    Ok(layout) => @json.to_json(layout).stringify()
    Err(message) => ({ "error": message } : Json).stringify()
  }
}
