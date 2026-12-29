import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import vm from "node:vm";
import * as core from "../../cli/engine.mjs";
import {texturePlan,textureBank} from "../../examples/webgl/textures.mjs";
import {flightUpdate,startingAtlas,flightAssets} from "../../examples/webgl/flight.mjs";
import {flightGame} from "../../examples/webgl/renderer.mjs";
import {checkFlight} from "../../examples/webgl/check-flight.mjs";
import PNG from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
test("both offline PNG readers retain the complete Lodash notice",()=>{
  const read=name=>readFileSync(new URL("../"+name,import.meta.url),"utf8").replace(/\r\n/g,"\n");
  const license=read("vendor/lodash-LICENSE");
  assert.match(license,/OpenJS Foundation/);
  assert.match(license,/Underscore/);
  for(const page of ["Studio","Arcade"]){
    const html=read("AtlasPatch-"+page+".html");
    assert.ok(html.includes("lodash-LICENSE\n"+license),page);
  }
});

const kit=createKit(PNG,Zip,core.validate_json,core.regions_json);
const atlas=images=>kit.validated({width:images[0].width,height:images[0].height,pages:images.length,placements:[]},images);

test("an invalid flight export fails even when the CLI path contains a symlink",()=>{
  const cwd=mkdtempSync(join(tmpdir(),"atlas-flight-"));
  try{
    const dir=fileURLToPath(new URL("../../examples/webgl/",import.meta.url));
    const link=join(cwd,"演示 (1)#");
    symlinkSync(dir,link,process.platform==="win32"?"junction":"dir");
    writeFileSync(join(cwd,"bad.json"),"{}");
    const result=spawnSync(process.execPath,[join(link,"check-flight.mjs"),"bad.json"],{cwd,encoding:"utf8"});
    assert.equal(result.status,1,result.stderr);
    assert.match(result.stderr,/复核失败/);
  }finally{rmSync(cwd,{recursive:true,force:true});}
});

test("offline Arcade embeds the distributed engine, worker, notices and no external resources",()=>{
  const html=readFileSync(new URL("../AtlasPatch-Arcade.html",import.meta.url),"utf8");
  const engine=html.match(/const EMBEDDED_ENGINE="([^"]+)"/)[1];
  assert(Buffer.from(engine,"base64").equals(readFileSync(new URL("../../cli/engine.mjs",import.meta.url))),
    "Arcade embeds a different engine. Rebuild with python3 studio/build.py --arcade");
  assert.match(html,/third-party-notices/);
  assert.doesNotMatch(html,/<(?:script|link|img)[^>]+(?:src|href)=/i);
  const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.filter(m=>m[1].includes("data-atlas-vendor")).length,2);
  for(const id of ["flight-worker",'type="module"']){
    const code=scripts.find(m=>m[1].includes(id))[2];
    const check=spawnSync(process.execPath,["--input-type=module","--check"],{input:code});
    assert.equal(check.status,0,String(check.stderr).slice(-400));
  }
});

test("600 seeded partial updates reconstruct odd-size RGBA pages including invisible colors",()=>{
  let state=1739;
  function rand(limit){state=(1664525*state+1013904223)>>>0;return state%limit;}
  for(let i=0;i<600;i++){
    const w=rand(41)+1,h=rand(43)+1,img=kit.blank(w,h),dst=kit.blank(w,h);
    for(let j=0;j<i%80;j++)img.data[4*rand(w*h)+rand(4)]=rand(255)+1;
    const cap=1+rand(9);
    const plan=texturePlan(kit,core,atlas([dst]),atlas([img]),{tile:rand(9)+1,callCost:rand(400),maxCalls:cap});
    let bytes=0;
    for(const r of plan.pages[0].regions){
      assert(r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=w&&r.y+r.h<=h);
      kit.copyRect(img,dst,r.x,r.y,r.w,r.h,r.x,r.y);bytes+=r.w*r.h*4;
    }
    assert.deepEqual(dst,img);assert.equal(bytes,plan.bytes);assert(plan.calls<=cap&&bytes<=plan.fullBytes);
  }
  for(const invalid of [{tile:0},{call_cost:-1},{max_calls:0},{width:1.2},{runs:[{row:0,start:0,end:1.1}]}]){
    assert(JSON.parse(core.uploads_json(JSON.stringify({width:8,height:8,tile:2,runs:[],...invalid}))).error);
  }
});

