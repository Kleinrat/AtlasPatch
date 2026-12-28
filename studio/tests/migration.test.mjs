import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {execFileSync} from "node:child_process";
import * as core from "../../cli/engine.mjs";
import {migrationBank,migrationQueue} from "../../examples/webgl/migration.mjs";
import {cargoCatalog} from "../../examples/webgl/migration-scene.mjs";

test("standalone Migration contains the distributed engine and can run offline",()=>{
  const dir=mkdtempSync(join(tmpdir(),"atlas-migration-"));
  try{
    const root=fileURLToPath(new URL("../../",import.meta.url)),output=join(dir,"迁移 #1.html");
    execFileSync(process.platform==="win32"?"python":"python3",["examples/webgl/build_migration.py","--output",output],{cwd:root});
    const html=readFileSync(output,"utf8");
    const engine=html.match(/const EMBEDDED_ENGINE="([^"]+)"/)[1];
    assert(Buffer.from(engine,"base64").equals(readFileSync(join(root,"cli/engine.mjs"))));
    assert.match(html,/MoonBit-core-LICENSE/);
    assert.doesNotMatch(html,/<(?:script|link|img)[^>]+(?:src|href)=/i);
    execFileSync(process.execPath,["--input-type=module","--check"],{
      input:html.match(/<script type="module">([\s\S]*?)<\/script>/)[1]});
  }finally{rmSync(dir,{recursive:true,force:true});}
});

// Model only the framebuffer-to-texture, unpack and readback operations used by
// migrationBank. Log payloads from GL arguments, independently of the planner.
function device(){
  const state=new Map(),live=new Set(),calls=[];
  let error=0;
  function blit(kind,src,stride,offset,dst,row,at,w,h){
    assert(src&&dst&&src!==dst,"in-place feedback");
    calls.push({kind,bytes:w*h*4});
    if(gl.reject===kind){error=1285;return;}
    for(let y=0;y<h;y++)for(let x=0;x<w*4;x++)dst[at+4*row*y+x]=src[offset+4*stride*y+x];
    if(gl.corrupt===kind)dst[at]^=1;
  }
  const texture=()=>state.get(gl.TEXTURE_BINDING_2D);
  const source=()=>state.get(gl.READ_FRAMEBUFFER_BINDING).source;
  const gl={
    state,live,calls,NO_ERROR:0,FRAMEBUFFER_COMPLETE:1,
    isContextLost:()=>!!gl.lost,getError(){const n=error;error=0;return n;},
    getParameter:k=>state.get(k),pixelStorei:(k,v)=>state.set(k,v),
    bindBuffer:(k,b)=>state.set(k+"_BINDING",b),
    bindTexture(_,t){state.set(gl.TEXTURE_BINDING_2D,t);},
    createTexture(){const t={};live.add(t);return t;},
    deleteTexture(t){assert(live.delete(t));},
    texStorage2D(_,level,fmt,w,h){Object.assign(texture(),{w,data:new Uint8Array(w*h*4)});},
    texParameteri(){},
    createFramebuffer:()=>({}),deleteFramebuffer(){},
    bindFramebuffer(_,f){state.set(gl.READ_FRAMEBUFFER_BINDING,f);},
    framebufferTexture2D(_,a,b,t){state.get(gl.READ_FRAMEBUFFER_BINDING).source=t;},
    checkFramebufferStatus:()=>live.has(source())?1:0,
    copyTexSubImage2D(_,l,x,y,sx,sy,w,h){
      const src=source(),dst=texture();
      blit("copy",src.data,src.w,4*(sy*src.w+sx),dst.data,dst.w,4*(y*dst.w+x),w,h);
    },
    texSubImage2D(_,l,x,y,w,h,fmt,type,data,off){
      const dst=texture();
      assert.equal(state.get(gl.PIXEL_UNPACK_BUFFER_BINDING),null);
      assert.equal(state.get(gl.UNPACK_FLIP_Y_WEBGL),0);
      blit("upload",data,state.get(gl.UNPACK_ROW_LENGTH),off,dst.data,dst.w,4*(y*dst.w+x),w,h);
    },
    readPixels(x,y,w,h,fmt,type,data){
      const src=source();
      assert.equal(state.get(gl.PIXEL_PACK_BUFFER_BINDING),null);
      assert.equal(state.get(gl.PACK_SKIP_ROWS),0);
      blit("read",src.data,src.w,4*(y*src.w+x),data,w,0,w,h);
    }
  };
  for(const key of ["PACK_ALIGNMENT","PACK_ROW_LENGTH","PACK_SKIP_ROWS","PACK_SKIP_PIXELS",
    "UNPACK_ALIGNMENT","UNPACK_ROW_LENGTH","UNPACK_SKIP_ROWS","UNPACK_SKIP_PIXELS",
    "UNPACK_FLIP_Y_WEBGL","UNPACK_PREMULTIPLY_ALPHA_WEBGL","PIXEL_PACK_BUFFER","PIXEL_UNPACK_BUFFER",
    "PIXEL_PACK_BUFFER_BINDING","PIXEL_UNPACK_BUFFER_BINDING","TEXTURE_BINDING_2D","READ_FRAMEBUFFER_BINDING"]){
    gl[key]=key;state.set(key,13);
  }
  return gl;
}

