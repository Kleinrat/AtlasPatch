// Offline check for the three paused updates in README.md. No browser,
// renderer or engine is needed. This checks measurements, not GPU pixels.
import assert from "node:assert/strict";
import {existsSync,readFileSync,realpathSync} from "node:fs";
import {pathToFileURL} from "node:url";

const expected=[
  ["base","stable","patch",3491,3520,5,2,0,"6bade6cb1272365c1c62e315c20e8fc0023cde3543df0998b16fa8ef01bb9122"],
  ["skin","memory","patch",4148,4096,1,1,1,"12e4e70628b153323830161846614ff4ebb20bc60bbea87478c174ecb7cb596c"],
  ["skin","memory","skip",0,0,0,1,0,"12e4e70628b153323830161846614ff4ebb20bc60bbea87478c174ecb7cb596c"]
];
const pageBytes=128*192*4;
// Fixed drill, verified by replaying the regions against the original RGBA.
// Byte counts alone cannot distinguish a shifted write or swapped pages.
const writes=[
  [[[0,96,20,12],[0,108,4,8],[0,112,32,8],[4,120,12,8],[0,144,16,16]],[]],
  [[[32,96,32,32]]],
  [[]]
];

// After the drill it is valid to resume, steer or start over. An idle
// recovery still needs a complete game state on both sides of the loss.
function checkState(s,message){
  assert(Number.isSafeInteger(s?.score)&&s.score>=0,message);
  assert(Number.isSafeInteger(s.streak)&&s.streak>=0,message);
  assert(typeof s.auto==="boolean"&&typeof s.paused==="boolean",message);
  assert(Number.isFinite(s.time)&&s.time>=0,message);
  for(const y of [s.y,s.goal])assert(Number.isFinite(y)&&y>=65&&y<=402,message);
}

// An idle restore can follow the drill without adding another update.
function checkLatestRecovery(rec,atSwap,record){
  const message="顶层恢复与演练记录不一致";
  assert(Number.isSafeInteger(rec?.count)&&rec.count>=atSwap.count,message);
  if(rec.count===atSwap.count)return assert.deepEqual(rec,atSwap,message);
  const pages=record.verifiedPages;
  assert.deepEqual([rec.scene,rec.verifiedPages,rec.upload],
    [record.to,pages,{bytes:pages*pageBytes,calls:pages}],message);
  assert(rec.preserved===true&&[null,"apply","compare"].includes(rec.interrupted),message);
  checkState(rec.before,message);
  assert.deepEqual(rec.before,rec.after,message);
}

