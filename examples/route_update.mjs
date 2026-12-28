// Optional host policy for ONE edit known before materializing the layout.
// Inputs are a valid reclaim_json request and response plus the two key
// maps for migration_json. Use the returned layout for the delta, rendering
// and migration together. Never redirect a step of an existing plan.
export function route(q, r, beforeKeys, targetKeys) {
  const layout = r.layout
  if (r.moves < 1 || r.moves > 12) return layout

  // Only handle unambiguous content and a single replacement. In
  // particular an alias of an old key need not make a page dirty.
  let edit
  for (const p of layout.placements) {
    if (beforeKeys[p.id] === targetKeys[p.id]) continue
    if (edit || !targetKeys[p.id]) return layout
    edit = p
  }
  if (!edit || r.moved.includes(edit.id)) return layout
  const old = new Map(), keys = new Set()
  const pages = new Set(r.page_ids)
  const kept = new Set(q.keep)
  for (const p of q.before.placements) {
    if (!kept.has(p.id) && pages.has(q.page_ids[p.page])) return layout
    const k = beforeKeys[p.id]
    if (!k || keys.has(k) || k === targetKeys[edit.id]) return layout
    old.set(p.id, p)
    keys.add(k)
  }

  // All movers must come from one retired page into one otherwise
  // unchanged page. Moving this row onto the already edited page then
  // frees exactly one shadow. Preserve old relative x offsets.
  const moved = new Set(r.moved)
  const row = layout.placements.filter(p => moved.has(p.id))
  const first = row[0], source = old.get(first.id).page
  if (pages.has(q.page_ids[source]) || first.page === edit.page) return layout
  let y = 0
  for (const p of layout.placements) {
    if (p.page === edit.page) y = Math.max(y, p.y + p.h)
  }
  if (y + first.h > layout.height) return layout
  for (const p of row) {
    const prev = old.get(p.id)
    if (prev.page !== source || p.page !== first.page ||
        p.y !== first.y || p.h !== first.h) return layout
    // A coordinate match can affect dense page assignment and the
    // invalidation list, even if the physical page has changed.
    if (source < layout.pages && prev.x === p.x &&
        (prev.y === y || prev.y === p.y)) return layout
  }
  return {
    ...layout,
    placements: layout.placements.map(p =>
      moved.has(p.id) ? { ...p, page: edit.page, y } : p)
  }
}
