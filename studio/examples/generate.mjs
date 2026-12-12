// Generates portable v0.2-format example directories plus a reproducible benchmark CSV.
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import PNG from "../vendor/pngjs.cjs";
import Zip from "../vendor/jszip.cjs";
import {createKit} from "../src/atlas.mjs";
import {samplePair,scenarios} from "../src/samples.mjs";
import {layout_json} from "../../cli/engine.mjs";
const kit=createKit(PNG,Zip),out=path.dirname(fileURLToPath(import.meta.url));
const rows=["scenario,policy,base_pages,target_pages,changed_pixels,copied_pixels,rectangles,patch_bytes,full_zip_bytes,verified"];
for(const s of scenarios){
  const [base,target]=samplePair(kit,s.key,layout_json),full=await kit.writeAtlas(target),auto=await kit.makePatch(base,target);
  for(const result of await kit.compare(base,target)){
    rows.push([s.key,result.policy,base.images.length,target.images.length,auto.changedPixels,result.copiedPixels,result.rectangles,
      result.bytes,full.length,result.verified].join(","));
  }
  if(s.key!=="edit")continue;
  for(const [name,atlas] of [["before",base],["after",target]]){
    const dir=path.join(out,name);await fs.mkdir(dir,{recursive:true});
    await fs.writeFile(path.join(dir,"atlas.json"),JSON.stringify({format:"atlaspatch/1",layout:atlas.layout},null,2)+"\n");
    for(const [i,img] of atlas.images.entries())await fs.writeFile(path.join(dir,"page-"+i+".png"),kit.encode(img));
  }
  await fs.writeFile(path.join(out,"sample-update.atpatch"),auto.bytes);
}
await fs.writeFile(path.join(out,"benchmark.csv"),rows.join("\n")+"\n");
