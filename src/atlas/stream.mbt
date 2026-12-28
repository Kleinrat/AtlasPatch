///|
/// A handle names content and a physical location. Resolve it again before
/// drawing. Dense indices and native GPU objects are deliberately not cached.
pub struct SpriteHandle {
  id : String
  page_id : Int32
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
priv struct PageState {
  layout : Layout
  page_ids : Array[Int32]
  keys : Map[String, String]
  handles : Map[String, SpriteHandle]
  index : Map[Int32, Int32]
}

///|
fn page_state(
  layout : Layout,
  ids : Array[Int32],
  keys : Map[String, String],
  previous : PageState?,
) -> PageState {
  let index : Map[Int32, Int32] = Map([])
  for i, id in ids {
    index[id] = i
  }
  let handles : Map[String, SpriteHandle] = Map([])
  for p in layout.placements {
    let page_id = ids[p.page]
    if previous is Some(old) &&
      old.handles.get(p.id) is Some(h) &&
      h.page_id == page_id &&
      h.x == p.x &&
      h.y == p.y &&
      h.w == p.w &&
      h.h == p.h &&
      old.keys[p.id] == keys[p.id] {
      handles[p.id] = h
    } else {
      handles[p.id] = { id: p.id, page_id, x: p.x, y: p.y, w: p.w, h: p.h, }
    }
  }
  {
    layout: { ..layout, placements: layout.placements.copy(), },
    page_ids: ids.copy(),
    keys: keys.copy(),
    handles,
    index,
  }
}

///|
/// Immutable description of a pending update. The operation list stays
/// private so an application cannot accidentally alter later frames.
pub struct MigrationTicket {
  revision : Int64
  restoring : Bool
  staging_bytes : Int64
  copy_bytes : Int64
  upload_bytes : Int64
  step_count : Int32
  priv plan : MigrationPlan
}

///|
/// For each target page return the old dense index or -1 for a fresh page.
/// New pages must be cleared before the first frame. Allocation, zeroing,
/// readback and rendering are outside the per-frame copy/upload budget.
pub fn MigrationTicket::pages(self : MigrationTicket) -> Array[MigrationPage] {
  self.plan.pages.copy()
}

///|
/// Only one frame may be awaiting acknowledgement. A failed frame can be
/// replayed from the same immutable sources or the ticket can be cancelled.
pub struct MigrationFrame {
  start : Int32
  bytes : Int64
  priv batch : Array[MigrationStep]
}

///|
pub fn MigrationFrame::steps(self : MigrationFrame) -> Array[MigrationStep] {
  self.batch.copy()
}

///|
priv struct PendingUpdate {
  ticket : MigrationTicket
  target : PageState
  max_bytes : Int32
  max_calls : Int32
  mut cursor : Int32
  mut pending : MigrationFrame?
}

///|
/// Serializes updates to one renderer. Only metadata is stored here. The
/// host owns the current textures, immutable source pixels and staging pages.
struct AtlasStream {
  mut current : PageState
  mut version : Int64
  mut lost : Bool
  mut active : PendingUpdate?
}

///|
/// Start from a known-good snapshot. Geometry and content keys are copied.
/// The same canonical RGBA8 and key contract as plan_migration applies.
pub fn AtlasStream::new(
  layout : Layout,
  page_ids : Array[Int32],
  keys : Map[String, String],
) -> Result[AtlasStream, String] {
  if migration_index(layout, page_ids, keys) is Err(e) {
    return Err(e)
  }
  Ok({
    current: page_state(layout, page_ids, keys, None),
    version: 0L,
    lost: false,
    active: None,
  })
}

///|
pub fn AtlasStream::revision(self : AtlasStream) -> Int64 {
  self.version
}

///|
pub fn AtlasStream::is_lost(self : AtlasStream) -> Bool {
  self.lost
}

///|
/// Copy the committed metadata, never an in-progress version.
pub fn AtlasStream::snapshot(
  self : AtlasStream,
) -> (Layout, Array[Int32], Map[String, String]) {
  let s = self.current
  (
    { ..s.layout, placements: s.layout.placements.copy(), },
    s.page_ids.copy(),
    s.keys.copy(),
  )
}

///|
pub fn AtlasStream::lookup(self : AtlasStream, id : String) -> SpriteHandle? {
  if self.lost {
    None
  } else {
    self.current.handles.get(id)
  }
}

///|
/// Return the current dense page of a valid handle. Removal, movement,
/// repaint and removal followed by reinsertion all invalidate old handles.
pub fn AtlasStream::resolve(self : AtlasStream, h : SpriteHandle) -> Int32? {
  if !self.lost &&
    self.current.handles.get(h.id) is Some(current) &&
    physical_equal(h, current) {
    self.current.index.get(h.page_id)
  } else {
    None
  }
}

///|
fn AtlasStream::prepare(
  self : AtlasStream,
  after : Layout,
  ids : Array[Int32],
  keys : Map[String, String],
  max_bytes : Int32,
  max_calls : Int32,
  cap : Int64,
  copy : Bool,
) -> Result[MigrationTicket, String] {
  if self.active is Some(_) {
    return Err("an update is already pending")
  }
  if max_calls < 1 {
    return Err("max_calls must be positive")
  }
  let old = self.current
  let plan = match
    plan_migration(
      if self.lost {
        { ..old.layout, pages: 0, placements: [], }
      } else {
        old.layout
      },
      after,
      before_ids=if self.lost { [] } else { old.page_ids },
      after_ids=ids,
      before_keys=if self.lost { Map([]) } else { old.keys },
      target_keys=keys,
      max_step_bytes=max_bytes,
      max_staging_bytes=cap,
      allow_copy=copy,
    ) {
    Err(e) => return Err(e)
    Ok(v) => v
  }
  let ticket : MigrationTicket = {
    revision: self.version,
    restoring: self.lost,
    staging_bytes: plan.staging_bytes,
    copy_bytes: plan.copy_bytes,
    upload_bytes: plan.upload_bytes,
    step_count: plan.steps.length(),
    plan,
  }
  self.active = Some({
    ticket,
    max_bytes,
    max_calls,
    cursor: 0,
    pending: None,
    target: if self.lost {
      old
    } else {
      page_state(after, ids, keys, Some(old))
    },
  })
  Ok(ticket)
}

///|
/// Prepare against an explicit base revision. The byte limit is shared by
/// all copy and upload calls issued by one next_frame.
pub fn AtlasStream::begin(
  self : AtlasStream,
  expected : Int64,
  after : Layout,
  ids : Array[Int32],
  keys : Map[String, String],
  max_bytes~ : Int32 = 262144,
  max_calls~ : Int32 = 32,
  max_staging_bytes~ : Int64 = 9223372036854775807L,
  allow_copy~ : Bool = true,
) -> Result[MigrationTicket, String] {
  if self.lost {
    return Err("restore the committed version first")
  }
  if expected != self.version {
    return Err("stale base revision")
  }
  self.prepare(
    after, ids, keys, max_bytes, max_calls, max_staging_bytes, allow_copy,
  )
}

///|
fn AtlasStream::pending_update(
  self : AtlasStream,
  ticket : MigrationTicket,
) -> PendingUpdate? {
  if self.active is Some(job) && physical_equal(job.ticket, ticket) {
    Some(job)
  } else {
    None
  }
}

///|
/// None means all operations were acknowledged. The host can now validate
/// the shadow pages before committing or cancelling the update.
pub fn AtlasStream::next_frame(
  self : AtlasStream,
  ticket : MigrationTicket,
) -> Result[MigrationFrame?, String] {
  guard self.pending_update(ticket) is Some(job) else {
    return Err("stale ticket")
  }
  if job.pending is Some(_) {
    return Err("unacknowledged frame")
  }
  if job.cursor == ticket.step_count {
    return Ok(None)
  }
  let batch = []
  let mut bytes = 0L
  for i in job.cursor..<ticket.step_count {
    let step = ticket.plan.steps[i]
    let size = (step.w * step.h).to_int64() * 4L
    if batch.length() == job.max_calls ||
      bytes + size > job.max_bytes.to_int64() {
      break
    }
    batch.push(step)
    bytes += size
  }
  let frame : MigrationFrame = { start: job.cursor, bytes, batch, }
  job.pending = Some(frame)
  Ok(Some(frame))
}

///|
/// Acknowledge only after all operations of this frame succeeded.
pub fn AtlasStream::acknowledge(
  self : AtlasStream,
  ticket : MigrationTicket,
  frame : MigrationFrame,
) -> Result[Unit, String] {
  guard self.pending_update(ticket) is Some(job) &&
    job.pending is Some(inflight) &&
    physical_equal(inflight, frame) else {
    return Err("stale frame")
  }
  job.cursor += frame.batch.length()
  job.pending = None
  Ok(())
}

///|
/// The host verifies the target first, then switches its texture table
/// together with this call, without yielding to another draw.
pub fn AtlasStream::commit(
  self : AtlasStream,
  ticket : MigrationTicket,
) -> Result[Int64, String] {
  guard self.pending_update(ticket) is Some(job) else {
    return Err("stale ticket")
  }
  if job.cursor != ticket.step_count {
    return Err("unfinished migration")
  }
  self.current = job.target
  self.active = None
  self.lost = false
  self.version += 1L
  Ok(self.version)
}

///|
/// Discard this ticket. The host must also dispose of its shadow textures.
pub fn AtlasStream::cancel(
  self : AtlasStream,
  ticket : MigrationTicket,
) -> Result[Unit, String] {
  if self.pending_update(ticket) is None {
    return Err("stale ticket")
  }
  self.active = None
  Ok(())
}

///|
/// Invalidate every pending command and suspend handle resolution. The last
/// successfully committed metadata and its content keys remain available.
pub fn AtlasStream::device_lost(self : AtlasStream) -> Unit {
  self.active = None
  self.lost = true
  self.version += 1L
}

///|
/// Rebuild from host-retained source pixels. No lost GPU data can be read.
/// A second loss invalidates this ticket just like an ordinary update.
pub fn AtlasStream::restore(
  self : AtlasStream,
  max_bytes~ : Int32 = 262144,
  max_calls~ : Int32 = 32,
  max_staging_bytes~ : Int64 = 9223372036854775807L,
) -> Result[MigrationTicket, String] {
  if !self.lost {
    return Err("device is still available")
  }
  let s = self.current
  self.prepare(
    s.layout,
    s.page_ids,
    s.keys,
    max_bytes,
    max_calls,
    max_staging_bytes,
    false,
  )
}
