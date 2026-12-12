///|
test "exact bytes at the JavaScript boundary and no feasible layout" {
  // The cheaper transfer differs by one byte beyond JavaScript's safe integer.
  let req =
    #|{"strategy":"traffic","candidates":[{"id":"a","pages":1,"anchor_moves":0,"moved_area":0,"transfer_bytes":"9007199254740993"},{"id":"b","pages":1,"anchor_moves":0,"moved_area":"0","transfer_bytes":"9007199254740992"}]}
  let ok = @json.parse(decision_json(req))
  assert_true(
    ok is Object(fields) && fields.get("selected") is Some(String("b")),
  )
  let empty = @json.parse(
    decision_json(
      (
        #|{"strategy":"traffic","candidates":[]}
      ),
    ),
  )
  assert_true(empty is Object(fields) && fields.get("selected") is Some(Null))
  for
    cost in ["9007199254740992", "0.5", "-1", "true", "\"9223372036854775808\""] {
    let bad = decision_json(
      "{\"strategy\":\"stable\",\"candidates\":[{\"id\":\"a\",\"pages\":1,\"anchor_moves\":0,\"moved_area\":0,\"transfer_bytes\":" +
      cost +
      "}]}",
    )
    assert_true(@json.parse(bad) is Object(fields) && fields.contains("error"))
  }
}