function drive(gl,bank,job,target,frameBytes,frameCalls){
  const start=bank.current,state=new Map(gl.state);
  const old=Array.from({length:start?.layout.pages??0},(_,i)=>bank.texture(i));
  const totals={copy:0,upload:0,read:0};
  for(let frame=1;frame<=5000;frame++){
    const i=gl.calls.length;
    const step=job.advance();
    const calls=gl.calls.slice(i);
    let bytes=0;
    for(const call of calls){bytes+=call.bytes;totals[call.kind]+=call.bytes;}
    assert.deepEqual(step.frame,{bytes,calls:calls.length});
    assert(bytes<=frameBytes&&calls.length<=frameCalls);
    assert.deepEqual(gl.state,state);
    if(!step.done){
      assert(calls.length>0);
      assert.equal(bank.current,start);
      old.forEach((t,i)=>assert.equal(bank.texture(i),t));
      continue;
    }
    assert.deepEqual(job.expected,totals);
    assert.equal(step.total.frames,frame);
    assert.equal(gl.live.size,target.layout.pages);
    assert.deepEqual(bank.current.layout,target.layout);
    assert.deepEqual(bank.current.page_ids,target.page_ids);
    target.images.forEach((img,i)=>assert.deepEqual(bank.texture(i).data,img.data));
    assert.throws(job.advance,/版本/);
    return totals;
  }
  assert.fail("stalled transfer");
}

test("two physical moves retire sparse pages, cross-page copies, zero writes on repeat, CPU fallback",async()=>{
  const gl=device(),bank=migrationBank(gl,core);
  const {full,compact,accent,fixed,free}=cargoCatalog(core);
  assert.equal(fixed.layout.pages,4);
  assert.equal(free.layout.pages,2);
  assert.equal(free.moves,2);
  assert.deepEqual(new Set(free.page_ids),new Set([309,412]));
  const run=async(target,allowCopy=true)=>{
    const job=await bank.begin(target,{frameBytes:128,frameCalls:1,allowCopy});
    return drive(gl,bank,job,target,128,1);
  };
  assert.deepEqual(await run(full),{upload:16384,copy:0,read:16384});
  await assert.rejects(bank.begin(compact,{maxStagingBytes:"8191"}),/staging/);
  assert.equal(gl.live.size,4);
  assert.deepEqual(await run(compact),{upload:0,copy:8192,read:8192});
  const t=bank.texture(0);
  assert.deepEqual(await run(compact),{upload:0,copy:0,read:8192});
  assert.equal(bank.texture(0),t);
  assert.deepEqual(await run(accent),{upload:256,copy:3840,read:8192});
  await run(full);
  assert.deepEqual(await run(compact,false),{upload:8192,copy:0,read:8192});
  bank.dispose();assert.equal(gl.live.size,0);
});

