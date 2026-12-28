///|
/// An immutable CPU view. Pages hold the actual RGBA8 bindings. The renderer
/// owns its own page table and never writes a placement back into the host.
struct Snapshot {
  geometry : @ap.Layout
  physical : Array[Int32]
  rgba : Array[Bytes]
  assets : Map[String, Bytes]
}

///|
pub fn Snapshot::layout(self : Snapshot) -> @ap.Layout {
  { ..self.geometry, placements: self.geometry.placements.copy(), }
}

///|
/// Read page dimensions without copying the entire placement list.
pub fn Snapshot::page_size(self : Snapshot) -> (Int32, Int32) {
  (self.geometry.width, self.geometry.height)
}

///|
pub fn Snapshot::ids(self : Snapshot) -> Array[Int32] {
  self.physical.copy()
}

///|
pub fn Snapshot::pages(self : Snapshot) -> Array[Bytes] {
  self.rgba.copy()
}

///|
/// Exact keys for small glyphs. No sprite identifier doubles as a content key.
fn Snapshot::keys(self : Snapshot) -> Map[String, String] {
  self.assets.map((_, image) => @base64.encode(image))
}

///|
/// Repaint from the application's independent source glyphs, including zeros
/// in unoccupied pixels. Source bytes are tightly packed, top-left RGBA8.
fn bake(
  layout : @ap.Layout,
  assets : Map[String, Bytes],
) -> Result[Array[Bytes], String] {
  if @ap.validate_layout(layout) is Err(e) {
    return Err(e)
  }
  let pages : Array[FixedArray[Byte]] = Array::makei(layout.pages, _ => {
    FixedArray::make(layout.width * layout.height * 4, 0)
  })
  for p in layout.placements {
    guard assets.get(p.id) is Some(src) && src.length() == p.w * p.h * 4 else {
      return Err("missing or mis-sized image " + p.id)
    }
    for y in 0..<p.h {
      pages[p.page].blit_from_bytes(
        ((y + p.y) * layout.width + p.x) * 4,
        src,
        y * p.w * 4,
        p.w * 4,
      )
    }
  }
  Ok(pages.map(page => Bytes::from_array(page[:])))
}

///|
/// Capture a page table without consuming dirty flags. Supply the
/// last successful host snapshot when some clean pages have no binding.
/// Check the entire image, even when the binding mentions a smaller dirty rect.
pub fn capture(
  repo : @host.MultiPageAtlasRepository,
  ids : Array[Int32],
  assets : Map[String, Bytes],
  previous? : Snapshot,
) -> Result[Snapshot, String] {
  let stats = @host.multi_page_stats(repo)
  if ids.length() != stats.length() ||
    ids != @host.multi_page_get_page_ids(repo) ||
    assets.length() != @host.multi_page_image_count(repo) {
    return Err("page table or asset count differs from host")
  }
  let width = repo.page_width
  let height = repo.page_height
  let index : Map[Int32, Int32] = Map([])
  for i, id in ids {
    if id < 0 ||
      index.contains(id) ||
      stats[i].atlas_width != width ||
      stats[i].atlas_height != height {
      return Err("invalid host page")
    }
    index[id] = i
  }
  let placements : Array[@ap.Placement] = []
  for id, _ in assets {
    guard @host.multi_page_get_region(repo, @host.new_asset_key(id)) is Some(r) &&
      index.get(r.atlas_id) is Some(page) else {
      return Err("unresolved asset " + id)
    }
    placements.push({ id, page, x: r.x, y: r.y, w: r.width, h: r.height, })
  }
  let geometry : @ap.Layout = {
    width,
    height,
    pages: ids.length(),
    placements,
  }
  let expected = match bake(geometry, assets) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  let available : Map[Int32, Bytes] = Map([])
  if previous is Some(old) &&
    old.geometry.width == width &&
    old.geometry.height == height {
    for i, id in old.physical {
      available[id] = old.rgba[i]
    }
  }
  for binding in @host.multi_page_list_dirty_bindings(repo) {
    let pixels = binding.pixels_rgba8
    if !index.contains(binding.image_id) ||
      binding.width != width ||
      binding.height != height ||
      pixels.length() != width * height * 4 ||
      pixels.any(v => v < 0 || v > 255) {
      return Err("invalid dirty binding")
    }
    available[binding.image_id] = Bytes::makei(pixels.length(), i => {
      pixels[i].to_byte()
    })
  }
  let rgba = []
  for page, id in ids {
    guard available.get(id) is Some(data) else {
      return Err("missing binding for page " + id.to_string())
    }
    if data != expected[page] {
      return Err("host and application pixels differ on page " + id.to_string())
    }
    rgba.push(data)
  }
  Ok({ geometry, physical: ids.copy(), rgba, assets: assets.copy(), })
}

///|
/// Return a new independent render target and the physical movement report.
pub fn Snapshot::reclaim(
  self : Snapshot,
  keep : Array[String],
  move_budget~ : Int32,
  pinned~ : Array[String] = [],
  max_moved_area~ : Int64 = 9223372036854775807L,
) -> Result[(@ap.PagePlan, Snapshot), String] {
  let plan = match
    @ap.reclaim_pages(
      self.geometry,
      self.physical,
      keep,
      move_budget~,
      pinned~,
      max_moved_area~,
    ) {
    Err(e) => return Err(e)
    Ok(p) => p
  }
  let assets = Map([])
  for id in keep {
    assets[id] = self.assets[id]
  }
  let geometry = { ..plan.layout, placements: plan.layout.placements.copy(), }
  let rgba = match bake(geometry, assets) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  Ok((plan, { geometry, physical: plan.page_ids.copy(), rgba, assets, }))
}
