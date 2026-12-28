// Transactional WebGL 2 consumer of the MoonBit migration planner.
// Dense page numbers index arrays. Physical page IDs survive compaction.
const requireValue=(ok,why)=>{if(!ok)throw new Error(why);};
const stale="迁移已取消或版本已改变";
function check(gl) {
  requireValue(!gl.isContextLost(),"WebGL 上下文暂不可用");
  const error=gl.getError();
  requireValue(error===gl.NO_ERROR,"WebGL 错误 0x"+error.toString(16));
}

// Own both geometry and pixel storage before the first await. Even Buffer.slice()
// may alias the caller. Never trust a supplied key as evidence of equality.
async function snapshot(core,target,valid) {
  const layout=JSON.parse(JSON.stringify(target.layout));
  const problem=JSON.parse(core.validate_json(JSON.stringify(layout)));
  requireValue(!problem,problem?.error);
  const {pages,width,height,placements}=layout;
  const page_ids=Array.from(target.page_ids);
  requireValue(page_ids.length===pages && new Set(page_ids).size===pages &&
    page_ids.every(i=>Number.isInteger(i)&&i>=0&&i<=2147483647),"物理页号无效");
  requireValue(Array.isArray(target.images)&&target.images.length===pages,"图集页数不符");
  const images=target.images.map(img=>{
    requireValue(img.width===width&&img.height===height&&img.data instanceof Uint8Array&&
      img.data.length===width*height*4,"需要紧密排列的 RGBA8 图集");
    return new Uint8Array(img.data);
  });
  const supplied=target.keys===undefined?null:new Map(Object.entries(target.keys));
  requireValue(!supplied||supplied.size===placements.length,"内容键数量不符");
  const groups=images.map(()=>[]);
  for(const p of placements)groups[p.page].push(Object.freeze(p));
  Object.freeze(placements);Object.freeze(layout);Object.freeze(page_ids);
  let subtle=globalThis.crypto?.subtle;
  if(!subtle&&globalThis.process?.versions?.node)subtle=(await import("node:crypto")).webcrypto.subtle;
  requireValue(subtle,"需要 Web Crypto，请使用本地文件、localhost 或 HTTPS");
  const keys=Object.create(null);
  for(const [page,data] of images.entries()){
    const gaps=data.slice();
    for(const {x,y,w,h,id} of groups[page]){
      const rgba=new Uint8Array(w*h*4);
      for(let row=0;row<h;row++){
        const at=((y+row)*width+x)*4;
        rgba.set(data.subarray(at,at+w*4),row*w*4);
        gaps.fill(0,at,at+w*4);
      }
      const hash=await subtle.digest("SHA-256",rgba);
      valid();
      keys[id]=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
      requireValue(!supplied||supplied.get(id)===keys[id],"内容键与像素不符 "+id);
    }
    requireValue(!gaps.some(v=>v!==0),"图集空隙必须是全零 RGBA8");
  }
  return {layout,page_ids,images,keys:Object.freeze(keys)};
}

// Only READ_FRAMEBUFFER is changed. Caller-owned draw attachments, scissor,
// color mask and viewport stay untouched. WebGL initializes texStorage2D to zero.
function withTransfers(gl,width,fn) {
  check(gl);
  const binding=gl.getParameter(gl.TEXTURE_BINDING_2D);
  const read=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
  const buffers=[gl.PIXEL_PACK_BUFFER,gl.PIXEL_UNPACK_BUFFER].map((k,i)=>
    [k,gl.getParameter(i?gl.PIXEL_UNPACK_BUFFER_BINDING:gl.PIXEL_PACK_BUFFER_BINDING)]);
  const store=[gl.PACK_ALIGNMENT,gl.PACK_ROW_LENGTH,gl.PACK_SKIP_ROWS,gl.PACK_SKIP_PIXELS,
    gl.UNPACK_ALIGNMENT,gl.UNPACK_ROW_LENGTH,gl.UNPACK_SKIP_ROWS,gl.UNPACK_SKIP_PIXELS,
    gl.UNPACK_FLIP_Y_WEBGL,gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL].map(k=>[k,gl.getParameter(k)]);
  const fb=gl.createFramebuffer();
  requireValue(fb,"无法创建迁移帧缓冲区");
  try{
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
    for(const [k] of buffers)gl.bindBuffer(k,null);
    for(const [k] of store)gl.pixelStorei(k,k===gl.PACK_ALIGNMENT||k===gl.UNPACK_ALIGNMENT?1:0);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,width);
    fn(texture=>{
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
      requireValue(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE,"读回连接不完整");
    });
  }finally{
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read);gl.deleteFramebuffer(fb);
    gl.bindTexture(gl.TEXTURE_2D,binding);
    for(const [k,v] of store)gl.pixelStorei(k,v);
    for(const [k,v] of buffers)gl.bindBuffer(k,v);
  }
  check(gl);
}

