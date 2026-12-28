///|
/// Diversify the remaining hard cuts instead of following the same failed
/// first insertion deeper. Replayable on JS/native: bounded integer scores
/// are exact in Double, and all traversal/tie orders are deterministic.
fn corner_fit(
  space : Array[Array[Rect]],
  loose : Array[Sprite],
  attempts : Int32,
  stats : SearchStats,
) -> Map[String, Placement]? {
  let mut state = 17171717U
  fn sample() -> Int32 {
    state = state * 1664525U + 1013904223U
    (state >> 24).reinterpret_as_int()
  }
  let out : Map[String, Placement] = Map([])
  let order : Array[(Double, Sprite)] = []
  for i in 0..<attempts {
    stats.retries += 1
    order.clear()
    for s in loose {
      let size = match i % 6 {
        0 => s.w * s.h
        1 => @cmp.maximum(s.w, s.h)
        2 => s.h
        3 => s.w
        4 => @cmp.minimum(s.w, s.h)
        _ => s.w + s.h
      }
      order.push((size.to_double() * (128 + sample()).to_double(), s))
    }
    order.sort_by((a, b) => {
      if a.0 == b.0 {
        a.1.id.lexical_compare(b.1.id)
      } else if a.0 > b.0 {
        -1
      } else {
        1
      }
    })
    out.clear()
    let pages = space.copy()
    for (_, s) in order {
      stats.nodes += 1
      let mut cost = 1.0e16
      let mut page = -1
      let mut bounds : Rect = { x: 0, y: 0, w: 0, h: 0, }
      for j, free in pages {
        for r in free {
          let dw = r.w - s.w
          let dh = r.h - s.h
          if dw < 0 || dh < 0 {
            continue
          }
          let a = @cmp.minimum(dw, dh)
          let b = @cmp.maximum(dw, dh)
          let price = match i / 6 % 4 {
            0 => a * 16384 + b
            1 => b * 16384 + a
            2 => r.w * r.h
            _ => (a + 1) * (b + 1)
          }
          let score = price.to_double() * (1152 + sample()).to_double()
          if score < cost {
            cost = score
            page = j
            bounds = r
          }
        }
      }
      if page < 0 {
        break
      }
      let side = sample()
      let x = bounds.x + (if (side & 1) == 0 { 0 } else { bounds.w - s.w })
      let y = bounds.y + (if (side & 2) == 0 { 0 } else { bounds.h - s.h })
      let p : Placement = { id: s.id, page, x, y, w: s.w, h: s.h, }
      pages[page] = reserve(pages[page], p.rect())
      out[s.id] = p
    }
    if out.length() == loose.length() {
      return Some(out)
    }
  }
  None
}
