#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import PNG from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
import {validate_json,regions_json} from "../../cli/engine.mjs";
const kit=createKit(PNG,Zip,validate_json,regions_json);
const read=dir=>kit.readAtlas(async name=>new Uint8Array(await fs.readFile(path.join(dir,name))));
async function stagingDirectory(destination) {
  const parent=path.dirname(path.resolve(destination));
  await fs.mkdir(parent,{recursive:true});
  return fs.mkdtemp(path.join(parent,".atlaspatch-"));
}
async function saveNew(filename,bytes){
  const temporary=await stagingDirectory(filename);
  try{
    const src=path.join(temporary,"payload");await fs.writeFile(src,bytes);
    await fs.link(src,filename);
  }finally{await fs.rm(temporary,{recursive:true,force:true});}
}
async function saveDirectory(dir,atlas){
  const tmp=await stagingDirectory(dir);
  try{
    for(const [i,img] of atlas.images.entries())await fs.writeFile(path.join(tmp,"page-"+i+".png"),kit.encode(img));
    await fs.writeFile(path.join(tmp,"atlas.json"),JSON.stringify({format:"atlaspatch/1",layout:atlas.layout},null,2));
    try{await fs.lstat(dir);throw new Error("输出目录已存在");}catch(e){if(e.code!=="ENOENT")throw e;}
    await fs.rename(tmp,dir);
  }finally{await fs.rm(tmp,{recursive:true,force:true});}
}
async function main(){
  const [cmd,...a]=process.argv.slice(2);
  if(cmd==="recommend"&&a.length===2){
    const base=await read(a[0]),target=await read(a[1]),delta=await kit.makePatch(base,target);
    const full=await kit.writeAtlas(target);
    console.log(JSON.stringify({...kit.delivery(delta,full),patchBytes:delta.bytes.length,fullBytes:full.length}));return;
  }
  if(cmd==="compare"&&a.length===2){
    console.log(JSON.stringify(await kit.compare(await read(a[0]),await read(a[1])),null,2));return;
  }
  if(cmd==="create" && (a.length===3||a.length===4)){
    const r=await kit.makePatch(await read(a[0]),await read(a[1]),a[3]||"auto");
    await saveNew(a[2],r.bytes);console.log(JSON.stringify({bytes:r.bytes.length,changedPixels:r.changedPixels,copiedPixels:r.copiedPixels,base:r.meta.base,target:r.meta.target}));return;
  }
  if(cmd==="apply"&&a.length===3){const atlas=await kit.applyPatch(await read(a[0]),await fs.readFile(a[1]));
    await saveDirectory(a[2],atlas);console.log("OK "+await kit.identity(atlas));return;}
  if(cmd==="verify"&&a.length===3){const replay=await kit.applyPatch(await read(a[0]),await fs.readFile(a[1]));
    if(await kit.identity(replay)!==await kit.identity(await read(a[2])))throw new Error("与指定目标目录不一致");
    console.log("OK: layout and every RGBA page match");return;}
  if(cmd==="inspect"&&a.length===1){const {meta}=await kit.openPatch(await fs.readFile(a[0]));console.log(JSON.stringify(meta,null,2));return;}
  throw new Error("Usage: create OLD NEW PATCH [auto|8|16|32|full] | apply OLD PATCH NEW_DIR | verify OLD PATCH EXPECTED_DIR | inspect PATCH | compare OLD NEW | recommend OLD NEW");
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