// Include readback in the transfer budget. A final synchronous read of every
// page would otherwise defeat the limit on the most important frame.
function* checks({pages,width,height},limit) {
  const pixels=Math.floor(limit/4),h=Math.max(1,Math.floor(pixels/width));
  for(let page=0;page<pages;page++)for(let y=0;y<height;y+=h)for(let x=0;x<width;x+=pixels){
    yield {kind:"read",page,x,y,w:Math.min(width-x,pixels),h:Math.min(height-y,h)};
  }
}

export function migrationBank(gl,core) {
  let saved=null,live=null,pending=null,generation=0,lost=false,disposed=false;
  function cancel() {
    if(!pending)return false;
    if(!gl.isContextLost())for(const t of pending.fresh)gl.deleteTexture(t);
    pending=null;
    return true;
  }
  function contextLost() {
    if(disposed)return;
    lost=!!saved;live=null;cancel();
  }
  function dispose() {
    cancel();
    if(live&&!gl.isContextLost())for(const t of live.textures)gl.deleteTexture(t);
    saved=null;live=null;disposed=true;
  }
  async function begin(target,options={},recover=false) {
    const {ifGeneration=generation,frameBytes=262144,frameCalls=32,maxStagingBytes,allowCopy=true}=options;
    requireValue(!disposed&&!pending,"迁移正在进行或纹理库已关闭");
    requireValue(ifGeneration===generation,stale);
    requireValue(recover?lost&&saved:!lost,"需先恢复上次成功的图集");
    requireValue(Number.isInteger(frameBytes)&&frameBytes>=4&&frameBytes<=2147483647&&
      Number.isSafeInteger(frameCalls)&&frameCalls>0,"无效的单帧预算");
    check(gl);
    const token=pending={fresh:[]};
    function valid(){requireValue(pending===token,stale);}
    function abort(){if(token===pending)cancel();}
    try{
      const next=recover?saved:await snapshot(core,target,valid);
      valid();check(gl);
      const {width,height,pages}=next.layout;
      const same=live&&saved.layout.width===width&&saved.layout.height===height;
      const before=same?saved:{layout:{width,height,pages:0,placements:[]},page_ids:[],keys:{}};
      const plan=JSON.parse(core.migration_json(JSON.stringify({
        before:before.layout,after:next.layout,before_ids:before.page_ids,after_ids:next.page_ids,
        before_keys:before.keys,target_keys:next.keys,max_step_bytes:frameBytes,
        max_staging_bytes:maxStagingBytes,allow_copy:allowCopy
      })));
      requireValue(!plan.error,plan.error);
      const textures=Array(pages).fill(null);
      const writable=new Set();
      requireValue(plan.pages.length===pages,"迁移页数不符");
      for(const [i,{page,reuse}] of plan.pages.entries()){
        requireValue(page===i,"页索引不符");
        if(reuse===-1)writable.add(i);
        else {
          requireValue(same&&live.textures[reuse]&&before.page_ids[reuse]===next.page_ids[i],"无法复用物理页");
          textures[i]=live.textures[reuse];
        }
      }
      const stagingBytes=width*height*4*writable.size;
      requireValue(stagingBytes===Number(plan.staging_bytes),"暂存大小不符");
      for(const step of plan.steps){
        requireValue(writable.has(step.page)&&["upload","copy"].includes(step.kind)&&
          step.w*step.h*4<=frameBytes,"迁移写入了只读页或超出预算");
      }
      const total={copy:0,upload:0,read:0,calls:0,frames:0};
      const expected={copy:Number(plan.copy_bytes),upload:Number(plan.upload_bytes),read:pages*width*height*4};
      const reads=checks(next.layout,frameBytes);
      const operations=(function*(){yield* plan.steps;yield* reads;})();
      let op=operations.next().value;
      function allocate(i) {
        if(textures[i])return textures[i];
        const t=gl.createTexture();
        requireValue(t,"无法创建影子纹理");
        token.fresh.push(t);textures[i]=t;
        gl.bindTexture(gl.TEXTURE_2D,t);
        gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height);
        for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
        for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
        check(gl);return t;
      }
      function transfer({kind,page,x,y,w,h,source,sx,sy},attach) {
        const texture=allocate(page),at=(y*width+x)*4,bytes=w*h*4;
        if(kind==="read"){
          attach(texture);
          const out=new Uint8Array(bytes);
          gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out);
          check(gl);
          // checks() emits whole rows or a single partial row.
          for(let i=0;i<bytes;i++)if(out[i]!==next.images[page][at+i])
            throw new Error("纹理读回不符，页 "+page+"，字节 "+(at+i));
        }else{
          gl.bindTexture(gl.TEXTURE_2D,texture);
          if(kind==="copy"){
            attach(live.textures[source]);
            gl.copyTexSubImage2D(gl.TEXTURE_2D,0,x,y,sx,sy,w,h);
          }else gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,next.images[page],at);
          check(gl);
        }
        total[kind]+=bytes;total.calls++;
      }
      function advance() {
        valid();
        try{
          const frame={bytes:0,calls:0};
          withTransfers(gl,width,attach=>{
            while(op&&frame.calls<frameCalls){
              const bytes=op.w*op.h*4;
              if(frame.bytes+bytes>frameBytes)break;
              transfer(op,attach);
              frame.bytes+=bytes;frame.calls++;
              op=operations.next().value;
            }
          });
          total.frames++;
          if(!op){
            for(const k of ["upload","copy","read"])requireValue(total[k]===expected[k],"实际传输量不符");
            const retain=new Set(textures);
            const old=live?.textures??[];
            saved=next;lost=false;pending=null;
            const {layout,page_ids,keys}=next;
            live={textures,view:Object.freeze({layout,page_ids,keys,generation:++generation})};
            for(const t of old)if(!retain.has(t))gl.deleteTexture(t);
          }
          return {done:!op,frame,total:{...total},generation};
        }catch(error){abort();throw error;}
      }
      return {advance,cancel:abort,expected:Object.freeze(expected),stagingBytes};
    }catch(error){abort();throw error;}
  }
  return {
    begin:(target,options)=>begin(target,options),cancel,contextLost,dispose,
    restore:options=>begin(null,options,true),
    get current(){return live?.view??null;},
    get busy(){return pending!==null;},
    get unavailable(){return lost||gl.isContextLost();},
    texture:i=>live?.textures[i]
  };
}