test("real encoded alternatives, page retirement, no-op, expansion and stable game progress",async()=>{
  const start=startingAtlas(kit),game=flightGame();
  const update=(base,scene,policy)=>flightUpdate(kit,core,Zip,base,scene,policy);
  for(let i=0;i<320;i++)game.step(1/60);
  assert(game.state.score>0);
  game.state.paused=true;
  const before={...game.state};
  const skin=await update(start,"skin","stable"),first=texturePlan(kit,core,start,skin.next);
  assert.equal(skin.rows.length,2);assert.deepEqual(skin.decision.frontier,["b0","b4"]);
  assert.equal(skin.mode,"patch");assert.equal(skin.next.layout.pages,2);assert(first.bytes<first.fullBytes*.05);
  assert.equal((await update(start,"skin","traffic")).bytes,skin.bytes);
  const compact=await update(skin.next,"skin","memory");
  const merge=texturePlan(kit,core,skin.next,compact.next);
  assert.equal(merge.retired,1);assert.equal(merge.bytes,4096);
  const repeat=await update(compact.next,"skin","balanced");
  assert.equal(repeat.mode,"skip");assert.equal(repeat.bytes,0);
  assert.equal(texturePlan(kit,core,compact.next,repeat.next).calls,0);
  const packedGate=await update(repeat.next,"gate","memory");
  assert.equal(packedGate.next.layout.pages,1);
  const expand=await update(repeat.next,"gate","stable");
  assert(texturePlan(kit,core,repeat.next,expand.next).pages[1].allocate);
  for(const [scene,packed] of [["skin",skin],["skin",compact],["gate",packedGate],["gate",expand]]){
    const assets=flightAssets(kit,scene);
    for(const p of packed.next.layout.placements)assert.deepEqual(kit.crop(packed.next.images[p.page],p),assets.get(p.id));
    game.draw(id=>assert(assets.has(id)),scene);
    game.step(.05);
  }
  assert.deepEqual(game.state,before);
  game.state.paused=false;game.steer(200);game.step(.02);assert(!game.state.auto);
  game.reset();assert.equal(game.state.score,0);
});

// Tiny software model of unpack state and texture storage. The browser
// example checks actual WebGL2 through framebuffer readback as well.
function mockGL(){
  let tex,fb,invalid=false;
  const state=new Map(),calls=[],deleted=[];
  const gl={NO_ERROR:0,calls,deleted,state,
    createTexture:()=>({}),isTexture:t=>!deleted.includes(t),deleteTexture:t=>deleted.push(t),
    isContextLost:()=>false,getError(){if(invalid){invalid=false;return 1285;}return 0;},
    getParameter:key=>state.get(key),
    FRAMEBUFFER_COMPLETE:1,createFramebuffer:()=>({}),deleteFramebuffer(){},
    bindFramebuffer(_,f){fb=f;},framebufferTexture2D(_,a,b,t){fb.texture=t;},
    checkFramebufferStatus:()=>fb.texture?1:0,
    readPixels(x,y,w,h,format,type,out){out.set(fb.texture.data);},
    bindTexture(_,t){tex=t;state.set(gl.TEXTURE_BINDING_2D,t);},
    texStorage2D(_,n,f,w,h){tex.w=w;tex.data=new Uint8Array(w*h*4);},
    bindBuffer:(key,b)=>state.set(key+"_BINDING",b),pixelStorei:(key,b)=>state.set(key,b),texParameteri(){},
    texSubImage2D(_,l,x,y,w,h,fmt,kind,data,off){
      if(gl.reject){invalid=true;return;}
      const stride=state.get(gl.UNPACK_ROW_LENGTH);
      assert.equal(state.get(gl.PIXEL_UNPACK_BUFFER_BINDING),null);
      for(const key of ["UNPACK_SKIP_ROWS","UNPACK_SKIP_PIXELS","UNPACK_FLIP_Y_WEBGL","UNPACK_PREMULTIPLY_ALPHA_WEBGL"])
        assert.equal(state.get(key),0);
      calls.push([x,y,w,h,off]);
      for(let r=0;r<h;r++){
        const a=off+4*r*stride;
        tex.data.set(data.subarray(a,a+4*w),4*((r+y)*tex.w+x));
      }
    }};
  for(const key of ["PACK_ALIGNMENT","PACK_ROW_LENGTH","PACK_SKIP_ROWS","PACK_SKIP_PIXELS","PIXEL_PACK_BUFFER","PIXEL_PACK_BUFFER_BINDING",
    "UNPACK_ALIGNMENT","UNPACK_ROW_LENGTH","UNPACK_SKIP_ROWS","UNPACK_SKIP_PIXELS","UNPACK_FLIP_Y_WEBGL",
    "UNPACK_PREMULTIPLY_ALPHA_WEBGL","PIXEL_UNPACK_BUFFER","PIXEL_UNPACK_BUFFER_BINDING","TEXTURE_BINDING_2D"]){
    gl[key]=key;state.set(key,1);
  }
  return gl;
}

