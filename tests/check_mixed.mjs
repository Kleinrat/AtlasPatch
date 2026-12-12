// Independent of the layout engine's separation constraints. Each bit of a
// board is one pixel. Try every legal origin, charging moves as they occur.
import assert from "node:assert/strict";
import {layout_json,layout_report_json} from "../cli/engine.mjs";

function pack(request) {
  const plan = JSON.parse(layout_json(JSON.stringify(request)));
  assert.equal(plan.error, undefined);
  return plan;
}

function mask(width, {x,y,w,h}) {
  let pixels = 0;
  for (let row=y; row<y+h; row++) pixels |= ((1<<w)-1) << (row*width+x);
  return pixels;
}

function moved(a, p) {
  return a && a.w===p.w && a.h===p.h && (a.page!==p.page || a.x!==p.x || a.y!==p.y);
}

function exact({width,height,sprites}, anchors, frozen, budget) {
  const items = [...sprites].sort((a,b)=>b.w*b.h-a.w*a.h);
  const total = items.reduce((n,s)=>n+s.w*s.h,0);
  for (let pages=Math.ceil(total/(width*height)); pages<frozen.pages; pages++) {
    const boards = Array(pages).fill(0);
    let best;
    function visit(i, count, area) {
      if (count>budget || (best && (count>best[1] || (count===best[1] && area>=best[2])))) return;
      if (i===items.length) {
        best = [pages,count,area];
        return;
      }
      const s = items[i], old = anchors.get(s.id);
      for (let page=0; page<pages; page++) {
        for (let y=0; y+s.h<=height; y++) for (let x=0; x+s.w<=width; x++) {
          const p = {...s,page,x,y}, pixels = mask(width,p);
          if (boards[page] & pixels) continue;
          const cost = moved(old,p) ? 1 : 0;
          boards[page] |= pixels;
          visit(i+1, count+cost, area+cost*s.w*s.h);
          boards[page] ^= pixels;
        }
      }
    }
    visit(0,0,0);
    if (best) return best;
  }
  return [frozen.pages,0,0];
}

let state = 5197;
function random(n) {
  state ^= state<<13; state ^= state>>>17; state ^= state<<5;
  return (state>>>0)%n;
}
let savings = 0;
for (let trial=0; trial<400; trial++) {
  const width=3+random(2), height=3+random(2);
  const sprite = id=>({id,w:1+random(3),h:1+random(3)});
  const first = Array.from({length:5},(_,i)=>sprite(String(i)));
  const previous = pack({width,height,sprites:first,previous:null});
  const anchors = new Map(previous.placements.map(p=>[p.id,p]));
  const sprites = [first[0],first[1],sprite("2"),sprite("new")];
  if (trial%2) sprites.push(first[4]);
  const request = {width,height,previous,sprites};
  const frozen = pack(request);
  assert.deepEqual(pack({...request,move_budget:0}),frozen);
  for (const budget of [1,2,3,4]) {
    const expected = exact(request,anchors,frozen,budget);
    const plan = pack({...request,move_budget:budget});
    const changes = plan.placements.filter(p=>moved(anchors.get(p.id),p));
    const score = [plan.pages,changes.length,changes.reduce((n,p)=>n+p.w*p.h,0)];
    assert.deepEqual(score,expected,"trial "+trial+", budget "+budget);
    const report = JSON.parse(layout_report_json(JSON.stringify({...request,move_budget:budget})));
    assert.deepEqual(report.layout,plan);
    assert.equal(report.optimal,true);
    assert(report.page_lower_bound<=expected[0]);
    assert.equal(report.anchor_moves,expected[1]);
    assert.equal(report.moved_area,String(expected[2]));
    if (plan.pages===frozen.pages) assert.deepEqual(plan,frozen);
    else savings++;
    assert.deepEqual(plan.placements.map(p=>p.id),sprites.map(s=>s.id).sort());
    const occupied = Array(plan.pages).fill(0);
    for (const p of plan.placements) {
      assert(sprites.some(s=>s.id===p.id && s.w===p.w && s.h===p.h));
      assert(p.page>=0 && p.page<plan.pages && p.x>=0 && p.y>=0 && p.x+p.w<=width && p.y+p.h<=height);
      const pixels = mask(width,p);
      assert.equal(occupied[p.page] & pixels,0);
      occupied[p.page] |= pixels;
    }
  }
}
assert(savings>0);
console.log("400 small updates × 4 budgets matched exhaustive pixel packing; "+savings+" saved pages vs frozen");
