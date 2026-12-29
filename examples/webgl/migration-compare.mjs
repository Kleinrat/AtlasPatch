// Embedded with migration-app.mjs. These banks never replace the live depot.
// Keep the same four old pages until both paths have used that starting point.
function comparisonRun(core,plans){
  const source=migrationBank(gl,core),scratch=migrationBank(gl,core);
  const regular=migrationQueue(source),whole=migrationQueue(scratch);
  // For a full upload a page, including its transparent gaps, is one rectangle.
  // Use a fresh bank so even a byte-identical page has to be written.
  const base=plans.baseline.target;
  const {width:w,height:h}=base.layout;
  const placements=base.page_ids.map((id,page)=>({id:"page-"+id,page,x:0,y:0,w,h}));
  const dense={...base,layout:{...base.layout,placements}};
  const stages=[
    [regular,plans.full,"initial"],[whole,dense,"baseline"],
    [regular,plans.optimized.target,"optimized"],[regular,plans.replay.target,"replay"]
  ];
  let index=0;
  function submit(){
    const [queue,target,tag]=stages[index];
    queue.submit(target,{frameBytes:1024,frameCalls:4,allowCopy:queue===regular},tag);
  }
  submit();
  return {
    advance(){
      const step=stages[index][0].advance();
      if(step?.done){
        if(step.tag==="baseline")scratch.dispose();
        if(++index<stages.length)submit();
      }
      return step;
    },
    dispose(){source.dispose();scratch.dispose();}
  };
}

function comparisonPanel(core){
  const titles={baseline:"固定页 · 全量上传",optimized:"自由页 · AtlasPatch",replay:"重放自由页更新"};
  const rows=Object.keys(titles);
  const columns=["copy","upload","staging","read"];
  let plans,run;

  function message(state,text){
    $("compareStatus").dataset.state=state;
    $("compareStatus").textContent=text;
  }
  function previewRow(id){
    const row=$(id),{target,moved}=plans[id];
    row.replaceChildren();
    for(const key of Object.keys(row.dataset))delete row.dataset[key];
    const title=document.createElement("th");
    title.scope="row";
    title.textContent=titles[id];
    const state=document.createElement("small");
    state.textContent="布局预览";
    title.append(state);row.append(title);
    const strip=row.insertCell();
    strip.className="strip";
    const thumbs=document.createElement("div");
    for(const physical of plans.full.page_ids){
      const i=target.page_ids.indexOf(physical),canvas=document.createElement("canvas");
      const label="#"+physical+" "+(i<0?"释放":"保留");
      canvas.title=label;canvas.setAttribute("aria-label",label);
      canvas.width=target.layout.width;canvas.height=target.layout.height;
      if(i>=0){
        const img=target.images[i];
        canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(img.data),img.width,img.height),0,0);
      }else canvas.className="vacant";
      thumbs.append(canvas);
    }
    strip.append(thumbs);
    for(const [label,value] of [["页数",target.layout.pages],["搬动",moved.length],["GPU 复制"],
      ["CPU 上传"],["新建暂存"],["读回校验"]]){
      const cell=row.insertCell();
      cell.dataset.label=label;
      cell.textContent=value??"—";
      if(label==="搬动"&&moved.length)cell.title=moved.join(", ");
    }
  }
  function routes(){
    const {full,optimized:{target,moved}}=plans;
    const selected=new Set(moved);
    if($("scenario").value==="accent")selected.add(plans.keep[0]);
    const routes=$("routes");
    routes.replaceChildren();
    for(const id of selected){
      const item=document.createElement("span");
      item.textContent=id;
      for(const atlas of [full,target]){
        const p=atlas.layout.placements.find(p=>p.id===id);
        const image=atlas.images[p.page],canvas=document.createElement("canvas");
        canvas.width=p.w;canvas.height=p.h;
        canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(image.data),
          image.width,image.height),-p.x,-p.y);
        canvas.setAttribute("aria-hidden","true");
        if(atlas===target)item.append(" → ");
        item.append(canvas,"#"+atlas.page_ids[p.page]);
      }
      routes.append(item);
    }
    $("routeLabel").textContent=selected.size?"自由页 · 搬动或换色":"自由页 · 保留货物全在原位";
  }
  function preview(){
    plans=cargoComparison(core,Number($("budget").value),$("scenario").value);
    rows.forEach(previewRow);
    routes();
    const {baseline,optimized,keep}=plans;
    const delta=baseline.target.layout.pages-optimized.target.layout.pages;
    const result=delta?"自由页少用 "+delta+" 页":"两种方案页数相同";
    message("idle","布局预览 · "+result+"。运行对比，核对 "+keep.length+" 件货物的像素和实际传输量。");
    $("compare").textContent="运行对比";
  }
  function stop(state,text){
    run?.dispose();run=null;
    if(state!=="done")rows.forEach(previewRow);
    message(state,text);
    $("compare").textContent="重新运行";
    controls();
  }
  function start(){
    try{
      preview();
      run=comparisonRun(core,plans);
      message("running","正在载入相同的四页原图…");
      controls();
    }catch(error){stop("error",error.message);}
  }
  function advance(){
    try{
      const step=run.advance();
      if(!step||step.tag==="initial")return;
      const {tag,done,total,stagingBytes}=step;
      const row=$(tag),{target,moved}=plans[tag];
      const label=row.querySelector("small");
      if(!done){
        label.textContent="执行中 · 第 "+total.frames+" 帧";
        if(total.frames===1)message("running","正在实测 · "+titles[tag]);
        return;
      }
      if(tag==="replay"&&(total.copy||total.upload||stagingBytes))throw new Error("重复应用产生了额外写入或分配");
      const values={...total,staging:stagingBytes};
      const pageBytes=plans.full.images[0].data.byteLength;
      Object.assign(row.dataset,{pages:target.layout.pages,moves:moved.length,verified:true});
      for(const [i,key] of columns.entries()){
        const cell=row.cells[i+4],value=values[key];
        row.dataset[key]=value;
        cell.textContent=bytes(value);
        cell.style.setProperty("--portion",100*value/(plans.full.layout.pages*pageBytes)+"%");
      }
      label.textContent="✓ 逐字节一致";
      if(tag==="replay"){
        const a=$("baseline").dataset,b=$("optimized").dataset;
        const saved=(a.pages-b.pages)*pageBytes;
        stop("done",plans.keep.length+" 件核对通过 · "+(saved?"自由页少占 "+bytes(saved):"两种方案常驻量相同")+
          "，少上传 "+bytes(a.upload-b.upload)+"，另需 GPU 复制 "+bytes(+b.copy)+"。重放写入 "+bytes(total.copy+total.upload)+"。");
      }
    }catch(error){stop("error",error.message);}
  }
  $("budget").onchange=$("scenario").onchange=preview;
  $("compare").onclick=start;
  function cancel(){if(run)stop("cancelled","对比已取消，传送带仍使用原图集。");}
  $("stopCompare").onclick=cancel;
  preview();
  return {
    get busy(){return !!run;},
    advance,preview,
    cancel,
    lost(){if(run)stop("cancelled","对比因 WebGL 中断而取消。恢复后可重新运行。");}
  };
}
