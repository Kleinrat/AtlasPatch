// Original RGBA8 art. All coordinates below describe source sprites, not
// their destinations. The playing field reads UVs from the recovered atlas.
export function flightAssets(kit,scene) {
  const assets=new Map();
  function art(id,w,h,pixel) {
    const img=kit.blank(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const c=pixel(x,y);
      if(c!==undefined)img.data.set([c>>16,(c>>8)&255,c&255,255],(y*w+x)*4);
    }
    assets.set(id,img);
  }
  const accent=scene==="base"?0xff8957:scene==="skin"?0x52f5d6:0xffca54;
  const ship=[
    "...aa...........", "...waa..........", "....wwaa........", ".....wwwa.......",
    ".aa..wsswa......", ".wwwwwwwwdd.....", "..wsswwdcchd....", "a.sdsswwwwwwww..",
    "a.sddaaaaaaaawwa", "..wsssssssssaa..", ".wwwwwwwssa.....", ".aa..wwsa.......",
    "....wwsa........", "...wssa.........", "...aa...........", "................"];
  const colors={a:accent,w:0xfff7df,s:0x8e91ce,d:0x363369,c:0x55bfef,h:0xd8fffa};
  art("pilot",32,32,(x,y)=>colors[ship[y>>1][x>>1]]);
  art("orbit",64,64,(x,y)=>{
    const d=Math.hypot(x-31.5,y-31.5);
    if(d>30.5)return;
    if(d>28)return 0xffc19a;
    if(y>33&&y%5===0)return;
    if(y<27&&((x+2*y)%53<10||(x+2*y)%37<5))return 0xffc69e;
    return y<21?0xffac83:y<35?0xff847c:y<46?0xf16c89:0xc75999;
  });
  const rock=(x,y)=>{
    const u=x-32,top=23+Math.floor(Math.abs(u)*0.44)+Math.round(3*Math.sin(x*.5));
    if(y<top||y>82-Math.abs(u)*1.45+4*Math.sin(x*1.5))return;
    if(y<top+3)return 0xbce9dd;
    if(y<top+7)return 0x5483ad;
    return (u+y*.27+40)%15<5?0x59477e:0x342f60;
  };
  if(scene==="gate"){
    art("station",64,64,(x,y)=>{
      const d=Math.hypot((x-32)*1.2,y-32);
      if(d>31||d<24)return;
      return d<26?0x89ffee:d>29?0xa69acb:(x+y)%9<3?0xf6aa71:0x483361;
    });
    art("dock",64,32,(x,y)=>rock(x,y+30));
    art("tower",32,96,(x,y)=>{
      if(Math.abs(x-16)>Math.floor(y/8)+1)return;
      return y<5?0xffcb86:y%17<2?0x85fae1:x<16?0x363469:0x63568d;
    });
  } else art("cliff",64,96,rock);
  const palette=[0x69ffda,0xffc254,0x73eaff,0xff95c0,0xfff6a9,0xb5a6ff];
  for(let i=scene==="gate"?4:0;i<36;i++){
    const col=palette[(i+(scene!=="base"&&i===8?1:0))%palette.length];
    art("cargo"+String(i).padStart(2,"0"),16,16,(x,y)=>{
      const u=x-7.5,v=y-7.5,d=Math.abs(u)*1.25+Math.abs(v);
      if(d>7.9)return;
      if(d>6.4)return 0xfff9dd;
      if(u<0&&v<0&&d<4)return 0xffffff;
      if(i<32)return u+v>3?(col>>1)&0x7f7f7f:col;
      // Four individually patterned high-value cargo types on the last page.
      const l=(x*373+y*919+i*1871)^((y+27)*(x+31)*(i+3));
      return (col&0xaaaaaa)|(Math.imul(l,2654435761)&0x555555);
    });
  }
  return assets;
}

export function startingAtlas(kit) {
  const assets=flightAssets(kit,"base"),width=128,height=192;
  const images=[kit.blank(width,height),kit.blank(width,height)],placements=[];
  function put(id,page,x,y) {
    const img=assets.get(id),{width:w,height:h}=img;
    placements.push({id,page,x,y,w,h});
    kit.copyRect(img,images[page],0,0,w,h,x,y);
  }
  put("cliff",0,0,0);put("orbit",0,64,0);put("pilot",0,0,96);
  for(let i=0;i<36;i++)put("cargo"+String(i).padStart(2,"0"),i<32?0:1,i%8*16,i<32?128+(i>>3)*16:0);
  return kit.validated({width,height,pages:2,placements},images);
}

export async function flightUpdate(kit,core,Zip,base,scene,strategy) {
  const assets=flightAssets(kit,scene),{width,height}=base.layout;
  const rows=[],seen=new Map();
  for(const budget of [0,1,2,3,4]){
    const target=kit.pack(assets,base,width,height,budget,core.layout_report_json);
    const key=JSON.stringify(target.layout);
    if(seen.has(key)){seen.get(key).budgets.push(budget);continue;}
    const {anchor_moves,moved_area,proof,strategy:solver}=kit.packReport(target);
    const [delta,full]=await Promise.all([kit.makePatch(base,target),kit.writeAtlas(target)]);
    const route=kit.delivery(delta,full);
    const metrics={id:"b"+budget,pages:target.layout.pages,anchor_moves,moved_area,transfer_bytes:route.bytes};
    const row={budgets:[budget],metrics,solver,proof,mode:route.mode,patchBytes:delta.bytes.length,fullBytes:full.length,
      hash:delta.meta.target,payload:route.mode==="full"?full:delta.bytes};
    seen.set(key,row);rows.push(row);
  }
  const decision=JSON.parse(core.decision_json(JSON.stringify({strategy,candidates:rows.map(r=>r.metrics)})));
  if(decision.error)throw new Error(decision.error);
  const winner=rows.find(r=>r.metrics.id===decision.selected);
  let next=base;
  if(winner.mode==="patch")next=await kit.applyPatch(base,winner.payload);
  if(winner.mode==="full"){
    const zip=await Zip.loadAsync(winner.payload);
    next=await kit.readAtlas(name=>zip.file(name).async("uint8array"));
  }
  if(await kit.identity(next)!==winner.hash)throw new Error("传输后图集指纹不一致");
  return {next,decision,rows:rows.map(({payload,...row})=>row),mode:winner.mode,bytes:winner.metrics.transfer_bytes};
}
