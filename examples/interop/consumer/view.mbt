///|
/// Reference CPU renderer. Only the page table owned by this renderer
/// changes. The upstream repository may continue serving other readers.
struct View {
  stream : @ap.AtlasStream
  mut current : Snapshot
}

///|
pub fn View::new(initial : Snapshot) -> Result[View, String] {
  match
    @ap.AtlasStream::new(initial.geometry, initial.physical, initial.keys()) {
    Err(e) => Err(e)
    Ok(stream) => Ok({ stream, current: initial, })
  }
}

///|
pub fn View::visible(self : View) -> Snapshot? {
  if self.stream.is_lost() {
    None
  } else {
    Some(self.current)
  }
}

///|
pub fn View::lookup(self : View, id : String) -> @ap.SpriteHandle? {
  self.stream.lookup(id)
}

///|
pub fn View::resolve(self : View, h : @ap.SpriteHandle) -> Int32? {
  self.stream.resolve(h)
}

///|
pub fn View::revision(self : View) -> Int64 {
  self.stream.revision()
}

///|
pub fn View::device_lost(self : View) -> Unit {
  self.stream.device_lost()
}

///|
/// Source supplies the latest pixels. The movement budget is relative to
/// the last committed renderer state, even after a private compaction.
pub fn View::plan_grid(
  self : View,
  expected : Int64,
  source : Snapshot,
  cell_width~ : Int32,
  cell_height~ : Int32,
  move_budget~ : Int32 = 0,
  max_moved_area~ : Int64 = 9223372036854775807L,
  pinned~ : Array[String] = [],
  fresh_ids~ : Array[Int32] = [],
) -> Result[(@ap.GridRefresh, Snapshot), String] {
  guard self.visible() is Some(last) && self.revision() == expected else {
    return Err("expected the current visible version")
  }
  if source.geometry.placements.any(p => p.w != cell_width || p.h != cell_height) {
    return Err("source dimensions differ from the grid")
  }
  let plan = match
    @ap.refresh_grid(
      last.geometry,
      last.physical,
      source.assets.keys().collect(),
      cell_width~,
      cell_height~,
      pinned~,
      move_budget~,
      max_moved_area~,
      fresh_ids~,
    ) {
    Ok(plan) => plan
    Err(e) => return Err(e)
  }
  let geometry = { ..plan.layout, placements: plan.layout.placements.copy(), }
  match bake(geometry, source.assets) {
    Err(e) => Err(e)
    Ok(rgba) =>
      Ok(
        (
          plan,
          {
            geometry,
            physical: plan.page_ids.copy(),
            rgba,
            assets: source.assets.copy(),
          },
        ),
      )
  }
}

///|
#derive(ToJson)
pub struct Receipt {
  committed : Bool
  revision : Int64
  frames : Int32
  calls : Int32
  copy_bytes : Int64
  upload_bytes : Int64
  staging_bytes : Int64
}

///|
/// Keep the source version readable through every callback. Return false
/// after a completed frame to discard all its writes and cancel the ticket.
pub fn View::update(
  self : View,
  expected : Int64,
  target : Snapshot,
  max_bytes~ : Int32 = 262144,
  max_calls~ : Int32 = 32,
  max_staging_bytes~ : Int64 = 9223372036854775807L,
  proceed~ : (@ap.MigrationFrame) -> Bool = _ => true,
) -> Result[Receipt, String] {
  match
    self.stream.begin(
      expected,
      target.geometry,
      target.physical,
      target.keys(),
      max_bytes~,
      max_calls~,
      max_staging_bytes~,
    ) {
    Err(e) => Err(e)
    Ok(ticket) => self.execute(ticket, target, proceed)
  }
}

///|
pub fn View::restore(
  self : View,
  max_bytes~ : Int32 = 262144,
) -> Result[Receipt, String] {
  match self.stream.restore(max_bytes~) {
    Err(e) => Err(e)
    Ok(ticket) => self.execute(ticket, self.current, _ => true)
  }
}

///|
fn View::execute(
  self : View,
  ticket : @ap.MigrationTicket,
  target : Snapshot,
  proceed : (@ap.MigrationFrame) -> Bool,
) -> Result[Receipt, String] {
  let bank = self.stream
  let old = self.current.rgba
  let width = target.geometry.width
  let size = width * target.geometry.height * 4
  let pages = ticket.pages()
  let shadow : Array[FixedArray[Byte]] = pages.map(p => {
    FixedArray::make(if p.reuse < 0 { size } else { 0 }, 0)
  })
  let mut frames = 0
  let mut calls = 0
  let mut copy_bytes = 0L
  let mut upload_bytes = 0L
  fn receipt(committed : Bool) -> Receipt {
    {
      committed,
      revision: bank.revision(),
      frames,
      calls,
      copy_bytes,
      upload_bytes,
      staging_bytes: ticket.staging_bytes,
    }
  }
  while true {
    let frame = match bank.next_frame(ticket) {
      Ok(Some(part)) => part
      Ok(None) => break
      Err(e) => return Err(e)
    }
    for step in frame.steps() {
      let bytes = (step.w * step.h * 4).to_int64()
      let (src, sx, sy) = match step.kind {
        Copy => {
          copy_bytes += bytes
          (old[step.source], step.sx, step.sy)
        }
        Upload => {
          upload_bytes += bytes
          (target.rgba[step.page], step.x, step.y)
        }
      }
      for row in 0..<step.h {
        shadow[step.page].blit_from_bytes(
          ((row + step.y) * width + step.x) * 4,
          src,
          ((row + sy) * width + sx) * 4,
          step.w * 4,
        )
      }
      calls += 1
    }
    frames += 1
    if !proceed(frame) {
      if bank.cancel(ticket) is Err(e) {
        return Err(e)
      }
      return Ok(receipt(false))
    }
    if bank.acknowledge(ticket, frame) is Err(e) {
      return Err(e)
    }
  }
  let rgba = pages.map(p => {
    if p.reuse < 0 {
      Bytes::from_array(shadow[p.page][:])
    } else {
      old[p.reuse]
    }
  })
  if rgba != target.rgba ||
    copy_bytes != ticket.copy_bytes ||
    upload_bytes != ticket.upload_bytes {
    ignore(bank.cancel(ticket))
    return Err("migration did not reproduce the target")
  }
  if bank.commit(ticket) is Err(e) {
    return Err(e)
  }
  self.current = { ..target, rgba, }
  Ok(receipt(true))
}
