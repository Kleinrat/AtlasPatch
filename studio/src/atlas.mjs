// Shared byte-exact PNG and atlas operations for Node.js and the offline viewer.
export function createKit(pngModule, Zip, validateJSON, regionsJSON) {
  const PNG = pngModule.PNG || pngModule;
  const BufferType = new PNG({width:1,height:1}).data.constructor;
  const encoder = new TextEncoder();
  const atlasFormat = "atlaspatch/1", patchFormat = "atlaspatch-delta/1";
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const integer = n => Number.isSafeInteger(n);
  const compareID = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  const utf8 = s => encoder.encode(s);
  let subtle=globalThis.crypto?.subtle;
  async function sha(bytes) {
    // Node 18 ships Web Crypto but does not expose it globally by default.
    if(!subtle&&globalThis.process?.versions?.node){
      subtle=(await import("node:crypto")).webcrypto.subtle;
    }
    assert(subtle,"缺少 Web Crypto，请使用本地文件、localhost 或 HTTPS");
    const digest=await subtle.digest("SHA-256",bytes);
    return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  }
  function layout(raw) {
    if (validateJSON) {
      const error=JSON.parse(validateJSON(JSON.stringify(raw)));
      assert(!error,error?.error || "图集布局无效");
      const {width,height,pages}=raw;
      const placements=raw.placements.map(({id,page,x,y,w,h})=>({id,page,x,y,w,h})).sort(compareID);
      return {width,height,pages,placements};
    }
    assert(raw && integer(raw.width) && integer(raw.height) && raw.width>0 && raw.height>0 &&
      raw.width<=16384 && raw.height<=16384 && integer(raw.pages) && raw.pages>=0 &&
      raw.pages<=65536 && Array.isArray(raw.placements),"图集页面信息无效");
    const {width,height,pages}=raw, seen=new Set(), rows=new Map();
    const placements=raw.placements.map(p=>{
      const {id,page,x,y,w,h}=p;
      assert(typeof id==="string" && id.length && !seen.has(id),"素材 ID 为空或重复");
      assert([page,x,y,w,h].every(integer) && page>=0 && page<pages && x>=0 && y>=0 &&
        w>0 && h>0 && x+w<=width && y+h<=height,"素材位置越界："+id);
      const list=rows.get(page)||[];
      assert(!list.some(q=>x<q.x+q.w && q.x<x+w && y<q.y+q.h && q.y<y+h),"素材重叠："+id);
      const entry={id,page,x,y,w,h};
      seen.add(id);list.push(entry);rows.set(page,list);return entry;
    }).sort(compareID);
    return {width,height,pages,placements};
  }
  function blank(w,h) {return {width:w,height:h,data:new Uint8Array(w*h*4)};}
  function decode(bytes) {
    const input=BufferType.from(bytes);
    // pngjs ignores APNG extensions. Count a separate default image as
    // another frame, like Pillow. Only inspect chunk headers, never payload text.
    let animated=false,firstFrame=false;
    for(let pos=8;pos+12<=input.length;){
      const size=input.readUInt32BE(pos),type=input.toString("ascii",pos+4,pos+8);
      if(type==="acTL"){
        assert(size===8&&input.readUInt32BE(pos+8)===1,"仅支持单帧 PNG");
        animated=true;
      }
      if(type==="fcTL")firstFrame=true;
      if(type==="IDAT"||type==="IEND")break;
      pos+=size+12;
    }
    assert(!animated||firstFrame,"仅支持单帧 PNG");
    const p=PNG.sync.read(input);
    // pngjs clears all channels for a grayscale/RGB tRNS key. The key
    // supplies the original color, including under zero alpha.
    if(p.transColor){
      const maxSample=2**p.depth-1;
      const key=p.transColor.map(value=>Math.round(value*255/maxSample));
      for(let i=0;i<p.data.length;i+=4){
        if(p.data[i+3]!==0)continue;
        p.data[i]=key[0];p.data[i+1]=key[1]??key[0];p.data[i+2]=key[2]??key[0];
      }
    }
    return {width:p.width,height:p.height,data:new Uint8Array(p.data)};
  }
  function encodePNG(p,options) {
    return new Uint8Array(PNG.sync.write({width:p.width,height:p.height,data:BufferType.from(p.data)},
      {colorType:6,inputColorType:6,inputHasAlpha:true,...options}));
  }
  function encode(p) { return encodePNG(p); }
  // Try dictionary compression only for the final payloads. Bound each
  // second pass to 4 MiB of raw RGBA and keep RLE on ties or regressions.
  function compactPNG(pixels,bytes,source) {
    if(pixels<1024 || pixels>1024*1024)return bytes;
    const alternative=encodePNG(source(),{deflateStrategy:0,deflateLevel:6});
    return alternative.length<bytes.length?alternative:bytes;
  }
  function copyRect(src,dst,x,y,w,h,tx,ty) {
    for(let row=0;row<h;row++){
      const i=((y+row)*src.width+x)*4;
      dst.data.set(src.data.subarray(i,i+w*4),((ty+row)*dst.width+tx)*4);
    }
  }
  function crop(src,r){const img=blank(r.w,r.h);copyRect(src,img,r.x,r.y,r.w,r.h,0,0);return img;}
  function validated(raw,images){
    const plan=layout(raw);
    assert(Array.isArray(images)&&images.length===plan.pages,"PNG 页数与清单不一致");
    for(const img of images) assert(img.width===plan.width && img.height===plan.height &&
      img.data.length===img.width*img.height*4,"PNG 尺寸与清单不一致");
    return {layout:plan,images};
  }
  async function identity(atlas){
    const hashes=[];
    for(const img of atlas.images) hashes.push(await sha(img.data));
    return sha(utf8(JSON.stringify([layout(atlas.layout),hashes])));
  }
  // The page recipe reader needs the original JSON tokens (including duplicate
  // keys and non-integer literals). Keep ordinary PNG imports backward compatible.
  const manifests=new WeakMap();
  function pageIds(ids,pages){
    assert(Array.isArray(ids)&&ids.length===pages&&new Set(ids).size===pages&&
      ids.every(i=>integer(i)&&i>=0&&i<=2147483647),"物理页表无效");
    return ids.slice();
  }
  async function readAtlas(read) {
    const bytes=new Uint8Array(await read("atlas.json"));
    const raw=JSON.parse(new TextDecoder().decode(bytes));
    assert(raw.format===atlasFormat,"需要 AtlasPatch 的 atlas.json");
    const plan=layout(raw.layout),images=[];
    const ids=raw.page_ids===undefined?undefined:pageIds(raw.page_ids,plan.pages);
    for(let i=0;i<plan.pages;i++) images.push(decode(await read("page-"+i+".png")));
    const atlas=validated(plan,images);
    if(ids)atlas.page_ids=ids;
    manifests.set(atlas,bytes);
    return atlas;
  }
  function fromFiles(files){
    const list=Array.from(files);
    const manifests=list.filter(f=>f.name==="atlas.json");
    assert(manifests.length===1,"请选择只含一份 atlas.json 的打包结果目录");
    const path=f=>f.webkitRelativePath||f.name;
    const prefix=path(manifests[0]).slice(0,-10);
    const byPath=new Map(list.map(f=>[path(f),f]));
    return readAtlas(async name=>{const f=byPath.get(prefix+name);assert(f,"缺少 "+name);return new Uint8Array(await f.arrayBuffer());});
  }
  const archiveDate=new Date(Date.UTC(2000,0,1,12));
  function add(zip,name,bytes){zip.file(name,bytes,{date:archiveDate,createFolders:false});}
  // Legacy delivery deliberately omits physical IDs. Only explicit page-table
  // exports opt in, so a dense PNG replay cannot inherit stale mappings.
  async function writeAtlas(atlas,ids){
    const zip=new Zip();
    const page_ids=ids===undefined?undefined:pageIds(ids,atlas.layout.pages);
    add(zip,"atlas.json",JSON.stringify({format:atlasFormat,layout:layout(atlas.layout),page_ids}));
    atlas.images.forEach((p,i)=>add(zip,"page-"+i+".png",
      compactPNG(p.width*p.height,encode(p),()=>p)));
    return zip.generateAsync({type:"uint8array",compression:"STORE"});
  }
  function compatible(a,b){assert(a.layout.width===b.layout.width && a.layout.height===b.layout.height,"新旧图集的页面尺寸必须一致");}
  function changed(a,b) {
    const W=a.width,H=a.height,mask=new Uint8Array(W*H);
    let count=0;
    const words=data=>{
      // Buffer.slice() aliases its input, retaining any unaligned offset.
      const aligned=data.byteOffset%4===0?data:new Uint8Array(data);
      return new Uint32Array(aligned.buffer,aligned.byteOffset,W*H);
    };
    const av=words(a.data),bv=words(b.data);
    for(let i=0;i<mask.length;i++) if(av[i]!==bv[i]) {mask[i]=1;count++;}
    return {mask,count};
  }
  function dirtyRuns(mask,W,H,tile) {
    assert(Number.isInteger(tile)&&tile>0,"分块尺寸应为正整数");
    const cols=Math.ceil(W/tile),rows=Math.ceil(H/tile),dirty=new Uint8Array(cols*rows);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(mask[y*W+x]) dirty[(y/tile|0)*cols+(x/tile|0)]=1;
    const runs=[];
    for(let row=0;row<rows;row++){
      let col=0;
      while(col<cols){
        if(!dirty[row*cols+col]){col++;continue;}
        const start=col;
        while(col<cols && dirty[row*cols+col])col++;
        runs.push({row,start,end:col});
      }
    }
    return runs;
  }
  function regions(mask,W,H,tile) {
    const runs=dirtyRuns(mask,W,H,tile);
    let rects;
    if(regionsJSON){
      rects=JSON.parse(regionsJSON(JSON.stringify({width:W,height:H,tile,runs})));
      assert(Array.isArray(rects),rects.error||"补丁矩形计算失败");
    }else{
      // Standalone consumers can still run without an embedded MoonBit engine.
      rects=[];
      const lastBySpan=new Map();
      for(const {row,start,end} of runs){
        const key=start+"-"+end,y=row*tile,bottom=Math.min(H,y+tile);
        const prior=lastBySpan.get(key);
        if(prior && prior.y+prior.h===y){
          prior.h=bottom-prior.y;
        }else{
          const x=start*tile,rect={x,y,w:Math.min(W,end*tile)-x,h:bottom-y};
          rects.push(rect);lastBySpan.set(key,rect);
        }
      }
    }
    // Preserve v1 Studio slice numbering and ZIP bytes (finish row, then x).
    return rects.sort((a,b)=>(a.y+a.h)-(b.y+b.h)||a.x-b.x);
  }
  function spritePixelsEqual(before,old,after,next){
    const length=old.w*4;
    for(let y=0;y<old.h;y++){
      const a=((old.y+y)*before.width+old.x)*4;
      const b=((next.y+y)*after.width+next.x)*4;
      for(let i=0;i<length;i++){
        if(before.data[a+i]!==after.data[b+i])return false;
      }
    }
    return true;
  }
  function difference(a,b) {
    compatible(a,b);
    const old=new Map(a.layout.placements.map(p=>[p.id,p]));
    const items=b.layout.placements.map(p=>{
      const o=old.get(p.id);old.delete(p.id);
      if(!o)return {id:p.id,kind:"新增"};
      const moved=o.page!==p.page||o.x!==p.x||o.y!==p.y;
      if(o.w!==p.w||o.h!==p.h)return {id:p.id,kind:moved?"改尺寸并移动":"改尺寸"};
      const edited=!spritePixelsEqual(a.images[o.page],o,b.images[p.page],p);
      return {id:p.id,kind:moved?(edited?"移动并换图":"移动"):(edited?"换图":"保留")};
    });
    old.forEach(p=>items.push({id:p.id,kind:"删除"}));
    return items.sort(compareID);
  }
  function trim(mask,W,{x,y,w,h}){
    let left=x+w,right=x,top=y+h,bottom=y;
    for(let row=y;row<y+h;row++){
      let start=x,end=x+w-1;
      while(start<=end&&!mask[row*W+start])start++;
      if(start>end)continue;
      while(!mask[row*W+end])end--;
      left=Math.min(left,start);right=Math.max(right,end+1);
      top=Math.min(top,row);bottom=row+1;
    }
    return {x:left,y:top,w:right-left,h:bottom-top};
  }
  function* candidates(mask,W,H,policy){
    const whole={x:0,y:0,w:W,h:H};
    if(policy==="auto"||policy==="full")yield ["整页",[whole]];
    if(policy==="full")return;
    if(policy==="auto")yield ["变化范围",[trim(mask,W,whole)]];
    for(const tile of (policy==="auto"?[8,16,32]:[+policy])){
      const rects=regions(mask,W,H,tile);
      yield [tile+" px",rects];
      if(policy==="auto"&&rects.length>1)yield [tile+" px 裁边",rects.map(r=>trim(mask,W,r))];
    }
  }
  async function makePatch(base,target,policy="auto"){
    compatible(base,target);
    assert(["auto","8","16","32","full"].includes(String(policy)),"未知补丁策略");
    const W=base.layout.width,H=base.layout.height,zip=new Zip(),plans=[],summaries=[];
    let zero,changedPixels=0,copiedPixels=0;
    for(let i=0;i<Math.max(base.images.length,target.images.length);i++){
      if(!base.images[i]||!target.images[i])zero??=blank(W,H);
      const prev=base.images[i]||zero,next=target.images[i]||zero,diff=changed(prev,next);
      changedPixels+=diff.count;
      if(!target.images[i]||!diff.count){summaries.push({mode:!target.images[i]?"退役":base.images[i]?"不变":"新增空页",rects:[],changed:diff.count});continue;}
      let best;
      const seen=new Set();
      for(const [mode,rects] of candidates(diff.mask,W,H,String(policy))){
        // Local + central ZIP headers and required PNG chunks alone cost >128 B.
        if(best&&128*rects.length>=best.cost)continue;
        const signature=JSON.stringify(rects);if(seen.has(signature))continue;seen.add(signature);
        const chunks=rects.map((r,j)=>({r:{...r,file:"p"+i+"-"+j+".png"},bytes:encode(crop(next,r))}));
        const entry={page:i,rects:chunks.map(c=>c.r)};
        // STORE entries: local file header + central directory + two copies of the ASCII filename.
        const cost=utf8(JSON.stringify(entry)).length+chunks.reduce((n,c)=>n+c.bytes.length+76+2*c.r.file.length,0);
        if(!best||cost<best.cost)best={cost,chunks,entry,mode};
      }
      for(const {r,bytes} of best.chunks){
        const payload=policy==="auto"?compactPNG(r.w*r.h,bytes,()=>crop(next,r)):bytes;
        add(zip,r.file,payload);
        copiedPixels+=r.w*r.h;
      }
      plans.push(best.entry);summaries.push({mode:best.mode,rects:best.entry.rects,changed:diff.count});
    }
    const meta={format:patchFormat,base:await identity(base),target:await identity(target),layout:layout(target.layout),pages:plans};
    add(zip,"patch.json",JSON.stringify(meta));
    const bytes=await zip.generateAsync({type:"uint8array",compression:"STORE"});
    return {bytes,meta,summaries,changedPixels,copiedPixels,items:difference(base,target)};
  }
  // The ZIP default for unflagged names is CP437. Decoding these as UTF-8
  // can collapse two different attachments onto the same replacement character.
  const cp437="ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0";
  function legacyName(bytes){
    let s="";
    for(const b of bytes)s+=b<128?String.fromCharCode(b):cp437[b-128];
    return s;
  }
  function checkMemberPath(name){
    const path=name.endsWith("/")?name.slice(0,-1):name;
    assert(!/[\\\0]/.test(name)&&!/^[A-Za-z]:/.test(name)&&
      path.split("/").every(p=>p&&p!=="."&&p!==".."),"补丁 ZIP 成员路径不规范");
  }
  // JSZip skips the central filename and resolves dot segments before insertion.
  // JSZip checks the payload against the central CRC. Also compare the local
  // name and CRC records, including descriptors from streaming ZIP writers.
  function checkMemberHeaders(bytes,inserted){
    const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
    const u64=i=>u32(i)+u32(i+4)*4294967296;
    const valid=ok=>assert(ok,"补丁 ZIP 成员名称记录不一致");
    const utf=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true});
    let end=bytes.length-22;
    const lower=Math.max(0,end-65535);
    while(end>=lower&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==bytes.length))end--;
    valid(end>=lower);
    let size=u32(end+12),offset=u32(end+16);
    const large=size===0xffffffff||offset===0xffffffff||u16(end+10)===0xffff;
    if(large&&end>=20&&u32(end-20)===0x07064b50){
      end=u64(end-12);
      valid(u32(end)===0x06064b50);
      size=u64(end+40);offset=u64(end+48);
    }
    let pos=end-size;
    const prefix=pos-offset,seen=new Set(),effective=new Set(),keys=new Set();
    const required=name=>/^(patch\.json|p[0-9]+-[0-9]+\.png)$/.test(name);
    for(const key of inserted){
      valid(pos+46<=end&&u32(pos)===0x02014b50);
      const length=u16(pos+28),start=pos+46,after=start+length+u16(pos+30);
      valid(after<=end);
      const raw=bytes.subarray(start,start+length);
      const name=u16(pos+8)&0x800?utf.decode(raw):legacyName(raw);
      checkMemberPath(name);
      let local=u32(pos+42),compressed=u32(pos+20),sizeOut=u32(pos+24),decoded=name;
      for(let p=start+length;p+4<=after;){
        const type=u16(p),n=u16(p+2);p+=4;
        valid(p+n<=after);
        if(type===1){
          let q=p;
          if(sizeOut===0xffffffff){valid(q+8<=p+n);sizeOut=u64(q);q+=8;}
          if(compressed===0xffffffff){valid(q+8<=p+n);compressed=u64(q);q+=8;}
          if(local===0xffffffff){valid(q+8<=p+n);local=u64(q);}
        }
        if(type===0x7075){
          valid(n>=5);
          let crc=-1;
          for(const b of raw){
            crc^=b;
            for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
          }
          if(bytes[p]===1&&u32(p+1)===(~crc>>>0)){
            decoded=utf.decode(bytes.subarray(p+5,p+n));
            checkMemberPath(decoded);
            valid(decoded===name||(!required(name)&&!required(decoded)));
          }
        }
        p+=n;
      }
      local+=prefix;
      valid(local>=0&&local+30+length<=end-size&&u32(local)===0x04034b50);
      valid(u16(local+26)===length&&raw.every((b,i)=>b===bytes[local+30+i]));
      const crc=u32(pos+16),localCRC=u32(local+14),streaming=u16(pos+8)&8;
      assert((u16(local+6)&8)===streaming&&(localCRC===crc||(streaming&&localCRC===0)),
        "补丁 ZIP 成员 CRC 不一致");
      assert(u16(pos+10)!==0||compressed===sizeOut,"补丁 ZIP 未压缩成员长度不一致");
      if(streaming){
        // Compare sizes too, since a CRC can equal the optional signature.
        const d=local+30+length+u16(local+28)+compressed,limit=end-size;
        const matches=i=>i+12<=limit&&u32(i)===crc&&(
          (u32(i+4)===compressed&&u32(i+8)===sizeOut)||
          (i+20<=limit&&u64(i+4)===compressed&&u64(i+12)===sizeOut));
        assert(matches(d)||(d+4<=limit&&u32(d)===0x08074b50&&matches(d+4)),
          "补丁 ZIP 数据描述符 CRC 或长度不一致");
      }
      valid(key===name||key===decoded);
      const attrs=u32(pos+38),isDir=(attrs&16)||(bytes[pos+5]===3&&(attrs&0x40000000));
      valid(!isDir||!required(decoded));
      const stored=isDir&&!decoded.endsWith("/")?decoded+"/":decoded;
      assert(!seen.has(name)&&!effective.has(decoded)&&!keys.has(stored),"补丁中有重复的 ZIP 成员");
      seen.add(name);effective.add(decoded);keys.add(stored);
      pos=after+u16(pos+32);
    }
    valid(pos===end);
  }
  async function openPatch(bytes){
    // JSZip 3.10.1 overwrites duplicate names before zip.files is exposed.
    // Guard insertions on this reader only. One-argument file(name) is a lookup.
    bytes=await bytes;
    if(typeof bytes?.arrayBuffer==="function")bytes=await bytes.arrayBuffer();
    if(typeof bytes==="string")bytes=Uint8Array.from(bytes,c=>c.charCodeAt(0));
    if(!(bytes instanceof Uint8Array))bytes=new Uint8Array(bytes);
    const zip=new Zip(),file=zip.file,names=new Set();
    zip.file=function(name,...args){
      if(args.length){
        assert(!names.has(name),"补丁中有重复的 ZIP 成员");
        names.add(name);
      }
      return file.call(this,name,...args);
    };
    try{await zip.loadAsync(bytes,{checkCRC32:true,decodeFileName:legacyName});}
    finally{delete zip.file;}
    checkMemberHeaders(bytes,names);
    const mf=zip.file("patch.json");assert(mf,"补丁中缺少 patch.json");
    const meta=JSON.parse(await mf.async("string"));
    assert(meta.format===patchFormat && /^[a-f0-9]{64}$/.test(meta.base) && /^[a-f0-9]{64}$/.test(meta.target) && Array.isArray(meta.pages),"补丁头无效");
    meta.layout=layout(meta.layout);return {zip,meta};
  }
  async function applyPatch(base,bytes){
    const {zip,meta}=await openPatch(bytes);
    assert(await identity(base)===meta.base,"基线版本不匹配，补丁未应用");
    const L=meta.layout;compatible(base,{layout:L});
    // Take ownership before any writes, even if final verification fails.
    const images=Array.from({length:L.pages},(_,i)=>base.images[i]?{...base.images[i],data:new Uint8Array(base.images[i].data)}:blank(L.width,L.height));
    const seen=new Set(),files=new Set();
    for(const {page,rects} of meta.pages){
      assert(integer(page)&&page>=0&&page<L.pages&&!seen.has(page)&&Array.isArray(rects),"补丁页码无效");seen.add(page);
      for(const {x,y,w,h,file} of rects){
        assert([x,y,w,h].every(integer)&&x>=0&&y>=0&&w>0&&h>0&&x+w<=L.width&&y+h<=L.height,"补丁矩形越界");
        assert(/^p\d+-\d+\.png$/.test(file)&&!files.has(file),"补丁切片名称无效");files.add(file);
        const entry=zip.file(file);assert(entry,"缺少补丁切片");
        const img=decode(await entry.async("uint8array"));
        assert(img.width===w&&img.height===h,"补丁切片尺寸不符");
        copyRect(img,images[page],0,0,w,h,x,y);
      }
    }
    const output=validated(L,images);
    assert(await identity(output)===meta.target,"目标内容校验失败，补丁未应用");return output;
  }
  function replace(atlas,id,img){
    const p=atlas.layout.placements.find(r=>r.id===id);assert(p,"未找到素材");
    assert(img.width===p.w&&img.height===p.h,"替换 PNG 尺寸应为 "+p.w+" × "+p.h);
    const images=atlas.images.slice();images[p.page]={...images[p.page],data:new Uint8Array(images[p.page].data)};
    copyRect(img,images[p.page],0,0,p.w,p.h,p.x,p.y);return validated(atlas.layout,images);
  }
  // Diagnostics belong to this packing operation, never to the hashed
  // manifest or the patch. Replayed and imported atlases carry no claims.
  const reports=new WeakMap();
  function pack(assets,previous,width,height,budget,layoutJSON){
    assert(typeof layoutJSON==="function","此构建需要连接原版 MoonBit 引擎");
    const sprites=[...assets].map(([id,img])=>({id,w:img.width,h:img.height}));
    const raw=JSON.parse(layoutJSON(JSON.stringify({width,height,sprites,previous:previous?.layout??null,move_budget:budget})));
    if(raw.error)throw new Error(raw.error);
    const plan=layout(raw.layout??raw);
    assert(plan.width===width && plan.height===height && plan.placements.length===assets.size,"引擎返回的页尺寸或素材数不一致");
    for(const p of plan.placements){
      const img=assets.get(p.id);
      assert(img && img.width===p.w && img.height===p.h,"引擎返回的素材尺寸或 ID 不符");
    }
    const images=Array.from({length:plan.pages},()=>blank(width,height));
    for(const p of plan.placements){const img=assets.get(p.id);copyRect(img,images[p.page],0,0,p.w,p.h,p.x,p.y);}
    const result=validated(plan,images);
    if(raw.layout){
      const {layout:_,...details}=raw;
      reports.set(result,details);
    }
    return result;
  }
  function delivery(delta,fullBytes){
    if(delta.meta.base===delta.meta.target)return {mode:"skip",bytes:0};
    if(delta.bytes.length<fullBytes.length)return {mode:"patch",bytes:delta.bytes.length};
    return {mode:"full",bytes:fullBytes.length};
  }
  async function compare(base,target,progress=()=>{}){
    const results=[];
    for(const policy of ["auto","8","16","32","full"]){
      const delta=await makePatch(base,target,policy);
      await applyPatch(base,delta.bytes);
      results.push({policy,bytes:delta.bytes.length,copiedPixels:delta.copiedPixels,
        rectangles:delta.summaries.reduce((n,page)=>n+page.rects.length,0),verified:true});
      progress(results.length);
    }
    return results;
  }
  return {layout,validated,blank,decode,encode,crop,copyRect,identity,sha,pageIds,manifestBytes:atlas=>manifests.get(atlas)?.slice(),
    readAtlas,fromFiles,writeAtlas,changed,dirtyRuns,regions,compare,delivery,
    difference,makePatch,openPatch,applyPatch,replace,pack,packReport:atlas=>reports.get(atlas)};
}
