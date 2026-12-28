///|
test "page replay rejects duplicate keys, rounded integers and extra fields" {
  let request =
    #|{"before":{"width":5,"height":2,"pages":1,"placements":[{"id":"a","page":0,"x":1,"y":0,"w":2,"h":1}]},"before_ids":[3],"delta":{"page_ids":[3],"removed":[],"moves":[[0,0,2,0]]}}
  let result = replay_pages_json(request)
  assert_true(result.contains("\"x\":2"))
  for
    bad in [
      "1.99999999999999999", "2.0", "-1", "0e0", "null", "false", "\"2\"", "2,0",
      "2147483648", "4294967298",
    ] {
    let text = request.replace(old="[0,0,2,0]", new="[0,0," + bad + ",0]")
    assert_true(replay_pages_json(text).contains("\"error\""))
  }
  for
    replacement in [
      "\"removed\":[],\"removed\":[]", "\"other\":0,\"removed\":[]", "\"removed\":[[]]",
    ] {
    assert_true(
      replay_pages_json(request.replace(old="\"removed\":[]", new=replacement)).contains(
        "\"error\"",
      ),
    )
  }
}

///|
test "reclaim reads compact requests and falls back without relaxing validation" {
  let text =
    #|{"keep":["图标"],"page_ids":[2147483647],"pinned":[],"max_retries":0,"max_trials":1,"move_budget":1,"max_moved_area":"9223372036854775807","before":{"width":5,"height":2,"pages":1,"placements":[{"id":"图标","page":0,"x":1,"y":0,"w":2,"h":1}]}}
  guard read_reclaim_request({ text, at: 0, rows: None, }) is Some(r) else {
    fail("unexpected fallback")
  }
  assert_eq(r.max_moved_area, Some(9223372036854775807L))
  assert_eq(r.page_ids[0], 2147483647)
  let result = reclaim_json(text)
  assert_false(result.contains("\"error\""))
  let extra = text.replace(old="\"keep\"", new="\"note\":{},\"keep\"")
  assert_true(read_reclaim_request({ text: extra, at: 0, rows: None, }) is None)
  assert_eq(reclaim_json(extra), result)
  assert_eq(reclaim_json(text.replace(old="keep", new="k\\u0065ep")), result)
  for bad in ["1.0", "1e0", "1,\"max_trials\":1", "2147483648"] {
    let changed = text.replace(
      old="\"max_trials\":1",
      new="\"max_trials\":" + bad,
    )
    assert_true(reclaim_json(changed).contains("\"error\""))
  }
  assert_true(reclaim_json(text + "{}").contains("\"error\""))
}

///|
test "reclaim fallback rejects malformed UTF-16 tokens before lexing" {
  let low = String::from_array([(0xDC00).unsafe_to_char()])
  for
    input in [
      low,
      "[" + low + "]",
      "{\"keep\":" + low + "}",
      "{\"key\":1" + low + "}",
    ] {
    assert_eq(reclaim_json(input), reclaim_json("{"))
  }
}

///|
test "reclaim wire preserves derived order, quoted Int64 and ID escaping" {
  let id = "搬动🌕\t\u0001\"\\/\r\n"
  let layout : @atlas.Layout = {
    width: 16384,
    height: 16384,
    pages: 5,
    placements: [
      { id, page: 1, x: 1, y: 0, w: 3, h: 2, },
      { id: "stay", page: 4, x: 0, y: 0, w: 4, h: 4, },
      { id: "gone", page: 0, x: 0, y: 0, w: 1, h: 1, },
    ],
  }
  let ids = [2147483647, 19, 1, 0, 93]
  for keep in [[], [id], [id, "stay"]] {
    for limit in [0, 1, 128] {
      let plan = @atlas.reclaim_pages(
        layout,
        ids,
        keep,
        move_budget=1,
        max_trials=limit,
      ).unwrap()
      assert_eq(page_plan_string(plan), @json.to_json(plan).stringify())
      assert_true(plan.saved_bytes > 2147483647L)
    }
  }
}

///|
test "reclaim can return a raw trailing UTF-16 unit after an escaped character" {
  let template =
    #|{"before":{"width":4,"height":6,"pages":1,"placements":[{"page":0,"x":0,"y":0,"w":3,"h":1,"id":"tag"}]},"page_ids":[5],"keep":["tag"]}
  let trailing = String::from_array([(0xDC00).unsafe_to_char()])
  for prefix in ["\\t", "\\\\", "\\\"", "x\\t", "\\u0001"] {
    let request = template.replace_all(old="tag", new=prefix + trailing)
    let response = reclaim_json(request)
    guard @json.parse(response) is Object(fields) &&
      fields.get("layout") is Some(result) else {
      fail("accepted raw code units must survive the wire writer")
    }
    let layout : @atlas.Layout = @json.from_json(result)
    guard read_reclaim_request({ text: request, at: 0, rows: None, }) is Some(r) else {
      fail("unexpected fallback")
    }
    assert_eq(layout.placements[0].id, r.keep[0])
  }
}
