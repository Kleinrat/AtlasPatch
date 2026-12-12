// Independent pixel occupancy oracle for small puzzles. A fixed seed makes
// failures replayable without depending on the implementation's free list.
import assert from "node:assert/strict";
import {execFileSync, spawnSync} from "node:child_process";
import {mkdtempSync, writeFileSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {layout_json, diff_json, changes_json} from "../cli/engine.mjs";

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

function expectedChanges(before, after) {
  const old = new Map(before.placements.map(p => [p.id, p]));
  const next = new Map(after.placements.map(p => [p.id, p]));
  const ids = [...new Set([...old.keys(), ...next.keys()])].sort();
  const changes = [];
  for (const id of ids) {
    const a = old.get(id) ?? null, b = next.get(id) ?? null;
    const moved = Boolean(a && b && (a.page !== b.page || a.x !== b.x || a.y !== b.y));
    const resized = Boolean(a && b && (a.w !== b.w || a.h !== b.h));
    if (!a || !b || moved || resized) changes.push({id, before:a, after:b, moved, resized});
  }
  return changes;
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
    assert.deepEqual(JSON.parse(changes_json(JSON.stringify({before:old, after:plan}))), expectedChanges(old, plan));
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

// The last free slot can hold either a new sprite or a resized survivor.
// Neither may consume the budget needed for the 13 anchors on page two.
const icons = Array.from({length:32}, (_,i) => ({id:String(100+i), w:4, h:4}));
const oldIcons = pack([...icons.slice(0,31), {id:"131", w:2, h:2}]);
const survivors = icons.slice(14,29);
const tailIds = oldIcons.placements.filter(p=>p.page===1 && survivors.some(s=>s.id===p.id)).map(p=>p.id);
assert.equal(tailIds.length,13);
for (const extra of ["new", "131"]) {
  const sprites = [...survivors, {id:extra, w:4, h:4}];
  for (const budget of [12,13,16]) {
    const plan = pack(sprites,oldIcons,budget);
    verify(plan,sprites);
    const moves = expectedChanges(oldIcons,plan).filter(c=>c.moved && !c.resized);
    assert.equal(plan.pages,budget<13 ? 2 : 1);
    assert.deepEqual(moves.map(c=>c.id),budget<13 ? [] : tailIds);
  }
}
console.log("Grid updates with an added or resized sprite respected the exact retirement budget");

// Exercise external layouts independently of pack(), including invalid inputs
// with enough sprites per page to use the sweep-line overlap check.
const grid = Array.from({length:64},(_,i)=>({
  id:String(i),page:0,x:(i%8)*4,y:Math.floor(i/8)*4,w:4,h:4,
}));
for (let i=0; i<400; i++) {
  const placements = grid.map(p=>({...p}));
  const p = placements[random(placements.length)];
  p.x=random(32); p.y=random(32); p.w=1+random(3); p.h=1+random(3);
  const fits = placements.every((a,j)=>a.x+a.w<=32 && a.y+a.h<=32 && placements.slice(0,j).every(b=>
    a.x>=b.x+b.w || b.x>=a.x+a.w || a.y>=b.y+b.h || b.y>=a.y+a.h));
  const plan={width:32,height:32,pages:1,placements};
  const result=JSON.parse(diff_json(JSON.stringify({before:plan,after:plan})));
  assert.equal(!result.error,fits);
}
const empty={width:8,height:8,pages:0,placements:[]};
const req={width:8,height:8,sprites:[],previous:null};
for (const bad of [{...req,width:2.5},{...req,sprites:[{id:"x",w:1.2,h:1}]},
  {...req,previous:{...empty,pages:0.5}},{...req,previous:{...empty,pages:1,
    placements:[{id:"x",page:0,x:0,y:0.5,w:1,h:1}]}}]) {
  assert.ok(JSON.parse(layout_json(JSON.stringify(bad))).error);
}
assert.ok(JSON.parse(diff_json(JSON.stringify({before:empty,after:{...empty,pages:0.5}}))).error);
console.log("400 external layout checks matched the independent overlap oracle; fractional inputs rejected");

// A renderer can compare just the two manifests even when no PNGs are present.
const cli = fileURLToPath(new URL("../cli/layout.mjs", import.meta.url));
const folder = mkdtempSync(join(tmpdir(), "atlaspatch-manifests-"));
try {
  const before = {...empty, pages:1, placements:[{id:"图标.png", page:0, x:0, y:0, w:2, h:3}]};
  const after = {...before, pages:2, placements:[{...before.placements[0], page:1, x:2, w:4}]};
  const files = [join(folder,"old.json"), join(folder,"new.json")];
  for (const [i,layout] of [before,after].entries()) {
    writeFileSync(files[i],JSON.stringify({format:"atlaspatch/1",layout}));
  }
  assert.deepEqual(JSON.parse(execFileSync(process.execPath,[cli,"changes",...files])), expectedChanges(before,after));
  assert.deepEqual(JSON.parse(execFileSync(process.execPath,[cli,"diff",...files])).resized, ["图标.png"]);
  writeFileSync(files[1],JSON.stringify({format:"atlaspatch/1",layout:{...after,pages:1.5}}));
  const invalid = spawnSync(process.execPath,[cli,"changes",...files],{encoding:"utf8"});
  assert.equal(invalid.status,2);
  assert.match(invalid.stderr,/geometry/);
} finally {
  rmSync(folder,{recursive:true,force:true});
}
console.log("Placement changes matched all 1,000 packed transitions; standalone manifest CLI passed");
