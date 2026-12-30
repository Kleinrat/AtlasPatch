// Bundled with renderer.mjs, migration.mjs and migration-scene.mjs by build.py.
const $=id=>document.getElementById(id);
const scenarios=["compact","accent","replay"];
const names={compact:"清仓",accent:"清仓并换色",replay:"重复换色目标"};
const limits={frameBytes:262144,frameCalls:32,moveBudget:2};
const width=960,height=480;
const now=()=>performance.now();
async function digest(data){
  const hash=await crypto.subtle.digest("SHA-256",data);
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
}

function describe(gl){
  const debug=gl.getExtension("WEBGL_debug_renderer_info");
  const raw=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const unmasked=!!raw;
  const renderer=raw||gl.getParameter(gl.RENDERER);
  const vendor=(unmasked&&gl.getParameter(debug.UNMASKED_VENDOR_WEBGL))||gl.getParameter(gl.VENDOR);
  const known=/swiftshader|llvmpipe|softpipe|software|lavapipe|microsoft basic render|warp/i;
  const software=known.test(vendor+" "+renderer)?true:unmasked?false:null;
  const browser=["Edg","FxiOS","CriOS","Firefox","Chrome","Version"]
    .map(k=>navigator.userAgent.match(new RegExp(k+"/[0-9]+"))?.[0]).find(Boolean)||"unknown";
  return {vendor,renderer,unmasked,software,browser};
}

// Count the operations on this page's private WebGL context independently of
// the planner. The last read of each atlas page also supplies its actual bytes.
function observe(gl){
  let trace=null;
  for(const [method,key,at] of [["copyTexSubImage2D","copy",6],["texSubImage2D","upload",4],
    ["readPixels","read",2],["texStorage2D","staging",3]]){
    const original=gl[method].bind(gl);
    gl[method]=(...args)=>{
      const result=original(...args);
      if(trace){
        const w=args[at],h=args[at+1];
        if(key==="read"&&w===width&&h===height)trace.drawRead+=4*w*h;
        else{
          trace[key]+=4*w*h;
          if(key!=="staging")trace.calls++;
          if(key==="read"){
            requireValue(w===32&&h===32&&args[0]===0&&args[1]===0,"图页读回范围改变");
            trace.pages.push(args[6]);
          }
        }
      }
      return result;
    };
  }
  return {
    start(){return trace={copy:0,upload:0,read:0,staging:0,drawRead:0,calls:0,pages:[]};},
    stop(){trace=null;}
  };
}

// Independent of the selected target positions, render the retained sprites
// from their original slots. WebGL's readPixels returns the bottom row first.
function referenceFrame(full,keep,accent){
  const source=accent?bake(full.layout,full.page_ids,keep[0]):full;
  const frame=new Uint8Array(width*height*4);
  keep.forEach((id,i)=>{
    const p=source.layout.placements.find(item=>item.id===id);
    const image=source.images[p.page];
    for(let y=0;y<72;y++)for(let x=0;x<72;x++){
      const src=((p.y+Math.floor(y/9))*image.width+p.x+Math.floor(x/9))*4;
      const dst=((height-1-(Math.floor(i/8)*120+24+y))*width+i%8*120+24+x)*4;
      frame.set(image.data.subarray(src,src+4),dst);
    }
  });
  return frame;
}

function fixture(core,scenario){
  const {full,keep,optimized}=cargoComparison(core,limits.moveBudget,scenario==="compact"?"compact":"accent");
  const {target,moved}=optimized;
  const replay=scenario==="replay";
  const src=replay?target:full;
  const frame=referenceFrame(full,keep,scenario!=="compact");
  const moves=replay?0:moved.length;
  const geometry=JSON.stringify([target.layout,target.page_ids]);
  requireValue(target.layout.pages===2&&moved.length===2&&keep.length===32,"清仓结果异常");
  function plan(){
    if(replay)return target;
    const free=JSON.parse(core.reclaim_json(JSON.stringify({
      before:src.layout,page_ids:src.page_ids,keep,move_budget:limits.moveBudget
    })));
    requireValue(!free.error,free.error);
    requireValue(free.moves===moves&&JSON.stringify([free.layout,free.page_ids])===geometry,"布局或搬动量改变");
    return bake(free.layout,free.page_ids,scenario==="accent"?keep[0]:undefined);
  }
  function draw(quad){
    keep.forEach((id,i)=>quad(id,i%8*120+60,Math.floor(i/8)*120+60,72,72));
  }
  return {src,plan,draw,frame,moves,scenario};
}

