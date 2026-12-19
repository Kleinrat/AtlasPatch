// Turn a host's changed cell IDs (inserted, overwritten or cleared) into
// sorted TileRun spans. Row zero of this CoreText grid is at the bottom.
// The input must include every modified cell. No RGBA buffers are read.
export function glyphRuns(indices,{pageSide,columns,cellSide},tile){
  if(!Array.isArray(indices))throw new TypeError("Expected an array of changed cells");
  if(![pageSide,columns,cellSide,tile].every(x=>Number.isSafeInteger(x)&&x>0)||
      pageSide>16384||columns*cellSide>pageSide||cellSide%tile||pageSide%tile){
    throw new RangeError("The glyph grid must fit and align to tiles");
  }
  const capacity=columns*Math.floor(pageSide/cellSide);
  const sorted=[...new Set(indices)];
  for(const i of sorted){
    if(!Number.isSafeInteger(i)||i<0||i>=capacity)throw new RangeError("Invalid glyph cell");
  }
  // Coalesce horizontal neighbors before expanding a cell row to tile rows.
  sorted.sort((a,b)=>b-a);
  const runs=[],span=cellSide/tile;
  for(let i=0;i<sorted.length;){
    const row=Math.floor(sorted[i]/columns);
    const first=pageSide/tile-(row+1)*span;
    const ranges=[];
    while(i<sorted.length&&Math.floor(sorted[i]/columns)===row){
      const start=(sorted[i++]%columns)*span,prev=ranges.at(-1);
      if(prev?.start===start+span)prev.start=start;
      else ranges.push({start,end:start+span});
    }
    ranges.reverse();
    for(let y=first;y<first+span;y++){
      for(const range of ranges)runs.push({row:y,...range});
    }
  }
  return runs;
}
