///|
test "decimal token scan preserves raw integer rules" {
  for token in ["0", "01", "9007199254740991", "9223372036854775807"] {
    assert_true(decimal_token(token))
  }
  for token in ["", "０", "٣", "+1", "-0", "1e0", "0.0", "5 ", "1🌐", "4\n"] {
    assert_false(decimal_token(token))
  }
}
