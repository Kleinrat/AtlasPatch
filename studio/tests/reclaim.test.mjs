import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync,spawnSync} from "node:child_process";
import fs from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import * as core from "../../cli/engine.mjs";
import png from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
import {createReclaim} from "../src/reclaim.mjs";

const kit=createKit(png,Zip,core.validate_json,core.regions_json);
const reclaim=createReclaim(kit,core);
const json=value=>Buffer.from(JSON.stringify(value));
const load=dir=>kit.readAtlas(name=>fs.readFile(join(dir,name)));
const read=async(dir,file)=>JSON.parse(await fs.readFile(join(dir,file)));
async function exportTo(dir,atlas){
  const zip=await Zip.loadAsync(await kit.writeAtlas(atlas,atlas.page_ids));
  await fs.mkdir(dir);
  for(const item of Object.values(zip.files))await fs.writeFile(join(dir,item.name),await item.async("nodebuffer"));
}

test("page replay owns the input, includes transparent RGB and rechecks the target without running old indices",async()=>{
  const {base,target,bytes,moves,logicalChanges}=await reclaim.demo();
  assert.equal(bytes.length,285);
  assert.deepEqual([base.layout.placements.length,target.layout.placements.length,moves,logicalChanges],[90,55,3,19]);
  assert.deepEqual(target.page_ids,[2,1]);
  const source=structuredClone(base),wire=Buffer.from(bytes);
  const pending=reclaim.apply(source,wire);
  wire.fill(0);source.images[0].data.fill(0);source.page_ids.reverse();source.layout.placements.pop();
  const result=await pending;
  assert.deepEqual(result.base,base);
  assert.deepEqual(result.target,target);
  assert.deepEqual(result.bytes,bytes);
  const repeat=await createReclaim(kit,{replay_pages_json(){assert.fail("old indices replayed twice");}}).apply(target,bytes);
  assert.equal(repeat.changed,false);
  assert.equal(repeat.writeBytes,0);
  assert.equal(repeat.base,repeat.target);
  const bad=structuredClone(base);
  assert.equal(bad.images[0].data[7],0);
  bad.images[0].data[4]^=1;
  await assert.rejects(reclaim.apply(bad,bytes),/基线/);
  bad.images[0].data[4]^=1;
  bad.images.at(-1).data.fill(1,-4);
  await assert.rejects(reclaim.apply(bad,bytes),/空隙/);
  await assert.rejects(reclaim.apply({...base,page_ids:[2,1,0]},bytes),/基线/);
  for(const page_ids of [[1,1,2],[2147483648,1,2],null,[1],["0",1,2]]){
    await assert.rejects(reclaim.apply({...base,page_ids},bytes),/页表/);
  }
});

test("reject duplicate fields, rounded tokens, damaged digests, illegal deltas and ambiguous base manifests",async()=>{
  const {base,target,bytes}=await reclaim.demo();
  const text=new TextDecoder().decode(bytes),doc=JSON.parse(text),initial=structuredClone(base);
  const bad=async input=>assert.rejects(reclaim.apply(base,input));
  await bad(Buffer.from(text.replace('"base":','"b\\u0061se":0,"base":')));
  await bad(Buffer.from(text.replace('"removed":','"removed":[],"removed":')));
  await bad(Buffer.concat([Buffer.from([0xff]),Buffer.from(text)]));
  for(const token of ["-0","0.0","0e0","0.00000000000000000001","true","2147483648"]){
    await bad(Buffer.from(text.replace("[33,0,","[33,"+token+",")));
  }
  for(const change of [{base:"1".repeat(64)},{target:"0".repeat(64)},{unknown:1},{format:"atlaspatch-delta/1"}]){
    await bad(json({...doc,...change}));
  }
  for(const change of [{page_ids:[2,2]},{page_ids:[7,1]},{removed:[[0,2147483647]]},
    {moves:[]},{moves:[[33,0,96,0]]},{moves:[[33,0,0,0]]},{moves:[[33,0,16,32],[33,0,16,32]]},{extra:0}]){
    await bad(json({...doc,delta:{...doc.delta,...change}}));
  }
  await assert.rejects(reclaim.apply(target,json({...doc,delta:{...doc.delta,page_ids:[1,2]}})),/目标页表/);
  const manifest=JSON.stringify({format:"atlaspatch/1",layout:base.layout,page_ids:base.page_ids});
  for(const value of [manifest.replace('"page_ids":','"page_ids":[],"page_ids":'),manifest.replace('"x":0','"x":0.0')]){
    const parsed=await kit.readAtlas(name=>name==="atlas.json"?Buffer.from(value):kit.encode(base.images[+name[5]]));
    await assert.rejects(reclaim.apply(parsed,bytes),/重复|整数/);
  }
  assert.deepEqual(base,initial);
});

