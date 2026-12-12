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
assert(fallback.cover_limit_hit && fallback.cover_nodes===24000);
assert.equal(fallback.proof,'none');
assert.deepEqual(fallback.layout,report({...clipped,move_budget:0}).layout);
console.log('Exact cover handles scaled pages, mandatory moves, multiple pages and interrupted searches');
