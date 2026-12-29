const $ = id => document.getElementById(id);
let kit,core,reclaim;
const fmt = n => n.toLocaleString("zh-CN");
const size = n => n<1024 ? n+" B" : (n/1024).toFixed(2)+" KiB";
let current, replay, report, revision=0, selectedScene="edit", engineFn;
let focusedItem=null,focusedButton=null;
const controls=["verify","quickVerify","savePatch","saveBase","saveTarget","saveReplay","saveBest","saveRecipe","checkGPU"];
const importControls=["baseDir","targetDir","rawOld","rawNew","reuseBase"];
function message(text, error=false){
  $("message").textContent=text;$("message").classList.toggle("error",error);
  $("quickStatus").textContent=error?text:"";
  $("quickStatus").classList.toggle("error",error);
}
function selectOptions(element, entries){
  const old=element.value;
  element.replaceChildren(...entries.map(([value,label])=>new Option(label,value)));
  if(entries.some(([value])=>value===old))element.value=old;
}
function save(bytes,name,type){
  const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function draw(id,img){
  const {width:w,height:h}=img;
  const canvas=$(id);canvas.width=w;canvas.height=h;
  const frame=id==="heat"?canvas:$(id+"Frame");
  frame.style.width=$("zoom").value==="fit"?"100%":String(w*Number($("zoom").value))+"px";
  const ctx=canvas.getContext("2d"),data=ctx.createImageData(w,h);data.data.set(img.data);ctx.putImageData(data,0,0);return ctx;
}
function showPlacement(id,place,page){
  const mark=$(id+"Mark");
  mark.hidden=!place||place.page!==page;
  if(mark.hidden)return;
  const canvas=$(id),frame=$(id+"Frame"),surface=frame.parentElement;
  const {x,y,w,h}=place;
  Object.assign(mark.style,{left:100*x/canvas.width+"%",top:100*y/canvas.height+"%",
    width:100*w/canvas.width+"%",height:100*h/canvas.height+"%"});
  // Keep the outlined sprite in view even in a zoomed or very tall atlas.
  surface.scrollLeft=(x+w/2)*canvas.clientWidth/canvas.width-surface.clientWidth/2;
  surface.scrollTop=(y+h/2)*canvas.clientHeight/canvas.height-surface.clientHeight/2;
}
function focusItem(id,button){
  const old=current.base.layout.placements.find(p=>p.id===id);
  const next=current.target.layout.placements.find(p=>p.id===id);
  focusedButton?.setAttribute("aria-pressed","false");
  focusedItem={id,old,next};focusedButton=button;
  button?.setAttribute("aria-pressed","true");
  $("focusName").textContent="定位素材 · "+id;
  for(const [control,label,place] of [["oldLocation","旧版",old],["newLocation","新版",next]]){
    $(control).textContent=place?label+" · 第 "+(place.page+1)+" 页 ("+place.x+", "+place.y+") · "+place.w+"×"+place.h:label+" · 无此素材";
    $(control).disabled=!place;
  }
  $("page").value=String((next||old).page);
  renderPage();
  $("focusPanel").scrollIntoView({block:"nearest"});
}
function renderPage(){
  if(!current)return;
  const {base,target,delta}=current,i=Number($("page").value);
  const {width:w,height:h}=(target||base).layout;
  const a=base?.images[i],b=target?.images[i];
  $("oldFigure").hidden=!base;$("newFigure").hidden=!target;
  $("heatFigure").hidden=!delta;$("legend").hidden=!delta;
  $("oldTitle").textContent=a?"旧版":"旧版 · 无此页";$("newTitle").textContent=b?"新版":"新版 · 无此页";
  const empty=(!a && base || !b && target)?kit.blank(w,h):null;
  const old=a||empty,next=b||empty;
  if(base)draw("before",old);
  if(target)draw("after",next);
  $("focusPanel").hidden=!focusedItem;
  showPlacement("before",focusedItem?.old,i);
  showPlacement("after",focusedItem?.next,i);
  if(!delta)return;
  const {mask}=kit.changed(old,next),heat=kit.blank(w,h);
  for(let j=0;j<mask.length;j++){
    const o=j*4,opaque=old.data[o+3]||next.data[o+3];
    heat.data[o]=mask[j]?248:opaque?84:35;
    heat.data[o+1]=mask[j]?94:opaque?103:52;
    heat.data[o+2]=mask[j]?85:opaque?97:46;
    heat.data[o+3]=255;
  }
  const ctx=draw("heat",heat);
  const summary=delta.summaries[i];ctx.strokeStyle="#70ffaf";ctx.lineWidth=1;
  for(const r of summary?.rects||[]){
    if(r.w===1||r.h===1){
      ctx.fillStyle=ctx.strokeStyle;
      ctx.fillRect(r.x,r.y,r.w,r.h);
    }else ctx.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1);
  }
  $("pageStats").textContent=summary?summary.mode+" · "+fmt(summary.changed)+" 个变化像素 · "+summary.rects.length+" 个矩形":"空图集";
}
function renderItems(){
  if(!current)return;
  focusedButton=null;
  if(!current.delta){
    const atlas=current.base||current.target;
    $("breakdown").textContent=atlas.layout.placements.length+" 件素材，等待另一版图集。";
    $("matchCount").textContent="";$("items").replaceChildren();
    return;
  }
  const items=current.delta.items, counts=new Map();
  for(const {kind} of items)counts.set(kind,(counts.get(kind)||0)+1);
  $("breakdown").textContent=[...counts].map(([k,v])=>k+" "+v).join(" · ")||"无素材";
  const query=$("itemSearch").value.trim().toLowerCase();
  const visible=items.filter(x=>($("showAll").checked||x.kind!=="保留")&&x.id.toLowerCase().includes(query));
  $("matchCount").textContent=fmt(visible.length)+" 项";
  const rows=visible.map(({id,kind})=>{
    const tr=document.createElement("tr"),name=document.createElement("td"),change=document.createElement("td");
    const button=document.createElement("button");button.type="button";button.className="item-link";
    button.textContent=id;button.setAttribute("aria-pressed",String(id===focusedItem?.id));
    if(id===focusedItem?.id)focusedButton=button;
    button.onclick=()=>focusItem(id,button);
    name.append(button);change.textContent=kind;tr.append(name,change);
    return tr;
  });
  if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");
    td.colSpan=2;td.textContent=query?"没有匹配的素材 ID":"当前筛选下没有素材变化";tr.append(td);rows.push(tr);}
  $("items").replaceChildren(...rows);
}
function renderDecision(route){
  const {base,target,delta,fullBytes,receipt}=current;
  const show=(title,bytes,reason)=>{
    $("decisionTitle").textContent=title;
    $("decisionCost").textContent=bytes==null?"":fmt(bytes)+" B";
    $("decisionWhy").textContent=reason;
  };
  $("quickVerify").hidden=!!receipt||route?.mode!=="patch";
  if(!route){
    show(base?"等待新版图集":"等待旧版图集",null,base?"导入新版，或在下方替换一张同尺寸 PNG。":"导入对应旧版后即可计算传输量。");
    return;
  }
  if(receipt){
    show("回收 JSON",receipt.bytes.length,base.layout.pages+" → "+target.layout.pages+" 页 · 搬动 "+
      fmt(receipt.moves)+" 件 · 重复写入 "+fmt(receipt.repeatBytes)+" B");
    return;
  }
  if(route.mode==="skip"){
    show("跳过传输",route.bytes,"布局和全部像素一致，可以继续使用旧版。");
    return;
  }
  const patch=route.mode==="patch";
  const diff=Math.abs(fullBytes.length-delta.bytes.length);
  const reason=diff?(patch?"比完整 ZIP 少 ":"比补丁少 ")+fmt(diff)+" B":"与补丁同样大，可直接使用完整包";
  show(patch?"建议发送补丁":"建议发送完整新版",route.bytes,fmt(delta.changedPixels)+" 个像素改变 · "+reason);
}
function render(){
  const {base,target,delta,fullBytes,tag,note,scene}=current;
  $("sourceTag").textContent=tag;$("sceneNote").textContent=note;
  renderReclaim();
  $("reuseBaseOption").hidden=!(current.baseName && delta);
  const budgets=scenarios.find(s=>s.key===scene)?.budgets;
  let question="图集更新，要传多少？";
  if(current.receipt)question="只传指令，能回收图页吗？";
  else if(budgets)question="省下一页，要搬几件？";
  else if(scene==="edit")question="道具换色，要传整张图吗？";
  else if(scene==="same")question="版本相同，还要传吗？";
  $("sceneQuestion").textContent=question;
  $("gridControls").hidden=!budgets;
  if(budgets){
    const group=$("gridBudgets");
    if(group.dataset.scene!==scene){
      group.dataset.scene=scene;
      group.replaceChildren(...budgets.map(budget=>{
        const button=document.createElement("button");
        button.type="button";
        button.dataset.budget=String(budget);
        button.textContent=budget+" 件";
        button.onclick=()=>choose(scene,budget);
        return button;
      }));
    }
    for(const button of group.querySelectorAll("button")){
      button.setAttribute("aria-pressed",String(Number(button.dataset.budget)===current.sampleBudget));
    }
    const moved=delta.items.filter(item=>item.kind==="移动").length;
    $("gridResult").textContent="实际移动 "+moved+" 件 · "+base.layout.pages+" 页 → "+target.layout.pages+" 页";
  }
  const audit=kit.packReport(target);
  $("layoutSummary").hidden=!audit;
  if(audit){
    const methods={stable:"默认排布",grid:"网格填空",slots:"复用旧空位",rebuild:"全量重排",release:"局部解锁",
      exact_cover:"精确覆盖",corners:"空闲矩形角点搜索",constraints:"位置约束搜索",height_top_left:"高度优先，靠上靠左",long_side_fit:"长边优先，短边适配",height_fit:"高度优先，短边适配"};
    const proofs={lower_bound:"达到下界",grid:"网格容量",exhaustive:"完整搜索"};
    const verdict=audit.optimal?"已证明最优（"+proofs[audit.proof]+"）":"未证明最优";
    const stop=audit.node_limit_hit||audit.region_limit_hit||audit.cover_limit_hit?" · 部分搜索达到上限":"";
    $("layoutSummary").textContent=verdict+" · "+(methods[audit.strategy]??audit.strategy)+" · 默认 "+audit.stable_pages+
      " 页，当前 "+target.layout.pages+" 页，下界 "+audit.page_lower_bound+" 页 · 旧图移动面积 "+
      fmt(Number(audit.moved_area))+" 像素 · "+audit.trials+" 次试排 · "+fmt(audit.search_nodes)+" 个搜索节点"+(audit.cover_nodes?"（含精确覆盖 "+fmt(audit.cover_nodes)+" 个）":"")+stop;
  }
  $("metrics").hidden=!delta;
  $("showAll").disabled=!delta;$("itemSearch").disabled=!delta;
  if(delta){
    $("nChanged").textContent=fmt(delta.changedPixels);$("nPatch").textContent=size(delta.bytes.length);
    $("nFull").textContent=size(fullBytes.length);
    const saving=100*(1-delta.bytes.length/fullBytes.length);
    $("nRatio").textContent=(saving>=0?"省 ":"增 ")+Math.abs(saving).toFixed(1)+"%";
    const route=kit.delivery(delta,fullBytes);
    renderDecision(route);
    $("route").textContent=(current.receipt?"PNG 方案 · ":"")+({patch:"发送补丁",full:"发送完整新版",skip:"版本一致，跳过传输"})[route.mode]+" · "+fmt(route.bytes)+" B";
    $("nPatch").title=delta.bytes.length+" B";$("nFull").title=fullBytes.length+" B";
    $("replayDetail").textContent="旧版 "+base.layout.pages+" 页 → 新版 "+target.layout.pages+" 页 · 写入 "+fmt(delta.copiedPixels)+" 像素";
  }else{
    renderDecision(null);
    for(const id of ["nChanged","nPatch","nFull","nRatio"]){$(id).textContent="—";$(id).title="";}
    $("route").textContent="";
    $("replayDetail").textContent="";
  }
  for(const btn of $("scenarios").querySelectorAll("button"))btn.setAttribute("aria-pressed",String(btn.dataset.key===scene));
  const pages=Math.max(base?.images.length||0,target?.images.length||0);
  selectOptions($("page"),Array.from({length:pages},(_,i)=>[String(i),String(i+1)+" / "+pages]));
  const editable=(base && (target||base))?.layout.placements||[];
  selectOptions($("sprite"),editable.map(p=>[p.id,p.id+" ("+p.w+"×"+p.h+")"]));

  renderItems();renderPage();
}
function enable(){
  const paired=!!current?.delta;
  for(const id of importControls)$(id).disabled=false;
  $("policy").disabled=!paired;
  $("replacement").disabled=!current?.base || !(current.target||current.base).layout.placements.length;
  $("patchFile").disabled=!current?.base;
  for(const id of controls)$(id).disabled=!paired;
  $("saveBase").disabled=!current?.base;
  $("saveRecipe").disabled=!current?.receipt;
  $("checkGPU").disabled=!current?.receipt||!core?.migration_json;
  $("saveReplay").disabled=!replay;
  $("saveBest").disabled=!paired||kit.delivery(current.delta,current.fullBytes).mode==="skip";
  $("benchmark").disabled=!paired;
  $("saveReport").disabled=!report;
}
function lockActions(){
  for(const id of [...controls,...importControls,"policy","replacement","patchFile","benchmark","saveReport"])$(id).disabled=true;
}
async function receiptState(result,source){
  const {base,target,bytes}=result;
  const repeat=await reclaim.apply(target,bytes);
  if(repeat.changed||repeat.writeBytes)throw new Error("回收重复应用产生了写入");
  const note=source.scene?"筛掉部分图标，保留原像素。试试只用旧版和一份 JSON 还原新版。":
    result.changed?"已用旧版和回收文件还原新版。继续载入回收文件时将以此新版为起点。":"当前图集已匹配回收目标，无需再次写入。";
  return {...source,base,target,receipt:{...result,repeatBytes:repeat.writeBytes},tag:"图页回收",note};
}
function renderReclaim(){
  const {receipt,delta}=current;
  $("reclaimPanel").hidden=!receipt;
  $("gpuResult").textContent="";
  $("saveTarget").textContent=receipt?"下载新版 ZIP（含页表）":"下载新版 ZIP";
  $("saveReplay").textContent=receipt?"下载 PNG 回放结果":"下载回放结果";
  if(!receipt)return;
  const {base,target,bytes,moves,logicalChanges,repeatBytes}=receipt;
  const before=base.layout,after=target.layout;
  $("reclaimCost").textContent="回收 JSON "+fmt(bytes.length)+" B · PNG 补丁 "+fmt(delta.bytes.length)+" B";
  $("reclaimSummary").textContent=before.placements.length+" → "+after.placements.length+" 件 · "+
    before.pages+" → "+after.pages+" 页 · 物理搬动 "+moves+" 件 · 逻辑坐标变化 "+logicalChanges+" 件 · 页表 ["+
    target.page_ids.join(", ")+"]";
  $("reclaimDetails").textContent="布局、页表和 RGBA 校验通过，重复写入 "+repeatBytes+" B。下载旧版和新版 ZIP 可保留页表。下方 PNG 方案只比较布局和像素，不传页表。";
}
$("saveRecipe").onclick=()=>save(current.receipt.bytes,"reclaim.json","application/json");

