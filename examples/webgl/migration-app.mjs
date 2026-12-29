// Embedded by build_migration.py alongside the existing Arcade renderer.
const $=id=>document.getElementById(id);
const bytes=n=>n.toLocaleString("en-US")+" B";
const field=$("field");
const gl=field.getContext("webgl2",{alpha:true,antialias:false});
let bank,catalog,render,loss,active,queue,batch,panel,interrupted=false,drill=false;
let last=0,shift=0,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
const wrap=x=>(x%960+960)%960;

function status(text,error=false){
  $("status").textContent=text;
  $("status").classList.toggle("error",error);
  if(error&&!bank?.current){
    $("compareStatus").dataset.state="error";
    $("compareStatus").textContent=text;
  }
}
function controls(){
  const ready=!!bank?.current&&!interrupted;
  const busy=!!(queue?.busy||panel?.busy);
  for(const id of ["target","allow","pace","apply","burst","budget","scenario","compare"])$(id).disabled=!ready||busy;
  $("stopCompare").hidden=!panel?.busy;
  for(const id of ["pause","back","next"])$(id).disabled=!ready;
  $("pause").textContent=paused?"继续滚动":"暂停滚动";
  $("cancel").disabled=!ready||!busy;
  $("lose").disabled=!ready||!loss;
  if(!loss)$("lose").textContent="浏览器未提供断开演练扩展";
}
function numbers(total){
  for(const id of ["upload","read","copy"])$(id).textContent=bytes(total[id]);
  $("frames").textContent=total.frames+" 帧 · "+total.calls+" 次";
}
function displayPages(){
  const {page_ids,layout,generation}=bank.current;
  $("revision").textContent="GEN "+String(generation).padStart(2,"0");
  $("current").textContent=layout.placements.length+" 件 · "+layout.pages+" 页 · "+bytes(layout.pages*layout.width*layout.height*4);
  $("verified").textContent=layout.pages+" 页纹理读回逐字节一致";
  $("pages").replaceChildren();
  for(const [initial,id] of catalog.full.page_ids.entries()){
    const index=page_ids.indexOf(id);
    const el=document.createElement("div"),canvas=document.createElement("canvas");
    el.className="page"+(index<0?" retired":"");
    const img=index<0?catalog.full.images[initial]:active.images[index];
    canvas.width=img.width;canvas.height=img.height;
    const ctx=canvas.getContext("2d");
    ctx.putImageData(new ImageData(new Uint8ClampedArray(img.data),img.width,img.height),0,0);
    const count=layout.placements.filter(p=>p.page===index).length;
    const info=document.createElement("div");
    info.innerHTML="<b>#"+id+"</b><small>"+(index<0?"已释放":"索引 "+index+" · "+count+" 件")+"</small>";
    el.append(canvas,info);$("pages").append(el);
  }
}
function batchStatus(){
  $("queue").textContent=batch?batch.count+" 次请求 · 替换 "+(queue.replaced-batch.start)+" 次 · 提交 "+batch.commits+" 次":"";
}
function apply(names){
  batch=names.length>1?{count:names.length,start:queue.replaced,commits:0}:null;
  const frameBytes=Number($("pace").value);
  const options={frameBytes,frameCalls:frameBytes===1024?4:1,allowCopy:$("allow").checked};
  for(const name of names)queue.submit(catalog[name],options,name);
  $("target").value=names.at(-1);
  numbers({upload:0,read:0,copy:0,frames:0,calls:0});
  $("progress").value=0;$("staging").textContent="—";
  batchStatus();controls();
  status("正在核对素材内容…");
}
function load(){
  const options={frameBytes:32768,frameCalls:128};
  if(active)queue.restore(options);
  else{
    queue=migrationQueue(bank);
    queue.submit(catalog.full,options,"full");
  }
  controls();
}
function migrate(){
  const step=queue.advance();
  if(!step)return;
  const {done,total,restoring,tag,expected,stagingBytes}=step;
  const initial=!active;
  if(!restoring&&!initial){
    numbers(total);
    $("staging").textContent=bytes(stagingBytes);
    $("progress").max=expected.copy+expected.upload+expected.read;
    $("progress").value=total.copy+total.upload+total.read;
    if(total.frames===1)status("正在迁移。校验完成前仍显示原图集。");
  }
  if(!done)return;
  if(!restoring)active=catalog[tag];
  interrupted=false;
  if((initial||restoring)&&$("compareStatus").dataset.state==="error")panel.preview();
  displayPages();controls();
  if(restoring){
    $("rebuild").textContent="上次恢复上传 "+bytes(total.upload)+"，未计入本次更新";
    status(queue.busy?"已恢复上次成功的版本。正在处理排队的最新目标。":"已恢复上次成功的版本。可重新应用更新。");
  }else if(initial){
    status("已入库 "+active.layout.placements.length+" 件。试试清仓，迁移期间仍可滚动。");
  }else{
    if(batch){batch.commits++;batchStatus();}
    status(total.copy+total.upload===0?"整页复用，未写入纹理。":"校验通过，已切换图集。");
  }
}
function frame(time){
  const delta=Math.min(.08,(time-last)/1000);last=time;
  if(gl.isContextLost())return;
  if(panel.busy)panel.advance();
  if(queue.busy){
    try{migrate();}catch(error){
      if(gl.isContextLost())return;
      controls();status(error.message,true);
      if(!bank.current){
        $("lose").disabled=false;
        $("lose").textContent="重试载入";
      }
    }
  }
  if(!bank.current)return;
  if(!paused)shift=wrap(shift+delta*44);
  $("shift").textContent=String(Math.floor(shift)).padStart(3,"0")+" px";
  render(bank.current.layout,bank,quad=>{
    catalog.keep.forEach((id,i)=>{
      const row=i>>3;
      const x=wrap(i%8*120+(row%2?shift:-shift))+60;
      const y=60+row*120;
      quad(id,x,y,72,72);
      if(x>924)quad(id,x-960,y,72,72);
    });
  });
}
function loop(time){frame(time);requestAnimationFrame(loop);}