async function measure({gl,core,render,meter},test,mode){
  const bank=migrationBank(gl,core);
  try{
    // Setup is identical for both arms. The initial transaction verifies all
    // source textures synchronously before the clock starts.
    const initial=await bank.begin(test.src,limits);
    requireValue(initial.advance().done,"初始图集超出单次预算");
    const trace=meter.start();
    const t0=now();
    const job=await bank.begin(test.plan(),{...limits,allowCopy:mode==="copy"});
    const t1=now();
    const {done,total}=job.advance();
    requireValue(done&&bank.current.generation===2,"迁移未完成");
    const t2=now();
    render(bank.current.layout,bank,test.draw);
    const frame=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,frame);
    check(gl);
    const t3=now();
    meter.stop();
    for(const key of ["copy","upload","read","calls"])
      requireValue(trace[key]===total[key],"计划与实际调用不符 "+key);
    const {copy,upload,staging,read,drawRead,calls,pages}=trace;
    const replay=test.scenario==="replay";
    const size=replay?0:8192;
    const wantCopy=mode==="upload"?0:size-(test.scenario==="accent"?256:0);
    requireValue(copy===wantCopy&&upload===size-copy&&staging===size&&staging===job.stagingBytes,"传输或暂存量异常");
    requireValue(pages.length===2&&read===8192&&drawRead===frame.length,"读回不完整");
    const atlas=new Uint8Array(read);
    pages.forEach((data,i)=>atlas.set(data,i*4096));
    for(let i=0;i<frame.length;i++)if(frame[i]!==test.frame[i])
      throw new Error("最终画面与原始图标不符，字节 "+i);
    const [layoutSha256,frameSha256]=await Promise.all([digest(atlas),digest(frame)]);
    check(gl);
    const t4=now();
    requireValue(t4>t0,"计时器精度不足");
    return {totalMs:t4-t0,planMs:t1-t0,transferMs:t2-t1,drawMs:t3-t2,verifyMs:t4-t3,
      copy,upload,read,staging,drawRead,frames:total.frames,calls,pages:pages.length,moves:test.moves,
      verified:true,layoutSha256,frameSha256};
  }finally{
    meter.stop();
    bank.dispose();
  }
}

function summarize(samples,scenario,batch){
  const n=samples.length;
  function times(mode){
    const sorted=samples.map(pair=>pair[mode].totalMs).sort((a,b)=>a-b);
    const rank=p=>sorted[Math.ceil(p*n/100)-1];
    return {p50:rank(50),p95:n>=20?rank(95):null,p99:n>=100?rank(99):null};
  }
  const wins=samples.filter(s=>s.copy.totalMs<s.upload.totalMs).length;
  const ties=samples.filter(s=>s.copy.totalMs===s.upload.totalMs).length;
  return {scenario,batch,n,wins,ties,copy:times("copy"),upload:times("upload")};
}

function row(summary,sample){
  const {scenario,batch,n,wins,ties,copy,upload}=summary;
  const cell=p=>p===null?"—":p.toFixed(2);
  const times=x=>[x.p50,x.p95,x.p99].map(cell).join(" / ");
  const bytes=x=>[x.copy,x.upload].join(" / ");
  const tr=$("results").insertRow();
  for(const text of [names[scenario]+" · "+(batch+1),times(copy),times(upload),
    wins+" / "+n+"（平 "+ties+"）",bytes(sample.copy),bytes(sample.upload)])tr.insertCell().textContent=text;
}

