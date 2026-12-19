import assert from "node:assert/strict";
import {layout_json,layout_report_json} from "../cli/engine.mjs";

function report(q) {
  const input = JSON.stringify(q), result = JSON.parse(layout_report_json(input));
  assert.deepEqual(result.layout,JSON.parse(layout_json(input)));
  assert(result.page_lower_bound <= result.layout.pages);
  assert(result.layout.pages <= result.stable_pages);
  assert.equal(result.optimal,result.proof !== "none");
  return result;
}
const at = (id,x,y,w,h,page=0) => ({id,x,y,w,h,page});
const size = ({id,w,h}) => ({id,w,h});
function update(width,height,placements,extra=[],move_budget=1) {
  const pages = 1+Math.max(-1,...placements.map(p=>p.page));
  const previous = {width,height,pages,placements};
  return {width,height,previous,move_budget,sprites:placements.map(size).concat(extra)};
}
// With room for a spare page the corner search can find a different
// single-page packing. A successful rebuild must not hide that cheaper fit.
const spare = update(16,16,[
  at("r0",0,7,7,7,2),at("r1",9,0,4,1,2),at("r2",0,1,12,1,3),at("r3",8,2,7,12)
],[[1,2],[1,2],[16,2],[2,1],[6,1],[8,5],[1,2]].map(([w,h],i)=>({id:"r"+(4+i),w,h})));
for(const move_budget of [3,4,2147483647]){
  const r=report({...spare,move_budget});
  assert.deepEqual([r.layout.pages,r.anchor_moves,r.moved_area,r.proof],[1,3,"65","lower_bound"]);
  assert.deepEqual(r.layout.placements.find(p=>p.id==="r3"),spare.previous.placements[3]);
}
// A one-pixel trim on a cell grid must not be charged as padding or
// appear in the manifest. Check both axes and the largest page dimension.
for(const scale of [17,1024])for(const transpose of [false,true]){
  const pin=[[15,0,1,16,3],[12,13,1,3,1],[13,15,1,1,1],[13,0,1,7,3],
    [8,9,1,1,0],[11,0,1,10,0],[7,9,1,1,0],[7,10,1,6,0]].map(([x,y,w,h,page],i)=>
    at("r"+i,(transpose?y:x)*scale,(transpose?x:y)*scale,(transpose?h:w)*scale,(transpose?w:h)*scale,page));
  const added=[[1,6],[3,9],[1,16],[1,7],[1,6],[7,16],[1,1],[1,2],[3,6],[1,6],[1,10]]
    .map(([w,h],i)=>{
      const width=w*scale-Number(i===5);
      return {id:"r"+(i+8),w:transpose?h*scale:width,h:transpose?width:h*scale};
    });
  const q=update(16*scale,16*scale,pin,added,4),r=report(q);
  assert.deepEqual([r.layout.pages,r.anchor_moves,Number(r.moved_area),r.proof],[1,4,27*scale*scale,"lower_bound"]);
  for(const p of r.layout.placements)assert.deepEqual(size(p),q.sprites.find(s=>s.id===p.id));
  for(const p of pin.slice(4))assert.deepEqual(r.layout.placements.find(s=>s.id===p.id),p);
}
// Retiring the sixth page is feasible. A budget of two also permits
// targeting four pages, but a failed projection there must not displace
// the five-page solution. Test both a page and a movement regression.
const slotCases = [
  [8,8,24,[
    at("a00",0,0,4,6,5),at("a01",0,0,7,6,4),at("a02",0,6,8,1),at("r03",4,0,4,6),
    at("a04",0,0,5,8,1),at("a05",5,0,3,5,1),at("r06",0,0,3,8,2),at("r07",3,0,4,8,2),
    at("r08",7,0,1,6,2),at("a09",0,0,4,1,3),at("r11",1,5,6,3,3),at("r12",0,6,1,2,4),
    at("r13",7,0,1,6,4),at("r14",4,6,4,2,4)
  ]],
  [16,17,35,[
    at("r00",0,0,5,1),at("r02",5,12,4,5),at("r03",5,7,4,5),at("r04",0,13,5,4),
    at("r05",0,8,5,5),at("r06",5,0,4,7),at("a07",9,12,7,5,5),at("r08",9,7,7,5),
    at("r09",0,1,5,7),at("r11",9,2,7,5),
    ...[1,2].flatMap(page=>[3,7,11].map(x=>at("bar"+page+"-"+x,x,0,1,17,page))),
    ...[1,3,5,7,9,11,13].map(x=>at("bar3-"+x,x,0,1,17,3)),
    at("solid",0,0,16,17,4)
  ]]
];
for(const [width,height,area,pins] of slotCases){
  const q=update(width,height,pins);
  for(const s of q.sprites)if(s.id.startsWith("r"))s.id="z"+s.id;
  assert.equal(report({...q,move_budget:0}).layout.pages,6);
  for(const move_budget of [1,2,3,5,2147483647]){
    const r=report({...q,move_budget});
    assert(r.layout.pages<5 || (r.layout.pages===5 && r.anchor_moves===1 && Number(r.moved_area)===area));
    if(move_budget===1)assert.equal(r.proof,"lower_bound");
    assert.deepEqual(report({...q,move_budget,sprites:q.sprites.slice().reverse(),
      previous:{...q.previous,placements:pins.slice().reverse()}}).layout,r.layout);
  }
}

