///|
/// Count frames with the same greedy byte/call boundary as AtlasStream.
fn frame_count(plan : @ap.MigrationPlan, bytes : Int32, calls : Int32) -> Int32 {
  let mut n = 0
  let mut used = 0L
  let mut count = 0
  for step in plan.steps {
    let size = step.w.to_int64() * step.h.to_int64() * 4L
    if count == calls || used + size > bytes.to_int64() {
      count = 0
      used = 0L
    }
    if count == 0 {
      n += 1
    }
    used += size
    count += 1
  }
  n
}

///|
/// Optional host policy for a batch returned by plan_grid. A deleted sprite may
/// have the exact bytes of a new one. Assign *only new IDs* to the slots already
/// chosen by the grid. Never pass an old handle on to a new ID.
pub fn View::prefer_reuse(
  self : View,
  expected : Int64,
  batch : Snapshot,
  max_bytes~ : Int32 = 262144,
  max_calls~ : Int32 = 32,
) -> Result[Snapshot, String] {
  guard self.visible() is Some(old) && self.revision() == expected else {
    return Err("expected the current visible version")
  }
  guard max_bytes >= 4 && max_calls >= 1 else {
    return Err("invalid transfer budget")
  }
  let before = old.geometry
  let after = batch.geometry
  if before.width != after.width || before.height != after.height {
    return Ok(batch)
  }
  let old_pages : Map[Int32, Bool] = Map([])
  let destinations : Map[Int32, Int32] = Map([])
  for id in old.physical {
    old_pages[id] = true
  }
  for i, id in batch.physical {
    destinations[id] = i
  }
  // Only take a donor from a new physical page. Stealing a slot on a
  // reusable old page can force a second page to be rebuilt.
  let donors : Map[Bytes, Int32] = Map([])
  for i, p in after.placements {
    if !old_pages.contains(batch.physical[p.page]) && !old.assets.contains(p.id) {
      donors[batch.assets[p.id]] = i
    }
  }
  if donors.is_empty() {
    return Ok(batch)
  }
  // A page can only be rescued if all its other cells are unchanged.
  // Compare physical IDs, not logical page numbers, before picking a slot.
  let at : Map[(Int32, Int32, Int32), Int32] = Map([])
  let missing = Array::make(after.pages, 0)
  let delta = Array::make(after.pages, 0)
  for i, p in after.placements {
    at[(p.page, p.x, p.y)] = i
    delta[p.page] -= 1
  }
  for p in before.placements {
    if destinations.get(old.physical[p.page]) is Some(page) {
      delta[page] += 1
      if at.get((page, p.x, p.y)) is Some(i) {
        let q = after.placements[i]
        if q.id == p.id &&
          q.w == p.w &&
          q.h == p.h &&
          old.assets[p.id] == batch.assets[q.id] {
          continue
        }
      }
      missing[page] += 1
    }
  }
  let mut match_slot : (@ap.Placement, Int32, Int32)? = None
  for p in before.placements {
    if !batch.assets.contains(p.id) &&
      destinations.get(old.physical[p.page]) is Some(page) &&
      missing[page] == 1 &&
      donors.get(old.assets[p.id]) is Some(index) {
      let donor = after.placements[index]
      if p.w != donor.w || p.h != donor.h {
        continue
      }
      if at.get((page, p.x, p.y)) is Some(i) {
        let q = after.placements[i]
        if delta[page] != 0 ||
          old.assets.contains(q.id) ||
          q.w != donor.w ||
          q.h != donor.h {
          continue
        }
      } else if delta[page] != 1 {
        continue
      }
      match_slot = Some((p, page, index))
      break
    }
  }
  guard match_slot is Some((slot, page, index)) else { return Ok(batch) }
  let placements = after.placements.copy()
  let donor = placements[index]
  if at.get((page, slot.x, slot.y)) is Some(i) {
    placements[i] = { ..donor, id: placements[i].id, }
  }
  placements[index] = { ..slot, id: donor.id, page, }
  let alternative = { ..after, placements, }
  // No second layout search. Price this one assignment at the actual transfer
  // limits. Even a lower total byte count can produce a worse frame boundary.
  let old_keys = old.keys()
  let keys = batch.keys()
  fn cost(layout : @ap.Layout) -> Result[@ap.MigrationPlan, String] {
    @ap.plan_migration(
      before,
      layout,
      before_ids=old.physical,
      after_ids=batch.physical,
      before_keys=old_keys,
      target_keys=keys,
      max_step_bytes=max_bytes,
    )
  }
  guard cost(after) is Ok(original) && cost(alternative) is Ok(revised) else {
    return Ok(batch)
  }
  if revised.staging_bytes >= original.staging_bytes ||
    revised.upload_bytes > original.upload_bytes ||
    revised.copy_bytes > original.copy_bytes ||
    revised.steps.length() > original.steps.length() ||
    frame_count(revised, max_bytes, max_calls) >
    frame_count(original, max_bytes, max_calls) {
    return Ok(batch)
  }
  match bake(alternative, batch.assets) {
    Err(e) => Err(e)
    Ok(rgba) => Ok({ ..batch, geometry: alternative, rgba, })
  }
}
