import {test} from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import PNG from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
import {layout_json,layout_report_json,regions_json,validate_json} from "../../cli/engine.mjs";
import {scenarios,samplePair} from "../src/samples.mjs";
const k=createKit(PNG,Zip);
test("the file CLI verifies a real patch without global Web Crypto",()=>{
  const cli=fileURLToPath(new URL("../cli/atlas-delta.mjs",import.meta.url));
  const run=spawnSync(process.execPath,["--input-type=module","-e",
    'delete globalThis.crypto; await import("./cli/atlas-delta.mjs")',
    cli,"verify","examples/before","examples/sample-update.atpatch","examples/after"],{
    cwd:new URL("../",import.meta.url),encoding:"utf8"
  });
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),"OK: layout and every RGBA page match");
});
const wrap=img=>k.validated({width:img.width,height:img.height,pages:1,placements:[]},[img]);
test("auto picks the smaller PNG stream in both directions and keeps fixed policies stable",async()=>{
  // These stripes compress better with a dictionary at 32 px and RLE at 64.
  for(const width of [32,64]){
    const image=k.blank(width,64);
    for(let i=0;i<image.data.length;i++)image.data[i]=((i>>2)%8)*27+(i%4);
    const base=wrap(k.blank(width,64)),target=wrap(image);
    const rle=k.encode(image);
    const source=new PNG.PNG({width,height:64});
    source.data.set(image.data);
    const alternative=PNG.PNG.sync.write(source,{deflateStrategy:0,deflateLevel:6});
    assert.equal(alternative.length<rle.length,width===32);
    const expected=width===32?new Uint8Array(alternative):rle;
    const patch=await k.makePatch(base,target);
    const fixed=await k.makePatch(base,target,"full");
    const entry=async(bytes,name)=>(await Zip.loadAsync(bytes)).file(name).async("uint8array");
    assert.deepEqual(await entry(patch.bytes,"p0-0.png"),expected);
    assert.deepEqual(await entry(await k.writeAtlas(target),"page-0.png"),expected);
    assert.deepEqual(await entry(fixed.bytes,"p0-0.png"),rle);
    assert.deepEqual(await k.applyPatch(base,patch.bytes),target);
  }
});
const changeZip=async(bytes,fn)=>{
  const z=await Zip.loadAsync(bytes),m=JSON.parse(await z.file("patch.json").async("string"));
  await fn(z,m);z.file("patch.json",JSON.stringify(m));return z.generateAsync({type:"uint8array"});
};
test("replay, rollback and replace preserve the caller's RGBA subview",async()=>{
  const plan={width:3,height:2,pages:1,placements:[{id:"icon",page:0,x:2,y:1,w:1,h:1}]};
  const atlas=data=>k.validated(plan,[{width:3,height:2,data}]);
  const target=atlas(new Uint8Array(24));target.images[0].data[23]=97;
  const patch=await k.makePatch(atlas(new Uint8Array(24)),target);
  const invalid=await changeZip(patch.bytes,(_,m)=>m.target="0".repeat(64));
  for(const bytes of [Buffer.alloc(32),new Uint8Array(32)]){
    for(let offset=0;offset<4;offset++){
      bytes.fill(172);
      const view=bytes.subarray(offset,offset+24).fill(0),base=atlas(view),snapshot=Uint8Array.from(bytes);
      const check=output=>{
        assert.deepEqual(Uint8Array.from(bytes),snapshot);
        assert.deepEqual(output,target);
        assert.deepEqual([...k.changed(base.images[0],output.images[0]).mask],[0,0,0,0,0,1]);
      };
      await assert.rejects(k.applyPatch(base,invalid),/目标/);
      assert.deepEqual(Uint8Array.from(bytes),snapshot);
      check(await k.applyPatch(base,patch.bytes));
      check(k.replace(base,"icon",{width:1,height:1,data:Uint8Array.of(0,0,0,97)}));
    }
  }
});
test("a two-frame APNG cannot silently become an unchanged first frame",()=>{
  // 1x1 red then blue, generated with Pillow.
  const bytes=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAABAAAAAQAAAAAAAAAAAAEACgAAWn8w0AAAAA1JREFUeJxj+M/A8B8ABQAB/4mZPR0AAAAaZmNUTAAAAAEAAAABAAAAAQAAAAAAAAAAAAEACgAAwQzaBAAAABFmZEFUAAAAAnicY2Bg+P8fAAMCAf/1e6XXAAAAAElFTkSuQmCC","base64");
  assert.throws(()=>k.decode(bytes),/单帧/);
});
for(const scenario of scenarios){
  test("five strategies + exact replay: "+scenario.key,async()=>{
    const [a,b]=samplePair(k,scenario.key,layout_json),firstHash=await k.identity(a);
    const results=await k.compare(a,b);
    assert.equal(results.length,5);
    assert.ok(results.every(r=>r.verified));
    assert.ok(results[0].bytes<=Math.min(...results.slice(1).map(r=>r.bytes)));
    const d=await k.makePatch(a,b),out=await k.applyPatch(a,d.bytes);
    assert.deepEqual(out,b);
    assert.equal(await k.identity(a),firstHash);
    assert.deepEqual((await k.makePatch(a,b)).bytes,d.bytes);
  });
}
test("auto trims far-apart edits without losing invisible colour or alpha",async()=>{
  const a=k.blank(115,79);
  let seed=93;
  for(let i=0;i<a.data.length;i++)a.data[i]=(seed=Math.imul(seed,1664525)+1013904223)>>>24;
  a.data[3]=0;
  const b={...a,data:a.data.slice()};
  b.data[0]^=1;b.data[b.data.length-1]^=1;
  const base=wrap(a),target=wrap(b),auto=await k.makePatch(base,target);
  assert.equal(auto.changedPixels,2);
  assert.equal(auto.copiedPixels,2);
  assert.equal(auto.meta.pages[0].rects.length,2);
  assert(auto.bytes.length<(await k.makePatch(base,target,"8")).bytes.length);
  assert.deepEqual(await k.applyPatch(base,auto.bytes),target);
});
test("alpha-only and hidden RGB survive a trip through PNG",async()=>{
  const img=k.blank(17,19),other=k.blank(17,19);
  img.data.set([31,62,93,0]);other.data.set([31,62,91,0]);
  other.data[4+3]=1;
  const offset=4*(16+17*18);other.data.set([5,0,70,0],offset);
  assert.deepEqual(k.decode(k.encode(other)),other);
  const a=wrap(img),b=wrap(other),d=await k.makePatch(a,b,"8");
  assert.equal(d.changedPixels,3);assert.deepEqual(await k.applyPatch(a,d.bytes),b);
  assert.ok(d.summaries[0].rects.some(r=>r.w===1&&r.h===3));
});
test("metadata-only updates bind manifest even with identical pixels",async()=>{
  const [a,b]=samplePair(k,"same");
  b.layout=k.layout({...b.layout,placements:b.layout.placements.slice(1)});
  const d=await k.makePatch(a,b);assert.equal(d.changedPixels,0);
  assert.notEqual(d.meta.base,d.meta.target);
  await assert.rejects(k.applyPatch(b,d.bytes),/基线/);
  assert.deepEqual(await k.applyPatch(a,d.bytes),b);
});
test("rejects damaged bytes, wrong target digest, missing slices and bounds",async()=>{
  const [a,b]=samplePair(k,"edit"),d=await k.makePatch(a,b);
  const badCRC=d.bytes.slice();const first=badCRC.indexOf(137);badCRC[first+17]^=1;
  await assert.rejects(k.applyPatch(a,badCRC));
  await assert.rejects(k.applyPatch(a,await changeZip(d.bytes,(_,m)=>m.target="a".repeat(64))),/目标/);
  await assert.rejects(k.applyPatch(a,await changeZip(d.bytes,(z,m)=>z.remove(m.pages[0].rects[0].file))),/缺少/);
  await assert.rejects(k.applyPatch(a,await changeZip(d.bytes,(_,m)=>m.pages[0].rects[0].x=3000)),/越界/);
});
test("validates placements, page size, duplicate IDs and compatibility",async()=>{
  const [a,b]=samplePair(k,"toolbar"),r=a.layout.placements[0];
  assert.throws(()=>k.layout({...a.layout,placements:[r,r]}),/重复/);
  assert.throws(()=>k.layout({...a.layout,placements:[r,{...r,id:"new.png"}]}),/重叠/);
  assert.throws(()=>k.validated(a.layout,[]),/页数/);
  assert.throws(()=>k.validated({layout:a.layout,optimal:true},a.images),/页面信息/);
  assert.throws(()=>k.replace(a,r.id,k.blank(3,4)),/尺寸/);
  await assert.rejects(k.makePatch(a,wrap(k.blank(13,15))),/尺寸/);
  await assert.rejects(k.makePatch(a,b,"unknown"),/策略/);
});
test("new blank page or page removal can be conveyed by metadata",async()=>{
  const none=k.validated({width:5,height:9,pages:0,placements:[]},[]),one=wrap(k.blank(5,9));
  for(const [a,b] of [[none,one],[one,none],[none,none]]){
    const d=await k.makePatch(a,b);assert.equal(d.changedPixels,0);assert.deepEqual(await k.applyPatch(a,d.bytes),b);
  }
});
test("stable asset classification including moves, resizes and edited moves",()=>{
  assert.ok(k.difference(...samplePair(k,"merge")).some(o=>o.kind==="移动"));
  assert.ok(k.difference(...samplePair(k,"grow")).some(o=>o.kind==="改尺寸"));
  const [a,b]=samplePair(k,"merge"),p=b.layout.placements.find(p=>p.id.endsWith("21.png"));
  assert.ok(k.difference(a,k.replace(b,p.id,k.blank(p.w,p.h))).some(o=>o.id===p.id&&o.kind==="移动并换图"));
});
test("equivalent placement order yields the same identity",async()=>{
  const [a]=samplePair(k,"font");const b={...a,layout:{...a.layout,placements:[...a.layout.placements].reverse()}};
  assert.equal(await k.identity(a),await k.identity(b));
});
test("browser-compatible file tree import ignores other directories, checks manifest count",async()=>{
  const [a]=samplePair(k,"font"),zip=await Zip.loadAsync(await k.writeAtlas(a));
  const files=Object.values(zip.files).map(e=>({name:e.name,webkitRelativePath:"build/"+e.name,arrayBuffer:()=>e.async("arraybuffer")}));
  assert.deepEqual(await k.fromFiles(files),a);
  assert.throws(()=>k.fromFiles([...files,files[0]]),/一份/);
  await assert.rejects(k.fromFiles(files.slice(0,1)),/缺少/);
});
test("a report is local to the computed result and never travels with a patch",async()=>{
  const [base,target]=samplePair(k,"local",layout_report_json);
  const [,plain]=samplePair(k,"local",layout_json);
  assert.equal(k.packReport(target).optimal,true);
  assert.equal(k.packReport(plain),undefined);
  assert.equal(await k.identity(target),await k.identity(plain));
  const patch=await k.makePatch(base,target,"auto");
  const replay=await k.applyPatch(base,patch.bytes);
  assert.equal(k.packReport(replay),undefined);
  assert.equal(await k.identity(replay),await k.identity(target));
});
test("optional MoonBit adapter contracts: paths, previous, budget, dimensions",()=>{
  const img=k.blank(3,7),assets=new Map([["a/π.png",img]]),plan={width:11,height:9,pages:1,placements:[{id:"a/π.png",page:0,x:3,y:0,w:3,h:7}]};
  const a=k.pack(assets,null,11,9,0,s=>{assert.deepEqual(JSON.parse(s).sprites,[{id:"a/π.png",w:3,h:7}]);return JSON.stringify(plan);});
  k.pack(assets,a,11,9,2,s=>{const q=JSON.parse(s);assert.equal(q.move_budget,2);assert.deepEqual(q.previous,a.layout);return JSON.stringify(plan);});
  assert.throws(()=>k.pack(assets,null,11,9,0,()=>JSON.stringify({...plan,placements:[]})),/不一致/);
});
test("seeded random pixels on odd-sized pages refresh exactly across policies",async()=>{
  let seed=69319;const rand=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
  for(let i=0;i<28;i++){
    const w=1+rand(51),h=1+rand(53),a=k.blank(w,h);
    for(let j=0;j<64;j++)a.data[rand(a.data.length)]=rand(256);
    const b={...a,data:a.data.slice()};for(let j=0;j<1+rand(29);j++)b.data[rand(b.data.length)]^=1+rand(255);
    const base=wrap(a),target=wrap(b),d=await k.makePatch(base,target,["auto","8","16","32","full"][i%5]);
    assert.deepEqual(await k.applyPatch(base,d.bytes),target);
  }
});

