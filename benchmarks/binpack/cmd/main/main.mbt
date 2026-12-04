///|
/// Pack a fixed rectangle list with moon_binpack and report pages used.
/// argv: PAGE_W PAGE_H "w,h;w,h;..."
/// Fixed conditions: no padding, no border, no rotation, no POT growth.
fn main {
  let argv = @env.args()
  if argv.length() < 4 {
    fail("usage: main PAGE_W PAGE_H \"w,h;w,h;...\"")
  }
  let page_w : Int32 = @string.from_str(argv[1])
  let page_h : Int32 = @string.from_str(argv[2])
  let items : Array[@moon_binpack.Size] = []
  let mut area = 0
  for part in argv[3].split(";") {
    if part.is_empty() {
      continue
    }
    let pair = part.split(",").collect()
    let w : Int32 = @string.from_str(pair[0])
    let h : Int32 = @string.from_str(pair[1])
    items.push(@moon_binpack.Size::new(w, h))
    area = area + w * h
  }
  let options : @moon_binpack.AtlasOptions = {
    max_width: page_w,
    max_height: page_h,
    padding: 0,
    border_padding: 0,
    allow_rotation: false,
    auto_grow_pot: false,
    heuristic: @moon_binpack.MaxRectsHeuristic::BestShortSideFit,
  }
  let result = @moon_binpack.AtlasPacker::new(options=options).pack(items)
  println(
    "pages=\{result.pages.length()} packed=\{result.rects.length()} unpacked=\{result.unpacked.length()} area=\{area} page_area=\{page_w * page_h}",
  )
}