const small = update(3,4,[at("a",1,0,1,3),at("d",0,3,2,1)],[{id:"x",w:3,h:1}]);
const fixed = report({...small,move_budget:0});
assert.equal(fixed.proof,"none");
assert.equal(fixed.search_nodes,0);
const solved = report(small);
assert.equal(solved.proof,"exhaustive");
assert.equal(solved.anchor_moves,1);
assert.equal(solved.moved_area,"3");
assert(solved.search_nodes>0 && !solved.node_limit_hit && !solved.region_limit_hit);
assert.equal(report(update(8,8,[])).page_lower_bound,0);
const grid = report(update(8,8,[at("a",0,0,4,4),at("b",4,0,4,4,7)]));
assert.deepEqual([grid.proof,grid.stable_pages,grid.layout.pages,grid.moved_area],["grid",8,1,"16"]);
for(const input of ["{",JSON.stringify({...small,move_budget:-1}),JSON.stringify({...small,width:1.5})]) {
  const bad = JSON.parse(layout_report_json(input));
  assert(bad.error);
  assert.deepEqual(bad,JSON.parse(layout_json(input)));
}

// Fill the strip completely, varying the number of fixed sprites while
// leaving exactly the same room for three new cards on every run.
for(const total of [32,33,37,1000]) {
  const strip = [at("i0",0,128,128,32)];
  while(strip.length<total-5) {
    const r = strip.shift();
    const other = {...r,id:"i"+(strip.length+1)};
    if(r.w>=r.h) {
      r.w /= 2; other.x += r.w; other.w = r.w;
    } else {
      r.h /= 2; other.y += r.h; other.h = r.h;
    }
    strip.push(r,other);
  }
  const anchors = [at("a",0,96,32,32),at("b",64,0,64,64),...strip];
  const q = update(128,160,anchors,[{id:"n",w:64,h:64},{id:"o",w:64,h:32},{id:"p",w:32,h:96}]);
  q.previous.placements = [...anchors,at("c",0,0,64,96)];
  const r = report(q);
  assert.deepEqual([r.stable_pages,r.layout.pages,r.proof,r.anchor_moves,r.moved_area],[2,1,"lower_bound",0,"0"]);
  const placed = new Map(r.layout.placements.map(p=>[p.id,p]));
  assert.equal(placed.size,total);
  for(const a of anchors) assert.deepEqual(placed.get(a.id),a);
  assert.deepEqual(report({...q,sprites:q.sprites.slice().reverse()}),r);
}
console.log("Report parity, four proof states, invalid requests and fixed strips of 32/33/37/1000 passed");