export function checkFlight(data){
  assert.equal(data.history?.length,3,"请刷新页面，按演练顺序完成三次更新后导出一次");
  const frozen=data.history[0].flight.requested;
  checkState(frozen,"首次请求缺少完整的航行状态或数值越界");
  assert(frozen.score>0&&frozen.paused&&!frozen.auto,"请先得分，切换手动驾驶并暂停");
  const {history,recovery,frameIntervalsMs,...latest}=data;
  const {recovery:atSwap,frameIntervalsMs:intervals,...record}=history[2];
  assert.deepEqual(latest,record,"顶层更新与最后一条历史记录不一致");
  for(const [i,r] of data.history.entries()){
    const [from,strategy,mode,wire,bytes,calls,pages,retired,hash]=expected[i];
    const step="第 "+(i+1)+" 步";
    assert.deepEqual([r.updateNumber,r.from,r.to,r.strategy,r.mode,r.bytes,r.verifiedPages,r.upload.retired],
      [i+1,from,"skin",strategy,mode,wire,pages,retired],step+" 交付");
    assert(["main","worker"].includes(r.execution)&&Number.isFinite(r.elapsedMs)&&r.elapsedMs>=0,step+" 执行记录");
    const chosen=r.rows.find(row=>row.metrics.id===r.decision.selected);
    assert.deepEqual(r.rows.flatMap(row=>row.budgets).sort(),[0,1,2,3,4],step+" 候选预算");
    assert.equal(chosen.hash,hash,step+" 图集指纹");
    // Only the merge relocates the four 16 x 16 cargo sprites.
    const moves=retired?4:0;
    assert.deepEqual([chosen.metrics.id,chosen.metrics.pages,chosen.mode,chosen.metrics.transfer_bytes],
      ["b"+moves,pages,mode,wire],step+" 候选");
    assert.deepEqual([chosen.budgets[0],chosen.metrics.anchor_moves,chosen.metrics.moved_area],
      [moves,moves,String(moves*16*16)],step+" 搬动成本");
    if(mode==="patch")assert(chosen.patchBytes===wire&&wire<chosen.fullBytes,step+" 补丁选择");
    assert.equal(r.scoreAtUpdate,frozen.score,step+" 分数");
    const rebuild=pages+retired,rec=r.recovery;
    assert(r.retried===true&&rec?.preserved===true&&r.flight.preserved===true,step+" 恢复");
    assert.deepEqual([rec.count,rec.scene,rec.interrupted,rec.verifiedPages,rec.upload],
      [i+1,from,"apply",rebuild,{bytes:rebuild*pageBytes,calls:rebuild}],step+" 纹理重建");
    for(const s of [rec.before,rec.after,r.flight.requested,r.flight.before,r.flight.after]){
      assert.deepEqual(s,frozen,step+" 航行进度");
    }
    assert.equal(r.upload.pages.length,pages);
    assert.equal(r.upload.fullBytes,pages*pageBytes);
    let n=0,total=0;
    for(const [page,p] of r.upload.pages.entries()){
      assert.equal(p.allocate,false);
      assert(Number.isSafeInteger(p.dirty_regions)&&p.dirty_regions>=0&&
        (p.dirty_regions>0)===(p.regions.length>0),step+" 变化区域");
      assert.deepEqual(p.regions.map(({x,y,w,h})=>[x,y,w,h]),writes[i][page],step+" 写入页或坐标");
      let area=0;
      for(const {x,y,w,h} of p.regions){
        assert([x,y,w,h].every(Number.isInteger)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=128&&y+h<=192,step+" 上传边界");
        area+=w*h;
        n++;
      }
      assert.equal(p.bytes,area*4,step+" 页写入量");
      total+=area*4;
    }
    assert.deepEqual([total,n,r.upload.bytes,r.upload.calls,r.upload.submitted],
      [bytes,calls,bytes,calls,{bytes,calls}],step+" 写入量");
  }
  checkLatestRecovery(recovery,atSwap,record);
  const comparison=data.history[0].comparison;
  for(const [kind,bytes,calls] of [["partial",3520,5],["full",pageBytes*2,2]]){
    assert.equal(comparison?.[kind]?.length,12,"第一步需完成整页对照");
    for(const row of comparison[kind]){
      assert.deepEqual([row.bytes,row.calls],[bytes,calls],kind);
      assert(Number.isFinite(row.ms)&&row.ms>=0,kind);
    }
  }
  return frozen.score;
}

// Earlier Node 22 releases lack import.meta.main. Node normally resolves
// symlinks for the entry module but leaves them intact in argv[1].
function isEntry(path){
  if(!path||!existsSync(path))return false;
  return [path,realpathSync(path)].some(p=>pathToFileURL(p).href===import.meta.url);
}
if(import.meta.main??isEntry(process.argv[1])){
  try{
    if(process.argv.length!==3)throw new Error("用法 node examples/webgl/check-flight.mjs 文件.json");
    const score=checkFlight(JSON.parse(readFileSync(process.argv[2],"utf8")));
    console.log("导出记录一致。三次恢复均保留 "+score+" 分和驾驶状态，12 + 12 轮对照一致，第三次更新写入 0 B。请在浏览器确认真实纹理读回。");
  }catch(e){console.error("复核失败",e.message);process.exitCode=1;}
}
