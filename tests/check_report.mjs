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
