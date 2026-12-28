const el=id=>document.getElementById(id);
const names={base:"霞光号",skin:"薄荷号",gate:"星环站"};
const modes={patch:"增量补丁",full:"完整图集",skip:"跳过传输"};
const size=n=>n.toLocaleString("zh-CN")+" B";
const quantile=(values,p)=>[...values].sort((a,b)=>a-b)[Math.ceil(values.length*p)-1];
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const game=flightGame(),canvas=el("field");
let gl,bank,kit,core,renderer,current,last,scene="base",ready=false,animating=false;
let active=null,loss=null,recovery=null;
let samples=[],then=0,lastLabel=0;
const keys=new Set();
// Keep reports only. Holding the base/target here would retain old pixel buffers.
const recent=[];
let updateNumber=0;

function controls(){
  for(const id of ["pilot","pause","reset","scene","strategy","apply","compare","exercise"]){
    el(id).disabled=!ready||!!active&&["scene","strategy","apply","compare","exercise"].includes(id)||!last&&id==="compare";
  }
  // Already verified records remain downloadable even if WebGL never returns.
  el("save").disabled=!last;
}
function status(text,error=false){
  el("status").textContent=text;el("status").classList.toggle("error",error);
}
function failed(error){
  if(gl?.isContextLost()){suspend();return;}
  status(error.message||String(error),true);
  if(!ready)el("verify").textContent="纹理未验证";
  controls();
}
function display(plan,verified){
  el("where").textContent=names[scene]+" · "+current.layout.placements.length+" 件素材";
  el("wire").textContent=last?size(last.report.bytes):"—";
  el("route").textContent=last?modes[last.report.mode]:"本地初始素材";
  el("memory").textContent=(plan.fullBytes/1024)+" KiB";
  el("pages").textContent=current.layout.pages+" 页 · 128 × 192";
  const {bytes,calls}=plan.submitted;
  el("upload").textContent=size(bytes);
  el("calls").textContent=calls+" 次 · "+(plan.fullBytes?"省 "+(100*(1-bytes/plan.fullBytes)).toFixed(1)+"%":"空图集");
  el("verify").textContent="✓  "+verified+" 页纹理读回与目标逐字节一致";
  el("timing").textContent="";
  el("previewNote").textContent=plan.retired?"释放 "+plan.retired+" 页":"";
  el("textures").replaceChildren(...current.images.map((img,i)=>{
    const thumb=document.createElement("canvas");
    thumb.width=img.width;thumb.height=img.height;
    thumb.setAttribute("aria-label","第 "+(i+1)+" 页，写入 "+plan.pages[i].regions.length+" 个矩形");
    const ctx=thumb.getContext("2d");
    const pixels=ctx.createImageData(img.width,img.height);
    pixels.data.set(img.data);ctx.putImageData(pixels,0,0);
    ctx.strokeStyle="#ffad68";ctx.lineWidth=2;
    for(const r of plan.pages[i].regions)ctx.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);
    return thumb;
  }));
  if(!last)return;
  const {rows,decision}=last.report;
  el("rows").replaceChildren(...rows.map(row=>{
    const tr=document.createElement("tr"),m=row.metrics,selected=m.id===decision.selected;
    if(selected)tr.className="chosen";
    for(const value of [row.budgets.join(" / "),m.pages,m.anchor_moves,m.moved_area+" px²",size(m.transfer_bytes),
      modes[row.mode],selected?"✓ 已采用":decision.frontier.includes(m.id)?"前沿":"被支配"]){
      const td=document.createElement("td");td.textContent=value;tr.append(td);
    }
    return tr;
  }));
}
function suspend(){
  if(loss)return;
  const task=active;
  loss={before:{...game.state},request:task?.request,
    interrupted:task?.job===apply?"apply":task?.job===compare?"compare":null};
  ready=false;then=0;keys.clear();
  active=null;
  task?.cancel?.();
  controls();
  status("图形上下文丢失，航行已冻结，等待浏览器恢复…",true);
  el("verify").textContent="等待重建纹理";
}
// Loss is visible to the device before the DOM event is delivered.
// Freeze the session before *any* input can mutate the last good state.
function flightReady(){
  if(ready&&gl.isContextLost())suspend();
  return ready;
}
function unchanged(before,after){
  return Object.keys(before).every(key=>before[key]===after[key]);
}
function initialize(){
  // Either the engine import or the restore event can finish first.
  if(!current||ready||gl.isContextLost())return;
  renderer=flightRenderer(gl);
  bank=textureBank(gl,kit,core);
  const plan=bank.prepare(current)(),count=bank.verify();
  if(gl.isContextLost())return;
  ready=true;then=0;
  if(!animating){animating=true;requestAnimationFrame(frame);}
  if(!loss){
    el("rows").replaceChildren();
    display(plan,count);controls();status("先为飞船换装。再选节省显存，观察它如何把两页合为一页。");
    return;
  }
  const {before,request,interrupted}=loss,after={...game.state};
  loss=null;
  const preserved=unchanged(before,after);
  recovery={count:(recovery?.count??0)+1,scene,interrupted,before,after,preserved,
    upload:plan.submitted,verifiedPages:count};
  // Keep the last verified update and its measurements separate from the
  // full texture rebuild. A new update replaces them only after readback.
  const timing=el("timing").textContent;
  display(last?.report.upload??plan,count);
  if(last?.report.comparison&&interrupted!=="compare")el("timing").textContent=timing;
  el("recovery").hidden=false;
  el("recovery").textContent="已恢复 "+recovery.count+" 次 · 最近重建 "+count+" 页 / "+
    size(plan.submitted.bytes)+" · 得分 "+before.score+" → "+after.score+
    (preserved?" · 航行状态一致":" · 航行状态有变化");
  controls();
  if(request&&!request.retried)return run(apply,{...request,retried:true});
  status(request?"更新再次中断，已恢复原图集。请手动重试。":
    interrupted==="compare"?"图集已恢复。上次测量已中止，可重新对比。":"图集已恢复，已逐页校验。",!!request);
}
async function planFlight(task,base,scene,strategy){
  const scripts=[...document.querySelectorAll("script[data-atlas-vendor], #flight-worker")];
  const src=scripts.map(s=>s.textContent).join("\n;\n");
  const url=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));
  let worker;
  try{
    const data=await new Promise((resolve,reject)=>{
      worker=new Worker(url,{type:"module"});
      task.cancel=()=>resolve(null);
      worker.onmessage=e=>resolve(e.data);
      worker.onerror=e=>{e.preventDefault();reject(new Error("Worker unavailable"));};
      worker.onmessageerror=()=>reject(new Error("Worker message unavailable"));
      worker.postMessage({engine:EMBEDDED_ENGINE,base,scene,strategy});
    }).catch(()=>null);
    if(active!==task)return;
    if(data){
      if(data.error)throw new Error(data.error);
      return {...data.result,execution:"worker"};
    }
  }finally{
    task.cancel=null;worker?.terminate();URL.revokeObjectURL(url);
  }
  // Some file viewers restrict blob workers. Keep offline use functional.
  return {...await flightUpdate(kit,core,window.JSZip,base,scene,strategy),execution:"main"};
}
async function apply(task){
  const {target,strategy,requested,retried}=task.request;
  const base=current,t0=performance.now();
  status(retried?"图集已恢复，正在重新规划更新…":"正在对候选布局编码、回放并比较…");
  const result=await planFlight(task,base,target,strategy);
  if(active!==task)return;
  const {next,...report}=result;
  const chosen=report.rows.find(r=>r.metrics.id===report.decision.selected);
  if(await kit.identity(next)!==chosen.hash)throw new Error("收到的图集与候选指纹不符");
  if(active!==task||gl.isContextLost())return;
  const upload=bank.prepare(next);
  // The pilot can still move or score during planning. Compare only the
  // synchronous switch, keeping the request snapshot separately for replay.
  const before={...game.state};
  let plan,count;
  try {
    plan=upload();count=bank.verify();
  } catch(e){
    if(active!==task||gl.isContextLost())return;
    bank.dispose();
    ready=false;
    if(!gl.isContextLost()){bank.prepare(base,{full:true})();bank.verify();ready=true;}
    throw e;
  }
  if(active!==task||gl.isContextLost())return;
  const from=scene;
  current=next;scene=target;
  const after={...game.state};
  const preserved=unchanged(before,after);
  last={base,report:{...report,from,to:target,strategy,upload:plan,verifiedPages:count,
    updateNumber:++updateNumber,frameIntervalsMs:samples.slice(),recovery:retried?recovery:undefined,
    retried:!!retried,elapsedMs:performance.now()-t0,scoreAtUpdate:after.score,flight:{requested,before,after,preserved}}};
  recent.push(last.report);
  if(recent.length>8)recent.shift();
  el("exportNote").textContent="一次导出最近 "+recent.length+" 条已校验记录（最多 8 条）。";
  display(plan,count);
  const location=report.execution==="worker"?"后台规划":"主线程规划";
  const action=report.mode==="skip"?"素材未变，跳过传输和写入":location+"完成，已切换至"+names[scene];
  const mode=(after.auto?"自动领航":"手动驾驶")+(after.paused?"，已暂停":"");
  status((retried?"恢复后已重试。":"")+action+"。切换前后得分 "+before.score+" → "+after.score+"，"+
    (preserved?mode+"，航行进度保留。":"航行状态发生变化，请检查导出记录。"),!preserved);
}
async function compare(task){
  const record=last,{base}=record,target=current;
  const results={partial:[],full:[]},scratch=textureBank(gl,kit,core);
  const timing=el("timing");timing.textContent="交替测量两种上传，每轮都从相同基底开始…";
  try {
    for(let i=0;i<13;i++){
      await nextFrame();
      if(active!==task||gl.isContextLost())return;
      for(const full of [!!(i%2),!(i%2)]){
        scratch.prepare(base,{full:true})();gl.finish();
        const commit=scratch.prepare(target,{full});
        const begin=performance.now();
        const plan=commit();gl.finish();
        const ms=performance.now()-begin;
        scratch.verify();
        if(i)results[full?"full":"partial"].push({ms,...plan.submitted});
      }
    }
    record.report.comparison=results;
    const label=(text,rows)=>text+" "+size(rows[0].bytes)+" / "+rows[0].calls+" 次 / "+quantile(rows.map(x=>x.ms),.5).toFixed(2)+" ms";
    timing.textContent=label("按需",results.partial)+"　"+label("整页",results.full)+"。各 12 轮中位数，含调用与同步等待，逐轮读回一致。";
  } finally {if(active===task)scratch.dispose();}
}
async function run(job,request){
  if(!flightReady()||active)return;
  const task={job,request};
  active=task;controls();
  try{await job(task);}catch(error){if(active===task)failed(error);}
  finally{
    if(active===task){
      // Loss can be observable before the browser delivers the event.
      if(gl.isContextLost())suspend();
      else {active=null;controls();}
    }
  }
}
function frame(now){
  if(flightReady()){
    try{
      if(then&&!document.hidden&&!game.state.paused){
        samples.push(now-then);
        if(samples.length>120)samples.shift();
        game.step((now-then)/1000,Number(keys.has("ArrowDown"))-Number(keys.has("ArrowUp")));
      }
      then=now;
      renderer(current.layout,bank,quad=>game.draw(quad,scene));
      el("score").textContent=String(game.state.score).padStart(6,"0");
      el("combo").textContent=game.state.streak>1?"×"+Math.min(5,game.state.streak):"";
      el("pilot").setAttribute("aria-pressed",String(game.state.auto));
      el("mode").textContent=game.state.auto?"自动领航":"手动驾驶";
      if(now-lastLabel>400&&samples.length){
        el("frame").textContent=quantile(samples,.5).toFixed(1)+" ms";
        el("p95").textContent="P95 "+quantile(samples,.95).toFixed(1)+" ms";
        lastLabel=now;
      }
    }catch(e){ready=false;failed(e);}
  }
  requestAnimationFrame(frame);
}
el("apply").onclick=()=>run(apply,{target:el("scene").value,strategy:el("strategy").value,requested:{...game.state}});
el("compare").onclick=()=>run(compare);
el("save").onclick=()=>{
  if(!last)return;
  // Retain the original top-level fields for single-record readers. Each
  // history row has its own recovery and samples from the time of the swap.
  const data={...last.report,frameIntervalsMs:samples,recovery:recovery??undefined,history:recent};
  try{
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="AtlasPatch-flight.json";
    try{document.body.append(a);a.click();}
    finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
    el("exportNote").textContent="已请求导出最近 "+recent.length+" 条记录。请在浏览器下载列表检查 AtlasPatch-flight.json。";
  }catch{
    el("exportNote").textContent="浏览器无法启动下载，记录仍保留在当前页面。请检查下载权限后重试。";
  }
};
el("reset").onclick=()=>{if(flightReady())game.reset();};
el("pilot").onclick=()=>{
  if(!flightReady())return;
  game.state.auto=!game.state.auto;game.state.goal=game.state.y;
};
el("pause").onclick=()=>{
  if(!flightReady())return;
  const paused=game.state.paused=!game.state.paused;
  el("pause").textContent=paused?"继续":"暂停";el("pauseNote").hidden=!paused;then=0;
};
window.addEventListener("keydown",e=>{
  if(!flightReady()||e.target.tagName==="SELECT"||e.altKey||e.ctrlKey||e.metaKey)return;
  if(["ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();keys.add(e.key);}
});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",()=>keys.clear());
document.addEventListener("visibilitychange",()=>{then=0;keys.clear();});
function point(e){const r=canvas.getBoundingClientRect();game.steer((e.clientY-r.top)*480/r.height);}
canvas.onpointerdown=e=>{if(flightReady()){canvas.setPointerCapture(e.pointerId);point(e);}};
canvas.onpointermove=e=>{if(flightReady()&&canvas.hasPointerCapture(e.pointerId))point(e);};
canvas.addEventListener("webglcontextlost",e=>{
  e.preventDefault();suspend();
});
canvas.addEventListener("webglcontextrestored",()=>{
  try{return initialize();}catch(e){failed(e);}
});
// Opt-in drill. Only the test extension can request restoration of a
// simulated loss. Real losses are restored by the browser.
if(window.location&&new URLSearchParams(window.location.search).get("recovery")==="1"){
  el("exercise").hidden=false;
  el("exercise").onclick=()=>{
    if(!flightReady()||active)return;
    const ext=gl.getExtension("WEBGL_lose_context");
    if(!ext){status("此浏览器不支持模拟上下文丢失。",true);return;}
    canvas.addEventListener("webglcontextlost",()=>{
      const simulated=loss;
      setTimeout(()=>{
        if(loss===simulated&&gl.isContextLost())ext.restoreContext();
      },300);
    },{once:true});
    el("apply").onclick();
    ext.loseContext();
    if(gl.isContextLost())suspend();
  };
}
try{
  paintSky(el("sky"));
  gl=canvas.getContext("webgl2",{alpha:true,antialias:false,depth:false});
  if(!gl)throw new Error("未取得 WebGL 2，请换用支持 WebGL 2 的浏览器或启用硬件加速。");
  if(!globalThis.crypto?.subtle)throw new Error("需要本地文件、localhost 或 HTTPS 才能验证指纹。");
  core=await import("data:text/javascript;base64,"+EMBEDDED_ENGINE);
  if(!core.uploads_json||!core.decision_json)throw new Error("请使用包含纹理上传和布局决策的配套引擎。");
  kit=createKit(window.png,window.JSZip,core.validate_json,core.regions_json);
  current=startingAtlas(kit);
  initialize();
}catch(e){failed(e);}
