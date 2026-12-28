///|
/// Decode the known grid schema directly, in any field order. Fields are
/// accepted only once. Any unsupported token or incomplete object returns
/// None to delegate the remaining validation to the standard decoder, preserving
/// the standard decoder's extension fields, escapes and diagnostics.
fn fast_grid_request(c : GridCursor) -> GridRequest? {
  c.skip_ws()
  guard c.peek() == '{' else { return None }
  c.at += 1
  let mut before : @atlas.Layout? = None
  let mut page_ids : Array[Int32]? = None
  let mut desired : Array[String]? = None
  let mut cell_width = -1
  let mut cell_height = -1
  let mut fresh_ids : Array[Int32]? = None
  let mut pinned : Array[String]? = None
  let mut move_budget : Int32? = None
  let mut max_moved_area : Int64? = None
  c.skip_ws()
  for ;; {
    guard c.field() is Some(key) else { return None }
    match key {
      "before" if before is None => {
        guard read_grid_layout(c) is Some(layout) else { return None }
        before = Some(layout)
      }
      "desired" if desired is None => {
        guard grid_array(c, GridCursor::read_string) is Some(names) else {
          return None
        }
        desired = Some(names)
      }
      "page_ids" if page_ids is None => {
        guard read_page_ids(c, before) is Some(ids) else { return None }
        page_ids = Some(ids)
      }
      "cell_width" if cell_width < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        cell_width = v
      }
      "cell_height" if cell_height < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        cell_height = v
      }
      "fresh_ids" if fresh_ids is None => {
        guard grid_array(c, read_grid_int) is Some(ids) else { return None }
        fresh_ids = Some(ids)
      }
      "pinned" if pinned is None => {
        guard grid_array(c, GridCursor::read_string) is Some(names) else {
          return None
        }
        pinned = Some(names)
      }
      "move_budget" if move_budget is None => {
        guard read_grid_int(c) is Some(v) else { return None }
        move_budget = Some(v)
      }
      "max_moved_area" if max_moved_area is None => {
        guard read_grid_area(c) is Some(v) else { return None }
        max_moved_area = Some(v)
      }
      _ => return None
    }
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  c.skip_ws()
  guard c.at == c.text.length() else { return None }
  guard before is Some(layout) &&
    page_ids is Some(ids) &&
    desired is Some(names) &&
    cell_width >= 0 &&
    cell_height >= 0 else {
    return None
  }
  Some({
    before: layout,
    page_ids: ids,
    desired: names,
    cell_width,
    cell_height,
    fresh_ids,
    pinned,
    move_budget,
    max_moved_area,
  })
}

///|
fn read_grid_layout(c : GridCursor) -> @atlas.Layout? {
  guard c.peek() == '{' else { return None }
  c.at += 1
  let mut width = -1
  let mut height = -1
  let mut pages = -1
  let mut placements : Array[@atlas.Placement]? = None
  c.skip_ws()
  for ;; {
    guard c.field() is Some(key) else { return None }
    match key {
      "width" if width < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        width = v
      }
      "height" if height < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        height = v
      }
      "pages" if pages < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        pages = v
      }
      "placements" if placements is None => {
        guard c.read_rows() is Some(items) else { return None }
        placements = Some(items)
      }
      _ => return None
    }
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  guard width >= 0 && height >= 0 && pages >= 0 && placements is Some(items) else {
    return None
  }
  Some({ width, height, pages, placements: items, })
}

///|
fn GridCursor::field(c : GridCursor) -> String? {
  guard c.read_string() is Some(name) else { return None }
  c.skip_ws()
  guard c.peek() == ':' else { return None }
  c.at += 1
  c.skip_ws()
  Some(name)
}

///|
/// A preceding layout supplies only a size hint. An ID list can still
/// appear first, and invalid counts must reach the same error paths.
/// Never reserve from an unbounded or implausible input page count.
fn read_page_ids(c : GridCursor, layout : @atlas.Layout?) -> Array[Int32]? {
  let capacity = match layout {
    Some(v) if v.pages >= 256 &&
      v.pages <= 65536 &&
      v.pages <= (c.text.length() - c.at) / 2 => v.pages
    _ => 0
  }
  grid_array(c, read_grid_int, capacity~)
}

///|
fn[T] grid_array(
  c : GridCursor,
  read : (GridCursor) -> T?,
  capacity~ : Int32 = 0,
) -> Array[T]? {
  guard c.peek() == '[' else { return None }
  c.at += 1
  let out : Array[T] = Array(capacity~)
  c.skip_ws()
  if c.peek() != ']' {
    for ;; {
      guard read(c) is Some(item) else { return None }
      out.push(item)
      c.skip_ws()
      if c.peek() != ',' {
        break
      }
      c.at += 1
      c.skip_ws()
    }
  }
  guard c.peek() == ']' else { return None }
  c.at += 1
  Some(out)
}