test("strided subimages restore GL state, reject stale diffs, clean up failed uploads and rebuild",()=>{
  const gl=mockGL(),initial=new Map(gl.state),bank=textureBank(gl,kit,core);
  const a=atlas([kit.blank(11,7),kit.blank(11,7)]),b=atlas([kit.blank(11,7)]);
  b.images[0].data[4*(5*11+9)]=181;
  bank.prepare(a)();const stale=bank.prepare(a);
  const t=bank.texture(0),retired=bank.texture(1);
  const plan=bank.prepare(b,{tile:4})();
  assert.equal(plan.calls,1);assert.deepEqual(gl.calls.at(-1),[8,4,3,3,208]);
  assert.deepEqual(gl.state,initial);assert.equal(bank.texture(0),t);
  assert.deepEqual(t.data,b.images[0].data);assert(gl.deleted.includes(retired));
  assert.throws(stale,/纹理已改变/);
  assert.equal(bank.prepare(b)().calls,0);
  gl.reject=true;assert.throws(bank.prepare(a),/WebGL/);assert.deepEqual(gl.state,initial);
  assert.equal(bank.texture(0),undefined);
  gl.reject=false;assert.equal(bank.prepare(b)().bytes,11*7*4);
  assert(bank.prepare(atlas([kit.blank(7,11)]))().pages[0].allocate);
  bank.dispose();assert.equal(bank.texture(0),undefined);
});

test("a wrong planner byte count invalidates the upload instead of reporting success",()=>{
  const gl=mockGL(),wrong={uploads_json(text){
    const result=JSON.parse(core.uploads_json(text));
    return JSON.stringify({...result,bytes:0});
  }};
  const bank=textureBank(gl,kit,wrong),a=atlas([kit.blank(8,8)]),b=atlas([kit.blank(8,8)]);
  b.images[0].data[0]=255;
  bank.prepare(a)();gl.calls.length=0;
  assert.throws(bank.prepare(b),/实际纹理写入量与上传计划不一致/);
  assert.equal(gl.calls.length,1);
  assert.equal(bank.texture(0),undefined);
  assert.deepEqual(bank.prepare(a)().submitted,{bytes:256,calls:1});
  assert.equal(bank.verify(),1);
  bank.dispose();
});

// Use the actual app with a deterministic frame queue. The device can lose
// its context before the engine import, during GL calls or while awaiting JS.
function openFlight(overrides={}){
  const gl=mockGL(),game=flightGame(),listeners={},nodes=new Map();
  const frames=[];
  let download,now=0,lost=false;
  gl.isContextLost=()=>lost;
  gl.finish=()=>{};
  const element=()=>({addEventListener(){},setAttribute(){},replaceChildren(){},append(){},remove(){},
    classList:{toggle(){}},click(){download=this.href;},getContext:()=>({
      createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),putImageData(){},strokeRect(){}
    })});
  const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
  const field=get("field");
  field.getContext=()=>gl;
  field.addEventListener=(name,fn)=>{listeners[name]=fn;};
  field.getBoundingClientRect=()=>({top:0,height:480});
  field.setPointerCapture=()=>{};
  field.hasPointerCapture=()=>true;
  get("scene").value="skin";get("strategy").value="stable";
  const document={getElementById:get,createElement:element,querySelectorAll:()=>[],body:element(),addEventListener(){}};
  const source=readFileSync(new URL("../../examples/webgl/app.mjs",import.meta.url),"utf8");
  const loaded=vm.runInNewContext("(async()=>{"+source+"})()",{
    document,window:{png:PNG,JSZip:Zip,addEventListener:(name,fn)=>{listeners[name]=fn;}},
    requestAnimationFrame:fn=>frames.push(fn),crypto,performance,Blob,setTimeout(){},
    URL:{createObjectURL:b=>b,revokeObjectURL(){}},
    EMBEDDED_ENGINE:readFileSync(new URL("../../cli/engine.mjs",import.meta.url),"base64"),
    createKit,flightUpdate,startingAtlas,textureBank,flightGame:()=>game,paintSky(){},flightRenderer:()=>()=>{},...overrides
  },{importModuleDynamically:vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER});
  const tick=(ms=16)=>{now+=ms;for(const fn of frames.splice(0))fn(now);};
  const key=(event,key)=>listeners[event]({key,target:{tagName:"CANVAS"},preventDefault(){}});
  const sprites=()=>{const items=[];game.draw((...quad)=>items.push(quad),"skin");return items;};
  const lose=()=>{
    lost=true;
    let prevented=false;
    listeners.webglcontextlost({preventDefault(){prevented=true;}});
    assert(prevented);
  };
  const restore=()=>{lost=false;return listeners.webglcontextrestored();};
  const save=async()=>{
    assert.equal(get("save").disabled,false);
    download=null;
    await get("save").onclick();
    assert.equal(download.type,"application/json");
    return JSON.parse(await download.text());
  };
  return {gl,game,get,field,loaded,tick,key,sprites,frames,lose,restore,save};
}

