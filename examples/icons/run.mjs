// This optional consumer always uses the engine located beside its own source.
import assert from 'node:assert/strict';
import * as engine from '../../cli/engine.mjs';
import {catalog,materialize} from './consumer/png-reader.mjs';
import {rebuild,digest,sha} from './consumer/grid.mjs';
import {upgrade} from './consumer/upgrade.mjs';

const [flag,extra]=process.argv.slice(2);
if(extra!==undefined || ![undefined,'--cached','--baseline'].includes(flag)) {
  console.error('Usage: node examples/icons/run.mjs [--cached | --baseline]');
  process.exit(2);
}
const baseline=flag==='--baseline';
const mode=baseline?'legacy':flag==='--cached'?'cached':'cold';
const planner=baseline?'reuse':'grid';
const source=catalog('old'), target=catalog('new');
const before=materialize({items:[]},source,baseline?'legacy':'cold').next;
const initial=rebuild(before);
const {next,counts}=materialize(before,target,mode,mode==='cached'?source:null);
const update=upgrade(engine,before,initial,next,planner);
assert.equal(digest(initial),before.expected);
assert.equal(sha(update.packet.header),'e772c6bd2b7fb2f93f8d10e9d58be42b6572f3e577f1f4ac734b55b406f72d92');
assert.equal(sha(update.packet.payload),'70b43314be7c0bb77129d3d0b5c8a419d88b5483645faa1f864187aec360e89e');
const again=materialize(next,target,mode,mode==='cached'?target:null);
const repeat=upgrade(engine,next,update.pages,again.next,planner);
assert.equal(repeat.packet.payload.length,0);
assert.ok(repeat.pages.every((page,i)=>page===update.pages[i]));
console.log(JSON.stringify({mode,planner,pages:update.pages.length,
  steps:JSON.parse(update.packet.header).plan.steps.length,readers:counts,
  update:update.metrics,rgba:digest(update.pages),
  repeat:{readers:again.counts,headerBytes:repeat.packet.header.length,update:repeat.metrics}
},null,2));
