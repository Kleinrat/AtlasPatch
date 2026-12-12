// All icons are generated locally from original pixel patterns. No external assets.
export const scenarios = [
  {key:"edit",name:"局部换图",note:"背包里的两种道具换了配色，其他素材沿用旧版。"},
  {key:"merge",name:"跨页合并",note:"删除部分道具并整理剩余位置，旧版的第二页随更新退役。"},
  {key:"grid",name:"网格压页",budgets:[0,12,13,16],defaultBudget:13,note:"32 张图标删到 16 张。第一页空出 13 格，第二页还剩 13 张。试试把移动预算从 12 件调到 13 件。"},
  {key:"mixed",name:"混合尺寸",budgets:[0,1,2],defaultBudget:1,note:"移除一张大卡片，加入方块、横条和竖条。预算从 0 调到 1 后，引擎只调整新增素材的摆法，保留两张旧图的位置，一页就能装下。"},
  {key:"local",name:"37 件局部重排",budgets:[0,1,2],defaultBudget:1,note:"下方 32 张小图和上方两张旧卡片保留原位。切换 0 件和 1 件，观察只改变三张新增卡片的摆法，能否省下一页。"},
  {key:"grow",name:"扩充背包",note:"新增一页道具，保留原页面，并放大其中一件素材。"},
  {key:"theme",name:"整套换肤",note:"所有道具使用新配色，可比较分块与整页传输的实际开销。"},
  {key:"toolbar",name:"界面图标",note:"工具栏中的通知与收藏图标切换为激活态，观察小尺寸 UI 素材的更新。"},
  {key:"font",name:"位图字体",note:"字形表补入数字 8 和 9，同时修改数字 1 的像素笔画。"},
  {key:"same",name:"相同版本",note:"没有像素变化，观察仅用来记录目标布局和校验值的补丁开销。"}
];
const patterns = [
  ["....oo....","...ohho...","...ohho...","..ohhllo..",".ohhhlllo.","ohhhlllllo","ollllllddo",".ollldddo.","..oldddo..","...oooo..."],
  [".......ooo","......ohho",".....ohhlo","....ohhlo.","...ohhlo..","o.ohhlo...",".ooolo....","..ooo.....",".odo.o....","odo...o..."],
  ["...oooo...","...oddo...","...ohho...","...o..o...","..o....o..",".ollllllo.","ohhllllldo","ohlllldddo",".ollllddo.","..oooooo.."],
  ["..o....o..",".odo..odo.","ohhhooohho",".ohhhlllo.","..ohhllo..",".ohhhlllo.",".ohlllllo.","..ollllo..","...oddo...","....oo...."],
  [".....oooo.","...oohhllo","..ohhhlllo",".ohhhllldo",".ohhllldo.","ohhllddo..","ohllldo...","olldoo....",".ooo......","o........."],
  ["..oooooo..",".ohhhlllo.","ohhllllldo","ohlloolldo","ollloolddo","ollllllddo",".ollllddo.","..oddddo..","...oddo...","....oo...."],
  ["...oooo...","..ohhhlo..",".ohhllldo.","ohhllllldo","ohhllllldo","ollllllddo",".ollllddo.","..ollddo..","...oddo...","....oo...."],
  ["....oo....","...ohho...","ooohhllooo","ohhhlllllo",".ohhllldo.","..ollllo..","..ollldo..",".ohlooldo.",".ooo..ooo.",".........."],
  ["..ooooooo.",".ohhhhhho.",".ohlllldo.",".ohlllllo.",".ohlllldo.",".ohlllllo.",".ohlllldo.",".ohlllllo.",".oddddddo.","..ooooooo."],
  [".......oo.","......ohho",".....ohllo","....ohllo.","...ohllo..","..ohllo...",".ohllo....","odo.o.....",".o...o....","......o..."]
];
const families=["gem","blade","potion","charm","leaf","shield","token","star","book","wand"];
const tones=[[61,178,169],[237,174,78],[211,108,130],[116,153,219],[140,187,93],[166,137,218],[219,133,79],[85,187,209]];
function sprite(kit,kind,variant,size){
  const image=kit.blank(size,size),pattern=patterns[kind%patterns.length],tone=tones[variant%tones.length];
  const shade=(light,offset)=>tone.map(c=>Math.min(255,Math.round(c*light+offset)));
  const palette={o:shade(.38,4),d:shade(.62,6),l:tone,h:shade(.75,62)};
  const unit=Math.max(1,Math.floor((size-2)/10)),start=Math.floor((size-10*unit)/2);
  for(let y=0;y<10;y++)for(let x=0;x<10;x++){
    const color=palette[pattern[y][x]];if(!color)continue;
    for(let j=0;j<unit;j++)for(let i=0;i<unit;i++){
      const offset=4*((start+y*unit+j)*size+start+x*unit+i);
      image.data.set([...color,255],offset);
    }
  }
  return image;
}
// Both layouts and all placements come from the same engine as folder imports.
function gridPair(kit,layoutJSON,budget){
  const icons=Array.from({length:32},(_,i)=>[
    "icons/"+String(i).padStart(2,"0")+".png",sprite(kit,i,i,16)
  ]);
  const base=kit.pack(new Map(icons),null,64,64,0,layoutJSON);
  const kept=new Map(icons.slice(13,29));
  return [base,kit.pack(kept,base,64,64,budget,layoutJSON)];
}