test("Python and Studio exchange the exact recipe, then advance a sparse page table with UTF-16 IDs",async t=>{
  const root=fileURLToPath(new URL("../../",import.meta.url));
  const python=process.platform==="win32"?"python":"python3";
  const env={...process.env,ATLASPATCH_NODE:process.execPath,PYTHONDONTWRITEBYTECODE:"1"};
  const args={cwd:root,env,encoding:"utf8"};
  if(spawnSync(python,["-c","from PIL import Image"],args).status!==0)return t.skip("requires Python 3 and Pillow");
  const run=(...argv)=>JSON.parse(execFileSync(python,argv,args));
  const cli=(...argv)=>run("cli/atlaspatch.py",...argv);
  const tmp=await fs.mkdtemp(join(tmpdir(),"atlas-reclaim-"));
  t.after(()=>fs.rm(tmp,{recursive:true,force:true}));
  const py=join(tmp,"python"),old=join(tmp,"studio"),next=join(tmp,"target"),recipe=join(tmp,"reclaim.json");
  const stats=run("examples/reclaim_icons.py",py);
  const {base,bytes,target}=await reclaim.demo();
  assert.deepEqual(Buffer.from(bytes),await fs.readFile(join(py,"result","reclaim.json")));
  assert.equal(stats.recipe_bytes,bytes.length);
  const received=await reclaim.apply(await load(join(py,"old")),bytes);
  assert.deepEqual(received.target,target);
  await exportTo(old,base);
  await exportTo(next,target);
  await fs.writeFile(recipe,bytes);
  const replay=cli("replay-pages",old,recipe,join(tmp,"from-js"));
  assert.equal(replay.target,stats.target);
  assert.deepEqual([replay.copy_bytes,replay.upload_bytes,replay.staging_bytes],[19456,0,36864]);
  const unused=join(tmp,"unused");
  assert.equal(cli("replay-pages",next,recipe,unused).changed,false);
  await assert.rejects(fs.access(unused));
  const manifest=await read(old,"atlas.json");
  manifest.page_ids=[901,2147483647,10];
  const icons=manifest.layout.placements;
  icons[33].id="🔺";icons[10].id="\ue000";icons[37].id="__proto__";
  const keep=icons.slice(33,88).map(p=>p.id);
  icons.reverse();
  await fs.writeFile(join(old,"atlas.json"),json(manifest));
  await fs.writeFile(join(tmp,"keep.json"),json(keep));
  const sparse=join(tmp,"sparse");
  const info=cli("reclaim",old,join(tmp,"keep.json"),sparse,"--move-budget","3");
  const result=await reclaim.apply(await load(old),await fs.readFile(join(sparse,"reclaim.json")));
  assert.deepEqual(info.page_ids,[10,2147483647]);
  assert.deepEqual(result.target.page_ids,info.page_ids);
  const expected=await load(join(sparse,"target"));
  assert.deepEqual(result.target.images,expected.images);
  assert.deepEqual(result.target.layout,expected.layout);
  const output=join(tmp,"new");
  await exportTo(output,result.target);
  assert.equal(cli("replay-pages",output,join(sparse,"reclaim.json"),unused).changed,false);
  await fs.writeFile(join(tmp,"keep.json"),json([]));
  const clear=join(tmp,"clear");
  cli("reclaim",output,join(tmp,"keep.json"),clear);
  const blank=await reclaim.apply(await load(output),await fs.readFile(join(clear,"reclaim.json")));
  assert.deepEqual(blank.target.images,[]);
  assert.deepEqual(blank.target.page_ids,[]);
});