async function boot(){
  if(!gl)throw new Error("需要支持 WebGL 2 的浏览器");
  const core=await import("data:text/javascript;base64,"+EMBEDDED_ENGINE);
  catalog=cargoCatalog(core);
  const {fixed,free,keep,move_budget}=catalog;
  $("count").textContent=keep.length+" 件";
  $("comparison").textContent="清仓预算 "+move_budget+" 件 · 固定页 "+fixed.layout.pages+" 页 · 自由页 "+free.layout.pages+" 页";
  const counts=catalog.full.page_ids.map((_,page)=>catalog.full.layout.placements.filter(p=>p.page===page&&keep.includes(p.id)).length);
  $("explain").textContent="清仓前各页待保留 "+counts.join("、")+" 件。自由页方案实际搬动 "+free.moves+" 件。灰色预览为已释放页的原始内容。";
  paintSky($("sky"));
  render=flightRenderer(gl);
  bank=migrationBank(gl,core);
  panel=comparisonPanel(core);
  loss=gl.getExtension("WEBGL_lose_context");
  $("apply").onclick=()=>apply([$("target").value]);
  $("burst").onclick=()=>apply(["compact","full","accent"]);
  $("cancel").onclick=()=>{
    if(panel.busy){panel.cancel();return;}
    queue.cancel();controls();
    status("已取消，保留原图集。可重新应用。");
  };
  $("pause").onclick=()=>{paused=!paused;controls();};
  for(const [id,dir] of [["back",-1],["next",1]]){
    $(id).onclick=()=>{paused=true;shift=wrap(shift+dir*120);controls();};
  }
  $("lose").onclick=()=>{
    if(!bank.current){
      $("lose").textContent="模拟上下文丢失并恢复";
      load();
    }else{
      drill=true;loss.loseContext();
    }
  };
  field.addEventListener("webglcontextlost",e=>{
    e.preventDefault();interrupted=true;queue.contextLost();panel.lost();controls();
    status("等待 WebGL 恢复，未完成的更新已取消。");
    $("verified").textContent="上下文不可用";
    if(drill){drill=false;setTimeout(()=>{if(gl.isContextLost())loss.restoreContext();},250);}
  });
  field.addEventListener("webglcontextrestored",()=>{
    render=flightRenderer(gl);loss=gl.getExtension("WEBGL_lose_context");
    load();
  });
  requestAnimationFrame(loop);
  load();
}
boot().catch(error=>status(error.message,true));
