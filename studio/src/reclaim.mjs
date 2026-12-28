// atlaspatch-reclaim/1 uses the same canonical layout as PNG patches, but
// includes physical IDs in its identity and never sends replacement pixels.
export function createReclaim(kit,core) {
  const format="atlaspatch-reclaim/1",encode=value=>new TextEncoder().encode(JSON.stringify(value));
  const check=(ok,message)=>{if(!ok)throw new Error(message);};
  const integer=v=>Number.isInteger(v)&&v>=0&&v<=2147483647;
  const fields=(obj,names)=>obj&&typeof obj==="object"&&Object.keys(obj).length===names.length&&
    names.every(k=>Object.hasOwn(obj,k));
  function strictJSON(bytes){
    const text=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(bytes);
    const value=JSON.parse(text);
    // JSON.parse checks syntax, but silently overwrites duplicate keys and
    // rounds e.g. 1.00000000000000001 to 1. Check the original tokens too.
    const stack=[];
    for(const [token,key] of text.matchAll(/"(?:[^"\\]|\\.)*"(\s*:)?|[{}]|-?\d[\deE.+-]*/g)){
      if(token==="{")stack.push(new Set());
      else if(token==="}")stack.pop();
      else if(token[0]==='"'){
        const str=JSON.parse(key?token.slice(0,-key.length):token);
        check(!/[\ud800-\udfff]/u.test(str),"JSON 字符串含无效 Unicode");
        if(key){
          const keys=stack.at(-1);
          check(!keys.has(str),"JSON 字段重复");
          keys.add(str);
        }
      }else check(/^\d+$/.test(token)&&integer(Number(token)),"需要非负 32 位整数");
    }
    return value;
  }
  function parseRecipe(bytes){
    const doc=strictJSON(bytes);
    check(fields(doc,["format","base","target","delta"])&&doc.format===format&&
      [doc.base,doc.target].every(s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s))&&
      fields(doc.delta,["page_ids","removed","moves"]),"回收文件格式无效");
    const {page_ids,removed,moves}=doc.delta;
    const tuples=(rows,n)=>Array.isArray(rows)&&rows.every(row=>Array.isArray(row)&&row.length===n&&row.every(integer));
    check(Array.isArray(page_ids)&&page_ids.every(integer)&&tuples(removed,2)&&tuples(moves,4),"回收指令格式无效");
    return doc;
  }
  function request(fn,body){
    const result=JSON.parse(fn(JSON.stringify(body)));
    check(!result.error,result.error);
    return result;
  }
  // Snapshot all inputs before the first await, including any Buffer views.
  function snapshot(atlas){
    const raw=kit.manifestBytes(atlas);
    if(raw)strictJSON(raw);
    const {layout,images}=kit.validated(atlas.layout,atlas.images);
    const page_ids=atlas.page_ids===undefined?images.map((_,i)=>i):kit.pageIds(atlas.page_ids,layout.pages);
    const groups=images.map(()=>[]);
    for(const p of layout.placements)groups[p.page].push(p);
    const owned=images.map(({width,height,data},i)=>{
      check(data instanceof Uint8Array,"需要 RGBA8 图集");
      const pixels=new Uint8Array(data),gaps=pixels.slice();
      for(const {x,y,w,h} of groups[i])for(let row=y;row<y+h;row++){
        const start=4*(row*width+x);
        gaps.fill(0,start,start+4*w);
      }
      check(!gaps.some(v=>v!==0),"旧版图集空隙必须是全零 RGBA8");
      return {width,height,data:pixels};
    });
    return {layout,page_ids,images:owned};
  }
  async function identity(atlas){
    const hashes=[];
    for(const img of atlas.images)hashes.push(await kit.sha(img.data));
    return kit.sha(encode([format,atlas.layout,atlas.page_ids,hashes]));
  }
  function paint(base,plan,page_ids){
    const layout=kit.layout(plan);
    const prior=new Map(base.layout.placements.map(p=>[p.id,p]));
    const images=Array.from({length:layout.pages},()=>kit.blank(layout.width,layout.height));
    let writeBytes=0,logicalChanges=0;
    for(const p of layout.placements){
      const src=prior.get(p.id);
      check(src&&src.w===p.w&&src.h===p.h,"回收不能新增素材或改变尺寸");
      kit.copyRect(base.images[src.page],images[p.page],src.x,src.y,src.w,src.h,p.x,p.y);
      writeBytes+=4*p.w*p.h;
      if(src.page!==p.page||src.x!==p.x||src.y!==p.y)logicalChanges++;
    }
    return {target:{layout,images,page_ids},writeBytes,logicalChanges};
  }
  async function apply(atlas,input){
    const bytes=new Uint8Array(input),doc=parseRecipe(bytes),base=snapshot(atlas);
    const {delta}=doc,digest=await identity(base);
    if(digest===doc.target){
      check(JSON.stringify(delta.page_ids)===JSON.stringify(base.page_ids),"回收目标页表不匹配");
      // The indices refer to a previous generation. Never apply them twice.
      return {base,target:base,bytes,changed:false,writeBytes:0,moves:0,logicalChanges:0};
    }
    check(digest===doc.base,"基线布局、物理页表或 RGBA 与回收文件不符");
    const plan=request(core.replay_pages_json,{before:base.layout,before_ids:base.page_ids,delta});
    const result=paint(base,plan,delta.page_ids);
    check(await identity(result.target)===doc.target,"回收目标校验失败");
    return {base,bytes,changed:true,moves:delta.moves.length,...result};
  }
  // The same synthetic, transparent RGB fixture as examples/reclaim_icons.py.
  async function demo(){
    const icons=new Map();
    for(let i=0;i<90;i++){
      const tile=kit.blank(16,16);
      for(let j=0;j<256;j++)tile.data.set([i,249-i,91,0],4*j);
      for(let j=0;j<16;j++)tile.data.set([179,i,j*15,255],4*((i+j)%16*16+j));
      icons.set("tile-"+String(i).padStart(2,"0")+".png",tile);
    }
    const old=snapshot(kit.pack(icons,null,96,96,0,core.layout_json));
    const before=old.layout,before_ids=old.page_ids;
    const {layout:after,page_ids:after_ids}=request(core.reclaim_json,{
      before,page_ids:before_ids,keep:[...icons.keys()].slice(33,88),move_budget:3,max_moved_area:"768"
    });
    const delta=request(core.page_delta_json,{before,before_ids,after,after_ids});
    const base=await identity(old),target=await identity(paint(old,after,after_ids).target);
    return apply(old,encode({format,base,target,delta}));
  }
  return {apply,demo};
}
