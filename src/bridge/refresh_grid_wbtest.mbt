///|
test "grid rejects lossy numeric tokens before decoding" {
  let input =
    #|{"before":{"width":2,"height":1,"pages":0,"placements":[]},"desired":["a","b"],"page_ids":[],"fresh_ids":[7],"cell_width":1,"cell_height":1,"max_moved_area":"9223372036854775807"}
  let parsed = @json.parse(refresh_grid_json(input))
  guard parsed is Object(v) && v.get("moves") is Some(Number(0, repr=_)) else {
    fail("valid grid input rejected")
  }
  for
    replacement in [
      "1.0", "1.0000000000000000001", "1e0", "-0", "null", "2147483648", "true",
    ] {
    let wrong = input.replace(old="[7]", new="[" + replacement + "]")
    let value = @json.parse(refresh_grid_json(wrong))
    guard value is Object(obj) && obj.contains("error") else {
      fail("accepted invalid page ID")
    }
  }
  for
    field in [
      "\"move_budget\":0.000000000001", "\"pinned\":null", "\"fresh_ids\":[1]", "\"desired\":[]",
      "\"move_budget\":2147483648",
    ] {
    let wrong = input.replace(
      old="\"page_ids\":[]",
      new=field + ",\"page_ids\":[]",
    )
    let value = @json.parse(refresh_grid_json(wrong))
    guard value is Object(obj) && obj.contains("error") else {
      fail("accepted invalid grid input")
    }
  }
}

///|
test "grid wire output agrees with derived JSON for reordered moves and escapes" {
  let before : @atlas.Layout = {
    width: 3,
    height: 1,
    pages: 2,
    placements: [
      { id: "a", page: 0, x: 0, y: 0, w: 1, h: 1, },
      { id: "retired\n", page: 0, x: 2, y: 0, w: 1, h: 1, },
      { id: "移\t动🌕", page: 1, x: 0, y: 0, w: 1, h: 1, },
    ],
  }
  let ids = [2147483647, 0]
  for
    desired in [
      [],
      ["a", "移\t动🌕", "new\"\\/\u0001"],
      ["a", "b", "c", "d"],
    ] {
    let result = @atlas.refresh_grid(
      before,
      ids,
      desired,
      cell_width=1,
      cell_height=1,
      move_budget=3,
    ).unwrap()
    assert_eq(grid_refresh_string(result), @json.to_json(result).stringify())
  }
}

///|
test "a trailing surrogate outside an ID must not panic the JSON lexer" {
  let low = String::from_array([(0xDC00).unsafe_to_char()])
  let bad = refresh_grid_json("{")
  for
    input in [
      low,
      "[" + low + "]",
      "{\"before\":" + low + "}",
      "{\"a\":1" + low + "}",
    ] {
    assert_eq(refresh_grid_json(input), bad)
  }
  let quoted = "\"a\\\"" + low + "\""
  assert_eq(refresh_grid_json(quoted), refresh_grid_json("\"a\""))
  let request =
    #|{"before":{"width":1,"height":1,"pages":0,"placements":[]},"desired":["x"],"cell_width":1,"cell_height":1,"page_ids":[],"fresh_ids":[0]}
  let raw = request.replace(old="\"x\"", new=quoted)
  let result = @json.parse(refresh_grid_json(raw))
  guard result is Object(fields) && fields.contains("layout") else {
    fail("the standard decoder accepts raw code units within strings")
  }
}

///|
test "grid scanner consumes objects, respects field order and decodes escaped keys once" {
  let text =
    #| { "page_ids":[2147483647,0], "desired":["星🌕","b"],
    #| "before":{"placements":[{"id":"星🌕","x":0,"h":1,"page":0,"y":0,"w":1},
    #| {"\u0069d":"\u0062","page":1,"x":0,"y":0,"w":1,"h":1}],
    #| "height":1,"width":2,"pages":2},"cell_height":1,"cell_width":1,
    #| "move_budget":1, "pinned":["b"],"fresh_ids":[],"max_moved_area":"9223372036854775807" }
  let c : GridCursor = { text, at: 0, rows: None, }
  guard fast_grid_request(c) is Some(v) else { fail("unexpected fallback") }
  assert_eq(c.at, text.length())
  assert_eq(v.max_moved_area, Some(9223372036854775807L))
  assert_eq(v.page_ids, [2147483647, 0])
  assert_eq(v.before.placements[1].id, "b")
  assert_eq(
    @json.to_json(v.before.placements).stringify(),
    @json.to_json(decode_grid_request(text).before.placements).stringify(),
  )
  let duplicate = text.replace(old="\"w\":1", new="\"w\":1,\"\\u0077\":1")
  assert_eq(refresh_grid_json(duplicate), refresh_grid_json("{"))
}

///|
test "late grid fallback retains complete rows only and still rejects duplicate fields" {
  let base =
    #|{"before":{"width":3,"height":1,"pages":1,"placements":[{"id":"a","page":0,"x":0,"y":0,"w":1,"h":1},{"id":"b","page":0,"x":1,"y":0,"w":1,"h":1},{"id":"c","page":0,"x":2,"y":0,"w":1,"h":1}]},"page_ids":[3],"desired":["a","b","c"],"cell_width":1,"cell_height":1}
  let expected = refresh_grid_json(base)
  let extra = base.replace(
    old="\"id\":\"b\"",
    new="\"extra\":[{},[]],\"id\":\"b\"",
  )
  let c : GridCursor = { text: extra, at: 0, rows: None, }
  guard fast_grid_request(c) is None && c.rows is Some((_, _, saved)) else {
    fail("missing checked prefix")
  }
  assert_eq(saved.length(), 1)
  assert_eq(
    @json.to_json(c.fallback().before.placements).stringify(),
    @json.to_json(decode_grid_request(extra).before.placements).stringify(),
  )
  assert_eq(refresh_grid_json(extra), expected)
  let metadata = base.replace(
    old="\"desired\":",
    new="\"metadata\":null,\"desired\":",
  )
  assert_eq(refresh_grid_json(metadata), expected)
  let bad = refresh_grid_json("{")
  for
    wrong in [
      base.replace(old="}]}", new="},]}"),
      base.replace(old="},{", new="}{"),
      base.replace(old="},{", new="},,{"),
      base.replace(old="}]}", new="}],\"placements\":[]}"),
      extra.replace(old="\"id\":\"b\"", new="\"id\":\"b\",\"id\":\"b\""),
      metadata.replace(old="\"desired\":", new="\"desired\":[],\"desired\":"),
      base + "!",
    ] {
    assert_eq(refresh_grid_json(wrong), bad)
  }
}

///|
test "grid output escapes every ASCII code unit as the reference encoder does" {
  for i in 0..<128 {
    let id = "星🌕" + String::from_array([i.unsafe_to_char()]) + "/s"
    let buf = StringBuilder()
    write_string_array(buf, [id])
    assert_eq(buf.to_string(), @json.to_json([id]).stringify())
  }
}
