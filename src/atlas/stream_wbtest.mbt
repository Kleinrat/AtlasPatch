///|
fn settle(
  stream : AtlasStream,
  t : MigrationTicket,
  byte_cap : Int64,
  calls : Int32,
) -> Int64 raise {
  let mut bytes = 0L
  let mut cursor = 0
  while stream.next_frame(t).unwrap() is Some(f) {
    let steps = f.steps()
    assert_true(steps.length() > 0 && steps.length() <= calls)
    assert_eq(f.start, cursor)
    cursor += steps.length()
    let mut frame_bytes = 0L
    for step in steps {
      frame_bytes += (step.w * step.h).to_int64() * 4L
    }
    assert_true(f.bytes <= byte_cap && frame_bytes == f.bytes)
    bytes += f.bytes
    steps.clear()
    assert_true(!f.steps().is_empty())
    assert_true(stream.next_frame(t) is Err(_))
    assert_true(stream.commit(t) is Err(_))
    stream.acknowledge(t, f).unwrap()
    assert_true(stream.acknowledge(t, f) is Err(_))
  }
  assert_eq(cursor, t.step_count)
  assert_eq(bytes, t.upload_bytes + t.copy_bytes)
  stream.commit(t).unwrap()
}

///|
test "a cancelled frame or foreign ticket cannot acknowledge the next job" {
  let initial = page_case([2])
  let s = AtlasStream::new(initial, [3], Map([("0", "a"), ("1", "b")])).unwrap()
  let h = s.lookup("1").unwrap()
  let new_keys : Map[String, String] = Map([("0", "version 2"), ("1", "b")])
  let t = s
    .begin(0L, initial, [3], new_keys, max_bytes=20, max_calls=2)
    .unwrap()
  let f = s.next_frame(t).unwrap().unwrap()
  assert_true(s.begin(0L, initial, [3], new_keys) is Err(_))
  assert_true(s.commit(t) is Err(_))
  s.cancel(t).unwrap()
  let retry = s
    .begin(0L, initial, [3], new_keys, max_bytes=20, max_calls=2)
    .unwrap()
  let first = s.next_frame(retry).unwrap().unwrap()
  assert_true(s.acknowledge(t, f) is Err(_))
  assert_true(s.acknowledge(retry, f) is Err(_))
  assert_true(s.cancel(t) is Err(_))
  assert_true(s.commit(t) is Err(_))
  assert_true(s.resolve(h) is Some(0))
  s.acknowledge(retry, first).unwrap()
  s.cancel(retry).unwrap()
  let foreign = AtlasStream::new(initial, [3], new_keys).unwrap()
  assert_true(foreign.resolve(h) is None)
  let empty = foreign.begin(0L, initial, [3], new_keys).unwrap()
  assert_true(s.commit(empty) is Err(_))
  assert_true(foreign.commit(empty) is Ok(1L))
}

///|
test "physical references survive dense page renumbering while ABA is rejected" {
  let before = page_case([1, 1, 1])
  let ids = [21, 30, 12]
  let keys : Map[String, String] = Map([("0", "a"), ("36", "a"), ("72", "c")])
  let s = AtlasStream::new(before, ids, keys).unwrap()
  let removed = s.lookup("0").unwrap()
  let stay = s.lookup("72").unwrap()
  let plan = reclaim_pages(before, ids, ["36", "72"]).unwrap()
  let next : Map[String, String] = Map([("36", "a"), ("72", "c")])
  let cut = s
    .begin(s.revision(), plan.layout, plan.page_ids, next, max_staging_bytes=0L)
    .unwrap()
  assert_eq(cut.step_count, 0)
  assert_eq(cut.pages().map(p => p.reuse), [2, 1])
  assert_true(s.resolve(stay) is Some(2))
  assert_eq(s.commit(cut).unwrap(), 1L)
  assert_true(s.resolve(stay) is Some(0))
  assert_true(s.resolve(removed) is None)
  assert_true(s.lookup("0") is None)
  let back = s.begin(1L, before, ids, keys).unwrap()
  assert_eq(back.upload_bytes, 0L)
  assert_eq(back.copy_bytes, 1024L)
  assert_eq(settle(s, back, 262144L, 32), 2L)
  assert_true(s.resolve(removed) is None)
  assert_true(s.resolve(s.lookup("0").unwrap()) is Some(0))
  assert_true(s.resolve(stay) is Some(2))
}

///|
test "loss during update and restoration never promotes an incomplete version" {
  let before = page_case([3])
  let prior : Map[String, String] = Map([("0", "a"), ("1", "b"), ("2", "c")])
  let s = AtlasStream::new(before, [9], prior).unwrap()
  let h = s.lookup("1").unwrap()
  let keys = prior.copy()
  keys["1"] = "edited"
  let update = s.begin(0L, before, [9], keys, max_bytes=128).unwrap()
  let f = s.next_frame(update).unwrap().unwrap()
  s.device_lost()
  assert_true(s.lookup("1") is None && s.resolve(h) is None)
  assert_true(s.acknowledge(update, f) is Err(_))
  assert_true(s.begin(s.revision(), before, [9], keys) is Err(_))
  assert_true(s.restore(max_staging_bytes=36863L) is Err(_))
  let repair = s.restore(max_bytes=32).unwrap()
  let row = s.next_frame(repair).unwrap().unwrap()
  s.acknowledge(repair, row).unwrap()
  s.device_lost()
  assert_true(s.commit(repair) is Err(_))
  let retry = s.restore(max_bytes=77, max_calls=1).unwrap()
  assert_true(retry.restoring)
  assert_eq(retry.copy_bytes, 0L)
  assert_eq(retry.upload_bytes, 3072L)
  assert_eq(settle(s, retry, 77L, 1), 3L)
  assert_true(!s.is_lost() && s.resolve(h) is Some(0))
  assert_true(s.restore() is Err(_))
  assert_true(s.begin(0L, before, [9], keys) is Err(_))
  let repaint = s
    .begin(3L, before, [9], keys, max_bytes=140, max_calls=2)
    .unwrap()
  assert_eq(settle(s, repaint, 140L, 2), 4L)
  assert_true(s.resolve(h) is None)
  let last = s.begin(4L, before, [9], keys).unwrap()
  assert_eq(last.copy_bytes + last.upload_bytes + last.staging_bytes, 0L)
  assert_eq(settle(s, last, 262144L, 32), 5L)
}

///|
test "input arrays, snapshots and returned plans do not alias committed state" {
  let before = page_case([1])
  let ids = [27]
  let keys : Map[String, String] = Map([("0", "v1")])
  let s = AtlasStream::new(before, ids, keys).unwrap()
  assert_true(s.begin(0L, before, ids, keys, max_calls=0) is Err(_))
  assert_true(s.begin(0L, before, ids, keys, max_bytes=3) is Err(_))
  let bad = Map([("unknown", "k")])
  assert_true(AtlasStream::new(before, ids, bad) is Err(_))
  keys["0"] = "v2"
  let t = s.begin(0L, before, ids, keys).unwrap()
  t.pages().clear()
  assert_eq(t.pages().length(), 1)
  keys.clear()
  ids.clear()
  before.placements.clear()
  let (a, b, c) = s.snapshot()
  assert_eq(c["0"], "v1")
  a.placements.clear()
  b.clear()
  c.clear()
  assert_eq(settle(s, t, 262144L, 32), 1L)
  let (committed, handles, retained) = s.snapshot()
  assert_eq(committed.placements[0].id, "0")
  assert_eq(handles, [27])
  assert_eq(retained["0"], "v2")
}
