///|
/// A small warehouse map. Ground tiles repeat, translucent markers can
/// overlap a moving cart and the viewport clips the border tiles.
let width = 115

///|
let height = 67

///|
let names : ReadOnlyArray[String] = [
  "cart", "spare1", "spare2", "spare3", "floor", "lane", "rack", "spare4", "dock",
  "exit", "tag", "selection",
]

///|
fn check(ok : Bool, why : String) -> Unit {
  if !ok {
    abort(why)
  }
}

///|
fn icon(id : String, alternate~ : Bool = false) -> Bytes {
  let rgba : FixedArray[Byte] = FixedArray::make(256, 0)
  for y in 0..<8 {
    for x in 0..<8 {
      let edge = x == 0 || x == 7 || y == 0 || y == 7
      let (r, g, b, a) = match id {
        "floor" => if edge { (21, 27, 41, 255) } else { (30, 39, 58, 255) }
        "lane" => if x == 3 { (225, 167, 84, 255) } else { (45, 51, 65, 255) }
        "rack" =>
          if y % 3 == 0 {
            (37, 56, 67, 255)
          } else {
            (82, 106, 133, 255)
          }
        "dock" => (22, 85, 97, 255)
        "exit" => (55, 213, 164, if x <= y { 192 } else { 0 })
        "selection" => (240, 180, 84, if edge { 224 } else { 91 })
        "tag" => (75, 103, 235, if x + y < 9 { 179 } else { 0 })
        "cart" =>
          if edge {
            (0, 0, 0, 0)
          } else if alternate {
            (23, 201, 218, 217)
          } else {
            (246, 87, 82, 217)
          }
        _ => (170, 61, 196, if x == y || x + y == 7 { 255 } else { 0 })
      }
      let base = (y * 8 + x) * 4
      rgba[base] = r.to_byte()
      rgba[base + 1] = g.to_byte()
      rgba[base + 2] = b.to_byte()
      rgba[base + 3] = a.to_byte()
    }
  }
  Bytes::from_array(rgba[:])
}

///|
fn spec(pixels : Bytes) -> @host.ImageSpec {
  @host.image_spec_with_rgba8(8, 8, pixels.to_array().map(v => v.to_int()))
}

///|
fn map_layers() -> Array[@damage.Layer] {
  let layers : Array[@damage.Layer] = []
  for row in 0..<9 {
    for col in 0..<15 {
      let id = if col % 4 == 3 {
        "lane"
      } else if row == 8 {
        "dock"
      } else if (row == 2 || row == 5) && col % 4 != 0 {
        "rack"
      } else {
        "floor"
      }
      layers.push({ id, x: col * 8 - 2, y: row * 8 - 3, })
    }
  }
  layers.push({ id: "exit", x: 111, y: 63, })
  layers.push({ id: "cart", x: 11, y: 10, })
  layers.push({ id: "tag", x: 41, y: 18, })
  layers.push({ id: "selection", x: 46, y: 21, })
  layers.push({ id: "cart", x: 45, y: 21, })
  layers
}

///|
/// Ground truth bypasses atlas placement, cropping, tile cache and damage.
fn decode(assets : Map[String, Bytes]) -> Map[String, @raster.Image] {
  assets.map((_, data) => {
    @raster.Image::of(8, 8, Rgba8, data) catch {
      _ => abort("invalid original image")
    }
  })
}

///|
fn direct(
  images : Map[String, @raster.Image],
  layers : Array[@damage.Layer],
) -> @soft.Surface {
  let surface = @soft.Surface::new(width, height)
  let canvas = @gfx.Canvas::new(surface)
  for layer in layers {
    let image = images[layer.id]
    let x = Float::from_double(layer.x.to_double())
    let y = Float::from_double(layer.y.to_double())
    canvas.draw_image_in(image, {
      min_x: x,
      min_y: y,
      max_x: x + 8.0,
      max_y: y + 8.0,
    })
  }
  canvas.flush()
  surface
}

