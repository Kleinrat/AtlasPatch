///|
test "two 32-bit words agree with 64-bit sums across the carry boundary" {
  let steps = [1, 2, 3, 27, 30, 31, 32, 33, 61, 62, 63, 64, 65, 96]
  for used in 0..<(1 << steps.length()) {
    let words = cover_sums(steps, used)
    let mut sums = 1UL
    for j, step in steps {
      if (used & (1 << j)) == 0 && step < 64 {
        sums = sums | (sums << step)
      }
    }
    for bit in 0..<=65 {
      assert_eq(
        cover_span(bit * 3, 3, words),
        bit >= 64 || ((sums >> bit) & 1UL) != 0UL,
      )
      assert_false(cover_span(bit * 3 + 1, 3, words))
    }
  }
}