test("transfer recommendation chooses a true no-op, sparse patch or smaller full ZIP",async()=>{
  for(const [key,expected] of [["same","skip"],["edit","patch"],["font","full"],["theme","full"]]){
    const [a,b]=samplePair(k,key),delta=await k.makePatch(a,b),full=await k.writeAtlas(b);
    const choice=k.delivery(delta,full);
    assert.equal(choice.mode,expected);
    assert.equal(choice.bytes,expected==="skip"?0:Math.min(delta.bytes.length,full.length));
  }
});

test("RGBA subarrays may start at an unaligned offset",()=>{
  const a={width:2,height:1,data:new Uint8Array(10).subarray(1,9)};
  const b=k.blank(2,1);b.data[6]=19;
  const diff=k.changed(a,b);
  assert.equal(diff.count,1);assert.deepEqual([...diff.mask],[0,1]);
});

test("MoonBit regions preserve v1 slice numbering and bytes on clipped tiles",async()=>{
  const calls=[];
  const native=createKit(PNG,Zip,validate_json,input=>{
    calls.push(JSON.parse(input));
    return regions_json(input);
  });
  const old=k.blank(25,17),next=k.blank(25,17);
  for(const [x,y] of [[0,0],[16,0],[24,0],[0,8],[24,8],[0,16],[24,16]]){
    next.data[(y*25+x)*4+3]=255;
  }
  const a=wrap(old),b=wrap(next);
  const patch=await native.makePatch(a,b,"8");
  assert.deepEqual(calls.map(c=>c.tile),[8]);
  assert.deepEqual(patch.meta.pages[0].rects,[
    {x:16,y:0,w:9,h:8,file:"p0-0.png"},
    {x:0,y:0,w:8,h:17,file:"p0-1.png"},
    {x:24,y:8,w:1,h:9,file:"p0-2.png"},
  ]);
  assert.deepEqual(patch.bytes,(await k.makePatch(a,b,"8")).bytes);
  const adaptive=await native.makePatch(a,b,"auto");
  assert.deepEqual(calls.slice(1).map(c=>c.tile),[8,16,32]);
  assert.deepEqual(adaptive.bytes,(await k.makePatch(a,b,"auto")).bytes);
  assert.deepEqual(await native.applyPatch(a,adaptive.bytes),b);
});
