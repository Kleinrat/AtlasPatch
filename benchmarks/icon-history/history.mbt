///|
#derive(@json.FromJson)
priv struct Item {
  name : String
  index : Int32
}

///|
#derive(@json.FromJson)
priv struct Event {
  version : String
  removed : Array[String]
  changed : Array[Item]
  added : Array[Item]
}

///|
fn load_pixels(blob : Bytes, index : Int32) -> Bytes {
  Bytes::makei(2304, j => blob[index * 2304 + j])
}

///|
fn descriptor(pixels : Bytes) -> @host.ImageSpec {
  @host.image_spec_with_rgba8(24, 24, pixels.to_array().map(b => b.to_int()))
}

///|
fn geometry(s : @adapter.Snapshot) -> Json {
  let layout = s.layout()
  layout.placements.sort_by((a, b) => a.id.compare(b.id))
  { "layout": @json.to_json(layout), "ids": @json.to_json(s.ids()) }
}

///|
fn main {
  let blob = try! @fs.read_file_to_bytes("pixels.bin")
  let events : Array[Event] = try! @json.from_json(
    @json.parse(@fs.read_file_to_string("events.json")),
  )
  let source = @host.new_multi_page_atlas_repository(192, 192)
  let images : Map[String, Bytes] = Map([])
  let mut last : @adapter.Snapshot? = None
  let mut view : @adapter.View? = None
  let mut private_view : @adapter.View? = None
  let mut reuse_view : @adapter.View? = None
  let mut serial = 10000
  for index, event in events {
    for id in event.removed {
      @host.multi_page_remove_image(source, @host.new_asset_key(id))
      images.remove(id)
    }
    for item in event.changed {
      let pixels = load_pixels(blob, item.index)
      ignore(
        @host.multi_page_update_image_spec(
          source,
          @host.new_asset_key(item.name),
          descriptor(pixels),
        ).unwrap(),
      )
      images[item.name] = pixels
    }
    for item in event.added {
      let pixels = load_pixels(blob, item.index)
      ignore(
        @host.multi_page_create_image(
          source,
          @host.new_asset_key(item.name),
          descriptor(pixels),
        ).unwrap(),
      )
      images[item.name] = pixels
    }
    let state = @host.multi_page_compact(source)
    let ids = @host.multi_page_get_page_ids(source)
    let current = match last {
      None => @adapter.capture(source, ids, images).unwrap()
      Some(previous) =>
        @adapter.capture(source, ids, images, previous~).unwrap()
    }
    let dirty = @host.multi_page_clear_dirty_flags(source)
    last = Some(current)
    let keep = images.keys().collect()
    keep.sort()
    let (free, target) = current
      .reclaim(keep, move_budget=128, max_moved_area=73728L)
      .unwrap()
    let render = match view {
      None => @adapter.View::new(current).unwrap()
      Some(s) => s
    }
    let transfer = render
      .update(render.revision(), target, max_bytes=65536, max_calls=24)
      .unwrap()
    let again = render
      .update(render.revision(), target, max_bytes=65536, max_calls=24)
      .unwrap()
    if !transfer.committed ||
      !again.committed ||
      again.upload_bytes != 0L ||
      again.copy_bytes != 0L ||
      again.staging_bytes != 0L {
      abort("unexpected repeated device write")
    }
    view = Some(render)
    if render.visible().unwrap().pages() != target.pages() ||
      @host.multi_page_get_page_ids(source) != ids {
      abort("snapshot mismatch")
    }
    let persistent = match private_view {
      Some(v) => v
      None => @adapter.View::new(current).unwrap()
    }
    let revision = persistent.revision()
    let required = (images.length() + 63) / 64
    let extra = required - persistent.visible().unwrap().ids().length()
    let fresh = Array::makei(if extra > 0 { extra } else { 0 }, j => serial + j)
    serial += fresh.length()
    let (change, batch) = persistent
      .plan_grid(
        revision,
        current,
        cell_width=24,
        cell_height=24,
        move_budget=128,
        max_moved_area=73728L,
        fresh_ids=fresh,
      )
      .unwrap()
    let updated = persistent
      .update(revision, batch, max_bytes=65536, max_calls=24)
      .unwrap()
    let unchanged = persistent
      .update(persistent.revision(), batch, max_bytes=65536, max_calls=24)
      .unwrap()
    if !updated.committed ||
      !unchanged.committed ||
      unchanged.calls != 0 ||
      unchanged.staging_bytes != 0L {
      abort("unstable repeated refresh")
    }
    private_view = Some(persistent)
    // A separate renderer carries its own committed coordinates across all
    // upgrades, including the simulated rollback. One grid decision per view.
    let reuse = match reuse_view {
      None => @adapter.View::new(current).unwrap()
      Some(v) => v
    }
    let base = reuse.revision()
    let (_, proposal) = reuse.plan_grid(
      base, current, cell_width=24, cell_height=24, move_budget=128,
      max_moved_area=73728L, fresh_ids=fresh,
    ).unwrap()
    let adjusted = reuse.prefer_reuse(
      base, proposal, max_bytes=65536, max_calls=24,
    ).unwrap()
    let previous_handles = event.removed.map(id => reuse.lookup(id).unwrap())
    let receipt = reuse.update(
      base, adjusted, max_bytes=65536, max_calls=24,
    ).unwrap()
    if !receipt.committed ||
      previous_handles.any(h => reuse.resolve(h) is Some(_)) ||
      event.added.any(item => reuse.lookup(item.name) is None) {
      abort("identity mismatch after reassignment")
    }
    reuse_view = Some(reuse)
    let report : Json = {
      "grid": geometry(batch),
      "reuse": geometry(adjusted),
      "reuseTransfer": @json.to_json(receipt),
      "survivorMoves": @json.to_json(change.moves),
      "invalidated": @json.to_json(change.logical_changes),
      "gridTransfer": @json.to_json(updated),
      "index": @json.to_json(index),
      "version": @json.to_json(event.version),
      "size": @json.to_json(images.length()),
      "source": geometry(current),
      "dirty": @json.to_json(dirty),
      "releasedByHost": @json.to_json(state.removed_page_count),
      "private": geometry(target),
      "movedFromHost": @json.to_json(free.moves),
      "optimal": @json.to_json(free.optimal),
      "transfer": @json.to_json(transfer),
      "repeat": @json.to_json(again),
    }
    println(report.stringify())
  }
}