test("live flight preserves manual controls and score across a swap, then submits zero bytes on repeat",async t=>{
  const {gl,game,get,loaded,tick,key,sprites,save}=openFlight();
  await loaded;
  assert.equal(get("apply").disabled,false,get("status").textContent);
  async function swap(strategy,wire,bytes,calls,advance=()=>{}){
    get("scene").value="skin";get("strategy").value=strategy;
    const requested={...game.state},initialSprites=sprites();
    gl.calls.length=0;
    const updating=get("apply").onclick();
    assert.deepEqual(game.state,requested);
    assert.deepEqual(sprites(),initialSprites);
    advance();
    const before={...game.state},drawn=sprites();
    assert(before.score>=requested.score);
    await updating;
    assert.match(get("status").textContent,/航行进度保留/);
    assert.deepEqual(game.state,before);
    assert.deepEqual(sprites(),drawn);
    const report=await save();
    assert.deepEqual(report.flight,{requested,before,after:before,preserved:true});
    assert.equal(report.scoreAtUpdate,before.score);
    assert.equal(report.bytes,wire);
    const written=gl.calls.reduce((sum,[,,w,h])=>sum+w*h*4,0);
    assert.deepEqual([written,gl.calls.length],[bytes,calls]);
    assert.deepEqual(report.upload.submitted,{bytes:written,calls:gl.calls.length});
    assert.equal(get("upload").textContent,written.toLocaleString("zh-CN")+" B");
    assert.equal(get("wire").textContent,wire.toLocaleString("zh-CN")+" B");
    assert(get("calls").textContent.startsWith(gl.calls.length+" 次 · "));
    assert.equal(get("score").textContent,String(before.score).padStart(6,"0"));
    assert.equal(get("mode").textContent,"手动驾驶");
    assert(get("status").textContent.includes(before.score+" → "+before.score));
    if(before.paused)assert.equal(get("pauseNote").hidden,false);
    assert.equal(report.verifiedPages,report.upload.pages.length);
    t.diagnostic(JSON.stringify({strategy,score:before.score,streak:before.streak,wire,written,calls}));
    return report;
  }
  for(let i=0;i<320;i++)tick();
  assert(game.state.score>0&&game.state.streak>1);
  key("keydown","ArrowDown");
  const live=await swap("stable",3491,3520,5,tick);
  assert(live.flight.before.time>live.flight.requested.time);
  assert(live.flight.requested.auto&&!live.flight.after.auto);
  const goal=game.state.goal;
  tick();assert(game.state.goal>goal); // held key remains active
  key("keyup","ArrowDown");
  get("pause").onclick();
  const frozen={...game.state};
  assert(frozen.paused&&!frozen.auto);
  await swap("memory",4148,4096,1,tick);
  const repeat=await swap("memory",0,0,0,tick);
  assert.equal(repeat.mode,"skip");
  assert.deepEqual(game.state,frozen);
  get("pause").onclick();tick();
  key("keydown","ArrowUp");tick();key("keyup","ArrowUp");
  assert(game.state.goal<frozen.goal&&game.state.time>frozen.time);
  assert.notEqual(game.state.y,frozen.y);
  get("pilot").onclick();
  for(let i=0;i<320;i++)tick();
  assert(game.state.auto&&game.state.score>frozen.score);
});