function mixedPair(kit,layoutJSON,budget,withStrip){
  function card(name,kind,cols,rows){
    const w=32*cols,h=32*rows,image=kit.blank(w,h),size=Math.min(w,h);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      image.data.set([...tones[kind],65],4*(y*w+x));
    }
    const art=sprite(kit,kind,kind,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=4*(y*size+x);
      if(art.data[i+3])image.data.set(art.data.subarray(i,i+4),4*((y+(h-size)/2)*w+x+(w-size)/2));
    }
    return ["cards/"+name+".png",image];
  }
  const kept=[card("gem",0,1,1),card("leaf",4,2,2)];
  const old=new Map([...kept,card("book",3,2,3)]);
  const next=new Map([...kept,card("potion",2,2,2),card("row",5,2,1),card("wand",1,1,3)]);
  let base=kit.pack(old,null,128,128,0,layoutJSON);
  if(withStrip){
    // Simulate an existing atlas with a reserved icon strip. The new
    // coordinates are always computed by the embedded engine.
    const page=kit.blank(128,192),placements=base.layout.placements.slice();
    kit.copyRect(base.images[0],page,0,0,128,128,0,0);
    for(let i=0;i<32;i++){
      const id="icons/"+String(i).padStart(2,"0")+".png",icon=sprite(kit,i,i,16);
      const x=i%8*16,y=128+Math.floor(i/8)*16;
      kit.copyRect(icon,page,0,0,16,16,x,y);
      placements.push({id,page:0,x,y,w:16,h:16});
      next.set(id,icon);
    }
    base=kit.validated({...base.layout,height:192,placements},[page]);
  }
  return [base,kit.pack(next,base,128,base.layout.height,budget,layoutJSON)];
}

