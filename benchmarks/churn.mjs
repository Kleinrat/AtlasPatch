// Simulated filter changes on 90 PNGs. Reconstruct every target independently
// from the source files and compare it with reversed-order migration replay.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import * as core from '../cli/engine.mjs'
import png from '../studio/vendor/pngjs.cjs'

const {values,positionals}=parseArgs({
  options:{assets:{type:'string'},records:{type:'string'}}, allowPositionals:true
})
assert.equal(positionals.length,1,'Run node benchmarks/churn.mjs <reclaim_icons output> [--assets original-PNG-directory]')
const example=positionals[0], pngFolder=values.assets??resolve(example,'icons')
const {PNG}=png
const sha=b=>createHash('sha256').update(b).digest('hex')
const json=p=>JSON.parse(readFileSync(resolve(example,p)))
const origin=json('old/atlas.json').layout
const low=json('keep.json').sort()
const ids=readdirSync(pngFolder).filter(k=>k.endsWith('.png')).sort()
const pixels=new Map(ids.map(k=>{
  const im=PNG.sync.read(readFileSync(resolve(pngFolder,k)))
  assert(im.width===16&&im.height===16)
  return [k,Buffer.from(im.data)]
}))
const content=Object.fromEntries(ids.map(k=>[k,sha(pixels.get(k))]))
assert.equal(ids.length,90);assert.equal(low.length,55)
const keys=layout=>Object.fromEntries(layout.placements.map(p=>[p.id,content[p.id]]))
const w=96, b=w*w*4
const blank=()=>Buffer.alloc(b)
function blit(s,t,sx,sy,x,y,width,height,stride) {
  for(let r=0;r<height;r++) {
    const start=4*((sy+r)*stride+sx)
    const copied=s.copy(t,4*((y+r)*w+x),start,start+4*width)
    assert.equal(copied,4*width)
  }
}
function render(layout,desired){
  const pages=Array.from({length:layout.pages},blank), occupied=new Set()
  assert.equal(layout.width,w)
  assert.equal(layout.height,w)
  assert.deepEqual(layout.placements.map(p=>p.id).sort(),desired)
  for(const p of layout.placements){
    const {x,y,page,id}=p
    assert(p.w===16&&p.h===16&&page>=0&&page<pages.length&&x>=0&&y>=0&&x<=80&&y<=80&&x%16===0&&y%16===0)
    const pos=[page,x,y].join('/')
    assert(!occupied.has(pos))
    occupied.add(pos)
    blit(pixels.get(id),pages[page],0,0,x,y,16,16,16)
  }
  return pages
}
const initial=render(origin,ids)
for(const [i,data] of initial.entries())assert(data.equals(PNG.sync.read(readFileSync(resolve(example,'old/page-'+i+'.png'))).data))
const invoke=(f,x)=>{
  const r=JSON.parse(core[f](JSON.stringify(x)));assert(!r.error,r.error);return r
}
const pick=(offset,n)=>Array.from({length:n},(_,i)=>ids[(offset+i)%90]).sort()
const repeat=(n,row)=>Array.from({length:n},()=>row)
const traces={
 flicker:Array.from({length:120},()=>[low,ids]).flat(),
 plateau:Array.from({length:20},()=>[...repeat(9,low),...repeat(3,ids)]).flat(),
 mixed:Array.from({length:24},(_,i)=>[low,ids,...repeat(3,pick(i*17,48+(i*5)%16)),ids,...repeat(4,low),ids]).flat(),
 pressure:Array.from({length:40},(_,i)=>[pick(i*7,70),ids,...repeat(2,pick(i*3+4,66)),...repeat(2,ids)]).flat()
}
const rows=[]
// A threshold of zero is the legacy fixed-order packer. Every policy uses
// the same zero-move insertion path when the selection grows. On a deletion,
// a deferred policy drops pixels immediately but keeps the physical capacity
// until consecutive observations justify retiring a page.
function run(name,trace,threshold){
  const stat={ticks:0,pageTicks:0,underThree:0,retired:0,added:0,immediateRegrowth:0,physical:0,logical:0,upload:0,copy:0,staging:0,peak:0,fresh:0,unchanged:0,verified:0}
  let before=origin,before_ids=[101,223,310],last=310,old=initial,prior=0,delay=0
  for(const keep of trace){
    let after,after_ids
    const priorByName=new Map(before.placements.map(p=>[p.id,p]))
    const targets=new Set(keep)
    const subset=keep.every(k=>priorByName.has(k))
    const req={width:w,height:w,sprites:keep.map(id=>({id,w:16,h:16})),previous:before}
    delay=(subset&&Math.ceil(keep.length/36)<before.pages)?delay+1:0
    if(threshold&&subset){
      if(delay>=threshold){
        const p=invoke('reclaim_json',{before,page_ids:before_ids,keep,move_budget:3,max_moved_area:'768'})
        after=p.layout;after_ids=p.page_ids
      }else{
        after={...before,placements:before.placements.filter(p=>targets.has(p.id))}
        after_ids=before_ids
      }
    }else{
      after=invoke('layout_json',{...req,move_budget:subset?3:0})
      after_ids=before_ids.slice(0,after.pages)
      while(after_ids.length<after.pages)after_ids.push(++last)
    }
    const images=render(after,keep)
    const migration=invoke('migration_json',{before,after,before_ids,after_ids,before_keys:keys(before),target_keys:keys(after),max_step_bytes:2048})
    assert.deepEqual(migration.pages.map(p=>p.page),after_ids.map((_,i)=>i))
    const dst=migration.pages.map(p=>p.reuse<0?blank():old[p.reuse])
    let upload=0,copy=0
    for(const s of migration.steps.toReversed()){
      const inside=(x,y)=>x>=0&&y>=0&&x+s.w<=96&&y+s.h<=96
      assert(inside(s.x,s.y)&&inside(s.sx,s.sy)&&s.w>0&&s.h>0&&s.w*s.h*4<=2048)
      assert(migration.pages[s.page].reuse<0)
      if(s.kind==='copy'){
        assert(s.source>=0&&s.source<old.length)
        blit(old[s.source],dst[s.page],s.sx,s.sy,s.x,s.y,s.w,s.h,w)
        copy+=4*s.w*s.h
      }else{
        assert.equal(s.kind,'upload')
        assert(s.source===-1 && s.x===s.sx && s.y===s.sy)
        blit(images[s.page],dst[s.page],s.sx,s.sy,s.x,s.y,s.w,s.h,w)
        upload+=4*s.w*s.h
      }
    }
    assert.equal(+migration.upload_bytes,upload)
    assert.equal(+migration.copy_bytes,copy)
    const fresh=migration.pages.filter(p=>p.reuse<0).length
    assert.equal(+migration.staging_bytes,b*fresh)
    for(let i=0;i<images.length;i++)assert(images[i].equals(dst[i]))
    let physical=0,logical=0
    for(const p of after.placements){
      const q=priorByName.get(p.id)
      if(!q)continue
      const shift=p.x!==q.x||p.y!==q.y
      physical+=Number(shift||before_ids[q.page]!==after_ids[p.page])
      logical+=Number(shift||q.page!==p.page)
    }
    assert(physical<=(subset?3:0))
    const added=after_ids.filter(id=>!before_ids.includes(id)).length
    const retired=before_ids.filter(id=>!after_ids.includes(id)).length
    const row={trace:name,threshold,i:stat.ticks,n:keep.length,pages:after.pages,added,retired,physical,logical,upload,copy,fresh}
    rows.push(row)
    for(const k of ['added','retired','physical','logical','upload','copy','fresh'])stat[k]+=row[k]
    stat.immediateRegrowth+=Math.min(prior,added)
    stat.ticks++
    stat.pageTicks+=after.pages
    stat.underThree+=Number(after.pages<3)
    stat.staging+=b*fresh
    stat.peak=Math.max(stat.peak,b*(before.pages+fresh))
    stat.unchanged+=Number(fresh===0&&retired===0)
    stat.verified+=dst.length
    old=dst;before=after;before_ids=after_ids;prior=retired
  }
  return stat
}
const report={engine:sha(readFileSync(new URL('../cli/engine.mjs',import.meta.url))),
  node:process.version,corpus:sha(JSON.stringify(content)),
  sequences:sha(JSON.stringify(traces)),pageBytes:b,mode:'CPU page replay of planner output; ticks are equal observations, not measured device time',traces:{}}
for(const [name,t] of Object.entries(traces)){
  const matrix={}
  for(const [label,threshold] of [['fixed',0],['now',1],['after3',3],['after5',5]])matrix[label]=run(name,t,threshold)
  report.traces[name]=matrix
}
report.rows=rows.length
report.pageReads=rows.reduce((n,r)=>n+r.pages,0)
assert.equal(report.rows,3936)
const {flicker,plateau}=report.traces
assert.equal(flicker.now.immediateRegrowth,120)
assert.equal(flicker.after3.immediateRegrowth,0)
assert(plateau.now.pageTicks < plateau.after3.pageTicks && plateau.after3.pageTicks < plateau.fixed.pageTicks)
assert.equal(plateau.now.upload,plateau.after3.upload)
if(values.records)writeFileSync(values.records,JSON.stringify(rows)+'\n',{flag:'wx'})
console.log(JSON.stringify(report,null,2))