test("cancel during hashing or copying, reject stale generations, preserve the old bank on GL errors",async()=>{
  const gl=device(),bank=migrationBank(gl,core),{full,compact}=cargoCatalog(core);
  const job=await bank.begin(full);
  drive(gl,bank,job,full,262144,32);
  const old=bank.current,oldTextures=new Set(gl.live),state=new Map(gl.state);
  const pending=assert.rejects(bank.begin(compact),/取消/);
  await assert.rejects(bank.begin(compact),/正在进行/);
  assert(bank.cancel());
  const slow=await bank.begin(compact,{frameBytes:128});
  await pending;
  assert(!slow.advance().done);slow.cancel();
  assert.deepEqual(gl.live,oldTextures);
  for(const [flag,kind,message] of [["reject","copy",/WebGL/],["corrupt","copy",/读回/],["reject","read",/WebGL/]]){
    gl[flag]=kind;
    const current=await bank.begin(compact);
    assert.throws(slow.advance,/取消/);
    slow.cancel();
    assert.throws(current.advance,message);
    assert.deepEqual(gl.state,state);
    assert.deepEqual(gl.live,oldTextures);
    assert.equal(bank.current,old);
    gl[flag]=null;
  }
  drive(gl,bank,await bank.begin(compact,{ifGeneration:old.generation}),compact,262144,32);
  await assert.rejects(bank.begin(full,{ifGeneration:old.generation}),/版本/);
});

test("loss halfway through a transaction restores only the last commit, even after a failed recovery",async()=>{
  const gl=device(),bank=migrationBank(gl,core),{full,compact}=cargoCatalog(core);
  drive(gl,bank,await bank.begin(full),full,262144,32);
  const pending=await bank.begin(compact,{frameBytes:64,frameCalls:1});
  pending.advance();gl.lost=true;gl.live.clear();bank.contextLost();
  assert.equal(bank.current,null);
  assert.equal(bank.texture(0),undefined);
  assert.throws(pending.advance,/取消/);
  gl.lost=false;
  await assert.rejects(bank.begin(compact),/恢复/);
  gl.reject="upload";
  assert.throws((await bank.restore()).advance,/WebGL/);
  assert.equal(gl.live.size,0);
  gl.reject=null;
  const restored=drive(gl,bank,await bank.restore({frameBytes:512,frameCalls:2}),full,512,2);
  assert.deepEqual(restored,{upload:16384,copy:0,read:16384});
  drive(gl,bank,await bank.begin(compact),compact,262144,32);
});

function small(width=7,height=3){
  const page_ids=[317,19],placements=[],images=[];
  for(const [page,id] of ["__proto__","two"].entries()){
    placements.push({id,page,x:1,y:1,w:width-2,h:height-1});
    const data=new Uint8Array(width*height*4);
    data[(width+1)*4]=page+25; // hidden RGB under zero alpha is significant
    images.push({width,height,data});
  }
  return {layout:{width,height,placements,pages:2},images,page_ids};
}

test("validate CPU keys and zero gaps, freeze caller bytes, reorder physical pages, clear newly empty pages",async()=>{
  const gl=device(),bank=migrationBank(gl,core),opts={frameBytes:11,frameCalls:2};
  const original=small(),target=small();
  const work=bank.begin(target,opts);
  target.images[0].data.fill(255);
  target.layout.placements[0].x=0;
  target.page_ids.reverse();
  drive(gl,bank,await work,original,11,2);
  const keys=bank.current.keys;
  const wrong=small();
  wrong.images[0].data[32]++;
  await assert.rejects(bank.begin({...wrong,keys}),/内容键/);
  const gap=small();
  gap.images[0].data[0]=77;
  await assert.rejects(bank.begin(gap),/空隙/);
  await assert.rejects(bank.begin({...original,page_ids:[1,1]}),/物理页/);
  await assert.rejects(bank.begin(original,{frameBytes:3}),/预算/);
  const reordered=small(),old=bank.texture(0);
  reordered.images.reverse();reordered.page_ids.reverse();
  for(const p of reordered.layout.placements)p.page=1-p.page;
  const reuse=await bank.begin({...reordered,keys},{...opts,maxStagingBytes:"0"});
  assert.equal(reuse.stagingBytes,0);
  assert.deepEqual(drive(gl,bank,reuse,reordered,11,2),{copy:0,upload:0,read:168});
  assert.equal(bank.texture(1),old);
  reordered.layout.placements.shift();reordered.images[1].data.fill(0);
  drive(gl,bank,await bank.begin(reordered,opts),reordered,11,2);
  const larger=small(12,6);
  assert.equal(drive(gl,bank,await bank.begin(larger,opts),larger,11,2).copy,0);
  const empty={layout:{width:12,height:6,pages:0,placements:[]},images:[],page_ids:[]};
  drive(gl,bank,await bank.begin(empty),empty,262144,32);
});

