///|
fn require(ok : Bool, why : String) -> Unit {
  if !ok {
    abort(why)
  }
}

///|
/// Each row is an eight-bit mask. Keep nonzero RGB even under zero alpha.
fn glyph(rows : Array[Int32], ink : (Int32, Int32, Int32, Int32)) -> Bytes {
  let (r, g, b, a) = ink
  Bytes::makei(256, i => {
    let lit = (rows[i / 32] & (128 >> (i / 4 % 8))) != 0
    match i % 4 {
      0 => r.to_byte()
      1 => g.to_byte()
      2 => b.to_byte()
      _ => if lit { a.to_byte() } else { 0 }
    }
  })
}

///|
fn spec(data : Bytes) -> @host.ImageSpec {
  @host.image_spec_with_rgba8(8, 8, data.to_array().map(v => v.to_int()))
}

///|
fn main {
  let icons : Array[Icon] = [
    { id: "signal", x: 8, y: 6, zoom: 4, },
    { id: "lock", x: 54, y: 6, zoom: 4, },
    { id: "battery", x: 100, y: 6, zoom: 4, },
    { id: "online", x: 74, y: 22, zoom: 2, },
    { id: "battery", x: 136, y: -5, zoom: 2, },
  ]
  let assets : Map[String, Bytes] = {
    "signal": glyph([0, 60, 66, 153, 36, 0, 24, 0], (122, 200, 255, 255)),
    "spare": glyph([0, 24, 24, 126, 126, 24, 24, 0], (230, 80, 150, 255)),
    "battery": glyph([0, 0, 254, 131, 163, 130, 254, 0], (255, 116, 82, 255)),
    "online": glyph([60, 126, 255, 255, 255, 255, 126, 60], (50, 210, 160, 193)),
    "lock": glyph([60, 66, 66, 255, 231, 231, 255, 126], (240, 218, 141, 255)),
  }
  let repo = @host.new_multi_page_atlas_repository(16, 16)
  for id in ["signal", "spare", "battery", "online", "lock"] {
    ignore(
      @host.multi_page_create_image(
        repo,
        @host.new_asset_key(id),
        spec(assets[id]),
      ).unwrap(),
    )
  }
  let ids = @host.multi_page_get_page_ids(repo)
  let source = @adapter.capture(repo, ids, assets).unwrap()
  let view = @adapter.View::new(source).unwrap()
  let frames : Array[Json] = []
  fn show(name : String) -> Unit {
    let canvas = render(view, view.revision(), icons).unwrap()
    let png = canvas.to_png() catch { _ => abort("PNG encoding failed") }
    frames.push({
      "name": name,
      "revision": @json.to_json(view.revision()),
      "ids": @json.to_json(view.visible().unwrap().ids()),
      "png": @base64.encode(png),
    })
  }
  let before = assets.copy()
  show("before")
  let lock = view.lookup("lock").unwrap()
  let v0 = view.revision()
  ignore(@host.multi_page_clear_dirty_flags(repo))
  @host.multi_page_remove_image(repo, @host.new_asset_key("spare"))
  assets.remove("spare")
  let smaller = @adapter.capture(repo, ids, assets, previous=source).unwrap()
  let (plan, compact) = view
    .plan_grid(v0, smaller, cell_width=8, cell_height=8, move_budget=1)
    .unwrap()
  require(
    plan.moved == ["lock"] && plan.page_ids.length() == 1,
    "expected a cross-page move",
  )
  let packed = view.update(v0, compact, max_bytes=256).unwrap()
  require(
    view.resolve(lock) is None && view.lookup("spare") is None,
    "old handle still live",
  )
  require(render(view, v0, icons) is Err(_), "obsolete draw")
  show("compact")

  ignore(@host.multi_page_clear_dirty_flags(repo))
  assets["battery"] = glyph(
    [0, 0, 254, 131, 187, 130, 254, 0],
    (75, 223, 166, 255),
  )
  ignore(
    @host.multi_page_update_image_spec(
      repo,
      @host.new_asset_key("battery"),
      spec(assets["battery"]),
    ).unwrap(),
  )
  let stale = assets.copy()
  stale["battery"] = before["battery"]
  require(
    @adapter.capture(repo, ids, stale, previous=smaller) is Err(_),
    "accepted stale pixels",
  )
  let edited = @adapter.capture(repo, ids, assets, previous=smaller).unwrap()
  let v1 = view.revision()
  let (_, next) = view
    .plan_grid(v1, edited, cell_width=8, cell_height=8)
    .unwrap()
  require(
    view.update(v1, next, max_staging_bytes=1023L) is Err(_),
    "ignored staging budget",
  )
  let cancelled = view
    .update(v1, next, max_bytes=256, proceed=frame => {
      if frame.steps().any(step => step.kind is Upload) {
        show("inflight")
        false
      } else {
        true
      }
    })
    .unwrap()
  require(
    !cancelled.committed &&
    cancelled.upload_bytes == 256L &&
    view.revision() == v1,
    "partial update escaped",
  )
  show("cancel")
  let applied = view
    .update(v1, next, max_bytes=256, max_staging_bytes=1024L)
    .unwrap()
  show("retry")
  let repeated = view.update(view.revision(), next, max_bytes=256).unwrap()
  show("repeat")
  view.device_lost()
  require(
    render(view, view.revision(), icons) is Err(_),
    "draw without a device",
  )
  let restored = view.restore(max_bytes=256).unwrap()
  show("restore")
  let report : Json = {
    "icons": @json.to_json(icons),
    "before": @json.to_json(before.map((_, pixels) => @base64.encode(pixels))),
    "after": @json.to_json(assets.map((_, pixels) => @base64.encode(pixels))),
    "compact": @json.to_json(packed),
    "cancel": @json.to_json(cancelled),
    "retry": @json.to_json(applied),
    "repeat": @json.to_json(repeated),
    "restore": @json.to_json(restored),
    "frames": @json.to_json(frames),
  }
  println(report.stringify())
}
