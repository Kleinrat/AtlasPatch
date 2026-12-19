import fs from "node:fs";
import {glyphRuns} from "./cells.mjs";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";

const [, , stage, workDir, enginePath] = process.argv;
const read = name => fs.readFileSync(resolve(workDir, name));
const json = name => JSON.parse(read(name));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const raster = json('raster.json');
const width = raster.pageSide, height = width, tile = 4, call_cost = 256;
const whole = [{x:0,y:0,w:width,h:height}], total = width*height*4;
const caps = [1, 8, 32];

if (stage === 'prepare') {
  const {uploads_json} = await import(pathToFileURL(resolve(enginePath)).href);
  let previous;
  const rows = raster.cumulativeGlyphs.map((glyphs,i) => {
    // Use only the allocator's append range for this independent path.
    const start=raster.cumulativeGlyphs[i-1]??0;
    const cells=Array.from({length:glyphs-start},(_,n)=>n+start);
    const byCell=glyphRuns(cells,raster,tile);
    const image = read('frame'+i);
    assert.equal(image.length,total);
    let changedPixels = 0;
    const runs = [];
    if (previous) {
      for (let y=0;y<height;y+=tile) {
        let start = -1;
        for (let x=0;x<=width;x+=tile) {
          let changed = false;
          if (x<width) for(let r=0;r<tile;r++) for(let c=0;c<tile;c++){
            const at = ((y+r)*width+x+c)*4;
            if(image.readUInt32LE(at)!==previous.readUInt32LE(at)){
              changed = true;
              changedPixels++;
            }
          }
          if(changed && start<0) start=x/tile;
          if(!changed && start>=0) {
            runs.push({row:y/tile,start,end:x/tile});
            start=-1;
          }
        }
      }
      assert.equal(changedPixels>0,glyphs!==raster.cumulativeGlyphs[i-1]);
    }
    const baseline = (!previous||changedPixels)? whole : [];
    const plans = [{name:'dirtyPage',regions:baseline,bytes:baseline.length*total}];
    const policies=caps.map(n=>({name:"cap"+n,max_calls:n,runs}));
    policies.push({name:"reported8",max_calls:8,runs:byCell});
    for (const {name,max_calls,runs:input} of policies){
      if (!previous) {plans.push({name, regions:whole, bytes:total});continue}
      const reply = JSON.parse(uploads_json(JSON.stringify({width,height,tile,runs:input,call_cost,max_calls})));
      assert.ok(Array.isArray(reply.regions), reply.error);
      assert.ok(reply.regions.length<=max_calls);
      assert.equal(reply.regions.length===0,changedPixels===0);
      const bytes = reply.regions.reduce((n,r)=>n+4*r.w*r.h,0);
      assert.equal(bytes,Number(reply.bytes));
      assert.ok(bytes>=4*changedPixels && bytes<=total);
      plans.push({name,regions:reply.regions,bytes});
    }
    previous = image;
    return {glyphs,sha256:sha(image),changedPixels:i?changedPixels:null,
      reportedCells:i?cells.length:null,reportedRuns:i?byCell.length:null,plans};
  });
  fs.writeFileSync(resolve(workDir,'plans.json'), JSON.stringify(rows));
} else {
  const plans = json('plans.json'), result = json('readback.json');
  const {observations,...device} = result;
  assert.equal(observations.length,plans.length*(2+caps.length));
  const frames = plans.map(({plans:methods,...frame},i)=>{
    const verification = {};
    for (const method of methods) {
      const rec = observations.find(row=>row.frame===i && row.method===method.name);
      const {payloadBytes,calls,cpuEqual,metalBlitEqual} = rec;
      assert.equal(rec.glyphs,frame.glyphs);
      assert.equal(calls,method.regions.length);
      assert.equal(payloadBytes,method.bytes);
      assert.ok(cpuEqual && (device.device==='unavailable'||metalBlitEqual));
      verification[method.name]={payloadBytes,calls,cpuEqual,metalBlitEqual};
    }
    return {...frame,verification};
  });
  const updateTotals = {};
  for(const {name} of plans[0].plans) {
    const updates=observations.filter(row=>row.method===name&&row.frame>0);
    updateTotals[name]={payloadBytes:updates.reduce((sum,r)=>sum+r.payloadBytes,0),
                       calls:updates.reduce((sum,r)=>sum+r.calls,0)};
    assert.equal(updates.at(-1).payloadBytes,0);
  }
  const report={node:process.version, engineSha256:sha(fs.readFileSync(enginePath)),
    metalAvailable:device.device!=='unavailable',
    ...device,raster,tile,call_cost,caps,updateTotals,
    diffPixels:{fullScan:(frames.length-1)*width*height,reported8:0},frames};
  process.stdout.write(JSON.stringify(report,null,2)+'\n');
}
