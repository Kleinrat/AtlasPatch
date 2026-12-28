///|
/// Cache the cropped images used by a CPU sprite renderer. Keep the handle,
/// never a dense page index. A failed refresh leaves the previous map intact.
struct TileCache {
  view : @adapter.View
  mut entries : Map[String, (@ap.SpriteHandle, @raster.Image)]
}

///|
pub fn TileCache::new(view : @adapter.View) -> TileCache {
  { view, entries: Map([]), }
}

///|
/// Check even between refreshes. A client may lose its device or commit a
/// new version before the next draw.
pub fn TileCache::get(self : TileCache, id : String) -> @raster.Image? {
  guard self.entries.get(id) is Some((handle, tile)) &&
    self.view.resolve(handle) is Some(_) else {
    return None
  }
  Some(tile)
}

///|
/// Refresh the display list, dropping everything outside it. Return the number
/// of distinct images read from the committed pages. No full-page raster is
/// constructed on a cache hit.
pub fn TileCache::refresh(
  self : TileCache,
  ids : Array[String],
) -> Result[Int32, String] {
  guard self.view.visible() is Some(s) else { return Err("device lost") }
  let next = Map([])
  let planes : Map[Int32, @raster.Image] = Map([])
  let mut reads = 0
  let mut rgba : Array[Bytes] = []
  for id in ids {
    if next.contains(id) {
      continue
    }
    if self.entries.get(id) is Some(pair) &&
      self.view.resolve(pair.0) is Some(_) {
      next[id] = pair
      continue
    }
    guard self.view.lookup(id) is Some(h) && self.view.resolve(h) is Some(index) else {
      return Err("unknown sprite " + id)
    }
    if !planes.contains(index) {
      if rgba.is_empty() {
        rgba = s.pages()
      }
      let (w, h) = s.page_size()
      let page = @raster.Image::of(
        w, h,
        Rgba8,
        rgba[index],
      ) catch {
        _ => return Err("invalid page")
      }
      planes[index] = page
    }
    let tile = planes[index].crop(h.x, h.y, h.w, h.h) catch {
      _ => return Err("invalid crop for " + id)
    }
    next[id] = (h, tile)
    reads += 1
  }
  self.entries = next
  Ok(reads)
}
