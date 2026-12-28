///|
/// One destination page. A nonnegative reuse index aliases an entire old
/// page. Otherwise allocate a separate zero-filled RGBA8 page.
#derive(ToJson)
pub struct MigrationPage {
  page : Int32
  reuse : Int32
}

///|
pub extend MigrationPage with @json.ToJson::{to_json}

///|
pub(all) enum MigrationKind {
  Copy
  Upload
}

///|
pub impl @json.ToJson for MigrationKind with fn to_json(self) {
  match self {
    Copy => @json.to_json("copy")
    Upload => @json.to_json("upload")
  }
}

///|
/// Top-left pixel coordinates. Copy reads (sx, sy) on the immutable old
/// page source. Upload reads (x, y) on the target CPU page, with source -1.
#derive(ToJson)
pub struct MigrationStep {
  kind : MigrationKind
  source : Int32
  sx : Int32
  sy : Int32
  page : Int32
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
pub extend MigrationStep with @json.ToJson::{to_json}

///|
/// Staging counts all fresh base-level RGBA8 pages, including empty ones.
/// Copy and upload count only the payload of their respective steps.
#derive(ToJson)
pub struct MigrationPlan {
  pages : Array[MigrationPage]
  steps : Array[MigrationStep]
  staging_bytes : Int64
  copy_bytes : Int64
  upload_bytes : Int64
}

///|
pub extend MigrationPlan with @json.ToJson::{to_json}

///|
fn migration_index(
  layout : Layout,
  ids : Array[Int32],
  keys : Map[String, String],
) -> Result[PageIndex, String] {
  let index = match physical_index(layout, ids) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  if keys.length() != layout.placements.length() ||
    layout.placements.any(p => keys.get(p.id).unwrap_or("").is_empty()) {
    return Err("expected one nonempty content key per sprite")
  }
  Ok(index)
}

///|
/// Dense page order breaks ties between duplicate sources independently of
/// placement order. The same source may be used any number of times.
fn migration_order(a : Placement, b : Placement) -> Int32 {
  if a.page != b.page {
    a.page - b.page
  } else if a.y != b.y {
    a.y - b.y
  } else {
    a.x - b.x
  }
}

///|
/// Join touching spans only if their sources follow exactly the same
/// translation. Source -1 uses the target page's own coordinate system.
fn migration_merge(spans : Array[MigrationStep]) -> Array[MigrationStep] {
  let rows : Array[MigrationStep] = []
  for s in spans {
    if rows.last() is Some(r) &&
      r.y == s.y &&
      r.h == s.h &&
      r.x + r.w == s.x &&
      r.source == s.source &&
      r.sy == s.sy &&
      r.sx + r.w == s.sx {
      rows[rows.length() - 1] = { ..r, w: r.w + s.w, }
    } else {
      rows.push(s)
    }
  }
  let latest : Map[Int32, Int32] = Map([])
  let regions : Array[MigrationStep] = []
  for s in rows {
    if latest.get(s.x) is Some(i) {
      let r = regions[i]
      if r.w == s.w &&
        r.y + r.h == s.y &&
        r.source == s.source &&
        r.sx == s.sx &&
        r.sy + r.h == s.sy {
        regions[i] = { ..r, h: r.h + s.h, }
        continue
      }
    }
    latest[s.x] = regions.length()
    regions.push(s)
  }
  regions
}

///|
/// Compare full-width and full-height strips. For a very small budget
/// either axis may need splitting. All products here fit the page area.
fn migration_grid(s : MigrationStep, pixels : Int32) -> (Int32, Int32, Int32) {
  fn grid(w : Int32, h : Int32) -> (Int32, Int32, Int32) {
    (w, h, (1 + (s.w - 1) / w) * (1 + (s.h - 1) / h))
  }
  let w = @cmp.minimum(s.w, pixels)
  let rows = grid(w, @cmp.minimum(s.h, pixels / w))
  let h = @cmp.minimum(s.h, pixels)
  let cols = grid(@cmp.minimum(s.w, pixels / h), h)
  if rows.2 <= cols.2 {
    rows
  } else {
    cols
  }
}

///|
/// Plan an atomic RGBA8 update between equal-sized layouts. Arrays map
/// dense indices to distinct physical IDs within each generation. The host
/// guarantees zeroed gaps and nonempty keys identifying exact sprite pixels.
/// Keep old pages and target pixels immutable until the whole plan commits.
/// max_staging_bytes covers new base levels. max_step_bytes bounds each
/// transfer. Plans exceeding 65536 steps fail before expanding the excess.
pub fn plan_migration(
  before : Layout,
  after : Layout,
  before_ids~ : Array[Int32],
  after_ids~ : Array[Int32],
  before_keys~ : Map[String, String],
  target_keys~ : Map[String, String],
  max_staging_bytes~ : Int64 = 9223372036854775807L,
  max_step_bytes~ : Int32 = 262144,
  allow_copy~ : Bool = true,
) -> Result[MigrationPlan, String] {
  if before.width != after.width || before.height != after.height {
    return Err("migration requires matching page sizes")
  }
  if max_staging_bytes < 0L || max_step_bytes < 4 {
    return Err(
      "max_staging_bytes must be nonnegative and max_step_bytes at least 4",
    )
  }
  let old_pages = match migration_index(before, before_ids, before_keys) {
    Ok(index) => index
    Err(message) => return Err("before: " + message)
  }
  if migration_index(after, after_ids, target_keys) is Err(message) {
    return Err("after: " + message)
  }
  let counts = Array::make(before.pages, 0)
  let slots : Map[(Int32, Int32, Int32), Placement] = Map([])
  for p in before.placements {
    counts[p.page] += 1
    slots[(p.page, p.x, p.y)] = p
  }
  // A repeated version, a retirement or a deletion can be satisfied by
  // existing slots alone. Only index duplicate content on the first miss.
  let sources : Map[(Int32, Int32, String), Placement] = Map([])
  fn matching_content(target : Placement) -> Placement? {
    if sources.is_empty() {
      for p in before.placements {
        let key = (p.w, p.h, before_keys[p.id])
        if sources.get(key) is Some(prev) && migration_order(prev, p) < 0 {
          continue
        }
        sources[key] = p
      }
    }
    sources.get((target.w, target.h, target_keys[target.id]))
  }
  fn matching_slot(
    old : Int32,
    sx : Int32,
    sy : Int32,
    p : Placement,
  ) -> Placement? {
    if old >= 0 &&
      slots.get((old, sx, sy)) is Some(q) &&
      q.w == p.w &&
      q.h == p.h &&
      before_keys[q.id] == target_keys[p.id] {
      Some(q)
    } else {
      None
    }
  }
  let groups : Array[Array[Placement]] = Array::makei(after.pages, _ => [])
  for p in after.placements {
    groups[p.page].push(p)
  }
  let pages : Array[MigrationPage] = []
  let page_bytes = (after.width * after.height).to_int64() * 4L
  let mut staging_bytes = 0L
  for page, group in groups {
    let old = old_pages.get(after_ids[page]).unwrap_or(-1)
    // Checking the count also catches deletions, including newly empty pages.
    if old >= 0 &&
      counts[old] == group.length() &&
      group.all(p => matching_slot(old, p.x, p.y, p) is Some(_)) {
      pages.push({ page, reuse: old, })
    } else {
      staging_bytes += page_bytes
      if staging_bytes > max_staging_bytes {
        return Err("migration exceeds max_staging_bytes")
      }
      pages.push({ page, reuse: -1, })
    }
  }
  let steps : Array[MigrationStep] = []
  let mut copy_bytes = 0L
  let mut upload_bytes = 0L
  for page, group in groups {
    if pages[page].reuse >= 0 || group.is_empty() {
      continue
    }
    let old = old_pages.get(after_ids[page]).unwrap_or(-1)
    group.sort_by(migration_order)
    let spans : Array[MigrationStep] = []
    let above : Map[Int32, MigrationStep] = Map([])
    for p in group {
      // Repeated content can have thousands of sources. Try continuing the
      // left or upper neighbour's translation in O(1) expected time before
      // falling back to an unchanged slot or the first matching source.
      let source = if !allow_copy {
        None
      } else if spans.last() is Some(left) &&
        left.y == p.y &&
        left.x + left.w == p.x &&
        left.h == p.h &&
        matching_slot(left.source, left.sx + left.w, left.sy, p) is Some(q) {
        Some(q)
      } else if above.get(p.x) is Some(top) &&
        top.y + top.h == p.y &&
        top.w == p.w &&
        matching_slot(top.source, top.sx, top.sy + top.h, p) is Some(q) {
        Some(q)
      } else if matching_slot(old, p.x, p.y, p) is Some(q) {
        Some(q)
      } else {
        matching_content(p)
      }
      let (kind, source, sx, sy) : (MigrationKind, Int32, Int32, Int32) = match
        source {
        Some(q) => (Copy, q.page, q.x, q.y)
        None => (Upload, -1, p.x, p.y)
      }
      let span : MigrationStep = {
        kind,
        source,
        sx,
        sy,
        page,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
      }
      if allow_copy {
        above[p.x] = span
      }
      spans.push(span)
    }
    for s in migration_merge(spans) {
      let (tw, th, count) = migration_grid(s, max_step_bytes / 4)
      if count > 65536 - steps.length() {
        return Err("migration exceeds 65536 steps, increase max_step_bytes")
      }
      let bytes = (s.w * s.h).to_int64() * 4L
      match s.kind {
        Copy => copy_bytes += bytes
        Upload => upload_bytes += bytes
      }
      for dy = 0; dy < s.h; dy = dy + th {
        for dx = 0; dx < s.w; dx = dx + tw {
          steps.push({
            ..s,
            sx: s.sx + dx,
            sy: s.sy + dy,
            x: s.x + dx,
            y: s.y + dy,
            w: @cmp.minimum(tw, s.w - dx),
            h: @cmp.minimum(th, s.h - dy),
          })
        }
      }
    }
  }
  Ok({ pages, steps, staging_bytes, copy_bytes, upload_bytes, })
}