///|
fn main {
  let assets = Map([])
  let repo = @host.new_multi_page_atlas_repository(16, 16)
  for name in names {
    assets[name] = icon(name)
    ignore(
      @host.multi_page_create_image(
        repo,
        @host.new_asset_key(name),
        spec(assets[name]),
      ).unwrap(),
    )
  }
  let ids = @host.multi_page_get_page_ids(repo)
  let initial = @adapter.capture(repo, ids, assets).unwrap()
  ignore(@host.multi_page_clear_dirty_flags(repo))
  let view = @adapter.View::new(initial).unwrap()
  if @env.args().contains("--timings") {
    let times : Json = {
      "moving": timings(view, assets, false),
      "dense": timings(view, assets, true),
    }
    println(times.stringify())
    return
  }
  let screen = @damage.Screen::new(view, width, height, block=16).unwrap()
  let layers = map_layers()
  let frames : Array[Json] = []
  fn show(name : String, limit : Int32, force : Bool) -> @damage.Redraw {
    let result = screen
      .present(
        view.revision(),
        layers,
        max_present_bytes=limit,
        force_full=force,
      )
      .unwrap()
    let original = Bytes::from_array(direct(decode(assets), layers).pixels)
    check(screen.pixels() == original, "direct rendering differs on " + name)
    let patches = result.regions.map(r => {
      @base64.encode(screen.read(r).unwrap())
    })
    frames.push({
      "name": name,
      "result": @json.to_json(result),
      "layers": @json.to_json(layers),
      "sources": @json.to_json(assets.map((_, image) => @base64.encode(image))),
      "patches": @json.to_json(patches),
      "direct": @base64.encode(original),
    })
    result
  }
  check(show("initial", 2147483647, false).full, "cold dense redraw")
  let prior = screen.pixels()
  let first = view.revision()
  let moved = view.lookup("cart").unwrap()
  for id in ["spare1", "spare2", "spare3", "spare4"] {
    @host.multi_page_remove_image(repo, @host.new_asset_key(id))
    assets.remove(id)
  }
  let retained = @adapter.capture(repo, ids, assets, previous=initial).unwrap()
  ignore(@host.multi_page_clear_dirty_flags(repo))
  let (plan, compact) = view
    .plan_grid(first, retained, cell_width=8, cell_height=8, move_budget=1)
    .unwrap()
  check(
    plan.moves == 1 && plan.moved == ["cart"] && plan.page_ids.length() == 2,
    "one visible survivor must move",
  )
  let delta = @ap.page_delta(initial.layout(), ids, plan.layout, plan.page_ids).unwrap()
  let replay = @ap.replay_pages(initial.layout(), ids, delta).unwrap()
  check(
    @ap.diff_placements(replay, plan.layout).unwrap().is_empty(),
    "page delta",
  )
  check(
    view.update(first, compact, max_staging_bytes=1023L) is Err(_),
    "atlas staging cap",
  )
  let canceled = view
    .update(first, compact, max_bytes=256, proceed=_ => false)
    .unwrap()
  check(
    !canceled.committed &&
    canceled.frames == 1 &&
    view.revision() == first &&
    view.resolve(moved) is Some(_) &&
    screen.pixels() == prior,
    "partial atlas leaked",
  )
  let migration = view.update(first, compact, max_staging_bytes=1024L).unwrap()
  check(
    view.resolve(moved) is None && migration.upload_bytes == 0L,
    "old handle",
  )
  check(screen.present(first, layers) is Err(_), "stale revision")
  let shifted = show("relocate", 0, false)
  check(
    shifted.crops == 1 && shifted.draws == 0,
    "page relocation redrew screen",
  )
  let same = view.update(view.revision(), compact).unwrap()
  check(
    same.copy_bytes == 0L && same.upload_bytes == 0L && same.staging_bytes == 0L,
    "nonempty atlas replay",
  )
  check(show("replay", 0, false).crops == 0, "nonempty tile replay")
  let last = layers.length() - 1
  layers[last] = { id: "cart", x: 50, y: 22, }
  check(
    screen.present(view.revision(), layers, max_present_bytes=2047) is Err(_) &&
    screen.pixels() == prior,
    "partial framebuffer leaked",
  )
  check(show("move", 2048, false).bytes == 2048, "unexpected motion damage")
  let swap = layers[last]
  layers[last] = layers[last - 1]
  layers[last - 1] = swap
  let before = screen.pixels()
  ignore(show("reorder", 2147483647, false))
  check(screen.pixels() != before, "alpha reorder fixture")
  assets["cart"] = icon("cart", alternate=true)
  ignore(
    @host.multi_page_update_image_spec(
      repo,
      @host.new_asset_key("cart"),
      spec(assets["cart"]),
    ).unwrap(),
  )
  let edited = @adapter.capture(repo, ids, assets, previous=retained).unwrap()
  ignore(@host.multi_page_clear_dirty_flags(repo))
  let (_, fresh) = view
    .plan_grid(view.revision(), edited, cell_width=8, cell_height=8)
    .unwrap()
  let repaint = view.update(view.revision(), fresh).unwrap()
  check(
    repaint.upload_bytes == 256L &&
    show("repaint", 2147483647, false).crops == 1,
    "one asset used twice",
  )
  let stable = screen.pixels()
  let missing = layers.copy()
  missing.push({ id: "absent", x: 1, y: 1, })
  check(
    screen.present(view.revision(), missing) is Err(_) &&
    screen.pixels() == stable,
    "missing ID",
  )
  view.device_lost()
  check(
    screen.present(view.revision(), layers) is Err(_) &&
    screen.pixels() == stable,
    "device loss",
  )
  let restore = view.restore().unwrap()
  ignore(show("restored", 0, false))
  @host.multi_page_remove_image(repo, @host.new_asset_key("tag"))
  assets.remove("tag")
  assets["alert"] = icon("alert")
  ignore(
    @host.multi_page_create_image(
      repo,
      @host.new_asset_key("alert"),
      spec(assets["alert"]),
    ).unwrap(),
  )
  let replaced = @adapter.capture(
    repo,
    @host.multi_page_get_page_ids(repo),
    assets,
    previous=edited,
  ).unwrap()
  let (replacement, latest) = view
    .plan_grid(view.revision(), replaced, cell_width=8, cell_height=8)
    .unwrap()
  check(
    replacement.moves == 0 &&
    replacement.added == ["alert"] &&
    replacement.removed == ["tag"],
    "replace",
  )
  let update = view.update(view.revision(), latest).unwrap()
  check(
    screen.present(view.revision(), layers) is Err(_) &&
    screen.pixels() == stable,
    "removed ID",
  )
  layers[last - 2] = { id: "alert", x: 111, y: 62, }
  ignore(show("replace", 2147483647, false))
  ignore(layers.pop())
  ignore(show("hide", 2147483647, false))
  layers.push({ id: "selection", x: -3, y: -2, })
  ignore(show("clip", 2147483647, false))
  ignore(show("resend", 2147483647, true))
  layers.clear()
  ignore(show("clear", 2147483647, false))
  check(
    screen.pixels() == Bytes::make(width * height * 4, 0),
    "nonempty cleared screen",
  )
  ignore(show("empty", 0, false))
  let out : Json = {
    "width": width,
    "height": height,
    "frames": @json.to_json(frames),
    "ids": @json.to_json(ids),
    "compact": @json.to_json(plan.page_ids),
    "cancel": @json.to_json(canceled),
    "migration": @json.to_json(migration),
    "repeat": @json.to_json(same),
    "edit": @json.to_json(repaint),
    "restore": @json.to_json(restore),
    "replace": @json.to_json(update),
  }
  println(out.stringify())
}