test("device loss freezes progress before the browser sends its event",async()=>{
  const f=openFlight();
  const {gl,get,game,field,key,tick,lose,restore,save}=f;
  await f.loaded;
  for(let i=0;i<320;i++)tick();
  get("pause").onclick();
  await get("apply").onclick();
  const before={...game.state},sprites=f.sprites(),isLost=gl.isContextLost;
  assert(before.score>0&&before.paused);
  for(const input of [
    ()=>get("reset").onclick(),()=>get("pilot").onclick(),()=>get("pause").onclick(),
    ()=>field.onpointerdown({pointerId:1,clientY:88}),
    ()=>field.onpointermove({pointerId:1,clientY:96}),()=>key("keydown","ArrowDown"),
    ()=>get("apply").onclick(),()=>get("compare").onclick()
  ]){
    gl.isContextLost=()=>true;
    input();
    assert.equal(get("reset").disabled,true);
    assert.deepEqual(game.state,before);
    assert.equal((await save()).history.length,1);
    gl.isContextLost=isLost;
    lose();tick(12000);await restore();
    assert.deepEqual(game.state,before);
    assert.deepEqual(f.sprites(),sprites);
    const snapshot=await save();
    assert.deepEqual(snapshot.recovery.before,before);
    assert.deepEqual(snapshot.recovery.after,before);
    assert.equal(snapshot.recovery.interrupted,null);
    assert.equal(snapshot.history.length,1);
  }
});

test("loss during engine import starts exactly one clock, whichever finishes first",async()=>{
  for(const early of [true,false]){
    const {loaded,lose,restore,frames,get,tick,game}=openFlight();
    lose();
    if(early)restore();
    await loaded;
    if(!early){
      assert.equal(frames.length,0);
      assert(get("apply").disabled);
      restore();
    }
    assert.equal(get("apply").disabled,false);
    assert.equal(frames.length,1);
    tick();tick();
    assert.equal(game.state.time,.016);
    assert.match(get("verify").textContent,/2 页纹理读回/);
  }
});

test("a stuck Worker is terminated, its replacement owns the lock, and frozen inputs are ignored",async()=>{
  const workers=[];
  class Worker {
    constructor(){workers.push(this);}
    postMessage(req){this.req=req;}
    terminate(){this.done=true;}
  }
  const {loaded,get,game,field,lose,restore,sprites,tick,key,gl,save}=openFlight({Worker});
  await loaded;
  for(let i=0;i<320;i++)tick();
  key("keydown","ArrowDown");tick();
  const frozen={...game.state},drawn=sprites();
  assert(!frozen.auto&&frozen.score>0);
  const old=get("apply").onclick();
  gl.calls.length=0;
  lose();
  field.onpointerdown({pointerId:1,clientY:84});
  field.onpointermove({pointerId:1,clientY:98});
  key("keydown","ArrowUp");
  tick(18000);
  assert.deepEqual(game.state,frozen);
  assert(get("apply").disabled);
  const resumed=restore();
  await old;
  assert(workers[0].done);
  assert.equal(workers.length,2);
  workers[0].onmessage({data:{error:"stale worker"}});
  assert(get("apply").disabled);
  assert.match(get("status").textContent,/重新规划/);
  assert.equal(gl.calls.length,2); // rebuild only, before the new patch
  const {base,scene,strategy}=workers[1].req;
  workers[1].onmessage({data:{result:await flightUpdate(kit,core,Zip,base,scene,strategy)}});
  await resumed;
  tick(5000);
  assert.deepEqual(game.state,frozen);
  assert.deepEqual(sprites(),drawn);
  assert.equal(get("apply").disabled,false);
  const report=await save();
  assert.equal(report.retried,true);
  assert.equal(report.recovery.interrupted,"apply");
  assert.deepEqual(report.recovery.before,frozen);
  assert.deepEqual(report.recovery.after,frozen);
  assert.deepEqual(report.recovery.upload,{bytes:196608,calls:2});
  assert.deepEqual(report.upload.submitted,{bytes:3520,calls:5});
  tick();
  assert.equal(game.state.goal,frozen.goal);
  assert(game.state.time>frozen.time);
  const intervals=(await save()).frameIntervalsMs;
  assert(intervals.every(n=>n===16));
});

