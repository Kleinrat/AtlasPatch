///|
/// Measure only redraw work on a stable, committed atlas. Both paths use
/// cached, decoded images. The reference does no atlas lookup. Frame readback
/// and equality checks deliberately run outside both timers.
fn timings(
  view : @adapter.View,
  assets : Map[String, Bytes],
  dense : Bool,
) -> Json {
  let images = decode(assets)
  let display = @damage.Screen::new(view, width, height, block=16).unwrap()
  let layers = map_layers()
  let pairs : Array[Json] = []
  let n = 24
  ignore(display.present(view.revision(), layers).unwrap())
  for batch in 0..<11 {
    let mut direct_us = 0.0
    let mut retained_us = 0.0
    let mut written = 0
    let mut draws = 0
    for i in 0..<n {
      if dense {
        for j in 0..<135 {
          let id = if (j + i) % 2 == 0 { "floor" } else { "rack" }
          layers[j] = { ..layers[j], id, }
        }
      } else {
        layers[139] = { id: "cart", x: 20 + i * 3, y: 21, }
      }
      fn reference() -> @soft.Surface {
        let start = @bench.monotonic_clock_start()
        let surface = direct(images, layers)
        direct_us += @bench.monotonic_clock_end(start)
        surface
      }
      fn patch() -> Unit {
        let start = @bench.monotonic_clock_start()
        let frame = display.present(view.revision(), layers).unwrap()
        retained_us += @bench.monotonic_clock_end(start)
        written += frame.bytes
        draws += frame.draws
      }
      let surface = if (i + batch) % 2 == 0 {
        let surface = reference()
        patch()
        surface
      } else {
        patch()
        reference()
      }
      check(
        display.pixels() == Bytes::from_array(surface.pixels),
        "timed frame mismatch",
      )
    }
    // Discard two warm-up batches per scenario, keep every other pair.
    if batch >= 2 {
      pairs.push({
        "directUs": direct_us,
        "retainedUs": retained_us,
        "draws": draws,
        "bytes": written,
      })
    }
  }
  { "framesPerBatch": n, "pairs": @json.to_json(pairs) }
}
