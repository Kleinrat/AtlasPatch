///|
test "consumer can request a content permutation and retain a fixed sprite" {
  let before = @atlas.pack(12,4,[
    {id:"a", w:4,h:4}, {id:"b",w:4,h:4},{id:"c",w:4,h:4}
  ],None).unwrap()
  let alternatives = @atlas.update_variants(
    before,before,
    before_keys={"a":"red","b":"blue"},
    target_keys={"a":"blue","b":"red"},
    extra_moves=2
  ).unwrap()
  assert_eq(alternatives.length(),1)
  let swap = alternatives[0]
  assert_eq(swap.moved_area,32L)
  let delta = @atlas.diff_layout(before,swap.layout).unwrap()
  assert_eq(delta.moved,["a","b"])
}