// A filled board with an off-origin permanent obstacle. Uniform scaling
// keeps the normal entry point on the same search tree at ~167M pixels/page.
const coverShapes = [
  [10,24],[3,1],[3,3],[3,5],[3,15],[2,13],[1,11],
  [1,4],[1,7],[15,24],[11,21],[4,21],[15,3],
];
for (const scale of [1,341]) {
  const width = 30*scale, height = 48*scale;
  const extra = coverShapes.map(([w,h],i) => ({id:'new'+i,w:w*scale,h:h*scale}));
  for (const variant of ['single','double','tail']) {
    const pins = [at('old2',0,24*scale,15*scale,24*scale,variant==='tail'?1:0)];
    if (variant==='double') pins.push(at('full',0,0,width,height,1));
    const request = update(width,height,pins,extra);
    const r = report(request);
    const moved = variant==='tail'?1:0;
    assert.deepEqual([r.strategy,r.proof,r.anchor_moves,r.layout.pages],
      ['exact_cover','lower_bound',moved,variant==='double'?2:1]);
    assert(r.cover_nodes>0 && r.search_nodes>=r.cover_nodes && !r.cover_limit_hit);
    const ids = new Map(request.sprites.map(s => [s.id,s]));
    for (const [i,p] of r.layout.placements.entries()) {
      assert.deepEqual(size(p),ids.get(p.id));
      ids.delete(p.id);
      assert(p.page>=0 && p.page<r.layout.pages && p.x>=0 && p.y>=0);
      assert(p.x+p.w<=width && p.y+p.h<=height);
      for (const b of r.layout.placements.slice(0,i)) {
        assert(b.page!==p.page || b.x+b.w<=p.x || p.x+p.w<=b.x ||
          b.y+b.h<=p.y || p.y+p.h<=b.y);
      }
    }
    assert.equal(ids.size,0);
    assert.equal(Number(r.moved_area),moved*pins[0].w*pins[0].h);
    if (!moved) for (const p of pins) {
      assert.deepEqual(r.layout.placements.find(s=>s.id===p.id),p);
    }
    assert.deepEqual(report({...request,sprites:request.sprites.slice().reverse(),
      previous:{...request.previous,placements:pins.slice().reverse()}}),r);
    assert.deepEqual(report({...request,move_budget:2147483647}).layout,r.layout);
    assert.equal(report({...request,move_budget:0}).cover_nodes,0);
  }
}
const clippedShapes = [
  [17,4],[17,1],[5,11],[5,7],[9,18],[2,18],[1,2],[1,3],[1,13],
  [3,23],[14,3],[14,20],[17,7],[13,12],[13,4],[4,14],[4,2],
];
const clipped = update(34,46,[at('old1',17,0,17,23)],
  clippedShapes.map(([w,h],i)=>({id:'new'+i,w,h})));
const fallback = report(clipped);
assert(fallback.cover_limit_hit && fallback.cover_nodes>23000 && fallback.cover_nodes<=24000);
assert.deepEqual([fallback.strategy,fallback.proof,fallback.layout.pages,fallback.anchor_moves],
  ["exact_cover","lower_bound",1,0]);
// An independent two-page tiling still exhausts all passes and the corner
// search. An interrupted search must not itself produce a certificate.
const twoPages = update(32,32,[
  at("a",0,9,1,21),at("b",19,0,7,9),at("c",11,0,2,9),at("d",0,2,7,30,1),
],[[23,6],[6,9],[2,23],[6,31],[23,16],[11,9],[29,1],[1,2],
  [3,25],[3,30],[15,25],[19,5],[5,2],[2,25],[3,2],[2,27],[25,2],[3,3]]
  .map(([w,h],i)=>({id:"n"+i,w,h})));
const limited=report(twoPages);
assert(limited.cover_limit_hit && limited.cover_nodes===24000 && limited.node_limit_hit);
assert.equal(limited.proof,"none");
assert.deepEqual(limited.layout,report({...twoPages,move_budget:0}).layout);
console.log('Exact cover handles scaled pages, mandatory moves, multiple pages and interrupted searches');
