///|
/// Draw one unscaled sprite at an integer pixel offset. Array order is z order.
#derive(Eq, ToJson)
pub(all) struct Layer {
  id : String
  x : Int32
  y : Int32
}

///|
#derive(ToJson)
pub struct Region {
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
#derive(ToJson)
pub struct Redraw {
  revision : Int64
  crops : Int32
  draws : Int32
  full : Bool
  bytes : Int32
  regions : Array[Region]
}

///|
/// This display owns its premultiplied framebuffer. The view may advance
/// independently, including when a presentation is refused.
struct Screen {
  view : @adapter.View
  tiles : @tiles.TileCache
  surface : @soft.Surface
  block : Int32
  columns : Int32
  mut previous : Array[Array[Layer]]
  mut images : Map[String, @raster.Image]
}

///|
pub fn Screen::new(
  view : @adapter.View,
  width : Int32,
  height : Int32,
  block~ : Int32 = 32,
) -> Result[Screen, String] {
  if width <= 0 ||
    height <= 0 ||
    block <= 0 ||
    width.to_int64() * height.to_int64() > 536870911L {
    return Err("invalid framebuffer size or block size")
  }
  let columns = (width - 1) / block + 1
  let rows = (height - 1) / block + 1
  Ok({
    view,
    tiles: @tiles.TileCache::new(view),
    surface: @soft.Surface::new(width, height),
    block,
    columns,
    previous: Array::makei(columns * rows, _ => []),
    images: Map([]),
  })
}

///|
/// Read back premultiplied RGBA8. This explicit full copy is for inspection.
pub fn Screen::pixels(self : Screen) -> Bytes {
  Bytes::from_array(self.surface.pixels)
}

///|
/// Send only the affected rectangles to a consumer that accepts premultiplied
/// RGBA8. The supplied bytes are tightly packed and independent of the screen.
pub fn Screen::read(self : Screen, r : Region) -> Result[Bytes, String] {
  let width = self.surface.width
  if r.x < 0 ||
    r.y < 0 ||
    r.w <= 0 ||
    r.h <= 0 ||
    r.w > width - r.x ||
    r.h > self.surface.height - r.y {
    return Err("region outside framebuffer")
  }
  let stride = r.w * 4
  Ok(
    Bytes::makei(stride * r.h, i => {
      self.surface.pixels[((r.y + i / stride) * width + r.x) * 4 + i % stride]
    }),
  )
}

///|
fn Screen::region(self : Screen, i : Int32) -> Region {
  let x = i % self.columns * self.block
  let y = i / self.columns * self.block
  {
    x,
    y,
    w: (self.surface.width - x).min(self.block),
    h: (self.surface.height - y).min(self.block),
  }
}

///|
/// Clip by drawing to a local surface. Replay every intersecting layer from
/// transparent black, including unchanged layers under and over a changed one.
fn Screen::paint(
  self : Screen,
  r : Region,
  layers : Array[Layer],
  images : Map[String, @raster.Image],
) -> Unit {
  let tile = @soft.Surface::new(r.w, r.h)
  let canvas = @gfx.Canvas::new(tile)
  for layer in layers {
    let image = images[layer.id]
    let x = layer.x - r.x
    let y = layer.y - r.y
    canvas.draw_image_in(image, {
      min_x: Float::from_double(x.to_double()),
      min_y: Float::from_double(y.to_double()),
      max_x: Float::from_double((x + image.width).to_double()),
      max_y: Float::from_double((y + image.height).to_double()),
    })
  }
  canvas.flush()
  let stride = r.w * 4
  for y in 0..<r.h {
    let dst = ((r.y + y) * self.surface.width + r.x) * 4
    for j in 0..<stride {
      self.surface.pixels[dst + j] = tile.pixels[y * stride + j]
    }
  }
}

///|
/// The byte cap bounds writes into the retained framebuffer, separately from
/// any atlas migration limits. Refusing a frame can warm the private tile
/// cache, but leaves both displayed pixels and the comparison baseline intact.
pub fn Screen::present(
  self : Screen,
  expected : Int64,
  layers : Array[Layer],
  max_present_bytes~ : Int32 = 2147483647,
  force_full~ : Bool = false,
) -> Result[Redraw, String] {
  if expected != self.view.revision() || max_present_bytes < 0 {
    return Err("stale view or invalid presentation budget")
  }
  let crops = match self.tiles.refresh(layers.map(layer => layer.id)) {
    Err(e) => return Err(e)
    Ok(n) => n
  }
  let width = self.surface.width
  let height = self.surface.height
  let next : Array[Array[Layer]] = Array::makei(self.previous.length(), _ => [])
  let images : Map[String, @raster.Image] = Map([])
  let changed : Map[String, Bool] = Map([])
  let visible = []
  let mut local_exact = true
  for layer in layers {
    let id = layer.id
    if !images.contains(id) {
      guard self.tiles.get(id) is Some(image) else {
        return Err("unresolved layer " + id)
      }
      images[id] = image
      changed[id] = match self.images.get(id) {
        None => true
        Some(old) =>
          old.width != image.width ||
          old.height != image.height ||
          old.pixels != image.pixels
      }
    }
    let w = images[id].width
    let h = images[id].height
    if layer.x >= width || layer.y >= height || layer.x <= -w || layer.y <= -h {
      continue
    }
    // The soft backend samples through a Float inverse transform. Restrict
    // local translation to exact power-of-two sizes and half-pixel positions.
    if (w & (w - 1)) != 0 ||
      (h & (h - 1)) != 0 ||
      width > 4194304 ||
      height > 4194304 ||
      w > 4194304 ||
      h > 4194304 {
      local_exact = false
    }
    visible.push(layer)
    let x0 = layer.x.max(0) / self.block
    let y0 = layer.y.max(0) / self.block
    let x1 = (layer.x + w - 1).min(width - 1) / self.block
    let y1 = (layer.y + h - 1).min(height - 1) / self.block
    for y in y0..<=y1 {
      for x in x0..<=x1 {
        next[y * self.columns + x].push(layer)
      }
    }
  }
  let dirty = []
  let mut bytes = 0
  let mut draws = 0L
  for i, stack in next {
    if stack != self.previous[i] || stack.any(layer => changed[layer.id]) {
      dirty.push(i)
      let r = self.region(i)
      bytes += r.w * r.h * 4
      draws += stack.length().to_int64()
    }
  }
  let total = width * height * 4
  let dense = bytes == total || draws > visible.length().to_int64()
  let full = force_full ||
    (
      !dirty.is_empty() &&
      (!local_exact || (dense && total <= max_present_bytes))
    )
  if full {
    bytes = total
    draws = visible.length().to_int64()
  }
  if bytes > max_present_bytes {
    return Err("framebuffer write budget exceeded")
  }
  let regions = []
  if full {
    let r : Region = { x: 0, y: 0, w: width, h: height, }
    self.paint(r, visible, images)
    regions.push(r)
  } else {
    for i in dirty {
      let r = self.region(i)
      self.paint(r, next[i], images)
      regions.push(r)
    }
  }
  self.previous = next
  self.images = images
  Ok({ revision: expected, crops, draws: draws.to_int(), full, bytes, regions, })
}
