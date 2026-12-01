// Independent pixel occupancy oracle for small puzzles. A fixed seed makes
// failures replayable without depending on the implementation's free list.
import assert from "node:assert/strict";
import {layout_json} from "../cli/engine.mjs";

let state=731;
function random(limit) {
  state=(Math.imul(1664525,state)+1013904223)>>>0;
  return state%limit;
}
function pack(sprites,previous=null,budget=undefined) {
  const result=JSON.parse(layout_json(JSON.stringify({width:16,height:16,sprites,previous,move_budget:budget})));
  assert.equal(result.error,undefined);
  return result;
}
function verify(plan,sprites) {
  assert.deepEqual(plan.placements.map(p=>p.id).sort(),sprites.map(s=>s.id).sort());
  const occupied=new Set();
  for(const p of plan.placements) {
    const expected=sprites.find(s=>s.id===p.id);
    assert.equal(p.w,expected.w);
    assert.equal(p.h,expected.h);
    assert.ok(p.page>=0 && p.page<plan.pages && p.x>=0 && p.y>=0);
    assert.ok(p.x+p.w<=16 && p.y+p.h<=16);
    for(let y=p.y;y<p.y+p.h;y++) for(let x=p.x;x<p.x+p.w;x++) {
      const address=p.page*256+y*16+x;
      assert.ok(!occupied.has(address));
      occupied.add(address);
    }
  }
}
for(let trial=0;trial<200;trial++) {
  const nextSprite=id=>({id,w:1+random(12),h:1+random(12)});
  const first=Array.from({length:1+random(28)},(_,i)=>nextSprite(String(i)));
  const old=pack(first);
  const next=first.filter(()=>random(5)!==0).map(s=>random(5)===0?nextSprite(s.id):s);
  next.push(nextSprite("new"));
  const updated=pack(next,old);
  verify(old,first);
  verify(updated,next);
  assert.deepEqual(updated,pack([...next].reverse(),{...old,placements:[...old.placements].reverse()}));
  assert.deepEqual(updated,pack(next,updated));
  let priorPages=updated.pages;
  for(const budget of [0,1,2,6,64]) {
    const plan=pack(next,old,budget);
    verify(plan,next);
    const count=plan.placements.filter(p=>{
      const o=old.placements.find(o=>o.id===p.id);
      return o && o.w===p.w && o.h===p.h && (o.x!==p.x || o.y!==p.y || o.page!==p.page);
    }).length;
    assert.ok(count<=budget);
    assert.ok(plan.pages<=priorPages);
    if(plan.pages===updated.pages) assert.deepEqual(plan,updated);
    assert.deepEqual(plan,pack([...next].reverse(),{...old,placements:[...old.placements].reverse()},budget));
    priorPages=plan.pages;
  }
  for(const p of updated.placements) {
    const before=old.placements.find(o=>o.id===p.id);
    if(before && before.w===p.w && before.h===p.h) assert.deepEqual(p,before);
  }
}
console.log("200 seeded transitions × 5 budgets passed: occupancy, move budgets, stable fallback, deterministic ordering and nonincreasing page counts");
