// This module is embedded with map.mjs, tiles.mjs and the WebGL consumer.
const el=id=>document.getElementById(id);
const view=el("display"), overlay=el("overlay").getContext("2d");
const screen=view.getContext("2d",{alpha:false});
const surface=document.createElement("canvas");
surface.width=view.width;surface.height=view.height;
const gl=surface.getContext("webgl2",{antialias:false,alpha:false});
const graphics=gl&&globalThis.crypto?.subtle;
const frames=[false,true].map(night=>harborNames.map((_,i)=>harborTile(i,night)));
const pixel=(id,night)=>frames[Number(night)][id];
const tick=()=>new Promise(done=>requestAnimationFrame(done));
const formatBytes=n=>n.toLocaleString("en-US")+" B";
const key=id=>"t"+String(id).padStart(2,"0");
const historyBack=[],historyAhead=[];
let core, bank, paint, loss, unavailable=false, simulate=false;
let current, active, stroke, revision=0, selected=32, cursor=0, tab=2;
const fields=["upload","copy","read","staging"];

function say(text,state="ok"){
  el("state").textContent=text;
  el("state").dataset.state=state;
}
function buttons(){
  const locked=!!(active||stroke||unavailable||!current);
  for(const name of ["trim","night","open","repeat","reset"])el(name).disabled=locked;
  el("broken").disabled=el("reuse").disabled=locked||!graphics;
  el("undo").disabled=locked||!historyBack.length;
  el("redo").disabled=locked||!historyAhead.length;
  el("cancel").disabled=!active?.cancelable;
  el("loss").disabled=!current||!loss||unavailable||active?.kind==="recover";
  el("png").disabled=el("save").disabled=!current;
  el("night").textContent=current?.project.night?"切到日景":"切到夜景";
  el("night").setAttribute("aria-pressed",String(!!current?.project.night));
  el("trim").textContent=current?.project.trim?"载入全部图块":"精简图集";
}
function thumb(image,size){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(image),size,size),0,0);
  return canvas;
}
function paletteView(){
  const choices=[];
  for(let i=tab*16;i<(tab+1)*16;i++){
    const b=document.createElement("button");
    b.title=harborNames[i];
    b.dataset.id=i;
    b.setAttribute("aria-label",b.title);
    b.setAttribute("aria-pressed",String(selected===i));
    b.append(thumb(pixel(i,current?.project.night??false),side));
    b.onclick=()=>{selected=i;paletteView();el("tray").children[i%16].focus({preventScroll:true});};
    choices.push(b);
  }
  el("tray").replaceChildren(...choices);
  el("brush").textContent="画笔 · "+harborNames[selected];
  [...el("tabs").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===tab)));
}
function receipt(plan,total,previous){
  const {images,page_ids,layout}=plan.target;
  el("residency").replaceChildren();
  const strong=document.createElement("strong");
  strong.textContent=page_ids.length;
  const resident=images.length*64;
  el("residency").append(strong,"页 · "+resident+" KiB");
  el("count").textContent=layout.placements.length+" 种图块";
  el("texture").replaceChildren(...images.map(({data,width},i)=>{
    const fig=document.createElement("figure"),title=document.createElement("figcaption");
    title.textContent="#"+page_ids[i];fig.append(thumb(data,width),title);
    return fig;
  }));
  el("rev").textContent="版本 "+String(++revision).padStart(2,"0");
  el("moves").textContent=plan.moves+" / 2";
  el("full").textContent=formatBytes(resident*1024);
  for(const name of fields)el(name).textContent=total?formatBytes(total[name]):"未测";
  const delta=(previous??page_ids.length)-page_ids.length;
  return delta>0?"释放 "+delta+" 页，少驻留 "+delta*64+" KiB。":
    delta<0?"新增 "+(-delta)+" 页。":"";
}

