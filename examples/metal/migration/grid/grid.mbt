///|
/// The Metal workload uses 8 columns by 4 rows of 32px RGBA8 cells.
/// old and next use dense page-major, then row-major slot numbers.
/// Key 0 means an empty slot. Other values are exact content equivalence
/// classes shared by both generations, assigned by the JS adapter.
const Cols = 8

///|
const Slots = 32

///|
const Cell = 32

///|
/// Return the first free word in out. A step is an 8-word rectangle
/// [source, sx, sy, page, x, y, w, h], with source = -1 for CPU upload.
/// Split in pixels, not cells. Prefer horizontal strips on a tie.
fn emit(
  out : FixedArray[Int32],
  at : Int32,
  page : Int32,
  src : Int32,
  dst : Int32,
  w : Int32,
  h : Int32,
  pixels : Int32,
) -> Int32 {
  let x = dst % Cols * Cell
  let y = dst / Cols * Cell
  let source = if src < 0 { -1 } else { src / Slots }
  let origin = if src < 0 { dst } else { src % Slots }
  let sx = origin % Cols * Cell
  let sy = origin / Cols * Cell
  let mut tw = w
  let mut th = h
  if w * h > pixels {
    tw = @cmp.minimum(w, pixels)
    th = @cmp.minimum(h, pixels / tw)
    let ch = @cmp.minimum(h, pixels)
    let cw = @cmp.minimum(w, pixels / ch)
    let rows = (1 + (w - 1) / tw) * (1 + (h - 1) / th)
    let cols = (1 + (w - 1) / cw) * (1 + (h - 1) / ch)
    if cols < rows {
      tw = cw
      th = ch
    }
  }
  let mut cursor = at
  for dy = 0; dy < h; dy = dy + th {
    for dx = 0; dx < w; dx = dx + tw {
      if cursor + 8 > out.length() {
        return -1
      }
      out[cursor] = source
      out[cursor + 1] = sx + dx
      out[cursor + 2] = sy + dy
      out[cursor + 3] = page
      out[cursor + 4] = x + dx
      out[cursor + 5] = y + dy
      out[cursor + 6] = @cmp.minimum(tw, w - dx)
      out[cursor + 7] = @cmp.minimum(th, h - dy)
      cursor += 8
    }
  }
  cursor
}

///|
/// Merge row runs only if they have the same translation. Then extend
/// the last region starting in this column if its whole width agrees.
/// Keep the original order of first occurrence when extending a region.
fn merge(
  sources : FixedArray[Int32],
  latest : FixedArray[Int32],
  spans : FixedArray[Int32],
) -> Int32 {
  for i in 0..<Cols {
    latest[i] = -1
  }
  let mut end = 0
  let mut pos = 0
  while pos < Slots {
    let src = sources[pos]
    let start = pos
    pos += 1
    if src == -2 {
      continue
    }
    while pos % Cols != 0 {
      let next = sources[pos]
      if !(src == -1 && next == -1) &&
        !(src >= 0 && next == src + pos - start && src / Cols == next / Cols) {
        break
      }
      pos += 1
    }
    let width = pos - start
    let column = start % Cols
    let last = latest[column]
    if last >= 0 && spans[last + 2] == width {
      let delta = spans[last + 3] * Cols
      let prev = spans[last]
      if spans[last + 1] + delta == start &&
        (
          (src == -1 && prev == -1) ||
          (prev >= 0 && src == prev + delta && src / Slots == prev / Slots)
        ) {
        spans[last + 3] += 1
        continue
      }
    }
    latest[column] = end
    spans[end] = src
    spans[end + 1] = start
    spans[end + 2] = width
    spans[end + 3] = 1
    end += 4
  }
  end
}

///|
/// This mirrors plan_migration's left, above, physical-slot, first-source
/// tie break. Reject wraparound at source row and source page boundaries.
fn choose(
  old : FixedArray[Int32],
  next : FixedArray[Int32],
  first : FixedArray[Int32],
  sources : FixedArray[Int32],
  count : Int32,
  old_page : Int32,
  page : Int32,
  copy : Bool,
) -> Unit {
  for pos in 0..<Slots {
    let key = next[page * Slots + pos]
    if key == 0 {
      sources[pos] = -2
      continue
    }
    let fallback = first[key]
    if !copy || fallback >= count || old[fallback] != key {
      sources[pos] = -1
      continue
    }
    if pos % Cols > 0 {
      let left = sources[pos - 1]
      if left >= 0 && left % Cols < Cols - 1 && old[left + 1] == key {
        sources[pos] = left + 1
        continue
      }
    }
    if pos >= Cols {
      let top = sources[pos - Cols]
      if top >= 0 && top % Slots < Slots - Cols && old[top + Cols] == key {
        sources[pos] = top + Cols
        continue
      }
    }
    let same = old_page * Slots + pos
    sources[pos] = if old_page >= 0 && old[same] == key {
      same
    } else {
      fallback
    }
  }
}

///|
/// Private foreign-library entry for the benchmark. No ABI changes to atlas.
/// Host validates dimensions, key range, unique IDs and occupied slots.
/// Buffers are borrowed for this call. Negative results request fallback.
#export_name("grid_migration")
pub fn grid_migration(
  old_ids : FixedArray[Int32],
  next_ids : FixedArray[Int32],
  old : FixedArray[Int32],
  next : FixedArray[Int32],
  first : FixedArray[Int32],
  sources : FixedArray[Int32],
  latest : FixedArray[Int32],
  spans : FixedArray[Int32],
  reuse : FixedArray[Int32],
  out : FixedArray[Int32],
  staging_limit : Int32,
  step_limit : Int32,
  copy : Bool,
) -> Int32 {
  let count = old_ids.length() * Slots
  // Reverse scan keeps the earliest dense source regardless of input order.
  // Stale entries in first are checked against old and count in choose.
  for i = count - 1; i >= 0; i = i - 1 {
    first[old[i]] = i
  }
  let mut staging = 0
  let mut copied = 0
  let mut uploaded = 0
  let mut cursor = 3
  for page in 0..<next_ids.length() {
    let mut prev = -1
    for i in 0..<old_ids.length() {
      if old_ids[i] == next_ids[page] {
        prev = i
        break
      }
    }
    let mut same = prev >= 0
    if same {
      for i in 0..<Slots {
        if old[prev * Slots + i] != next[page * Slots + i] {
          same = false
          break
        }
      }
    }
    if same {
      reuse[page] = prev
      continue
    }
    reuse[page] = -1
    staging += Slots * Cell * Cell * 4
    if staging > staging_limit {
      return -1
    }
    choose(old, next, first, sources, count, prev, page, copy)
    let end = merge(sources, latest, spans)
    for i = 0; i < end; i = i + 4 {
      let src = spans[i]
      let w = spans[i + 2] * Cell
      let h = spans[i + 3] * Cell
      if src < 0 {
        uploaded += w * h * 4
      } else {
        copied += w * h * 4
      }
      cursor = emit(out, cursor, page, src, spans[i + 1], w, h, step_limit / 4)
      if cursor < 0 {
        return -1
      }
    }
  }
  out[0] = staging
  out[1] = copied
  out[2] = uploaded
  cursor
}