test("late fallback failures cannot overwrite a recovered update or the last export",async()=>{
  let rejectOld,started;
  const entered=new Promise(resolve=>{started=resolve;});
  let attempts=0;
  const {loaded,get,game,tick,lose,restore,save}=openFlight({flightUpdate(...args){
    if(++attempts===1)return new Promise((_,reject)=>{rejectOld=reject;started();});
    return flightUpdate(...args);
  }});
  await loaded;
  for(let i=0;i<320;i++)tick();
  get("pause").onclick();
  const frozen={...game.state};
  const pending=get("apply").onclick();
  await entered;
  lose();await restore();
  const status=get("status").textContent;
  rejectOld(new Error("stale failure"));await pending;
  assert.equal(get("status").textContent,status);
  assert.equal(attempts,2);
  assert.deepEqual(game.state,frozen);
  const report=await save();
  assert(report.retried&&report.recovery.preserved);
  assert.equal(report.to,"skin");
  const comparing=get("compare").onclick();
  lose();await restore();tick();await comparing;
  assert.match(get("status").textContent,/可重新对比/);
  const retained=await save();
  assert.equal(retained.recovery.interrupted,"compare");
  assert.equal(retained.recovery.count,2);
  assert.deepEqual(retained.rows,report.rows);
  assert.equal(retained.comparison,undefined);
  const fresh=get("compare").onclick();
  for(let i=0;i<13;i++){tick();await new Promise(resolve=>setImmediate(resolve));}
  await fresh;
  assert.equal((await save()).comparison.full.length,12);
});

test("loss inside upload restores the committed page, retries once, then skips a repeat",async()=>{
  const {loaded,gl,get,game,tick,lose,restore,save}=openFlight();
  await loaded;
  await get("apply").onclick();
  get("strategy").value="memory";
  await get("apply").onclick();
  for(let i=0;i<320;i++)tick();
  const frozen={...game.state};
  get("scene").value="gate";
  get("strategy").value="stable"; // force page allocation during recovery
  const write=gl.texSubImage2D;
  gl.texSubImage2D=(...args)=>{write(...args);gl.texSubImage2D=write;lose();};
  await get("apply").onclick();
  assert(get("apply").disabled);
  tick(5000);
  await restore();
  const report=await save();
  assert.deepEqual(game.state,frozen);
  assert.equal(report.from,"skin");
  assert.equal(report.to,"gate");
  assert.equal(report.recovery.scene,"skin");
  assert.deepEqual(report.recovery.upload,{bytes:98304,calls:1});
  assert.equal(report.verifiedPages,2);
  assert(report.retried);
  await get("apply").onclick();
  const repeat=await save();
  assert.equal(repeat.bytes,0);
  assert.deepEqual(repeat.upload.submitted,{bytes:0,calls:0});
});