// Optional, isolated GPU audit. Never publish an old result into a new scene.
let gpuCanvas,activeBank;
function cancelGPU(){
  if(!activeBank)return;
  activeBank.dispose();activeBank=null;
  $("checkGPU").textContent="WebGL 2 复验";
  $("gpuResult").textContent="已取消 WebGL 2 复验。";
}
$("checkGPU").onclick=async()=>{
  if(activeBank)return cancelGPU();
  const {base,target}=current.receipt,ticket=revision;
  let bank;
  try{
    gpuCanvas??=document.createElement("canvas");
    const gl=gpuCanvas.getContext("webgl2");
    if(!gl?.isContextLost||gl.isContextLost()){
      gpuCanvas=null;
      throw new Error("WebGL 2 不可用");
    }
    bank=activeBank=migrationBank(gl,core);
    $("checkGPU").textContent="取消复验";
    $("gpuResult").textContent="正在核对旧版、更新和重复应用的纹理…";
    async function run(atlas){
      const job=await bank.begin(atlas,{ifGeneration:bank.current?.generation??0});
      for(;;){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        if(ticket!==revision||activeBank!==bank)throw new Error("复验已取消");
        const step=job.advance();
        if(step.done)return step.total;
      }
    }
    const initial=await run(base),first=await run(target),again=await run(target);
    if(activeBank!==bank||ticket!==revision)return;
    if(again.copy||again.upload)throw new Error("重复应用发生纹理写入");
    const summary=t=>"复制 "+fmt(t.copy)+" B，上传 "+fmt(t.upload)+" B，读回 "+fmt(t.read)+" B";
    $("gpuResult").textContent="WebGL 2 逐字节读回通过。初始化"+summary(initial)+"。更新"+summary(first)+"。重复"+summary(again)+"。";
  }catch(e){
    if(ticket===revision&&(!bank||activeBank===bank))$("gpuResult").textContent=e.message+"。CPU 回收结果仍可使用。";
  }finally{
    if(bank&&activeBank===bank){
      bank.dispose();activeBank=null;$("checkGPU").textContent="WebGL 2 复验";
    }
  }
};
async function update(prepare,success){
  const ticket=++revision,policy=$("policy").value;
  cancelGPU();
  lockActions();
  message("正在读取图集…");
  try{
    const state=await prepare();
    if(ticket!==revision)return;
    if(state.notice){
      $("sceneNote").textContent=state.notice;message(state.notice);
      return;
    }
    const paired=!!(state.base && state.target);
    if(paired)message("正在计算补丁…");
    const delta=paired?await kit.makePatch(state.base,state.target,policy):null;
    const fullBytes=paired?await kit.writeAtlas(state.target):null;
    if(ticket!==revision)return;
    if(current?.base!==state.base||current?.target!==state.target){
      focusedItem=null;$("itemSearch").value="";
    }
    if(current?.base!==state.base)$("reuseBase").checked=false;
    current={...state,delta,fullBytes,policy};selectedScene=state.scene;replay=state.replayed||null;
    report=null;$("benchWrap").hidden=true;
    $("benchHint").textContent=paired?"在当前两版图集上逐项生成补丁，并记录实际包体大小及写入面积。":"载入两版图集后可比较策略。";
    render();message(success||(state.receipt?"回收已校验。下方可独立回放 PNG 补丁。":paired?"补丁已生成，可回放校验。":state.note));
  }catch(e){if(ticket===revision){if(current)$("policy").value=current.policy;message(e.message,true);}}
  finally{if(ticket===revision)enable();}
}
function choose(key,sampleBudget){
  if(key==="reclaim")return update(async()=>receiptState(await reclaim.demo(),{scene:key}));
  const scenario=scenarios.find(s=>s.key===key);
  sampleBudget??=scenario.defaultBudget;
  return update(()=>{
    const [base,target]=samplePair(kit,key,engineFn,sampleBudget);
    return {base,target,tag:"内置样例",note:scenario.note,scene:key,sampleBudget};
  });
}
$("policy").onchange=()=>current?update(()=>({...current,replayed:null})):choose(selectedScene);
$("page").onchange=renderPage;$("zoom").onchange=renderPage;$("showAll").onchange=renderItems;
$("itemSearch").oninput=renderItems;
for(const [control,side] of [["oldLocation","old"],["newLocation","next"]]){
  $(control).onclick=()=>{$("page").value=String(focusedItem[side].page);renderPage();};
}
$("clearFocus").onclick=()=>{
  focusedItem=null;focusedButton?.setAttribute("aria-pressed","false");renderPage();
  (focusedButton||$("itemSearch")).focus();
};
function onFiles(id,fn){
  $(id).onchange=async e=>{const files=Array.from(e.target.files);e.target.value="";if(files.length)await fn(files);};
}
const rootName=files=>(files[0].webkitRelativePath||files[0].name).split("/")[0];
function imported(base,baseName,target,targetName,tag="自有图集"){
  let note;
  if(base && target)note="旧版 "+baseName+" · 新版 "+targetName;
  else if(base)note="已载入旧版 "+baseName+"。请选择新版目录、替换单张素材或载入补丁。";
  else note="已载入新版 "+targetName+"。请选择对应的旧版目录。";
  return {base,baseName,target,targetName,tag,note};
}
function importBase(base,name,tag){
  // A completed comparison belongs to its original base. Keep only a target
  // that the user explicitly selected before choosing its base.
  const waiting=current && !current.base;
  return imported(base,name,waiting?current.target:null,waiting?current.targetName:null,tag);
}
onFiles("baseDir",files=>update(async()=>{
  return importBase(await kit.fromFiles(files),rootName(files));
}));
onFiles("targetDir",files=>update(async()=>{
  // After a completed pair, start a fresh comparison unless the user has
  // explicitly chosen to compare another target with this particular base.
  const keepBase=current?.baseName && (!current.target || $("reuseBase").checked);
  const target=await kit.fromFiles(files);
  return imported(keepBase?current.base:null,keepBase?current.baseName:null,target,rootName(files));
}));
onFiles("replacement",files=>update(async()=>{
  if(!current?.base)throw new Error("请先载入旧版图集");
  const id=$("sprite").value,img=kit.decode(new Uint8Array(await files[0].arrayBuffer()));
  const target=kit.replace(current.target||current.base,id,img);
  return {base:current.base,baseName:current.baseName,target,tag:"已替换素材",note:id+" 已从 "+files[0].name+" 载入。"};
}));
onFiles("patchFile",files=>update(async()=>{
  if(!current?.base)throw new Error("请先载入补丁对应的旧版");
  const state=current,base=state.base,bytes=new Uint8Array(await files[0].arrayBuffer());
  if(/\.json$/i.test(files[0].name)){
    if(!reclaim)throw new Error("此构建缺少 MoonBit 图页回收引擎");
    const result=await reclaim.apply(state.receipt?state.target:base,bytes);
    if(state.receipt&&!result.changed)return {notice:"已核对当前回收结果。重复写入 "+result.writeBytes+" B，保留原对照。"};
    return receiptState(result,{baseName:state.receipt?"上次回收结果":state.baseName});
  }
  const target=await kit.applyPatch(base,bytes);
  return {base,baseName:state.baseName,target,replayed:target,tag:"外部补丁",note:files[0].name+" 已通过基线与目标校验。工作台现按所选策略重新生成差异。"};
},/\.json$/i.test(files[0].name)?null:"外部补丁已成功回放，可下载结果。"));
$("quickVerify").onclick=$("verify").onclick=async()=>{
  if(!current?.delta)return;
  const state=current,ticket=revision;
  $("verify").disabled=$("quickVerify").disabled=true;
  $("quickStatus").textContent="正在校验…";
  try{
    const output=await kit.applyPatch(state.base,state.delta.bytes);
    if(await kit.identity(output)!==await kit.identity(state.target))throw new Error("与当前新版不符");
    if(ticket!==revision)return;replay=output;
    message("校验通过 · 布局和全部 "+output.images.length+" 页 RGBA 与新版一致。");
    $("quickStatus").textContent="校验通过 · 布局和 "+output.images.length+" 页像素一致";
  }catch(e){if(ticket===revision)message(e.message,true);}finally{if(ticket===revision)enable();}
};
$("savePatch").onclick=()=>save(current.delta.bytes,"update.atpatch","application/zip");
$("saveBest").onclick=()=>{
  const {mode}=kit.delivery(current.delta,current.fullBytes);
  if(mode==="patch")save(current.delta.bytes,"update.atpatch","application/zip");
  if(mode==="full")save(current.fullBytes,"target-atlas.zip","application/zip");
};
for(const [id,source,name] of [["saveBase",()=>current.base,"base-atlas.zip"],["saveTarget",()=>current.target,"target-atlas.zip"],["saveReplay",()=>replay,"replayed-atlas.zip"]]){
  $(id).onclick=async()=>{
    const ticket=revision,atlas=source();
    try{
      const bytes=id==="saveTarget"&&!current.receipt?current.fullBytes:await kit.writeAtlas(atlas,atlas.page_ids);
      if(ticket===revision)save(bytes,name,"application/zip");
    }catch(e){if(ticket===revision)message(e.message,true);}
  };
}
async function rawAssets(files){
  const map=new Map();
  const sorted=files.filter(f=>/\.png$/i.test(f.name)).sort((a,b)=>a.webkitRelativePath<b.webkitRelativePath?-1:1);
  for(const f of sorted){
    const id=f.webkitRelativePath.split("/").slice(1).join("/")||f.name;
    if(map.has(id))throw new Error("重复素材："+id);
    map.set(id,kit.decode(new Uint8Array(await f.arrayBuffer())));
  }
  if(!map.size)throw new Error("目录中没有 PNG 素材");return map;
}
for(const [id,incr] of [["rawOld",false],["rawNew",true]]){
  onFiles(id,files=>update(async()=>{
    const previous=incr && current?.baseName?current.base:null;
    if(incr&&!previous)throw new Error("增量打包前，请先导入旧版图集或打包旧版素材。");
    const w=previous?.layout.width??Number($("packW").value),h=previous?.layout.height??Number($("packH").value);
    const budget=incr?Number($("budget").value):0;
    if(![w,h,budget].every(Number.isSafeInteger)||w<1||h<1||budget<0)throw new Error("请输入有效的页尺寸和移动预算");
    const target=kit.pack(await rawAssets(files),previous,w,h,budget,engineFn);
    const name=rootName(files);
    if(!incr)return importBase(target,name,"MoonBit 引擎");
    const state=imported(previous,current.baseName,target,name,"MoonBit 引擎");
    return {...state,note:state.note+" · 移动预算 "+budget+" · 页面 "+w+" × "+h};
  }));
}
// The document can receive clicks while the embedded engine import is pending.
lockActions();
message("正在载入工作台…");
if(typeof EMBEDDED_ENGINE==="string"&&EMBEDDED_ENGINE){
  try{core=await import("data:text/javascript;base64,"+EMBEDDED_ENGINE);
    engineFn=core.layout_report_json??core.layout_json;
    kit=createKit(window.png,window.JSZip,core.validate_json,core.regions_json);
    if(typeof engineFn!=="function")throw new Error("缺少导出 layout_json");
    if(core.replay_pages_json&&core.page_delta_json&&core.reclaim_json)reclaim=createReclaim(kit,core);
    $("packer").hidden=false;$("engineHint").textContent="此构建已嵌入 MoonBit 引擎。选择原始 PNG 素材目录可直接打包并比较。";
  }catch(e){$("engineHint").textContent="引擎载入失败："+e.message;}
}else{$("engineHint").textContent="要在此页面直接打包原始 PNG 目录，可用源码包中的 build.py 接入已有的 cli/engine.mjs。";}
kit ??= createKit(window.png,window.JSZip);
const availableScenes=scenarios.filter(s=>!s.budgets || typeof engineFn==="function");
if(reclaim)availableScenes.splice(1,0,{key:"reclaim",name:"回收图页 · 只发 JSON"});
for(const s of availableScenes){
  const btn=document.createElement("button");btn.type="button";btn.textContent=s.name;
  btn.dataset.key=s.key;btn.onclick=()=>choose(s.key);$("scenarios").append(btn);
}
const policyName={auto:"自适应","8":"8 px 分块","16":"16 px 分块","32":"32 px 分块",full:"整页"};
$("benchmark").onclick=async()=>{
  if(!current)return;
  const {base,target}=current,ticket=revision;
  $("benchmark").disabled=true;$("saveReport").disabled=true;
  try{
    const rows=await kit.compare(base,target,n=>{if(revision===ticket)$("benchHint").textContent="已校验 "+n+" / 5 种策略";});
    if(ticket!==revision)return;
    report=rows;
    $("benchRows").replaceChildren(...rows.map(r=>{
      const row=document.createElement("tr");
      for(const value of [policyName[r.policy],fmt(r.bytes),fmt(r.copiedPixels),fmt(r.rectangles),"通过"]){
        const cell=document.createElement("td");cell.textContent=value;row.append(cell);
      }
      return row;
    }));
    $("benchWrap").hidden=false;$("saveReport").disabled=false;
  }catch(e){if(ticket===revision)message(e.message,true);}finally{if(ticket===revision)$("benchmark").disabled=false;}
};
$("saveReport").onclick=()=>{
  if(!report)return;
  const csv=["policy,patch_bytes,copied_pixels,rectangles,verified",...report.map(r=>
    [r.policy,r.bytes,r.copiedPixels,r.rectangles,r.verified].join(","))].join("\r\n")+"\r\n";
  save(csv,"atlaspatch-strategies.csv","text/csv;charset=utf-8");
};
const initialParams=new URLSearchParams(window.location.search);
const initialScene=initialParams.get("scene")??selectedScene;
const knownScene=availableScenes.some(s=>s.key===initialScene);
const initialRevision=revision+1;
await choose(knownScene?initialScene:selectedScene);
if(knownScene&&revision===initialRevision){
  const id=initialParams.get("sprite");
  const item=id&&current?.delta?.items.find(item=>item.id===id);
  if(item){
    $("itemSearch").value=id;$("showAll").checked=item.kind==="保留";
    focusItem(id);renderItems();
  }
}
