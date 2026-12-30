import test from "node:test";
import assert from "node:assert/strict";
import * as core from "../../cli/engine.mjs";
import {island,cols,cells,saveProject,openProject,planHarbor,referenceMap,canRedraw} from "./map.mjs";
import {harborTile,harborNames} from "./tiles.mjs";

const catalog=[false,true].map(night=>harborNames.map((_,i)=>harborTile(i,night)));
const tile=(id,night)=>catalog[Number(night)][id];
test("64 distinct opaque tiles per palette, bounded input",()=>{
  assert.equal(harborNames.length,64);
  assert.equal(new Set(catalog.flat().map(a=>Buffer.from(a).toString("base64"))).size,128);
  for(const image of catalog.flat()){
    assert.equal(image.length,4096);
    assert(image.every((v,i)=>i%4!==3||v===255));
  }
  for(const id of [-1,64,0.3,null,NaN])assert.throws(()=>harborTile(id));
});
test("bounded import and round trip",()=>{
  const p=island();
  assert.deepEqual(openProject(saveProject(p)),p);
  for(const input of ["", "null","[]","x".repeat(17000),saveProject(p).replace("Harbor-1","Harbor-0"),
    ...[{grid:[]},{night:0},{trim:"true"},...[null,64,3.5,-1,"5"].map(id=>({grid:Array(cells).fill(id)}))]
      .map(m=>saveProject({...p,...m}))])assert.throws(()=>openProject(input));
});
test("a map-only redraw never swallows a new resource or a palette change",()=>{
  const p={...island(),trim:true};
  const current={project:p,target:planHarbor(core,null,p,tile).target};
  assert(canRedraw(current,{...p,grid:p.grid.slice().reverse()}));
  assert(!canRedraw(current,{...p,night:true}));
  assert(!canRedraw(current,{...p,grid:p.grid.map(i=>i===48?63:i)}));
  assert(!canRedraw(current,{...p,grid:Array(cells).fill(0)}));
});
test("replan from displayed physical IDs and compare every tile to the source",()=>{
  let live=null;
  const start=island(),cut={...start,trim:true};
  const seq=[start,cut,{...cut,night:true},{...cut,grid:Array(cells).fill(63)},cut,start];
  // Work across page boundaries, including a full palette and all combinations of sprites.
  for(const n of [1,15,16,17,31,32,33,47,48,49,63,64,31,16,1]){
    seq.push({trim:true,night:n%2===1,grid:Array.from({length:cells},(_,i)=>(n+i%n)%64)});
  }
  for(const [index,p] of seq.entries()){
    const {target,moves,retired}=planHarbor(core,live,p,tile);
    const pos=(a,q)=>[a.page_ids[q.page],q.x,q.y].join();
    const old=new Map(live?.layout.placements.map(q=>[q.id,pos(live,q)]));
    const byId=new Map(target.layout.placements.map(q=>[Number(q.id.slice(1)),q]));
    assert.equal([...byId.values()].filter(q=>old.has(q.id)&&old.get(q.id)!==pos(target,q)).length,moves);
    assert(moves<=2);
    assert.equal(byId.size,p.trim?new Set(p.grid).size:64);
    if(index===4)assert.equal(target.layout.pages,2);
    if(index===1)assert.deepEqual([target.layout.pages,moves,retired.length],[3,1,1]);
    const pixels=referenceMap(p,tile);
    p.grid.forEach((id,i)=>{
      const q=byId.get(id),page=target.images[q.page];
      for(let y=0;y<32;y++){
        const src=((q.y+y)*page.width+q.x)*4,dst=((Math.floor(i/cols)*32+y)*cols*32+i%cols*32)*4;
        if(Buffer.compare(page.data.subarray(src,src+128),new Uint8Array(pixels.buffer,dst,128)))assert.fail("stale pixels");
      }
    });
    live=target;
  }
});