// One in-flight update plus one replaceable, owned snapshot. Coalescing is
// only safe for complete target atlases, never for a chain of relative deltas.
// The queue owns the bank's transaction methods. Drive advance() once per frame.
export function migrationQueue(bank) {
  let active=null,waiting=null,suspended=false,rebuild=false,replaced=0;
  function launch(request) {
    active=request;
    const preparing=request.restoring?bank.restore(request.options):bank.begin(request.target,request.options);
    request.ready=preparing.then(job=>{request.job=job;},error=>{request.error=error;});
  }
  function submit(target,options={},tag) {
    const next={target,options:{...options},tag,restoring:false};
    if(active||suspended||bank.unavailable){
      next.target=structuredClone(target);
      if(waiting)replaced++;
      waiting=next;
    }else launch(next);
  }
  function release() {
    active=null;
    // GL can report loss before the webglcontextlost event reaches the host.
    if(!suspended&&waiting&&!bank.unavailable){
      const next=waiting;
      waiting=null;launch(next);
    }
  }
  function advance() {
    if(!active)return null;
    const {error,job,tag,restoring}=active;
    if(error){release();throw error;}
    if(!job)return null;
    try{
      const result=job.advance();
      if(result.done){
        if(restoring)suspended=false;
        release();
      }
      return {...result,tag,restoring,expected:job.expected,stagingBytes:job.stagingBytes};
    }catch(failure){release();throw failure;}
  }
  function cancel() {
    active=waiting=null;
    bank.cancel();
  }
  function contextLost() {
    // Discard the partial attempt. The newest waiting target can be replanned
    // after the last committed atlas has been restored and verified.
    if(!suspended)rebuild=!!bank.current;
    active=null;suspended=true;bank.contextLost();
  }
  function restore(options) {
    requireValue(suspended&&!active,"无需恢复或已经在恢复中");
    if(rebuild)launch({restoring:true,options});
    else {suspended=false;release();}
  }
  return {
    submit,advance,cancel,contextLost,restore,
    get busy(){return !!(active||waiting);},
    get ready(){return active?.ready;},
    get replaced(){return replaced;}
  };
}
