///|
fn check(ok : Bool, why : String) -> Unit {
  if !ok {
    abort(why)
  }
}

///|
let symbols : Array[Char] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345".to_array()

///|
fn name(i : Int32) -> String {
  (if i < 32 { "sun-" } else { "sea-" }) + symbols[i % 32].to_string()
}

///|
/// Position the cached mask relative to a baseline at (1,7). The mask's
/// transparent outline can extend outside the cell, ink cannot.
fn raster(cache : @gfx.GlyphCache, i : Int32) -> Bytes {
  let entry = cache.entry(symbols[i % 32], 8.0).unwrap()
  let region = entry.region
  let mask = cache.mask()
  let color = if i < 32 { [255, 170, 78] } else { [71, 226, 203] }
  let pixels : FixedArray[Byte] = FixedArray::make(256, 0)
  let mut ink = 0
  for y in 0..<region.height {
    for x in 0..<region.width {
      let a = mask.at(region.x + x, region.y + y)
      if a == 0 {
        continue
      }
      let u = x + entry.left + 1
      let v = y + entry.top + 7
      check(u >= 0 && u < 8 && v >= 0 && v < 8, "clipped glyph")
      let at = (v * 8 + u) * 4
      for c in 0..<3 {
        pixels[at + c] = color[c].to_byte()
      }
      pixels[at + 3] = a.to_byte()
      ink += 1
    }
  }
  check(ink > 0, "empty glyph")
  Bytes::from_array(pixels[:])
}

///|
fn spec(pixels : Bytes) -> @host.ImageSpec {
  @host.image_spec_with_rgba8(8, 8, pixels.to_array().map(v => v.to_int()))
}

///|
fn fill(assets : Map[String, Bytes]) -> @host.MultiPageAtlasRepository {
  let repo = @host.new_multi_page_atlas_repository(32, 32)
  for i in 0..<64 {
    let id = name(i)
    ignore(
      @host.multi_page_create_image(
        repo,
        @host.new_asset_key(id),
        spec(assets[id]),
      ).unwrap(),
    )
  }
  check(
    @host.multi_page_get_page_ids(repo) == [100, 101, 102, 103],
    "unexpected host IDs",
  )
  repo
}

///|
fn filter(
  repo : @host.MultiPageAtlasRepository,
  assets : Map[String, Bytes],
  counts : Array[Int32],
) -> Map[String, Bytes] {
  let kept = Map([])
  for i in 0..<64 {
    let id = name(i)
    if i % 16 >= counts[i / 16] {
      @host.multi_page_remove_image(repo, @host.new_asset_key(id))
    } else {
      kept[id] = assets[id]
    }
  }
  let compacted = @host.multi_page_compact(repo)
  check(compacted.remaining_page_count == 4, "unexpected empty host page")
  check(
    @host.multi_page_stats(repo).map(s => s.image_count) == counts,
    "incorrect filter",
  )
  kept
}

///|
fn picture(s : @adapter.Snapshot) -> Json {
  {
    "layout": @json.to_json(s.layout()),
    "ids": @json.to_json(s.ids()),
    "rgba": @json.to_json(s.pages().map(page => @base64.encode(page))),
  }
}

///|
/// The host itself can drop an empty page. Its surviving bindings are clean,
/// so the previous host snapshot must be indexed by physical ID, never slot.
fn sparse_roundtrip(assets : Map[String, Bytes]) -> Json {
  let repo = fill(assets)
  let initial = @adapter.capture(
    repo,
    @host.multi_page_get_page_ids(repo),
    assets,
  ).unwrap()
  let view = @adapter.View::new(initial).unwrap()
  let old = view.lookup(name(16)).unwrap()
  let stable = view.lookup(name(32)).unwrap()
  ignore(@host.multi_page_clear_dirty_flags(repo))
  let retained = assets.copy()
  for i in 16..<32 {
    @host.multi_page_remove_image(repo, @host.new_asset_key(name(i)))
    retained.remove(name(i))
  }
  let removed = @host.multi_page_compact(repo)
  check(removed.removed_page_ids == [101], "host did not retire 101")
  let ids = @host.multi_page_get_page_ids(repo)
  check(
    ids == [100, 102, 103] &&
    @host.multi_page_list_dirty_bindings(repo).is_empty(),
    "unexpected dirty survivor",
  )
  let compact = @adapter.capture(repo, ids, retained, previous=initial).unwrap()
  let retirement = view.update(0L, compact).unwrap()
  check(
    retirement.calls == 0 &&
    retirement.staging_bytes == 0L &&
    view.resolve(stable) == Some(1) &&
    view.resolve(old) is None,
    "stale dense index",
  )
  let key = name(16)
  retained[key] = assets[key]
  ignore(
    @host.multi_page_create_image(
      repo,
      @host.new_asset_key(key),
      spec(assets[key]),
    ).unwrap(),
  )
  let next = @host.multi_page_get_page_ids(repo)
  check(next == [100, 102, 103, 104], "unexpected new host ID")
  check(
    @adapter.capture(repo, ids, retained, previous=compact) is Err(_),
    "stale page table",
  )
  let latest = @adapter.capture(repo, next, retained, previous=compact).unwrap()
  let reinsert = view.update(view.revision(), latest).unwrap()
  check(
    reinsert.upload_bytes == 256L &&
    view.lookup(key).unwrap().page_id == 104 &&
    view.resolve(old) is None &&
    view.resolve(stable) == Some(1),
    "old handle revived",
  )
  for id, _ in retained {
    @host.multi_page_remove_image(repo, @host.new_asset_key(id))
  }
  check(
    @host.multi_page_compact(repo).remaining_page_count == 0,
    "empty filter",
  )
  let empty = @adapter.capture(repo, [], Map([])).unwrap()
  let cleared = view.update(view.revision(), empty).unwrap()
  check(
    cleared.calls == 0 &&
    view.visible().unwrap().ids().is_empty() &&
    view.resolve(stable) is None,
    "empty filter retained a handle",
  )
  {
    "removed": @json.to_json(removed.removed_page_ids),
    "ids": @json.to_json(next),
    "retirement": @json.to_json(retirement),
    "reinsert": @json.to_json(reinsert),
  }
}
