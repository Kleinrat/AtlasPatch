///|
#derive(ToJson)
struct Icon {
  id : String
  x : Int32
  y : Int32
  zoom : Int32
}

///|
/// A draw uses just one committed revision. Keep whole pages as ImageData,
/// resolving logical page numbers and source rectangles before each draw.
fn render(
  view : @adapter.View,
  expected : Int64,
  icons : Array[Icon],
) -> Result[@canvas.Canvas, String] {
  guard view.revision() == expected && view.visible() is Some(snapshot) else {
    return Err("no current atlas for this revision")
  }
  let (width, height) = snapshot.page_size()
  let pages : Array[@image.ImageData] = snapshot
    .pages()
    .map(data => { width, height, data, })
  let canvas = @canvas.Canvas::new(144, 44)
  let context = canvas.context()
  context.set_fill_style(@canvas.Color::rgb(13, 23, 35))
  context.fill_rect(0, 0, 144, 44)
  for icon in icons {
    guard view.lookup(icon.id) is Some(handle) &&
      view.resolve(handle) is Some(page) else {
      return Err("unavailable icon " + icon.id)
    }
    let zoom = icon.zoom.to_double()
    context.draw_image(
      pages[page],
      icon.x.to_double(),
      icon.y.to_double(),
      scale=Some((zoom, zoom)),
      src_rect=Some(
        (
          handle.x.to_double(),
          handle.y.to_double(),
          handle.w.to_double(),
          handle.h.to_double(),
        ),
      ),
      smoothing=false,
    )
  }
  Ok(canvas)
}
