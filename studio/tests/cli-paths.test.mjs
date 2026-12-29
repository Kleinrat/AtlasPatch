import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const here=path=>fileURLToPath(new URL(path,import.meta.url));
const old=here('../examples/before/'), next=here('../examples/after/');
const run=(...args)=>promisify(execFile)(process.execPath,[here('../cli/atlas-delta.mjs'),...args]);

test('CLI creates missing parent directories without replacing an existing patch or atlas',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'AtlasPatch 图集 #25% '));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const patch=join(dir,'新建','一级','升级包.atpatch');
  const output=join(dir,'恢复','二级','目标');
  await run('create',old,next,patch);
  const bytes=await readFile(patch);
  await assert.rejects(run('create',next,old,patch));
  assert.deepEqual(await readFile(patch),bytes);
  await run('apply',old,patch,output);
  assert.deepEqual(JSON.parse((await run('compare',output,next)).stdout),
                   JSON.parse((await run('compare',next,next)).stdout));
  const keep=join(output,'preserve.txt');
  await writeFile(keep,'untouched');
  await assert.rejects(run('apply',old,patch,output));
  assert.equal(await readFile(keep,'utf8'),'untouched');
  assert.deepEqual(await readdir(join(dir,'新建','一级')),['升级包.atpatch']);
  assert.deepEqual(await readdir(join(dir,'恢复','二级')),['目标']);
});