test("one download retains separate recovery, comparison and skip records across three losses",async()=>{
  const {loaded,get,game,tick,key,lose,restore,save}=openFlight();
  await loaded;
  for(let i=0;i<320;i++)tick();
  key("keydown","ArrowDown");tick();key("keyup","ArrowDown");
  get("pause").onclick();
  const frozen={...game.state};
  assert(frozen.score>0&&frozen.paused&&!frozen.auto);
  for(const strategy of ["stable","memory","memory"]){
    get("strategy").value=strategy;
    const pending=get("apply").onclick();
    lose();tick(12000);await restore();await pending;
    assert.deepEqual(game.state,frozen);
    if(strategy==="stable"){
      const comparing=get("compare").onclick();
      for(let i=0;i<13;i++){tick();await new Promise(resolve=>setImmediate(resolve));}
      await comparing;
    }
  }
  const data=await save();
  assert.equal(data.mode,"skip");
  assert.equal(checkFlight(data),frozen.score);
  for(const corrupt of [
    rows=>{rows[0].comparison.full.pop();},
    rows=>{rows[1].flight.after.score++;},
    rows=>{rows[1].upload.pages[0].regions[0].x=128;},
    rows=>{rows[0].upload.pages[0].regions[0].x+=32;},
    rows=>{rows[0].upload.pages.reverse();},
    rows=>{rows[0].recovery.preserved="false";},
    rows=>{rows[1].scoreAtUpdate=0;},
    rows=>{rows[1].rows.find(r=>r.metrics.id===rows[1].decision.selected).mode="skip";},
    rows=>{rows[1].rows.find(r=>r.metrics.id==="b4").budgets=[];},
    rows=>{rows[1].rows.find(r=>r.metrics.id==="b4").metrics.anchor_moves=0;},
    rows=>{rows[1].rows.find(r=>r.metrics.id==="b4").metrics.moved_area="0";},
    rows=>{rows[0].upload.pages[0].dirty_regions=0;},
    rows=>{delete rows[0].execution;},
    rows=>{rows[0].elapsedMs=-1;},
    rows=>{rows[2].recovery.upload.bytes=0;},
    rows=>{rows[2].upload.submitted.bytes=98304;},
    rows=>{rows.reverse();}
  ]){
    const broken=structuredClone(data);
    corrupt(broken.history);
    assert.throws(()=>checkFlight(broken));
  }
  const inconsistent=structuredClone(data);
  inconsistent.upload.submitted={bytes:98304,calls:1};
  assert.throws(()=>checkFlight(inconsistent),/顶层更新/);
  for(const recovery of [undefined,data.history[1].recovery,
    {...data.recovery,preserved:false},{...data.recovery,upload:{bytes:0,calls:0}}]){
    assert.throws(()=>checkFlight({...data,recovery}),/顶层恢复/);
  }
  assert.deepEqual(data.history.map(r=>[r.updateNumber,r.bytes,r.upload.submitted.bytes,
    r.upload.submitted.calls,r.recovery.count,r.recovery.upload.bytes]),[
    [1,3491,3520,5,1,196608],[2,4148,4096,1,2,196608],[3,0,0,0,3,98304]
  ]);
  assert.equal(data.history[0].comparison.partial.length,12);
  assert.equal(data.history[0].comparison.full.length,12);
  assert.equal(data.history[1].comparison,undefined);
  for(const row of data.history){
    assert(row.retried&&row.recovery.preserved&&row.flight.preserved);
    assert.deepEqual(row.flight.after,frozen);
    assert.equal(row.history,undefined);
  }
  // An idle restore changes session metadata, never a completed update.
  lose();
  assert.deepEqual((await save()).history,data.history);
  await restore();
  const later=await save();
  assert.equal(later.recovery.count,4);
  assert.deepEqual(later.history,data.history);
  assert.equal(checkFlight(later),frozen.score);
  for(const change of [
    ()=>({score:frozen.score}),s=>({...s,y:403}),s=>({...s,goal:null}),
    s=>({...s,time:-1}),s=>({...s,paused:1}),s=>({...s,auto:"false"}),s=>({...s,streak:0.5})
  ]){
    const state=change(frozen);
    const recovery={...later.recovery,before:state,after:{...state}};
    assert.throws(()=>checkFlight({...later,recovery}),/顶层恢复/);
  }
  const resumed={...frozen,paused:false,auto:true,time:frozen.time+1};
  assert.equal(checkFlight({...later,recovery:{...later.recovery,before:resumed,after:{...resumed}}}),frozen.score);
  later.recovery.upload.bytes=0;
  assert.throws(()=>checkFlight(later),/顶层恢复/);
  for(let i=0;i<6;i++)await get("apply").onclick();
  const bounded=await save();
  assert.deepEqual(bounded.history.map(r=>r.updateNumber),[2,3,4,5,6,7,8,9]);
  assert.equal(bounded.history.at(-1).recovery,undefined);
  assert.equal(bounded.history.at(-1).retried,false);
  assert.equal(bounded.recovery.count,4);
});

test("another loss during retry keeps the last successful record and allows manual retry",async()=>{
  const {loaded,get,lose,restore,save}=openFlight();
  await loaded;
  await get("apply").onclick();
  const previous=await save();
  get("strategy").value="memory";
  const old=get("apply").onclick();
  lose();
  const retry=restore();
  lose();await restore();
  await Promise.all([old,retry]);
  assert.match(get("status").textContent,/手动重试/);
  assert.equal(get("apply").disabled,false);
  const saved=await save();
  assert.equal(saved.recovery.count,2);
  assert.deepEqual(saved.history,previous.history);
  assert.deepEqual(saved.upload,previous.upload);
  assert.deepEqual(saved.rows,previous.rows);
  await get("apply").onclick();
  const next=await save();
  assert.equal(next.retried,false);
  assert.equal(next.verifiedPages,1);
});
