///|
/// Recreate every nonempty four-page filter of the form [a,b,16-a,16-b].
/// Replay each budget from the very same immutable four-page snapshot.
fn sweep(assets : Map[String, Bytes]) -> Array[Array[Int32]] {
  let rows = []
  for a in 1..<=15 {
    for b in 1..<=15 {
      let repo = fill(assets)
      let kept = filter(repo, assets, [a, b, 16 - a, 16 - b])
      let ids = @host.multi_page_get_page_ids(repo)
      let filtered = @adapter.capture(repo, ids, kept).unwrap()
      let before = filtered.layout()
      let sprites : Array[@ap.Sprite] = before.placements.map(p => {
        id: p.id,
        w: p.w,
        h: p.h,
      })
      let names = kept.keys().collect()
      for
        budget in [
          0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 15, 16, 17, 20, 24, 28, 30, 32,
        ] {
        let fixed = @ap.pack_with_report(
          32,
          32,
          sprites,
          Some(before),
          move_budget=budget,
        ).unwrap()
        let (free, after) = filtered.reclaim(names, move_budget=budget).unwrap()
        let delta = @ap.page_delta(before, ids, free.layout, free.page_ids).unwrap()
        let replay = @ap.replay_pages(before, ids, delta).unwrap()
        check(
          @ap.diff_placements(replay, free.layout).unwrap().is_empty() &&
          delta.moves.length() == free.moves,
          "sweep: metadata mismatch",
        )
        let view = @adapter.View::new(filtered).unwrap()
        let transfer = view
          .update(0L, after, max_bytes=512, max_calls=2)
          .unwrap()
        check(
          transfer.committed && transfer.upload_bytes == 0L,
          "sweep: unexpected transfer",
        )
        check(free.optimal && free.moves <= budget, "sweep: invalid proof")
        let mut actual = 0
        for p in free.layout.placements {
          let src = @host.multi_page_get_region(repo, @host.new_asset_key(p.id)).unwrap()
          if src.atlas_id != free.page_ids[p.page] ||
            src.x != p.x ||
            src.y != p.y {
            actual += 1
          }
        }
        check(actual == free.moves, "sweep: movement mismatch")
        rows.push([
          a,
          b,
          budget,
          fixed.layout.pages,
          fixed.anchor_moves,
          free.layout.pages,
          actual,
          free.logical_changes,
          transfer.copy_bytes.to_int(),
        ])
      }
    }
  }
  rows
}
