// Original 8×8 cargo icons. Each glyph is available in eight colourways.
const glyphs=[
  [24,60,126,255,126,60,24,0],
  [60,66,153,189,189,153,66,60],
  [60,102,255,219,219,255,102,60],
  [24,24,126,255,255,126,24,24],
  [36,102,102,255,255,90,24,60],
  [24,60,126,219,219,126,60,24],
  [0,60,126,219,255,36,66,0],
  [0,90,126,255,165,255,126,0]
];
const palette=[0x61f6cf,0xff9359,0x76d9ff,0xf6aeeb,0xffcf53,0xb2a0ff,0xff8177,0xb1fa84,0xff458b];

function bake(layout,page_ids,accent) {
  const {width,height,pages,placements}=layout;
  const images=Array.from({length:pages},()=>({width,height,data:new Uint8Array(width*height*4)}));
  for(const p of placements){
    const code=Number(p.id.slice(1)),glyph=glyphs[code%8];
    const color=palette[p.id===accent?8:code>>3];
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      if(!(glyph[y]&(128>>x)))continue;
      const tint=x+y<5?0xfff8de:x+y>8?(color>>1)&0x7f7f7f:color;
      images[p.page].data.set([tint>>16,(tint>>8)&255,tint&255,255],((p.y+y)*width+p.x+x)*4);
    }
  }
  return {layout,page_ids,images};
}

export function cargoCatalog(core,move_budget=2) {
  const placements=Array.from({length:64},(_,i)=>({
    id:"C"+String(i).padStart(2,"0"),page:i>>4,x:(i%4)*8,y:((i>>2)%4)*8,w:8,h:8
  }));
  const before={width:32,height:32,pages:4,placements};
  const page_ids=[101,205,309,412];
  const sprites=placements.filter(({page},i)=>page<2?i%16===0:i%16<15)
    .map(({id,w,h})=>({id,w,h}));
  const keep=sprites.map(s=>s.id);
  const fixed=JSON.parse(core.layout_report_json(JSON.stringify({
    previous:before,width:before.width,height:before.height,sprites,move_budget
  })));
  const free=JSON.parse(core.reclaim_json(JSON.stringify({before,page_ids,keep,move_budget})));
  if(fixed.error||free.error)throw new Error(fixed.error||free.error);
  const full=bake(before,page_ids),compact=bake(free.layout,free.page_ids);
  const accent=bake(free.layout,free.page_ids,keep[0]);
  return {full,compact,accent,keep,fixed,free,move_budget};
}

// Compare by physical page and by sprite ID. A dense page index may change
// without moving a single texel. Compare transparent channels as well.
export function cargoComparison(core,moveBudget,scenario) {
  const {full,compact,accent,keep,fixed,free}=cargoCatalog(core,moveBudget);
  const recolour=scenario==="accent"?keep[0]:undefined;
  const source=recolour?bake(full.layout,full.page_ids,recolour):full;
  const original=new Map(full.layout.placements.map(p=>[p.id,p]));
  function verify(target,expectedMoves){
    const remaining=new Set(keep);
    const moved=[];
    for(const p of target.layout.placements){
      const old=original.get(p.id);
      if(!remaining.delete(p.id)||p.w!==old.w||p.h!==old.h)throw new Error("货物清单不符");
      if(full.page_ids[old.page]!==target.page_ids[p.page]||old.x!==p.x||old.y!==p.y)moved.push(p.id);
      const before=source.images[old.page],after=target.images[p.page];
      for(let y=0;y<p.h;y++){
        const from=((old.y+y)*before.width+old.x)*4,to=((p.y+y)*after.width+p.x)*4;
        for(let i=0;i<p.w*4;i++){
          if(before.data[from+i]!==after.data[to+i])throw new Error("货物像素不符 "+p.id);
        }
      }
    }
    if(remaining.size||moved.length!==expectedMoves||moved.length>moveBudget)
      throw new Error("清仓数量或搬动预算不符");
    return {target,moved};
  }
  const baseline=verify(bake(fixed.layout,full.page_ids.slice(0,fixed.layout.pages),recolour),fixed.anchor_moves);
  const optimized=verify(recolour?accent:compact,free.moves);
  return {full,keep,baseline,optimized,replay:{target:optimized.target,moved:[]}};
}
