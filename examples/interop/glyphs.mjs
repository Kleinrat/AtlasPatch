// The CPU page viewer remains usable even if the module cannot initialize.
// Only the consumer's exported pixels, geometry and physical IDs seed the GPU.
async function glyphViewer() {
  const canvas=get("glyphs"),panel=get("gpu");
  const gl=canvas.getContext("webgl2",{antialias:false,preserveDrawingBuffer:true});
  if(!gl||!globalThis.crypto?.subtle||!globalThis.structuredClone)
    throw new Error("需要 WebGL 2、Web Crypto 和 structuredClone");
  const core=await import("data:text/javascript;base64,"+EMBEDDED_ENGINE);
  const bank=migrationBank(gl,core),queue=migrationQueue(bank);
  const limits={frameBytes:512,frameCalls:2};
  const order=demo.filtered.layout.placements.map(p=>p.id);
  const nav=document.querySelector("nav");
  let render=flightRenderer(gl),loss=gl.getExtension("WEBGL_lose_context");
  let committed=null,drill=false,scheduled=false;

  const chosen=()=>nav.querySelector('[aria-pressed="true"]').dataset.key;
  function status(text,bad=false) {
    put("gpu-status",text);
    get("gpu-status").classList.toggle("bad",bad);
    const retry=bank.unavailable&&!gl.isContextLost()&&!queue.ready;
    panel.setAttribute("aria-busy",!retry&&(queue.busy||bank.unavailable));
    get("again").disabled=!retry&&(queue.busy||bank.unavailable);
    get("again").textContent=retry?"重试恢复":chosen()===committed?"重复应用":"应用所选目标";
    get("lose").disabled=!loss||!bank.current||bank.unavailable;
    if(!loss)get("lose").textContent="无断开演练扩展";
  }
  function schedule(){
    if(!scheduled){
      scheduled=true;
      requestAnimationFrame(tick);
    }
  }
  function submit() {
    const key=chosen();
    const {layout,ids,rgba}=demo[key];
    const images=rgba.map(s=>({width:layout.width,height:layout.height,
      data:Uint8Array.from(atob(s),c=>c.charCodeAt(0))}));
    queue.submit({layout,page_ids:ids,images},limits,key);
    status(gl.isContextLost()?"等待恢复，已保留最新选择。":"正在核对目标像素，完成前保留上次提交的字形。");
    schedule();
  }
  function tick() {
    scheduled=false;
    if(gl.isContextLost())return;
    try{
      const step=queue.advance();
      if(step?.done){
        const {layout,page_ids,generation}=bank.current;
        if(!step.restoring)committed=step.tag;
        // The Arcade renderer uses a 960×480 logical viewport. The strip is
        // a quarter as tall, so 192 logical units render as 48 physical pixels.
        render(layout,bank,quad=>order.forEach((id,i)=>
          quad(id,30+i%16*60,120+Math.floor(i/16)*240,48,192)));
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw new Error("字形绘制失败");
        canvas.hidden=false;
        const label=nav.querySelector('[data-key="'+committed+'"]').textContent;
        put("gpu-page",label+" · #"+page_ids.join(" #"));
        const {copy,upload,read,frames}=step.total;
        put("gpu-metrics","复制 "+copy+" B · 上传 "+upload+" B · 读回 "+read+" B");
        put("gpu-generation","GEN "+generation+" · "+frames+" 帧");
        status((step.restoring?"已恢复上次提交。":"")+layout.pages+" 页纹理与消费模块像素逐字节一致。"+
          (queue.busy?"正在应用最新排队目标。":""));
      }
    }catch(error){
      status("WebGL 更新失败。"+error.message,true);
    }
    if(queue.ready&&!gl.isContextLost())schedule();
  }

  nav.addEventListener("click",event=>{if(event.target.closest("button"))submit();});
  get("again").onclick=()=>{if(bank.unavailable)restore();else submit();};
  get("lose").onclick=()=>{drill=true;loss.loseContext();};
  canvas.addEventListener("webglcontextlost",event=>{
    event.preventDefault();
    queue.contextLost();
    canvas.hidden=true;
    status("等待浏览器恢复，上方 CPU 快照仍可使用。",true);
    if(drill){
      drill=false;
      setTimeout(()=>{if(gl.isContextLost())loss.restoreContext();},250);
    }
  });
  function restore(){
    queue.restore(limits);
    if(!queue.busy)submit();
    else {status("正在重建上次成功的纹理…");schedule();}
  }
  canvas.addEventListener("webglcontextrestored",()=>{
    render=flightRenderer(gl);
    loss=gl.getExtension("WEBGL_lose_context");
    restore();
  });
  submit();
}
glyphViewer().catch(error=>{
  get("gpu").setAttribute("aria-busy","false");
  put("gpu-status","WebGL 2 不可用，请查看上方 CPU 快照。"+error.message);
});