///|
/// Only save whole, checked rows. A prefix may end at the closing bracket
/// or after a comma followed by an object. Never remove a trailing comma,
/// a missing separator, or any part of a row that failed to decode.
fn GridCursor::read_rows(c : GridCursor) -> Array[@atlas.Placement]? {
  guard c.peek() == '[' else { return None }
  c.at += 1
  let first = c.at
  c.skip_ws()
  let rows = []
  if c.peek() != ']' {
    for ;; {
      let start = c.at
      guard c.peek() == '{' else { return None }
      guard read_grid_placement(c) is Some(p) else {
        if !rows.is_empty() {
          c.rows = Some((first, start, rows))
        }
        return None
      }
      rows.push(p)
      c.skip_ws()
      if c.peek() != ',' {
        break
      }
      c.at += 1
      c.skip_ws()
    }
  }
  guard c.peek() == ']' else { return None }
  if !rows.is_empty() {
    c.rows = Some((first, c.at, rows))
  }
  c.at += 1
  Some(rows)
}

///|
fn read_grid_placement(c : GridCursor) -> @atlas.Placement? {
  // read_rows checked the opening brace.
  c.at += 1
  let mut id : String? = None
  let mut page = -1
  let mut x = -1
  let mut y = -1
  let mut w = -1
  let mut h = -1
  c.skip_ws()
  for ;; {
    guard c.field() is Some(key) else { return None }
    match key {
      "id" if id is None => {
        guard c.read_string() is Some(name) else { return None }
        id = Some(name)
      }
      "page" if page < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        page = v
      }
      "x" if x < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        x = v
      }
      "y" if y < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        y = v
      }
      "w" if w < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        w = v
      }
      "h" if h < 0 => {
        guard read_grid_int(c) is Some(v) else { return None }
        h = v
      }
      _ => return None
    }
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  guard page >= 0 && x >= 0 && y >= 0 && w >= 0 && h >= 0 && id is Some(name) else {
    return None
  }
  Some({ id: name, page, x, y, w, h, })
}

///|
/// Other numeric fields are nonnegative Int32. Check before
/// multiplying to avoid overflow and the JS backend's per-digit BigInts.
/// A leading 0 must be followed immediately by a delimiter or whitespace.
fn read_grid_int(c : GridCursor) -> Int32? {
  let mut i = c.at
  let mut n = 0
  while i < c.text.length() {
    let digit = c.text.at(i).to_int() - 48
    if digit < 0 || digit > 9 {
      break
    }
    if n > 214748364 || (n == 214748364 && digit > 7) {
      return None
    }
    n = n * 10 + digit
    i += 1
    if n == 0 {
      break
    }
  }
  if c.at == i {
    None
  } else {
    c.at = i
    Some(n)
  }
}

///|
/// Quoted areas have the full Int64 range. Bare numbers must remain
/// exactly representable by the standard decoder.
fn read_grid_area(c : GridCursor) -> Int64? {
  let quoted = c.peek() == '"'
  if quoted {
    c.at += 1
  }
  let start = c.at
  let mut n = 0L
  while c.at < c.text.length() {
    let digit = c.text.at(c.at).to_int() - 48
    if digit < 0 || digit > 9 {
      break
    }
    if c.at - start >= 19 {
      return None
    }
    if n > 922337203685477580L || (n == 922337203685477580L && digit > 7) {
      return None
    }
    n = n * 10L + digit.to_int64()
    c.at += 1
    if n == 0L && !quoted {
      break
    }
  }
  guard c.at > start else { return None }
  if quoted {
    guard c.peek() == '"' else { return None }
    c.at += 1
  } else if n > 9007199254740991L {
    return None
  }
  Some(n)
}

///|
/// The quotes give exact UTF-16 bounds. Use the original code units for
/// plain strings. For escapes, delegate all decoding (including surrogate
/// pairing) to the standard parser. Escaped keys then compare by value.
fn GridCursor::read_string(c : GridCursor) -> String? {
  guard c.peek() == '"' else { return None }
  let start = c.at + 1
  let mut i = start
  let mut escaped = false
  while i < c.text.length() {
    let u = c.text.at(i)
    if u == '"' {
      c.at = i + 1
      if !escaped {
        return Some(c.text.unsafe_substring(start~, end=i))
      }
      let token = c.text.unsafe_substring(start=start - 1, end=c.at)
      let parsed = @json.parse(token) catch { _ => return None }
      guard parsed is String(value) else { return None }
      return Some(value)
    }
    if u < ' ' {
      return None
    }
    if u == '\\' {
      escaped = true
      i += 1
      if i == c.text.length() {
        return None
      }
    }
    i += 1
  }
  None
}

///|
/// Half-open UTF-16 offsets of a verified prefix inside before.placements.
/// They never include the enclosing square brackets.
priv struct GridCursor {
  text : String
  mut at : Int32
  mut rows : (Int32, Int32, Array[@atlas.Placement])?
}

///|
fn GridCursor::peek(self : GridCursor) -> UInt16 {
  if self.at < self.text.length() {
    self.text[self.at]
  } else {
    0
  }
}

///|
fn GridCursor::skip_ws(c : GridCursor) -> Unit {
  for ;; {
    match c.peek() {
      ' ' | '\t' | '\n' | '\r' => c.at += 1
      _ => break
    }
  }
}

///|
/// Consume exactly one delimiter. After a comma, the caller must read a key.
fn GridCursor::next_field(c : GridCursor) -> Bool? {
  c.skip_ws()
  match c.peek() {
    ',' => {
      c.at += 1
      c.skip_ws()
      Some(true)
    }
    '}' => {
      c.at += 1
      Some(false)
    }
    _ => None
  }
}
