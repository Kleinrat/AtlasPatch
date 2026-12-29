///|
fn test_view(size : Int32) -> @adapter.View {
  let repo = @host.new_multi_page_atlas_repository(8, 8)
  let data = Bytes::make(size * size * 4, 255)
  let image = @host.image_spec_with_rgba8(
    size,
    size,
    data.to_array().map(x => x.to_int()),
  )
  ignore(
    @host.multi_page_create_image(repo, @host.new_asset_key("a"), image).unwrap(),
  )
  let snapshot = @adapter.capture(repo, @host.multi_page_get_page_ids(repo), {
    "a": data,
  }).unwrap()
  @adapter.View::new(snapshot).unwrap()
}

///|
test "screen dimensions and byte caps are validated before writing" {
  let view = test_view(2)
  assert_true(@atlasdamage.Screen::new(view, 0, 8) is Err(_))
  assert_true(@atlasdamage.Screen::new(view, 8, 8, block=0) is Err(_))
  assert_true(@atlasdamage.Screen::new(view, 65536, 65536) is Err(_))
  let display = @atlasdamage.Screen::new(view, 9, 9, block=4).unwrap()
  let layers : Array[@atlasdamage.Layer] = [{ id: "a", x: 8, y: 8, }]
  assert_true(display.present(0L, layers, max_present_bytes=3) is Err(_))
  assert_eq(display.pixels(), Bytes::make(324, 0))
  let r = display.present(0L, layers, max_present_bytes=4).unwrap()
  assert_eq(r.bytes, 4)
  assert_eq(display.read(r.regions[0]).unwrap(), Bytes::make(4, 255))
  assert_true(display.present(0L, [], max_present_bytes=-1) is Err(_))
  assert_eq(display.present(0L, [], max_present_bytes=4).unwrap().bytes, 4)
  assert_eq(display.pixels(), Bytes::make(324, 0))
}

///|
test "offscreen layers, duplicate IDs and expired targets" {
  let view = test_view(2)
  let display = @atlasdamage.Screen::new(view, 9, 9, block=4).unwrap()
  let layers : Array[@atlasdamage.Layer] = [
    { id: "a", x: -2147483648, y: 2, },
    { id: "a", x: 0, y: 2147483647, },
    { id: "a", x: -2, y: 8, },
  ]
  assert_eq(display.present(0L, layers).unwrap().bytes, 0)
  layers.push({ id: "a", x: -1, y: -1, })
  assert_eq(display.present(0L, layers).unwrap().draws, 1)
  let before = display.pixels()
  layers[3] = { id: "missing", x: 8, y: 4, }
  assert_true(display.present(0L, layers) is Err(_))
  assert_true(display.present(1L, []) is Err(_))
  assert_eq(display.pixels(), before)
}

///|
test "non-power-of-two sampling uses full coordinates and exact replay" {
  let view = test_view(3)
  let display = @atlasdamage.Screen::new(view, 8, 8, block=4).unwrap()
  let layers : Array[@atlasdamage.Layer] = [{ id: "a", x: 1, y: 1, }]
  assert_true(display.present(0L, layers, max_present_bytes=255) is Err(_))
  assert_true(display.present(0L, layers, max_present_bytes=256).unwrap().full)
  assert_eq(display.present(0L, layers, max_present_bytes=0).unwrap().bytes, 0)
  let prior = display.pixels()
  assert_true(
    display.present(0L, layers, force_full=true, max_present_bytes=255)
    is Err(_),
  )
  assert_eq(display.pixels(), prior)
}
