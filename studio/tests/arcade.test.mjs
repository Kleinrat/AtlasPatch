import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import * as core from "../../cli/engine.mjs";
import {texturePlan,textureBank} from "../../examples/webgl/textures.mjs";
import {flightUpdate,startingAtlas,flightAssets} from "../../examples/webgl/flight.mjs";
import {flightGame} from "../../examples/webgl/renderer.mjs";
import PNG from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
const kit=createKit(PNG,Zip,core.validate_json,core.regions_json);
const atlas=images=>kit.validated({width:images[0].width,height:images[0].height,pages:images.length,placements:[]},images);

test("offline Arcade embeds the distributed engine, worker, notices and no external resources",()=>{
  const html=readFileSync(new URL("../AtlasPatch-Arcade.html",import.meta.url),"utf8");
  const engine=html.match(/const EMBEDDED_ENGINE="([^"]+)"/)[1];
  assert.deepEqual(Buffer.from(engine,"base64"),readFileSync(new URL("../../cli/engine.mjs",import.meta.url)));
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
  const expand=await update(repeat.next,"gate","balanced");
  assert(texturePlan(kit,core,repeat.next,expand.next).pages[1].allocate);
  for(const [scene,packed] of [["skin",skin],["skin",compact],["gate",expand]]){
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
  let tex,invalid=false;
  const state=new Map(),calls=[],deleted=[];
  const gl={NO_ERROR:0,calls,deleted,state,
    createTexture:()=>({}),isTexture:t=>!deleted.includes(t),deleteTexture:t=>deleted.push(t),
    isContextLost:()=>false,getError(){if(invalid){invalid=false;return 1285;}return 0;},
    getParameter:key=>state.get(key),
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
  for(const key of ["UNPACK_ALIGNMENT","UNPACK_ROW_LENGTH","UNPACK_SKIP_ROWS","UNPACK_SKIP_PIXELS","UNPACK_FLIP_Y_WEBGL",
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