// Texture bytes are verified by migrationBank. Verify the resulting framebuffer
// separately, including the image origin and UV mapping, before swapping canvases.
function verifyMap(project,target){
  const direct=referenceMap(project,pixel);
  if(graphics){
    paint(bank.current.layout,bank,quad=>{
      project.grid.forEach((id,i)=>quad(key(id),i%cols*side+16,Math.floor(i/cols)*side+16,side,side));
    });
    const bottomUp=new Uint8Array(direct.length),stride=view.width*4;
    gl.readPixels(0,0,view.width,view.height,gl.RGBA,gl.UNSIGNED_BYTE,bottomUp);
    if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error("地图读回失败");
    for(let y=0;y<view.height;y++){
      const from=(view.height-1-y)*stride;
      for(let i=0;i<stride;i++)if(bottomUp[from+i]!==direct[y*stride+i])throw Error("地图像素不一致");
    }
    screen.drawImage(surface,0,0);
  }else{
    const index=new Map(target.layout.placements.map(p=>[p.id,p]));
    const data=new Uint8ClampedArray(direct.length);
    project.grid.forEach((id,i)=>{
      const p=index.get(key(id)),img=target.images[p.page];
      for(let y=0;y<side;y++){
        const src=((p.y+y)*img.width+p.x)*4;
        data.set(img.data.subarray(src,src+side*4),((Math.floor(i/cols)*side+y)*cols+i%cols)*side*4);
      }
    });
    if(data.some((v,i)=>v!==direct[i]))throw Error("CPU 图集回放不一致");
    screen.putImageData(new ImageData(data,view.width,view.height),0,0);
  }
}
function stopUpdate(message){
  active=null;
  bank?.cancel();
  say(message);buttons();
}
async function update(project,kind="edit"){
  if(active||unavailable||stroke)return;
  if(kind==="repeat"&&graphics&&!bank.current)kind="recover";
  const tx=active={kind,cancelable:!!current&&kind!=="recover"};
  const previous=current?.target.layout.pages;
  buttons();
  say("正在按上次生效的布局规划…","busy");
  try{
    const reuse=kind==="repeat"||kind==="recover"||kind==="broken";
    const redraw=!reuse&&(!graphics||bank.current)&&canRedraw(current,project);
    const plan=(reuse||redraw)?{target:current.target,moves:0}:planHarbor(core,current?.target,project,pixel);
    let total=null;
    if(graphics&&redraw){
      total={copy:0,upload:0,read:0,staging:0};
    }else if(graphics){
      const {target}=plan;
      const input=kind==="broken"?{...target,keys:Object.fromEntries(target.layout.placements.map(p=>[p.id,"broken"]))}:target;
      const job=await bank.begin(input,{allowCopy:el("reuse").checked,frameBytes:32768,frameCalls:16});
      if(active!==tx)return;
      if(kind==="broken"){job.cancel();throw Error("损坏的内容键未被拒绝");}
      for(;;){
        await tick();
        if(active!==tx)return;
        const step=job.advance();
        if(step.done){tx.committed=true;total={...step.total,staging:job.stagingBytes};break;}
        say("分帧更新中 · 第 "+step.total.frames+" 帧，当前地图仍可见。","busy");
      }
      if(kind==="repeat"&&(total.copy||total.upload||total.staging))throw Error("重复应用产生额外写入");
    }
    verifyMap(project,plan.target);
    if(current&&!reuse){
      if(kind==="undo"){historyAhead.push(current.project);historyBack.pop();}
      else{
        if(kind==="redo")historyAhead.pop();else historyAhead.length=0;
        historyBack.push(current.project);
        if(historyBack.length>100)historyBack.shift();
      }
    }
    current={project,target:plan.target};
    const detail=receipt(plan,total,previous);
    paletteView();
    const label={repeat:"重复更新，未写入纹理。",recover:"已恢复上次地图。",open:"工程已打开。",
      undo:"已撤销。",redo:"已重做。",reset:"已重置。",trim:"画面保持不变。",first:"地图就绪。"};
    say(detail+(kind==="repeat"&&!graphics?"已重新绘制。":label[kind]??"已更新。")+
      (graphics?(redraw?"图集未改变，仅重绘并校验画面。":"图页和画面逐字节一致。"):"CPU 回放一致，未测 GPU。"));
  }catch(error){
    if(active!==tx)return;
    bank?.cancel();
    // A draw failure can occur after a bank commit. Never reuse such textures.
    if(graphics&&tx.committed){
      bank.dispose();bank=migrationBank(gl,core);
    }
    say((current?"保留原地图。":"")+error.message,"error");
  }finally{
    if(active===tx){active=null;buttons();}
  }
}

