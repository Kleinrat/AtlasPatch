import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

import { createRowAtlas } from "../examples/rgba_rows.mjs"
import { route } from "../examples/route_update.mjs"

const file = process.argv[2] ?? "./cli/engine.mjs"
const { migration_json, reclaim_json, page_delta_json, replay_pages_json } = await import(pathToFileURL(file).href)
const report = { engine_sha256:createHash("sha256").update(readFileSync(file)).digest("hex"),
  node:process.version,seed:0x813fe5a,scenes:0,modes:0,steps:0,copy:0,upload:0,
  fallback_upload:0,kept:0,fresh:0,empty:0,replays:0,over_budget:0,shuffled:0 }
let seed=report.seed
function rnd(n) {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed*n/4294967296)
}
function shuffle(a) {
  for(let i=a.length-1;i>0;i--){
    const j=rnd(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function request(r) {
  return JSON.parse(migration_json(JSON.stringify(r)))
}
const at=(x,y,w)=>(y*w+x)*4
const identity=(q,keys)=>[q.w,q.h,keys[q.id]].join("/")
function render(layout,keys) {
  const images=Array.from({length:layout.pages},()=>Buffer.alloc(layout.width*layout.height*4))
  for(const p of layout.placements) {
    const id=Number(keys[p.id])
    for(let y=0;y<p.h;y++) for(let x=0;x<p.w;x++) {
      const b=at(p.x+x,p.y+y,layout.width)
      images[p.page].set([id*17,x+p.w,y+p.h,(x+y)%2?255:0],b)
    }
  }
  return images
}

function make(width,height,prefix,old) {
  const pages=rnd(6)
  const ids=shuffle(Array.from({length:8},(_,i)=>i===0?2147483647:i*17)).slice(0,pages)
  const placements=[],keys={}
  for(let page=0;page<pages;page++) {
    const prior=old?.ids.indexOf(ids[page])??-1
    if(prior>=0 && rnd(3)===0) {
      for(const p of old.layout.placements.filter(p=>p.page===prior)) {
        const id=prefix+placements.length
        keys[id]=old.keys[p.id]
        placements.push({...p,id,page})
      }
      continue
    }
    const n=rnd(18)
    const used=Array(width*height).fill(false)
    for(let i=0;i<n;i++) {
      const w=1+rnd(4),h=1+rnd(4),x=rnd(width-w+1),y=rnd(height-h+1)
      const cells=Array.from({length:w*h},(_,j)=>(y+Math.floor(j/w))*width+x+j%w)
      if(cells.some(j=>used[j])) continue
      for(const j of cells) used[j]=true
      const id=prefix+placements.length
      keys[id]=String(1+rnd(5))
      placements.push({id,page,x,y,w,h})
    }
  }
  const layout={width,height,pages,placements:shuffle(placements)}
  return {layout,ids,keys,images:render(layout,keys)}
}

for(let i=0;i<Number(process.argv[3]??2000);i++) {
  const width=6+rnd(13),height=6+rnd(13)
  const old=make(width,height,"old")
  const next=make(width,height,"new",old)
  const common={before:old.layout,after:next.layout,before_ids:old.ids,after_ids:next.ids,
    before_keys:old.keys,target_keys:next.keys,max_step_bytes:4+rnd(74)}
  const expected=next.ids.map((id,page)=>{
    const prior=old.ids.indexOf(id)
    return prior>=0 && old.images[prior].equals(next.images[page]) ? prior : -1
  })
  const staging=expected.filter(x=>x<0).length*width*height*4
  const known=new Set(old.layout.placements.map(p=>identity(p,old.keys)))
  const bytes=[0,0]
  for(const p of next.layout.placements) if(expected[p.page]<0)
    bytes[Number(known.has(identity(p,next.keys)))]+=4*p.w*p.h
  const sampler=createRowAtlas(width,height,old.images.length,old.images.entries())
  for(const allow_copy of [true,false]) {
    const r={...common,allow_copy,max_staging_bytes:String(staging)}
    const plan=request(r)
    assert(!plan.error,plan.error)
    assert.equal(plan.staging_bytes,String(staging))
    assert.equal(plan.upload_bytes,String(bytes[0]+(allow_copy?0:bytes[1])))
    assert.equal(plan.copy_bytes,String(allow_copy?bytes[1]:0))
    assert.deepEqual(plan.pages,expected.map((reuse,page)=>({page,reuse})))
    if(i%5===0) {
      const reverse=layout=>({...layout,placements:layout.placements.slice().reverse()})
      assert.deepEqual(request({...r,before:reverse(old.layout),after:reverse(next.layout)}),plan)
      report.shuffled++
    }
    const destinations=expected.map(k=>k<0?Buffer.alloc(width*height*4):Buffer.from(old.images[k]))
    const touched=destinations.map(()=>new Set())
    let copy=0,upload=0
    for(const s of shuffle(plan.steps)) {
      assert.equal(expected[s.page],-1)
      assert(s.w>0 && s.h>0 && 4*s.w*s.h<=r.max_step_bytes)
      for(const [x,y] of [[s.x,s.y],[s.sx,s.sy]]) assert(x>=0&&y>=0&&x+s.w<=width&&y+s.h<=height)
      if(s.kind==="copy") {
        assert(allow_copy && s.source>=0 && s.source<old.ids.length)
        copy+=4*s.w*s.h
      } else {
        assert(s.kind==="upload" && s.source===-1 && s.sx===s.x && s.sy===s.y)
        upload+=4*s.w*s.h
      }
      const src=s.kind==="copy"?old.images[s.source]:next.images[s.page]
      for(let y=0;y<s.h;y++) for(let x=0;x<s.w;x++) {
        const start=at(s.sx+x,s.sy+y,width)
        const to=at(s.x+x,s.y+y,width)
        assert(!touched[s.page].has(to))
        touched[s.page].add(to)
        src.copy(destinations[s.page],to,start,start+4)
      }
    }
    assert.equal(String(copy),plan.copy_bytes)
    assert.equal(String(upload),plan.upload_bytes)
    assert.deepEqual(destinations,next.images)
    const result=sampler.apply(plan,(page,x,y,w)=>{
      const offset=at(x,y,width)
      return next.images[page].subarray(offset,offset+4*w)
    })
    assert.equal(result.uploadBytes,upload)
    assert.equal(result.copyBytes+result.avoidedCopyBytes,copy)
    assert(result.stagingBytes<=staging)
    for(const [page,image] of next.images.entries()) {
      assert.deepEqual(Buffer.from(result.next.materialize(page)),image)
      assert.equal(result.next.read(page,width-1,height-1),image.readUInt32BE(image.length-4))
    }
    if(allow_copy) {
      report.copy+=copy
      report.upload+=upload
    } else report.fallback_upload+=upload
    report.modes++
    report.steps+=plan.steps.length
  }
  if(staging>0) {
    const rejected=request({...common,max_staging_bytes:staging-1})
    assert(rejected.error && !rejected.steps)
    report.over_budget++
  }
  const replay=request({...common,before:next.layout,before_ids:next.ids,before_keys:next.keys,max_staging_bytes:0})
  assert.equal(replay.staging_bytes,"0")
  assert.equal(replay.copy_bytes,"0")
  assert.equal(replay.upload_bytes,"0")
  assert.deepEqual(replay.steps,[])
  report.replays++
  report.scenes++
  report.kept+=expected.filter(n=>n>=0).length
  report.fresh+=expected.filter(n=>n<0).length
  report.empty+=expected.filter((n,p)=>n<0&&!next.layout.placements.some(x=>x.page===p)).length
}
assert.equal(report.fallback_upload,report.copy+report.upload)

// Exercise the optional host policy with one edited resident. Reclaim
// cannot see content keys, so choose the untouched page after reclaim.
{
  const before = {width:4,height:3,pages:3,placements:[
    {id:"left",page:0,x:0,y:0,w:3,h:2},
    {id:"right",page:1,x:1,y:0,w:3,h:2},
    ...[0,1,3].map((x,i)=>({id:"dot"+i,page:2,x,y:1,w:1,h:1})),
  ]}
  const keep=before.placements.map(p=>p.id)
  const q={before,page_ids:[31,7,43],keep,pinned:["left","right"],
    max_trials:1,move_budget:3,max_retries:0}
  const r=JSON.parse(reclaim_json(JSON.stringify(q)))
  assert.deepEqual([r.layout.pages,r.moves,r.trials],[2,3,1])
  const sink=r.layout.placements.find(p=>p.id==="dot0").page
  const edited=r.layout.placements.find(p=>p.page!==sink).id
  const keys=Object.fromEntries(keep.map(id=>[id,id]))
  const target={...keys,[edited]:"new"}
  const after=route(q,r,keys,target)
  assert.equal(route(q,r,keys,keys),r.layout)
  assert.equal(route(q,r,keys,{...target,dot1:"changed"}),r.layout)
  const input={before,before_ids:q.page_ids,after,after_ids:r.page_ids,
    before_keys:keys,target_keys:target}
  const original=request({...input,after:r.layout})
  assert.deepEqual([original.copy_bytes,original.upload_bytes,original.staging_bytes],["36","24","96"])
  const plan=request({...input,max_staging_bytes:48})
  assert.deepEqual([plan.copy_bytes,plan.upload_bytes,plan.staging_bytes],["12","24","48"])
  assert(request({...input,max_staging_bytes:47}).error)
  const delta=JSON.parse(page_delta_json(JSON.stringify({before,before_ids:q.page_ids,after,after_ids:r.page_ids})))
  assert.deepEqual(JSON.parse(replay_pages_json(JSON.stringify({before,before_ids:q.page_ids,delta}))),after)
  const repeat=request({...input,before:after,before_ids:r.page_ids,before_keys:target,max_staging_bytes:0})
  assert.deepEqual(repeat.steps,[])
}
// A two-pixel bar arrives from a retired page. One of three adjacent
// dots is repainted. Keep the old page readable throughout the update.
{
  const bar={id:"bar",page:1,x:1,y:0,w:2,h:1}
  const dots=[0,1,2].map(x=>({id:"d"+x,page:0,x,y:1,w:1,h:1}))
  const before={width:3,height:3,pages:2,placements:[bar,...dots]}
  const after={...before,pages:1,placements:[{...bar,page:0,x:0},...dots]}
  const keys={bar:"1",d0:"2",d1:"3",d2:"4"}
  const images=render(before,keys)
  const sampler=createRowAtlas(3,3,2,images.entries())
  for(const {id} of dots) {
    const target={...keys,[id]:"5"}
    const [image]=render(after,target)
    const input={before,after,before_ids:[7,8],after_ids:[7],before_keys:keys,target_keys:target}
    const plan=request(input)
    assert.equal(plan.copy_bytes,"16")
    const result=sampler.apply(plan,(_,x,y,w)=>image.subarray(at(x,y,3),at(x+w,y,3)))
    assert.deepEqual([result.copyBytes,result.uploadBytes,result.stagingBytes],[0,4,4])
    assert.deepEqual(Buffer.from(result.next.materialize(0)),image)
    assert.deepEqual(Buffer.from(sampler.materialize(0)),images[0])
  }
}

// Repeated sparse edits may split a borrowed row. The fifth fragment
// forces a dense row. Check the old generation, including hidden RGB.
{
  const before={width:8,height:1,pages:1,placements:Array.from({length:8},
    (_,x)=>({id:"p"+x,page:0,x,y:0,w:1,h:1}))}
  const image=Buffer.from(Array.from({length:32},(_,i)=>i%4===3?0:i+1))
  let keys=Object.fromEntries(before.placements.map(p=>[p.id,p.id]))
  let atlas=createRowAtlas(8,1,1,[[0,image]])
  const expected=Buffer.from(image)
  image.fill(0)
  for(let i=0;i<16;i++) {
    const x=(2*i+1)%8
    const next={...keys,["p"+x]:"v"+i}
    const q={before,after:before,before_ids:[7],after_ids:[7],
      before_keys:keys,target_keys:next,max_step_bytes:4}
    const plan=request(q)
    const bytes=new Uint8Array([255,i,0,0])
    assert.throws(()=>atlas.apply(plan,()=>bytes.subarray(1)),RangeError)
    assert.throws(()=>atlas.apply({...plan,steps:[...plan.steps,plan.steps[0]],
      copy_bytes:String(Number(plan.copy_bytes)+4)},()=>bytes),RangeError)
    const result=atlas.apply(plan,()=>bytes)
    assert.deepEqual(Buffer.from(atlas.materialize(0)),expected)
    assert.deepEqual([result.copyBytes,result.uploadBytes,result.stagingBytes],[28,4,32])
    expected.set(bytes,x*4)
    bytes.fill(0)
    atlas=result.next
    keys=next
    assert.deepEqual(Buffer.from(atlas.materialize(0)),expected)
  }
}
console.log(JSON.stringify(report,null,2))