let runtime,report,running=false;
async function prepare(result){
  const field=$("field");
  const gl=field.getContext("webgl2",{alpha:true,antialias:false,preserveDrawingBuffer:true});
  requireValue(gl&&!gl.isContextLost(),"此设备无法使用 WebGL 2");
  result.device=describe(gl);
  const {browser,renderer,software}=result.device;
  $("device").textContent=browser+" · "+renderer+(software?" · 软件渲染":software===null?" · 后端未公开":"");
  requireValue(globalThis.crypto?.subtle,"需要 Web Crypto，请直接打开 HTML，或使用 localhost");
  requireValue(gl.drawingBufferWidth===width&&gl.drawingBufferHeight===height,"绘制尺寸受限");
  if(!runtime){
    const core=await import("data:text/javascript;base64,"+ENGINE);
    gl.disable(gl.DITHER);
    runtime={core,gl,render:flightRenderer(gl),meter:observe(gl)};
  }
  return runtime;
}

window.runAtlasPairs=async function({batches=2,pairs=20,warmup=1}={}){
  requireValue(!running,"已有测试运行中");
  running=true;
  $("start").disabled=$("save").disabled=true;
  $("results").replaceChildren();
  $("status").textContent="正在检查设备…";
  const config={batches,pairs,warmup,...limits};
  report={schema:"atlaspatch-webgl-pairs-v1",...BUILD,device:null,config,scenarios:[...scenarios],
    ok:false,failures:[],samples:[],summary:[]};
  let step={phase:"setup"};
  let hidden=document.hidden;
  const visibility=()=>{hidden||=document.hidden;};
  document.addEventListener("visibilitychange",visibility);
  try{
    for(const [key,min,max] of [["batches",1,10],["pairs",1,200],["warmup",0,10]])
      requireValue(Number.isInteger(config[key])&&config[key]>=min&&config[key]<=max,"无效参数 "+key);
    const bench=await prepare(report);
    for(const scenario of scenarios){
      step={phase:"fixture",scenario};
      const test=fixture(bench.core,scenario);
      for(let batch=0;batch<batches;batch++){
        const group=[];
        for(let pair=-warmup;pair<pairs;pair++){
          const order=(batch+pair)%2===0?["copy","upload"]:["upload","copy"];
          const record={scenario,batch,pair,order};
          $("status").textContent=names[scenario]+" · 第 "+(batch+1)+" 批 · "+
            (pair<0?"预热":(pair+1)+" / "+pairs+" 对");
          for(const mode of order){
            step={phase:pair<0?"warmup":"measure",scenario,batch,pair,mode};
            requireValue(!hidden,"运行时页面进入后台，请保持前台后重测");
            record[mode]=await measure(bench,test,mode);
            requireValue(!hidden,"运行时页面进入后台，请保持前台后重测");
          }
          for(const key of ["layoutSha256","frameSha256"])
            requireValue(record.copy[key]===record.upload[key],"两侧读回结果不同 "+key);
          if(pair>=0){
            group.push(record);
            report.samples.push(record);
          }
        }
        const summary=summarize(group,scenario,batch);
        report.summary.push(summary);
        row(summary,group[0]);
      }
    }
    report.ok=true;
    $("status").textContent=report.samples.length+" 对完成。图页及最终画面均已逐字节校验。";
  }catch(error){
    // Keep the successful prefix for diagnostics, never silently retry a pair.
    report.failures.push({...step,error:error.message});
    $("status").textContent="结果无效 · "+error.message;
  }finally{
    document.removeEventListener("visibilitychange",visibility);
    running=false;
    $("start").disabled=$("save").disabled=false;
  }
  return report;
};

$("start").onclick=()=>window.runAtlasPairs({pairs:Number($("pairs").value)});
$("save").onclick=()=>{
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)+"\n"],{type:"application/json"}));
  link.download="AtlasPatch-Devices.json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
};
