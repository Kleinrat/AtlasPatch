// A plan always reads from an immutable, already decoded target. PNG patch
// coordinates are deliberately not reused as GPU upload coordinates.
export function texturePlan(kit, core, old, next, {tile=4, callCost=256, maxCalls=32, full=false}={}) {
  const {width,height}=next.layout;
  const pageBytes=width*height*4;
  const pages=next.images.map((img,i)=>{
    const before=old?.images[i];
    const allocate=!before || before.width!==width || before.height!==height;
    if(full||allocate)return {allocate,regions:[{x:0,y:0,w:width,h:height}],bytes:pageBytes,dirty_regions:1};
    const {mask}=kit.changed(before,img);
    const runs=kit.dirtyRuns(mask,width,height,tile);
    const result=JSON.parse(core.uploads_json(JSON.stringify({width,height,tile,runs,call_cost:callCost,max_calls:maxCalls})));
    if(result.error)throw new Error(result.error);
    return {allocate,regions:result.regions,bytes:Number(result.bytes),dirty_regions:result.dirty_regions};
  });
  return {pages,bytes:pages.reduce((n,p)=>n+p.bytes,0),calls:pages.reduce((n,p)=>n+p.regions.length,0),
    fullBytes:pages.length*pageBytes,retired:Math.max(0,(old?.images.length??0)-pages.length)};
}

// Owns its textures, not the caller's bindings. Save PACK / UNPACK state
// even on failure. Neither a canvas conversion nor a per-rectangle copy is needed.
export function textureBank(gl, kit, core) {
  let textures=[],current=null,epoch=0;
  function check() {
    if(gl.isContextLost())throw new Error("WebGL 上下文暂不可用");
    const code=gl.getError();
    if(code!==gl.NO_ERROR)throw new Error("WebGL 错误 0x"+code.toString(16));
  }
  function withPixels(write,fn) {
    const p=write?"UNPACK_":"PACK_",buffer=gl["PIXEL_"+p+"BUFFER"];
    const bound=gl.getParameter(gl["PIXEL_"+p+"BUFFER_BINDING"]);
    const keys=["ALIGNMENT","ROW_LENGTH","SKIP_ROWS","SKIP_PIXELS"];
    if(write)keys.push("FLIP_Y_WEBGL","PREMULTIPLY_ALPHA_WEBGL");
    const saved=keys.map(k=>[gl[p+k],gl.getParameter(gl[p+k])]);
    try {
      gl.bindBuffer(buffer,null);
      for(const [key] of saved)gl.pixelStorei(key,key===gl[p+"ALIGNMENT"]?1:0);
      return fn();
    } finally {
      for(const [key,value] of saved)gl.pixelStorei(key,value);
      gl.bindBuffer(buffer,bound);
    }
  }
  function dispose() {
    for(const t of textures)gl.deleteTexture(t);
    textures=[];current=null;epoch++;
  }
  // Prepare separately so callers can measure uploads without including
  // scanning, encoding or network time. A stale diff must never be replayed.
  function prepare(next,options) {
    const base=epoch,plan=texturePlan(kit,core,current,next,options);
    return function commit() {
      if(epoch!==base)throw new Error("纹理已改变，请重新计算上传区域");
      check();
      const binding=gl.getParameter(gl.TEXTURE_BINDING_2D);
      const retired=[];
      // Count submitted RGBA8 rectangles independently of the solver's estimate.
      const submitted={bytes:0,calls:0};
      try {
        withPixels(true,()=>{
          for(const [i,page] of plan.pages.entries()) {
            if(!page.regions.length)continue;
            const {width,height,data}=next.images[i];
            if(page.allocate) {
              const fresh=gl.createTexture();
              if(!fresh)throw new Error("创建纹理失败");
              if(textures[i])retired.push(textures[i]);
              textures[i]=fresh;
              gl.bindTexture(gl.TEXTURE_2D,fresh);
              gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,width,height);
              for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
              for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
            } else gl.bindTexture(gl.TEXTURE_2D,textures[i]);
            gl.pixelStorei(gl.UNPACK_ROW_LENGTH,width);
            for(const {x,y,w,h} of page.regions) {
              gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data,4*(y*width+x));
              submitted.bytes+=w*h*4;
              submitted.calls++;
            }
          }
          retired.push(...textures.splice(plan.pages.length));
        });
        check();
        if(submitted.bytes!==plan.bytes||submitted.calls!==plan.calls)
          throw new Error("实际纹理写入量与上传计划不一致");
        current=next;epoch++;
        return {...plan,submitted};
      } catch(error) {
        // No future update may diff against partially written pixels.
        dispose();throw error;
      } finally {
        gl.bindTexture(gl.TEXTURE_2D,binding&&gl.isTexture(binding)?binding:null);
        for(const old of retired)gl.deleteTexture(old);
      }
    };
  }
  function verify() {
    if(!current)throw new Error("尚未载入图集");
    const old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),fb=gl.createFramebuffer();
    if(!fb)throw new Error("无法创建读回缓冲区");
    try {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      withPixels(false,()=>{
        for(const [i,{width,height,data}] of current.images.entries()){
          gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[i],0);
          if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error("读回连接不完整");
          const out=new Uint8Array(data.length);
          gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,out);
          check();
          for(let j=0;j<data.length;j++)if(data[j]!==out[j])throw new Error("纹理校验失败，页 "+i+"，字节 "+j);
        }
      });
      return current.images.length;
    } finally {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);
      gl.deleteFramebuffer(fb);
    }
  }
  return {prepare,verify,dispose,texture:i=>textures[i]};
}
