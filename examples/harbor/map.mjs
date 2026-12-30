// A project stores map cells, not GPU handles. The receiving renderer is free
// to choose its own page numbers and its own last successfully displayed grid.
export const cols=30, rows=15, side=32, cells=cols*rows;
const all=Array.from({length:64},(_,i)=>i);
const inside=(x,y,cx,cy,w,h)=>((x-cx)/w)**2+((y-cy)/h)**2<=1;

export function island() {
  const land=(x,y)=>Number(inside(x,y,12,7,8.7,5.7)||inside(x,y,7,9,5.1,3.8)||
    inside(x,y,18,5,4.9,3.4)||inside(x,y,25,11,3.5,2.4)||inside(x,y,3,2,1.9,1.4));
  const grid=Array.from({length:cells},(_,i)=>{
    const x=i%cols,y=Math.floor(i/cols);
    return land(x,y)+2*land(x+1,y)+4*land(x+1,y+1)+8*land(x,y+1);
  });
  // Keep the land-water corners aligned when placing buildings.
  const put=(x,y,...ids)=>ids.forEach((id,i)=>{
    const k=y*cols+x+i;
    if(grid[k]===(id<32||id===48?15:0))grid[k]=id;
  });
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const k=y*cols+x;
    if(grid[k]===15&&(x<6||y<4||x>18||y>10))grid[k]=(x+3*y)%3===0?22:21;
  }
  put(8,4,16,21,17,25,21,20,48,21,16,17);
  put(7,5,21,16,17,15,25,18,15,19,21,16,20);
  put(5,6,24,24,24,24,24,24,26,24,24,24,24,24,24,24,24);
  put(5,7,21,17,21,16,21,19,25,21,16,17,21,16,17,21);
  put(5,8,17,15,20,48,21,16,25,17,21,48,20,21);
  put(5,9,21,16,21,17,21,21,25,21,16,21,16);
  put(7,10,17,21,20,15,25,19,21,17,21);
  put(2,5,32); put(21,9,33); put(25,4,32); put(27,6,34);
  put(17,13,32); put(2,13,33); put(23,2,36); put(19,11,35);
  put(24,6,35); put(20,7,37,37,37,37); put(0,8,34);
  return {grid,night:false,trim:false};
}

export function saveProject({grid,night,trim}) {
  return JSON.stringify({format:"AtlasPatch/Harbor-1",grid,night,trim});
}

export function openProject(text) {
  if(typeof text!=="string"||text.length>16384)throw Error("工程文件过大");
  let obj;
  try{obj=JSON.parse(text);}catch{throw Error("无法读取工程 JSON");}
  if(!obj||obj.format!=="AtlasPatch/Harbor-1"||!Array.isArray(obj.grid)||
    obj.grid.length!==cells||!obj.grid.every(i=>Number.isInteger(i)&&i>=0&&i<64)||
    typeof obj.night!=="boolean"||typeof obj.trim!=="boolean")throw Error("工程版本、格数或图块编号无效");
  return {grid:obj.grid,night:obj.night,trim:obj.trim};
}

// The movement limit is charged against the live atlas, even after undo/import.
export function planHarbor(core,live,project,tile) {
  const ids=project.trim?[...new Set(project.grid)].sort((a,b)=>a-b):all;
  const before=live?.layout??{width:128,height:128,pages:0,placements:[]};
  const page_ids=live?.page_ids??[];
  const first=Math.max(100,...page_ids)+1;
  const request={before,page_ids,cell_width:side,cell_height:side,move_budget:2,
    desired:ids.map(i=>"t"+String(i).padStart(2,"0")),fresh_ids:Array.from({length:Math.max(0,Math.ceil(ids.length/16)-before.pages)},(_,i)=>first+i)};
  const plan=JSON.parse(core.refresh_grid_json(JSON.stringify(request)));
  if(plan.error)throw Error(plan.error);
  const {layout,moves}=plan;
  if(moves>2||layout.placements.length!==ids.length)throw Error("布局与搬动上限不符");
  const {width,height}=layout;
  const images=plan.page_ids.map(()=>({width,height,data:new Uint8Array(width*height*4)}));
  for(const p of layout.placements){
    const pixels=tile(Number(p.id.slice(1)),project.night);
    for(let y=0;y<side;y++)
      images[p.page].data.set(pixels.subarray(y*side*4,(y+1)*side*4),((p.y+y)*width+p.x)*4);
  }
  return {target:{layout,page_ids:plan.page_ids,images},moves,retired:plan.retired_ids};
}

// Independent raster from the map source, without looking at page IDs or UVs.
export function referenceMap(project,tile) {
  const data=new Uint8ClampedArray(cells*side*side*4);
  project.grid.forEach((id,i)=>{
    const pixels=tile(id,project.night);
    for(let y=0;y<side;y++){
      const dst=((Math.floor(i/cols)*side+y)*cols+i%cols)*side*4;
      data.set(pixels.subarray(y*side*4,(y+1)*side*4),dst);
    }
  });
  return data;
}

// Only map coordinates change. A trimmed atlas must retain precisely the same
// set of IDs. Check against the actual live placements, not a cached count.
export function canRedraw(current,project){
  if(!current||current.project.night!==project.night||current.project.trim!==project.trim)return false;
  const ids=new Set(project.trim?project.grid:all);
  const old=current.target.layout.placements;
  return ids.size===old.length&&old.every(p=>ids.delete(Number(p.id.slice(1))));
}
