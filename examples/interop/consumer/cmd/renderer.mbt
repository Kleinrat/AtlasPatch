///|
/// Render every active glyph both from the private page cache and directly
/// from the application's independent source images.
fn check_frame(
  view : @adapter.View,
  cache : @tiles.TileCache,
  originals : Map[String, Bytes],
  expected_reads : Int32,
) -> Json {
  let ids = originals.keys().collect()
  ids.sort()
  let fresh = @tiles.TileCache::new(view)
  let rebuilt = fresh.refresh(ids).unwrap()
  check(rebuilt == ids.length(), "incomplete cold rebuild")
  let reads = cache.refresh(ids).unwrap()
  check(reads == expected_reads, "unexpected tile reads")
  let surface = @soft.Surface::new(64, 64)
  let reference = @soft.Surface::new(64, 64)
  let canvas = @gfx.Canvas::new(surface)
  let full = @gfx.Canvas::new(reference)
  for i, id in ids {
    let image = cache.get(id).unwrap()
    check(image.pixels == originals[id], "crop differs from application source")
    check(fresh.get(id).unwrap().pixels == image.pixels, "cache differs from a cold crop")
    let direct = @raster.Image::of(8, 8, Rgba8, originals[id]) catch {
      _ => abort("invalid reference glyph")
    }
    let x = Float::from_double((i % 8 * 8).to_double())
    let y = Float::from_double((i / 8 * 8).to_double())
    let bounds : @gfx.Bounds = {
      min_x: x,
      min_y: y,
      max_x: x + 8.0,
      max_y: y + 8.0,
    }
    canvas.draw_image_in(image, bounds)
    full.draw_image_in(direct, bounds)
  }
  canvas.flush()
  full.flush()
  check(
    surface.pixels == reference.pixels,
    "framebuffer differs from full redraw",
  )
  check(surface.pixels.any(b => b != 0), "empty framebuffer")
  {
    "glyphs": rebuilt,
    "reads": reads,
    "frame": @base64.encode(surface.to_image().pixels),
  }
}
