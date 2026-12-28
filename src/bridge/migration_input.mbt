///|
/// Content keys must be strings and unique by decoded name, including
/// differently escaped spellings. Use the standard decoder for other tokens.
fn read_migration_keys(c : GridCursor) -> Map[String, String]? {
  guard c.peek() == '{' else { return None }
  c.at += 1
  c.skip_ws()
  let keys : Map[String, String] = Map([])
  if c.peek() == '}' {
    c.at += 1
    return Some(keys)
  }
  for ;; {
    guard c.field() is Some(id) &&
      !keys.contains(id) &&
      c.read_string() is Some(key) else {
      return None
    }
    keys[id] = key
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  Some(keys)
}

///|
/// Decode both layouts and key maps without an intermediate JSON tree.
/// The cursor's saved row prefix is specific to grid refresh. On any miss
/// migration restarts with the entire original input, never a partial layout.
fn read_migration_request(c : GridCursor) -> MigrationRequest? {
  c.skip_ws()
  guard c.peek() == '{' else { return None }
  c.at += 1
  c.skip_ws()
  let mut before : @atlas.Layout? = None
  let mut after : @atlas.Layout? = None
  let mut before_ids : Array[Int32]? = None
  let mut after_ids : Array[Int32]? = None
  let mut before_keys : Map[String, String]? = None
  let mut target_keys : Map[String, String]? = None
  let mut max_staging_bytes : Int64? = None
  let mut max_step_bytes : Int32? = None
  let mut allow_copy : Bool? = None
  for ;; {
    guard c.field() is Some(key) else { return None }
    match key {
      "before" if before is None => {
        guard read_grid_layout(c) is Some(v) else { return None }
        before = Some(v)
      }
      "after" if after is None => {
        guard read_grid_layout(c) is Some(v) else { return None }
        after = Some(v)
      }
      "before_ids" if before_ids is None => {
        guard read_page_ids(c, before) is Some(v) else { return None }
        before_ids = Some(v)
      }
      "after_ids" if after_ids is None => {
        guard read_page_ids(c, after) is Some(v) else { return None }
        after_ids = Some(v)
      }
      "before_keys" if before_keys is None => {
        guard read_migration_keys(c) is Some(v) else { return None }
        before_keys = Some(v)
      }
      "target_keys" if target_keys is None => {
        guard read_migration_keys(c) is Some(v) else { return None }
        target_keys = Some(v)
      }
      "max_staging_bytes" if max_staging_bytes is None => {
        guard read_grid_area(c) is Some(v) else { return None }
        max_staging_bytes = Some(v)
      }
      "max_step_bytes" if max_step_bytes is None => {
        guard read_grid_int(c) is Some(v) else { return None }
        max_step_bytes = Some(v)
      }
      "allow_copy" if allow_copy is None => {
        let rest = c.text[c.at:]
        if rest.has_prefix("true") {
          c.at += 4
          allow_copy = Some(true)
        } else if rest.has_prefix("false") {
          c.at += 5
          allow_copy = Some(false)
        } else {
          return None
        }
      }
      _ => return None
    }
    guard c.next_field() is Some(more) else { return None }
    if !more {
      break
    }
  }
  c.skip_ws()
  guard c.at == c.text.length() &&
    before is Some(b) &&
    after is Some(a) &&
    before_ids is Some(bi) &&
    after_ids is Some(ai) &&
    before_keys is Some(bk) &&
    target_keys is Some(tk) else {
    return None
  }
  Some({
    before: b,
    after: a,
    before_ids: bi,
    after_ids: ai,
    before_keys: bk,
    target_keys: tk,
    max_staging_bytes,
    max_step_bytes,
    allow_copy,
  })
}
