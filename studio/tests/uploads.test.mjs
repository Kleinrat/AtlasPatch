import test from "node:test";
import assert from "node:assert/strict";
import {uploads_json} from "../../cli/engine.mjs";
import {glyphRuns} from "../../examples/metal/cells.mjs";

test("reported glyph cells replay inserts, edits, clears and repeats without a page diff",()=>{
  const size=22,tile=2,grid={pageSide:size,cellSide:6,columns:3};
  const pixels=new Uint32Array(size*size),target=pixels.slice();
  for(const [cells,value] of [[[8,2,0,1,2],29],[[8,1],30],[[7,5,3],45],[[1,7,0,3,5,8,2],0],[[],0]]){
    const runs=glyphRuns(cells,grid,tile);
    assert.deepEqual(runs,glyphRuns(cells.slice().reverse(),grid,tile));
    const p=JSON.parse(uploads_json(JSON.stringify({width:size,height:size,tile,runs,call_cost:16,max_calls:2})));
    assert.ok(p.regions.length<=2);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=Math.floor((size-1-y)/6)*3+Math.floor(x/6);
      if(x<18&&y>=4&&cells.includes(i))target[y*size+x]=value;
    }
    for(const r of p.regions)for(let y=r.y;y<r.y+r.h;y++){
      const offset=y*size+r.x;
      pixels.set(target.subarray(offset,offset+r.w),offset);
    }
    assert.deepEqual(pixels,target);
    if(!cells.length)assert.deepEqual(p.regions,[]);
  }
  for(const list of [[-1],[9],[1.2],null,undefined])assert.throws(()=>glyphRuns(list,grid,tile));
  for(const t of [0,3,4])assert.throws(()=>glyphRuns([0],grid,t));
});

// Exhaustively insert each dirty cell into every existing group or a new
// one. No tile-run merge, solver recurrence or row ordering is assumed.
function partitions(cells){
  const groups=[],best=Array(cells.length+1).fill(Infinity);
  function visit(i){
    if(i===cells.length){
      const bytes=groups.reduce((sum,[l,t,r,b])=>sum+(r-l)*(b-t)*4,0);
      best[groups.length]=Math.min(best[groups.length],bytes);
      return;
    }
    const [x,y,right,bottom]=cells[i];
    for(let j=0;j<groups.length;j++){
      const old=groups[j], [l,t,r,b]=old;
      groups[j]=[Math.min(l,x),Math.min(t,y),Math.max(r,right),Math.max(b,bottom)];
      visit(i+1);
      groups[j]=old;
    }
    groups.push(cells[i]);visit(i+1);groups.pop();
  }
  visit(0);
  return best;
}

test("clipped 3x3 masks match the minimum cost of all groupings",()=>{
  const width=19,height=23,tile=8;
  for(let mask=0;mask<512;mask++){
    const runs=[],cells=[];
    for(let i=0;i<9;i++)if(mask&(1<<i)){
      const row=Math.floor(i/3),start=i%3,x=start*tile,y=row*tile;
      runs.push({row,start,end:start+1});
      cells.push([x,y,Math.min(x+tile,width),Math.min(y+tile,height)]);
    }
    const best=partitions(cells);
    for(const call_cost of [0,32,256])for(const max_calls of [1,2,3,4,32]){
      const q={width,height,tile,runs,call_cost,max_calls};
      const p=JSON.parse(uploads_json(JSON.stringify(q)));
      assert(p.regions.length<=max_calls);
      const actual=p.regions.reduce((sum,r)=>sum+r.w*r.h*4,0);
      assert.equal(Number(p.bytes),actual);
      const expected=Math.min(...best.slice(0,max_calls+1).map((b,k)=>b+k*call_cost));
      assert.equal(actual+call_cost*p.regions.length,expected,JSON.stringify(q));
      for(const [x,y,right,bottom] of cells){
        assert(p.regions.some(r=>r.x<=x&&r.y<=y&&r.x+r.w>=right&&r.y+r.h>=bottom));
      }
    }
  }
});
