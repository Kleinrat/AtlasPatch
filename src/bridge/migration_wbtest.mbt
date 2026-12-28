///|
fn migration_input() -> String {
  (
    #|{"before":{"width":5,"height":2,"pages":1,"placements":[{"id":"a","page":0,"x":1,"y":0,"w":2,"h":1}]},
    #|"after":{"width":5,"height":2,"pages":1,"placements":[{"id":"b","page":0,"x":0,"y":1,"w":2,"h":1}]},
    #|"before_ids":[2147483647],"after_ids":[31],"before_keys":{"a":"tile"},"target_keys":{"b":"tile"},
    #|"max_staging_bytes":40,"max_step_bytes":5,"allow_copy":true}
  )
}

///|
test "migration JSON has exact byte strings and distinct copy and upload steps" {
  let request = migration_input()
  for cap in ["40", "\"40\"", "9007199254740991", "\"9223372036854775807\""] {
    let value = @json.parse(
      migration_json(request.replace(old=":40,", new=":" + cap + ",")),
    )
    guard value is Object(o) && o.get("steps") is Some(Array(steps)) else {
      fail("missing migration steps")
    }
    assert_eq(steps.length(), 2)
    assert_true(o.get("staging_bytes") is Some(String("40")))
    assert_true(o.get("copy_bytes") is Some(String("8")))
    assert_true(o.get("upload_bytes") is Some(String("0")))
    assert_true(
      steps[1] is Object(s) &&
      s.get("kind") is Some(String("copy")) &&
      s.get("sx") is Some(Number(2.0, ..)) &&
      s.get("x") is Some(Number(1.0, ..)),
    )
  }
  let fallback = @json.parse(
    migration_json(request.replace(old="true", new="false")),
  )
  assert_true(
    fallback is Object(o) &&
    o.get("upload_bytes") is Some(String("8")) &&
    o.get("steps") is Some(Array(steps)) &&
    steps[0] is Object(s) &&
    s.get("kind") is Some(String("upload")),
  )
}

///|
test "migration JSON rejects duplicate fields, rounded fractions, unsafe numbers and overflow" {
  let request = migration_input()
  for
    (old, replacement) in [
      ("[31]", "[31.000000000000000001]"),
      ("[31]", "[2147483648]"),
      ("[31]", "[\"31\"]"),
      ("[31]", "[-1]"),
      ("[31]", "[31,31]"),
      ("[31]", "[]"),
      ("[2147483647]", "[4294967296]"),
      ("\"x\":1", "\"x\":4294967297"),
      ("\"x\":1", "\"x\":1.000000000000000001"),
      ("\"h\":1", "\"h\":1,\"h\":1"),
      ("\"b\":\"tile\"", "\"b\":\"tile\",\"b\":\"other\""),
      ("\"b\":\"tile\"", "\"b\":\"\""),
      ("\"b\":\"tile\"", "\"c\":\"tile\""),
      (":40,", ":39,"),
      (":40,", ":40.000000000000000001,"),
      (":40,", ":9007199254740992,"),
      (":40,", ":\"9223372036854775808\","),
      (":40,", ":\"4e1\","),
      (":40,", ":null,"),
      ("bytes\":5", "bytes\":2147483648"),
      ("bytes\":5", "bytes\":3"),
      ("bytes\":5", "bytes\":5.1"),
      ("true", "null"),
      ("true", "0"),
      ("true", "true,\"allow_copy\":false"),
    ] {
    let bad = request.replace(old~, new=replacement)
    let result = @json.parse(migration_json(bad))
    assert_true(
      result is Object(o) && o.contains("error") && !o.contains("steps"),
    )
  }
}

///|
test "two migration layouts share strict parsing and keep fallback semantics" {
  let input = migration_input()
  let expected = migration_json(input)
  for
    text in [
      input,
      input.replace(old="true", new="false"),
      input.replace(old=":40,", new=":\"000040\","),
      input.replace(old="\"b\":", new="\"\\u0062\":"),
      input.replace(old="\"tile\"", new="\"色\\n🚀\""),
    ] {
    let cursor : GridCursor = { text, at: 0, rows: None, }
    assert_true(read_migration_request(cursor) is Some(_))
    let extended = text.replace(
      old="\"after\":",
      new="\"extension\":{},\"after\":",
    )
    assert_eq(migration_json(text), migration_json(extended))
  }
  assert_eq(
    migration_json(input.replace(old="\"b\":", new="\"\\u0062\":")),
    expected,
  )
  for
    bad in [
      input.replace(old="\"b\":", new="\"\\u0062\":\"tile\",\"b\":"),
      input.replace(old="\"a\":", new="\"a\":\"tile\",\"a\":"),
      input.replace(old="true", new="true0"),
      input.replace(old=":40,", new=":040,"),
      input.replace(old="\"after\":", new="\"after\":{},\"after\":"),
      input + "false",
    ] {
    assert_true(
      @json.parse(migration_json(bad)) is Object(o) && o.contains("error"),
    )
  }
}