function pointerCell(event){
  const box=view.getBoundingClientRect();
  const x=Math.floor((event.clientX-box.left)*cols/box.width);
  const y=Math.floor((event.clientY-box.top)*rows/box.height);
  return x>=0&&x<cols&&y>=0&&y<rows?y*cols+x:null;
}
function highlight(i){
  if(!stroke)overlay.clearRect(0,0,view.width,view.height);
  el("coords").textContent=i===null?"":(i%cols+1)+" × "+(Math.floor(i/cols)+1);
  if(i===null)return;
  cursor=i;
  const x=i%cols*side,y=Math.floor(i/cols)*side;
  if(stroke){
    stroke.grid[i]=stroke.id;
    overlay.putImageData(new ImageData(new Uint8ClampedArray(pixel(stroke.id,current.project.night)),side,side),x,y);
  }else{
    overlay.strokeStyle="#183535";overlay.lineWidth=4;overlay.strokeRect(x+2,y+2,28,28);
    overlay.strokeStyle="#ffed8c";overlay.lineWidth=2;overlay.strokeRect(x+2,y+2,28,28);
  }
}
function drag(i){
  if(i===null){stroke.last=null;return;}
  const last=stroke.last??i,dx=i%cols-last%cols,dy=Math.floor(i/cols)-Math.floor(last/cols);
  const n=Math.max(Math.abs(dx),Math.abs(dy),1);
  for(let j=1;j<=n;j++)highlight(last+Math.round(dx*j/n)+cols*Math.round(dy*j/n));
  stroke.last=i;
}
function finish(commit){
  if(!stroke)return;
  const {grid}=stroke;stroke=null;
  highlight(null);buttons();
  if(commit&&grid.some((v,i)=>v!==current.project.grid[i]))update({...current.project,grid});
}
function download(name,blob){
  const a=document.createElement("a");
  a.download=name;
  a.href=URL.createObjectURL(blob);
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function enableTools(){
  ["海岸","城镇","海上","装饰"].forEach((text,i)=>{
    const b=document.createElement("button");
    b.textContent=text;
    b.onclick=()=>{tab=i;paletteView();};
    el("tabs").append(b);
  });
  view.onpointerdown=e=>{
    const i=pointerCell(e);
    if(!current||i===null||active||unavailable||stroke||e.button!==0||!e.isPrimary)return;
    view.setPointerCapture(e.pointerId);
    highlight(null);
    stroke={pointer:e.pointerId,id:selected,grid:current.project.grid.slice()};
    drag(i);buttons();
  };
  view.onpointermove=e=>{
    if(!stroke)highlight(pointerCell(e));
    else if(stroke.pointer===e.pointerId)drag(pointerCell(e));
  };
  view.onpointerup=e=>{
    if(stroke?.pointer===e.pointerId){drag(pointerCell(e));finish(true);}
  };
  view.onpointercancel=view.onlostpointercapture=e=>{
    if(stroke?.pointer===e.pointerId)finish(false);
  };
  view.onpointerleave=view.onblur=()=>{if(!stroke)highlight(null);};
  view.oncontextmenu=e=>{
    e.preventDefault();
    const i=pointerCell(e);
    if(!current||i===null)return;
    selected=current.project.grid[i];tab=Math.floor(selected/16);paletteView();
  };
  view.onkeydown=e=>{
    if(active||!current||unavailable||stroke)return;
    const x=cursor%cols,y=Math.floor(cursor/cols);
    const step={ArrowUp:y?-cols:0,ArrowDown:y<rows-1?cols:0,ArrowLeft:x?-1:0,ArrowRight:x<cols-1?1:0};
    if(e.key===" "){
      e.preventDefault();
      const grid=current.project.grid.slice();
      if(grid[cursor]!==selected){grid[cursor]=selected;update({...current.project,grid});}
    }else if(Object.hasOwn(step,e.key)){e.preventDefault();highlight(cursor+step[e.key]);}
  };
  document.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){
      e.preventDefault();el(e.shiftKey?"redo":"undo").click();
    }
    if(e.key==="Escape"){finish(false);el("cancel").click();}
  };
  el("grid").onclick=()=>el("grid").setAttribute("aria-pressed",String(el("map").classList.toggle("grid")));
  el("trim").onclick=()=>update({...current.project,trim:!current.project.trim},"trim");
  el("night").onclick=()=>update({...current.project,night:!current.project.night});
  el("undo").onclick=()=>update(historyBack.at(-1),"undo");
  el("redo").onclick=()=>update(historyAhead.at(-1),"redo");
  el("reset").onclick=()=>update(island(),"reset");
  el("repeat").onclick=()=>update(current.project,"repeat");
  el("broken").onclick=()=>update(current.project,"broken");
  el("cancel").onclick=()=>stopUpdate("已取消，地图和历史记录保持不变。");
  el("save").onclick=()=>download("Tideport.json",new Blob([saveProject(current.project)],{type:"application/json"}));
  el("png").onclick=()=>view.toBlob(blob=>blob?download("Tideport.png",blob):say("PNG 导出失败","error"));
  el("open").onclick=()=>el("file").click();
  el("file").onchange=async e=>{
    const file=e.target.files[0],start=revision;
    e.target.value="";
    if(!file)return;
    try{
      if(file.size>16384)throw Error("工程文件过大");
      const project=openProject(await file.text());
      if(start!==revision||active||unavailable||stroke)throw Error("请在更新完成后重试");
      await update(project,"open");
    }catch(err){say("未载入，保留原地图。"+err.message,"error");}
  };
}
function initGL(){
  bank=migrationBank(gl,core);
  paint=flightRenderer(gl);
  loss=gl.getExtension("WEBGL_lose_context");
}
async function start(){
  buttons();
  core=await import("data:text/javascript;base64,"+EMBEDDED_ENGINE);
  enableTools();
  el("mode").textContent=graphics?"WebGL 2":"CPU 预览";
  if(graphics){
    initGL();
    el("loss").onclick=()=>{simulate=true;loss.loseContext();};
    surface.addEventListener("webglcontextlost",e=>{
      e.preventDefault();
      unavailable=true;
      finish(false);
      bank.contextLost();
      stopUpdate("设备连接中断。已保留地图，等待恢复。");
      if(simulate){simulate=false;setTimeout(()=>{if(gl.isContextLost())loss.restoreContext();},300);}
    });
    surface.addEventListener("webglcontextrestored",()=>{
      unavailable=false;
      bank.dispose();initGL();
      if(current)update(current.project,"recover");else update(island(),"first");
    });
  }
  await update(island(),"first");
}
start().catch(e=>say(e.message,"error"));
