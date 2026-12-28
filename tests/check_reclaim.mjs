import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

const engine = process.argv[2] ?? "./cli/engine.mjs"
const {reclaim_json, page_delta_json, replay_pages_json} = await import(pathToFileURL(engine).href)
const report = {
  engine_sha256: createHash("sha256").update(readFileSync(engine)).digest("hex"),
  node: process.version, seed: 0x081a71a5, fixed: 0, systematic: 0, mixed: 0,
  oracle: 0, numbering: 0, pin: 0, sparse: 0, limited: 0, deleted: 0,
  certificate: {}, approaches: {}, honest_gaps: 0, uncertified_matches: 0,
  extra_mixed:0, large_tables:0, cycle_checks:0, default_gaps:0, unbounded_gaps:0,
  stress:0, recipes:0
}
let seed = report.seed
function rnd(n) {
  seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
  return Math.floor(seed * n / 4294967296)
}
function shuffle(a) {
  for (let i=a.length-1;i>0;i--) {
    const j=rnd(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
const area = p=>p.w*p.h
const less = (a,b)=>a[0] < b[0] || a[0]===b[0] && (a[1]<b[1] || a[1]===b[1] && a[2]<b[2])
const collision = (a,b)=>a.page===b.page && a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h
const eq = (p,q)=>p.x===q.x && p.y===q.y && p.page===q.page
const eachold = r=>r.before.placements.filter(p=>r.keep.includes(p.id))
function bits(p,W) {
  let bitmap = 0
  for(let y=p.y;y<p.y+p.h;y++) bitmap |= ((1 << p.w) - 1) << (p.x + y*W)
  return bitmap
}

// Direct position search. No page cuts, grid model, solver bounds, release
// masks or relative-position search. Even originally empty pages are legal.
function optimum(r) {
  const {width:W,height:H,pages:N} = r.before
  assert(W*H<=30)
  const live = eachold(r)
  const pinned = new Set(r.pinned)
  live.sort((a,b)=>Number(pinned.has(b.id))-Number(pinned.has(a.id)) || area(b)-area(a))
  let best = [new Set(live.map(p=>p.page)).size,0,0]
  const occupied = Array(N).fill(0)
  const options = live.map(p=>{
    const out = [[p.page,bits(p,W),0]]
    if (!pinned.has(p.id)) for(let page=0;page<N;page++)
      for(let y=0;y+p.h<=H;y++) for(let x=0;x+p.w<=W;x++) {
        if(!eq(p,{page,x,y})) out.push([page,bits({...p,x,y},W),1])
      }
    return out
  })
  function place(i,used,moved,sum) {
    if(!less([used,moved,sum],best)) return
    if(i===live.length) { best=[used,moved,sum]; return }
    for(const [page,rect,move] of options[i]) {
      const next = sum + move*area(live[i])
      if(moved+move > r.move_budget || next > Number(r.max_moved_area)) break
      if(occupied[page] & rect) continue
      const count = used + Number(!occupied[page])
      if(count>best[0]) continue
      occupied[page] |= rect
      place(i+1,count,moved+move,next)
      occupied[page] ^= rect
    }
  }
  place(0,0,0,0)
  return best
}

function verify(req,type,oracle=true) {
  let result,truth
  try {
    const {before,page_ids:table,pinned,keep,move_budget,max_moved_area} = req
    result=JSON.parse(reclaim_json(JSON.stringify(req)))
    assert(!result.error, String(result.error))
    const {layout,page_ids,retired_ids,optimal,proof,strategy}=result
    const {width:W,height:H,pages:N,placements}=layout
    assert.equal(W,before.width)
    assert.equal(H,before.height)
    assert.equal(page_ids.length,N)
    assert.equal(new Set(placements.map(p=>p.page)).size,N)
    assert.deepEqual(page_ids.concat(retired_ids).sort((a,b)=>a-b),[...table].sort((a,b)=>a-b))
    const initial=new Map(before.placements.map(p=>[p.id,p]))
    assert.deepEqual(placements.map(p=>p.id).sort(),[...keep].sort())
    const moved=[],invalid=[],shadow=new Set()
    let sum=0
    const priorPages=page_ids.map(id=>table.indexOf(id))
    const members=new Set(priorPages)
    for(const p of before.placements) if(!keep.includes(p.id)&&members.has(p.page)) shadow.add(p.page)
    for(let i=0;i<placements.length;i++) {
      const p=placements[i],q=initial.get(p.id)
      assert(p.page>=0 && p.page<N && p.x>=0 && p.y>=0 && p.x+p.w<=W && p.y+p.h<=H)
      assert.equal(p.w,q.w)
      assert.equal(p.h,q.h)
      for(let j=0;j<i;j++) assert(!collision(placements[j],p))
      if(!eq(q,p)) invalid.push(p.id)
      const page=priorPages[p.page]
      if(!eq(q,{...p,page})) {
        moved.push(p.id)
        sum+=area(p)
        assert(!pinned.includes(p.id))
        shadow.add(page)
        if(members.has(q.page)) shadow.add(q.page)
      }
    }
    assert.deepEqual(result.moved.slice().sort(),moved.sort())
    assert.deepEqual(result.invalidated.slice().sort(),invalid.sort())
    assert.equal(result.moves,moved.length)
    assert.equal(result.logical_changes,invalid.length)
    assert.equal(result.moved_area,String(sum))
    assert(moved.length<=move_budget && sum<=Number(max_moved_area))
    assert.equal(result.staging_upper_bytes,String(shadow.size*W*H*4))
    assert.equal(result.saved_bytes,String(retired_ids.length*W*H*4))
    // All large fixtures below have small independent assignment components.
    assert.equal(result.exact_numbering,true)
    assert.equal(optimal,proof!=="none")
    assert(result.trials<=(req.max_trials??128))
    assert(result.retries <= (req.max_retries ?? 8192))
    if (!oracle || report.oracle % 5 === 0) {
      const delta = JSON.parse(page_delta_json(JSON.stringify({
        before, before_ids: table, after: layout, after_ids: page_ids,
      })))
      assert.deepEqual(delta.page_ids, page_ids)
      assert.equal(delta.moves.length, moved.length)
      assert.equal(delta.removed.reduce((n, row) => n + row[1], 0), before.placements.length - keep.length)
      const replay = JSON.parse(replay_pages_json(JSON.stringify({
        before: {...before, placements: [...before.placements].reverse()}, before_ids: table, delta,
      })))
      assert.deepEqual(replay, layout)
      report.recipes++
    }
    if(N<=7) {
      // Independently enumerate every assignment of retained physical
      // pages to logical indices, including page-stability tie breaks.
      const mapping=Array(N).fill(-1)
      let best=Infinity
      function score() {
        let changed=0
        for(const p of placements) if(!eq(initial.get(p.id),{...p,page:mapping[p.page]})) changed++
        return changed*(N+1)+mapping.filter((to,i)=>to!==priorPages[i]).length
      }
      function assign(row,mask) {
        if(row===N) { best=Math.min(best,score()); return }
        for(let j=0;j<N;j++) if(!(mask & (1<<j))) {
          mapping[row]=j
          assign(row+1,mask|(1<<j))
        }
      }
      assign(0,0)
      for(let j=0;j<N;j++) mapping[j]=j
      assert.equal(score(),best)
      report.numbering++
    } else if(N<=104) {
      // A better assignment differs by cycles. Negative diagonals in
      // all-pairs shortest paths expose any strictly improving cycle.
      const cost = priorPages.map((old,i)=>Array.from({length:N},(_,j)=>{
        const losses = placements.filter(p=>p.page===i && !eq(initial.get(p.id),{...p,page:j})).length
        return (N+1)*losses + Number(j!==old)
      }))
      const diff = cost.map((row,i)=>row.map(x=>x-row[i]))
      for(let k=0;k<N;k++) for(let i=0;i<N;i++) for(let j=0;j<N;j++)
        diff[i][j]=Math.min(diff[i][j],diff[i][k]+diff[k][j])
      assert(diff.every((row,i)=>row[i]===0))
      report.cycle_checks++
    }
    if (oracle) {
      truth=optimum(req)
      const actual=[N,moved.length,sum]
      assert(result.page_lower_bound<=truth[0])
      assert(!less(actual,truth))
      if(optimal) assert.deepEqual(actual,truth)
      else if(less(truth,actual)) {
        report.honest_gaps++
        if(req.max_trials===undefined) {
          report.default_gaps++
          if(!report.first_default_gap) report.first_default_gap={req,truth,result}
        }
        if(!result.limit_hit) report.unbounded_gaps++
      }
      else report.uncertified_matches++
      report.oracle++
    }
    if(pinned.length) report.pin++
    if(new Set(eachold(req).map(p=>p.page)).size<before.pages) report.sparse++
    if(result.limit_hit) report.limited++
    if(keep.length<before.placements.length) report.deleted++
    report.certificate[proof]=(report.certificate[proof]??0)+1
    report.approaches[strategy]=(report.approaches[strategy]??0)+1
    report[type]++
  } catch(e) {
    console.error(JSON.stringify({req,result,truth,report}))
    throw e
  }
}

function input(width,height,pages,placements) {
  const page_ids=shuffle(Array.from({length:pages},(_,i)=>i===0?2147483647:(i-1)*173))
  return {before:{width,height,pages,placements},page_ids,keep:placements.map(p=>p.id),
    pinned:[],move_budget:placements.length,max_moved_area:String(width*height*pages)}
}

// All triples of disjoint, axis-aligned, positive integer rectangles on
// two 2x2 pages, with every pin mask and three budget profiles.
const universe=[]
for(let page=0;page<2;page++) for(let h=1;h<=2;h++) for(let w=1;w<=2;w++)
  for(let y=0;y+h<=2;y++) for(let x=0;x+w<=2;x++) universe.push({x,y,w,h,page})
for(let i=0;i<universe.length;i++) for(let j=i+1;j<universe.length;j++)
  for(let k=j+1;k<universe.length;k++) {
    const t=[universe[i],universe[j],universe[k]]
    if(collision(t[0],t[1])||collision(t[0],t[2])||collision(t[1],t[2])) continue
    const base=input(2,2,2,t.map((p,i)=>({...p,id:String(i)})))
    for(let mask=0;mask<8;mask++) for(const [move_budget,max_moved_area] of [[3,8],[1,2],[2,1]]) {
      verify({...base, move_budget, max_moved_area, pinned:base.keep.filter((_,i)=>mask&(1<<i))},"systematic")
    }
  }

for(let t=0;t<Number(process.argv[3]??5000);t++) {
  const W=2+rnd(3), H=2+rnd(3), N=2+rnd(4), n=2+rnd(5)
  const items=[]
  for(let attempt=0;attempt<60 && items.length<n;attempt++) {
    const page=rnd(N),w=1+rnd(W),h=1+rnd(H)
    const item={id:"r"+items.length,page,x:rnd(W-w+1),y:rnd(H-h+1),w,h}
    if(!items.some(q=>collision(item,q))) items.push(item)
  }
  const r=input(W,H,N,shuffle(items))
  if(t%3===0) r.keep=shuffle(r.keep.filter(()=>rnd(5)!==0))
  if(t%4!==1) r.pinned=r.keep.filter(()=>rnd(4)===0)
  if(t%4!==0) r.move_budget=rnd(n+1)
  if(t%5!==0) r.max_moved_area=String(rnd(W*H+1))
  if(t%17===0) r.max_trials=t%3
  verify(r,"mixed")
}
for(const n of [0,1,63,64,65,66,100]) {
  const r=input(16384,16384,n+4,Array.from({length:n},(_,i)=>({
    id:"f"+i,page:i+4,x:0,y:0,w:16384,h:16384
  })))
  r.pinned=r.keep.slice(0,2)
  verify(r,"fixed",false)
}
const sparse=input(16384,16384,65536,[
  {id:"first",page:65535,x:0,y:0,w:9000,h:1024},
  {id:"second",page:41442,x:100,y:100,w:103,h:203},
  {id:"third",page:2,x:0,y:0,w:1,h:1}
])
sparse.pinned=["first"]
verify(sparse,"fixed",false)

// Include ten to twelve sprites with pinned anchors and limited budgets.
for(let t=0;t<1500;t++) {
  const N=3+rnd(2), W=3,H=3, n=7+rnd(6)
  const filled=Array(N).fill(0)
  const items=[]
  for(let i=0;i<200 && items.length<n;i++) {
    const page=rnd(N)
    const w=i<2 ? 2 : 1, h=i===1 ? 2 : 1
    const p={id:"T"+items.length,page,w,h,x:rnd(W-w+1),y:rnd(H-h+1)}
    if(bits(p,W)&filled[page]) continue
    filled[page]|=bits(p,W)
    items.push(p)
  }
  const r=input(W,H,N,shuffle(items))
  r.pinned=r.keep.filter(()=>rnd(5)===0)
  r.move_budget=1+rnd(3)
  r.max_moved_area=1+rnd(5)
  verify(r,"extra_mixed")
}

// Drive nontrivial numbering choices on both sides of the dense matrix limit.
for(const N of [11,21,36,63,64,65,66,99]) for(let trial=0;trial<5;trial++){
  const items=[]
  for(let page=0;page<N;page++) {
    const count=page<trial?1:3
    for(let i=0;i<count;i++) items.push({id:"p"+page+"s"+i,page,x:(i+page)%4,y:0,w:1,h:1})
  }
  const r=input(4,1,N,shuffle(items))
  r.move_budget=trial
  verify(r,"large_tables",false)
}
for(let t=0;t<Number(process.argv[4]??0);t++) {
  const N=3+rnd(2), W=4,H=4,n=10+rnd(3)
  const filled=Array(N).fill(0)
  const items=[]
  for(let i=0;i<200 && items.length<n;i++) {
    const page=rnd(N)
    const w=i<6 ? 1+rnd(3) : 1, h=i<6 ? 1+rnd(3) : 1
    const p={id:"H"+items.length,page,w,h,x:rnd(W-w+1),y:rnd(H-h+1)}
    if(bits(p,W)&filled[page]) continue
    filled[page]|=bits(p,W)
    items.push(p)
  }
  const r=input(W,H,N,shuffle(items))
  const victim=rnd(N)
  r.pinned=items.filter(p=>p.page!==victim && rnd(3)===0).map(p=>p.id)
  r.move_budget=1+rnd(3)
  r.max_moved_area=1+rnd(11)
  verify(r,"stress")
}
// These particular small, default-budget fixtures all fit the exact search.
assert.equal(report.default_gaps, 0, "an exact small case regressed")
console.log(JSON.stringify(report,null,2))
