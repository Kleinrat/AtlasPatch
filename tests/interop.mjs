// Cross-runtime fixtures for the public .atpatch format, generated with Studio.
import fs from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import PNG from "../studio/vendor/pngjs.cjs";
import Zip from "../studio/vendor/jszip.cjs";
import {createKit} from "../studio/src/atlas.mjs";
import {samplePair,scenarios} from "../studio/src/samples.mjs";
import {layout_json,validate_json,regions_json} from "../cli/engine.mjs";

const [action,root]=process.argv.slice(2),kit=createKit(PNG,Zip,validate_json,regions_json);
const pairs=scenarios.map(s=>[s.key,...samplePair(kit,s.key,layout_json)]);
const ids=["😀.png","\uE000.png"];
function transparentAtlas(delta) {
  const image=kit.blank(9,7);
  image.data.set([24,36,72+delta,0]); image.data[4+3]=delta;
  const placements=ids.map((id,i)=>({id,page:0,x:i,y:0,w:1,h:1})).reverse();
  return kit.validated({width:9,height:7,pages:1,placements},[image]);
}
pairs.push(["unicode",transparentAtlas(0),transparentAtlas(1)]);
for(const [key,before,after] of pairs) {
  const dir=path.join(root,key);
  if(action==="create") {
    for(const [folder,atlas] of [["before",before],["after",after]]) {
      const dest=path.join(dir,folder);await fs.mkdir(dest,{recursive:true});
      await fs.writeFile(path.join(dest,"atlas.json"),JSON.stringify({format:"atlaspatch/1",layout:atlas.layout}));
      for(const [page,img] of atlas.images.entries())await fs.writeFile(path.join(dest,`page-${page}.png`),kit.encode(img));
    }
    await fs.writeFile(path.join(dir,"studio.atpatch"),(await kit.makePatch(before,after)).bytes);
  } else if(action==="verify") {
    const patch=await fs.readFile(path.join(dir,"python.atpatch"));
    assert.deepEqual(await kit.applyPatch(before,patch),after,key);
  } else throw new Error("expected create or verify");
}
