///|
fn demo(assets : Map[String, Bytes]) -> Json {
  let repo = fill(assets)
  let ids = @host.multi_page_get_page_ids(repo)
  let initial = @adapter.capture(repo, ids, assets).unwrap()
  check(@host.multi_page_clear_dirty_flags(repo) == 4, "initial dirty pages")
  let view = @adapter.View::new(initial).unwrap()
  let cache = @tiles.TileCache::new(view)
  let frames = [check_frame(view, cache, assets, 64)]
  let removed = view.lookup(name(1)).unwrap()
  let kept = filter(repo, assets, [1, 1, 15, 15])
  let filtered = @adapter.capture(repo, ids, kept).unwrap()
  check(@host.multi_page_clear_dirty_flags(repo) == 4, "deletion dirty pages")
  let edit = view.update(0L, filtered, max_bytes=512).unwrap()
  check(view.resolve(removed) is None, "removed handle survived")
  check(cache.get(removed.id) is None, "removed image was drawn")
  frames.push(check_frame(view, cache, kept, 0))
  check(
    cache.refresh(["sea-A", "sea-A", removed.id]) is Err(_),
    "missing sprite",
  )
  check(cache.get("sun-A") is Some(_), "partial display list leaked")
  let retained = kept.keys().collect()
  // Replay budget one from a separate copy of the same baseline.
  let (limit, intermediate) = filtered
    .reclaim(retained, move_budget=1, pinned=["sea-A"])
    .unwrap()
  let branch = @adapter.View::new(filtered).unwrap()
  let partial = branch.update(0L, intermediate, max_bytes=512).unwrap()
  check(limit.moves == 1 && limit.layout.pages == 3, "one-move preview")
  let (plan, target) = filtered
    .reclaim(retained, move_budget=2, pinned=["sea-A"])
    .unwrap()
  check(
    plan.moves == 2 && plan.page_ids == [102, 103],
    "wrong physical page choice",
  )
  let delta = @ap.page_delta(initial.layout(), ids, plan.layout, plan.page_ids).unwrap()
  let rebuilt = @ap.replay_pages(initial.layout(), ids, delta).unwrap()
  check(
    delta.moves.length() == 2 &&
    @ap.diff_placements(rebuilt, plan.layout).unwrap().is_empty(),
    "metadata replay differs from physical plan",
  )
  let handles = retained.map(id => view.lookup(id).unwrap())
  let old_pixels = filtered.pages()
  let revision = view.revision()
  check(
    view.update(revision, target, max_staging_bytes=8191L) is Err(_),
    "staging overflow",
  )
  let canceled = view
    .update(revision, target, max_bytes=512, max_calls=2, proceed=_ => false)
    .unwrap()
  check(!canceled.committed && canceled.frames == 1, "cancel")
  check(
    view.revision() == revision && view.visible().unwrap().pages() == old_pixels,
    "lost active view",
  )
  frames.push(check_frame(view, cache, kept, 0))
  let migrated = view
    .update(revision, target, max_bytes=512, max_calls=2, proceed=frame => {
      check(frame.bytes <= 512L && frame.steps().length() <= 2, "frame budget")
      check(
        view.visible().unwrap().pages() == old_pixels,
        "partial version leaked",
      )
      check(handles.all(h => view.resolve(h) is Some(_)), "stale before commit")
      true
    })
    .unwrap()
  check(view.update(revision, target) is Err(_), "old base revision")
  check(
    migrated.copy_bytes == 8192L && migrated.upload_bytes == 0L,
    "migration payload",
  )
  check(cache.get("sun-A") is None, "moved image was drawn")
  frames.push(check_frame(view, cache, kept, 2))
  let published = view.visible().unwrap()
  let stable = handles.filter(h => view.resolve(h) is Some(_))
  check(stable.length() == 30, "handle retention")
  for p in published.layout().placements {
    let old = handles.iter().find_first(h => h.id == p.id).unwrap()
    let changed = old.page_id != published.ids()[p.page] ||
      old.x != p.x ||
      old.y != p.y
    check(changed == plan.moved.contains(p.id), "movement report")
    check(
      if changed {
        view.resolve(old) is None
      } else {
        view.resolve(old) == Some(p.page)
      },
      "stale handle",
    )
    let source = @host.multi_page_get_draw_source(
      repo,
      @host.new_asset_key(p.id),
    ).unwrap()
    check(
      source.page_image_id == old.page_id &&
      source.region.x == old.x &&
      source.region.y == old.y,
      "upstream region was modified",
    )
  }
  let same = view.update(view.revision(), target).unwrap()
  check(same.calls == 0 && same.staging_bytes == 0L, "repeat")
  frames.push(check_frame(view, cache, kept, 0))
  let incorrect = kept.copy()
  incorrect["sea-A"] = kept["sea-B"]
  check(
    @adapter.capture(repo, ids, incorrect, previous=filtered) is Err(_),
    "stale content",
  )
  incorrect.remove("sea-A")
  incorrect["unknown"] = kept["sea-A"]
  check(
    @adapter.capture(repo, ids, incorrect, previous=filtered) is Err(_),
    "unknown ID",
  )
  check(
    @adapter.capture(repo, [100, 101, 103, 102], kept, previous=filtered)
    is Err(_),
    "wrong page order",
  )
  check(
    @adapter.capture(repo, [100, 101, 102, 102], kept, previous=filtered)
    is Err(_),
    "duplicate page",
  )
  check(
    @adapter.capture(repo, ids, kept) is Err(_),
    "accepted missing clean pages",
  )

  // Upstream updates only one page. Supply the last *host* snapshot for
  // clean bindings, not the renderer's smaller two-page table.
  let selected = "sea-A"
  let prior = view.lookup(selected).unwrap()
  let src = kept[selected]
  kept[selected] = Bytes::makei(src.length(), j => {
    if j % 4 == 0 && src[j + 3] > 0 {
      255
    } else {
      src[j]
    }
  })
  ignore(
    @host.multi_page_update_image_spec(
      repo,
      @host.new_asset_key(selected),
      spec(kept[selected]),
    ).unwrap(),
  )
  let dirty = @host.multi_page_list_dirty_bindings(repo)
  check(dirty.length() == 1 && dirty[0].image_id == 102, "single page edit")
  let latest = @adapter.capture(repo, ids, kept, previous=filtered).unwrap()
  check(@host.multi_page_clear_dirty_flags(repo) == 1, "single dirty flag")
  let (address, repainted) = view
    .plan_grid(view.revision(), latest, cell_width=8, cell_height=8, pinned=[
      selected,
    ])
    .unwrap()
  check(
    address.moves == 0 && address.logical_changes == 0,
    "host relocation leaked into the renderer",
  )
  let repaint = view.update(view.revision(), repainted, max_bytes=512).unwrap()
  check(
    view.resolve(prior) is None && repaint.upload_bytes == 256L,
    "repaint did not invalidate",
  )
  check(cache.get(selected) is None, "repainted image was drawn")
  frames.push(check_frame(view, cache, kept, 1))
  let active = view.lookup(selected).unwrap()
  let interrupted = view.update(view.revision(), initial, max_bytes=512, proceed=_ => {
    view.device_lost()
    true
  })
  check(interrupted is Err(_), "in-flight ticket survived device loss")
  check(view.visible() is None && view.resolve(active) is None, "lost device")
  check(
    view.plan_grid(view.revision(), latest, cell_width=8, cell_height=8)
    is Err(_),
    "planned against lost textures",
  )
  check(
    cache.get(selected) is None && cache.refresh([selected]) is Err(_),
    "lost image visible",
  )
  let restore = view.restore(max_bytes=512).unwrap()
  check(
    view.resolve(active) is Some(_) && restore.upload_bytes == 8192L,
    "restore",
  )
  check(
    filtered.pages() == old_pixels && initial.pages() != old_pixels,
    "mutated host snapshot",
  )
  frames.push(check_frame(view, cache, kept, 0))
  let restored = view.visible().unwrap()
  let before_growth = view.revision()
  check(
    view.plan_grid(revision, latest, cell_width=8, cell_height=8) is Err(_),
    "accepted stale visible version",
  )
  let (growth, all) = view
    .plan_grid(before_growth, initial, cell_width=8, cell_height=8, fresh_ids=[
      104, 105,
    ])
    .unwrap()
  check(
    growth.moves == 0 &&
    growth.logical_changes == 0 &&
    growth.added.length() == 32,
    "unexpected relocation on growth",
  )
  let stopped = view
    .update(before_growth, all, max_bytes=512, proceed=_ => false)
    .unwrap()
  check(
    !stopped.committed &&
    before_growth == view.revision() &&
    view.visible().unwrap().pages() == restored.pages(),
    "cancelled growth changed the visible version",
  )
  let grown = view.update(before_growth, all, max_bytes=512).unwrap()
  check(
    grown.committed && view.visible().unwrap().ids() == [102, 103, 104, 105],
    "wrong page table on growth",
  )
  frames.push(check_frame(view, cache, assets, 33))
  let rect = dirty[0].dirty_rect.unwrap()
  {
    "renderer": @json.to_json(frames),
    "initial": picture(initial),
    "filtered": picture(filtered),
    "one": picture(branch.visible().unwrap()),
    "compact": picture(published),
    "restored": picture(restored),
    "regrown": picture(view.visible().unwrap()),
    "grow": @json.to_json(grown),
    "moved": @json.to_json(plan.moved),
    "delta": @json.to_json(delta),
    "invalidated": plan.logical_changes,
    "handles_retained": stable.length(),
    "selected": selected,
    "dirty_page": dirty[0].image_id,
    "dirty_rect": [rect.x, rect.y, rect.width, rect.height],
    "filter": @json.to_json(edit),
    "one_move": @json.to_json(partial),
    "cancel": @json.to_json(canceled),
    "migrate": @json.to_json(migrated),
    "repeat": @json.to_json(same),
    "repaint": @json.to_json(repaint),
    "restore": @json.to_json(restore),
  }
}

///|
fn main {
  let cache = @gfx.GlyphCache::new(@gfx.DemoFace::new(), width=128, height=128)
  let assets = Map([])
  for i in 0..<64 {
    assets[name(i)] = raster(cache, i)
  }
  check(cache.hits() == 32 && cache.misses() == 32, "unexpected glyph cache")
  let out : Json = {
    "hits": cache.hits(),
    "misses": cache.misses(),
    "demo": demo(assets),
    "sparse": sparse_roundtrip(assets),
    "sweep": @json.to_json(sweep(assets)),
  }
  println(out.stringify())
}