export function samplePair(kit,key,layoutJSON,budget){
  const scene=scenarios.find(s=>s.key===key);
  if(!scene)throw new Error("未知样例");
  budget??=scene.defaultBudget;
  if(key==="grid")return gridPair(kit,layoutJSON,budget);
  if(key==="mixed"||key==="local")return mixedPair(kit,layoutJSON,budget,key==="local");
  if(key==="font"||key==="toolbar")return otherDomain(kit,key);
  const width=160,height=128,cols=6,slots=30;
  function make(entries,pages){
    const images=Array.from({length:pages},()=>kit.blank(width,height));
    const placements=entries.map(({n,slot,color=n,size=24})=>{
      const page=Math.floor(slot/slots),index=slot%slots;
      const p={id:"items/"+families[n%10]+"-"+String(n+1).padStart(2,"0")+".png",page,x:index%cols*26+1,y:Math.floor(index/cols)*25+1,w:size,h:size};
      kit.copyRect(sprite(kit,n,color,size),images[page],0,0,size,size,p.x,p.y);return p;
    });
    return kit.validated({width,height,pages,placements},images);
  }
  let entries=Array.from({length:26},(_,n)=>({n,slot:n}));
  if(key==="merge"){
    entries=entries.map(e=>({...e,slot:e.n>=20?30+e.n-20:e.slot}));
    const retained=entries.filter(e=>![2,4,6,9,14,19].includes(e.n));
    const vacant=[2,4,6,9,14,19];
    return [make(entries,2),make(retained.map(e=>({...e,slot:e.n>=20?vacant[e.n-20]:e.slot})),1)];
  }
  if(key==="grow"){
    const old=entries.map(e=>({...e,size:e.n===5?16:24}));
    const additions=Array.from({length:8},(_,i)=>({n:i+26,slot:i+30}));
    return [make(old,1),make([...entries,...additions],2)];
  }
  const next=entries.map(e=>({...e,color:e.n+(key==="theme"?3:(key==="edit"&&[1,14].includes(e.n)?2:0))}));
  return [make(entries,1),make(next,1)];
}

const digits=[
  ["01110","10001","10011","10101","11001","10001","01110"],
  ["00100","01100","00100","00100","00100","00100","01110"],
  ["01110","10001","00001","00010","00100","01000","11111"],
  ["11110","00001","00001","01110","00001","00001","11110"],
  ["00010","00110","01010","10010","11111","00010","00010"],
  ["11111","10000","10000","11110","00001","00001","11110"],
  ["01110","10000","10000","11110","10001","10001","01110"],
  ["11111","00001","00010","00100","01000","01000","01000"],
  ["01110","10001","10001","01110","10001","10001","01110"],
  ["01110","10001","10001","01111","00001","00001","01110"]
];
const icons={
  home:["0001000","0011100","0110110","1100011","0100010","0101010","0111110"],
  search:["0011100","0100010","1000001","1000001","0100010","0011110","0000001"],
  bell:["0001000","0011100","0100010","0100010","1100011","1111111","0001000"],
  bookmark:["0111110","0100010","0100010","0100010","0101010","0110110","0100010"],
  mail:["0000000","1111111","1100011","1010101","1001001","1000001","1111111"],
  calendar:["0100010","1111111","1000001","1111111","1010101","1000001","1111111"],
  play:["0100000","0110000","0111000","0111100","0111000","0110000","0100000"],
  menu:["0000000","1111111","0000000","1111111","0000000","1111111","0000000"],
  plus:["0000000","0001000","0001000","0111110","0001000","0001000","0000000"],
  check:["0000000","0000001","0000010","1000100","0101000","0010000","0000000"],
  close:["0000000","0100010","0010100","0001000","0010100","0100010","0000000"],
  folder:["0000000","1110000","1011111","1000001","1000001","1000001","1111111"]
};
function otherDomain(kit,key){
  const font=key==="font",width=font?106:120,height=font?48:66;
  function build(next){
    const names=font?digits.slice(0,next?10:8).map((_,i)=>String(i)):Object.keys(icons);
    const image=kit.blank(width,height);
    const places=names.map((name,i)=>{
      const pattern=font?digits[i].slice():icons[name],active=next&&["bell","bookmark"].includes(name);
      if(font&&next&&i===1)pattern[6]="11111";
      const col=font?5:6,p={id:(font?"glyphs/":"toolbar/")+name+".png",page:0,x:(i%col)*20+1,y:Math.floor(i/col)*(font?23:32)+1,w:font?12:16,h:16};
      const color=font?[64,95,152,255]:active?[244,126,64,255]:[45,105,93,255];
      for(let y=0;y<7;y++)for(let x=0;x<pattern[y].length;x++){
        if(pattern[y][x]!=="1")continue;
        for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
          const offset=((p.y+1+2*y+dy)*width+p.x+1+2*x+dx)*4;
          image.data.set(color,offset);
        }
      }
      return p;
    });
    return kit.validated({width,height,pages:1,placements:places},[image]);
  }
  return [build(false),build(true)];
}