test("bursts keep only the latest queued target, replan after loss and enforce generation preconditions",async()=>{
  const gl=device(),bank=migrationBank(gl,core),queue=migrationQueue(bank);
  const {full,compact,accent}=cargoCatalog(core);
  const slow={frameBytes:256,frameCalls:2};
  async function finish(){
    await queue.ready;
    for(let i=0;i<1024;i++){
      const step=queue.advance();
      if(step?.done)return step;
    }
    assert.fail("queue stalled");
  }
  queue.submit(full,{},"initial");
  assert.equal((await finish()).tag,"initial");
  queue.submit(compact,slow,"first");
  queue.submit(full,{},"discard");
  const owned=structuredClone(accent);
  queue.submit(owned,slow,"latest");
  owned.images[0].data.fill(0);
  assert.equal(queue.replaced,1);
  assert.equal((await finish()).tag,"first");
  assert.equal((await finish()).tag,"latest");
  assert(!queue.busy);
  assert.deepEqual(bank.texture(0).data,accent.images[0].data);
  queue.submit(full,slow,"abort");
  queue.submit(accent,slow,"older");
  await queue.ready;
  assert(!queue.advance().done);
  gl.lost=true;gl.live.clear();queue.contextLost();
  queue.submit(compact,slow,"during-loss");
  assert.equal(queue.replaced,2);
  assert.equal(queue.advance(),null);
  gl.lost=false;
  queue.restore(slow);
  assert((await finish()).restoring);
  assert.deepEqual(bank.texture(0).data,accent.images[0].data);
  const last=await finish();
  assert.equal(last.tag,"during-loss");
  assert.equal(last.total.upload,256);
  const ifGeneration=bank.current.generation;
  queue.submit(full,slow,"winner");
  queue.submit(compact,{ifGeneration},"stale");
  assert.equal((await finish()).tag,"winner");
  await queue.ready;
  assert.throws(queue.advance,/版本/);
  assert(!queue.busy&&!bank.busy);
  queue.submit(compact,slow);
  queue.submit(accent,slow);
  await queue.ready;queue.advance();
  queue.cancel();
  assert(!queue.busy&&!bank.busy);
  assert.equal(gl.live.size,4);
  assert.equal(bank.current.generation,ifGeneration+1);
});

test("loss detected by a GL operation before the event does not consume the waiting request",async()=>{
  const gl=device(),bank=migrationBank(gl,core),queue=migrationQueue(bank);
  const {full,compact,accent}=cargoCatalog(core);
  queue.submit(full);
  await queue.ready;
  assert(queue.advance().done);
  queue.submit(compact);
  queue.submit(accent,{},"retry after restore");
  await queue.ready;
  gl.lost=true;gl.live.clear();
  assert.throws(queue.advance,/上下文/);
  queue.contextLost();gl.lost=false;queue.restore();
  await queue.ready;
  assert(queue.advance().restoring);
  await queue.ready;
  assert.equal(queue.advance()?.tag,"retry after restore");
  assert(!queue.busy);
  assert.deepEqual(bank.texture(0).data,accent.images[0].data);

  const fresh=migrationQueue(migrationBank(gl,core));
  fresh.submit(full);fresh.submit(compact,{},"newest");
  gl.lost=true;gl.live.clear();fresh.contextLost();
  gl.lost=false;fresh.restore();
  await fresh.ready;
  assert.equal(fresh.advance()?.tag,"newest");
});
