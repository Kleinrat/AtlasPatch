// Adapter for ordinary immutable frame data (no proxies, accessors or custom serialization).
// The caller retains the public JSON bridge for non-grid layouts and unsupported limits.
import {grid_migration} from './kernel.mjs';
import {request, size, limit, pageBytes} from './grid.mjs';

const positive = n => Number.isInteger(n) && n > 0 && n <= 16384;
function plain(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x) &&
    typeof x.toJSON !== 'function' &&
    (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
}
const listed = (obj,k) => Object.prototype.propertyIsEnumerable.call(obj,k);
function encode(f, cols, slots, cell, codes) {
  const {layout,ids,keys} = f;
  if (!plain(layout) || !plain(keys) || !Array.isArray(ids) || ids.toJSON ||
      layout.pages !== ids.length || ids.length > 65536 || ids.length * slots > 262144 ||
      Object.keys(layout).length !== 4 || !['width','height','pages','placements'].every(k=>listed(layout,k))) return;
  const placements = layout.placements;
  if (!Array.isArray(placements) || placements.toJSON || placements.length > slots * ids.length) return;
  const physical = new Map();
  for (let i=0; i<ids.length; i++) {
    const id=ids[i];
    if (!Number.isInteger(id) || id<0 || id>2147483647 || physical.has(id)) return;
    physical.set(id,i);
  }
  const names = Object.keys(keys);
  if (names.length !== placements.length) return;
  let remaining;
  const table = new Int32Array(slots*ids.length);
  for (let i=0; i<placements.length; i++) {
    const p = placements[i];
    if (!plain(p)) return;
    const fields=Object.keys(p);
    if (fields.length!==6 || fields[0]!=='id' || fields[1]!=='page' || fields[2]!=='x' ||
        fields[3]!=='y' || fields[4]!=='w' || fields[5]!=='h') return;
    const {id,x,y,w,h,page} = p;
    if (w!==cell || h!==cell || !Number.isInteger(page) || page<0 || page>=ids.length ||
        !Number.isInteger(x) || x<0 || x>=layout.width || x%cell ||
        !Number.isInteger(y) || y<0 || y>=layout.height || y%cell ||
        typeof id!=='string' || !id.length || !id.isWellFormed()) return;
    // Match the full set of own names once, even if JS sorted numeric names first.
    if (!remaining && names[i]!==id) remaining=new Set(names.slice(i));
    if (remaining && !remaining.delete(id)) return;
    const index = page*slots + (y/cell)*cols + x/cell;
    const key=keys[id];
    if (table[index] || typeof key!=='string' || !key || !key.isWellFormed()) return;
    let code=codes.get(key);
    if (code===undefined) {
      code=codes.size+1;
      codes.set(key,code);
    }
    table[index]=code;
  }
  return {table,physical};
}

// Return null to let the original planner handle unsupported input and report errors.
// Every call builds its own exact content dictionary. Zero means an unoccupied slot.
export function uniformPlan(b,a,cell,cap,step) {
  const w=b.layout?.width, h=b.layout?.height;
  if (Object.keys(Object.prototype).length || !positive(w) || !positive(h) || !positive(cell) || a.layout?.width!==w ||
      a.layout?.height!==h || w%cell || h%cell || !Number.isInteger(cap) ||
      cap<0 || cap>2147483647 || !Number.isInteger(step) || step<4 || step>2147483647 ||
      a.layout.pages*w*h*4>2147483647) return null;
  const cols=w/cell, slots=cols*(h/cell);
  if (slots>65536) return null;
  const codes=new Map();
  const old=encode(b,cols,slots,cell,codes);
  if (!old) return null;
  const next=encode(a,cols,slots,cell,codes);
  if (!next) return null;
  const n=a.ids.length, prior=new Int32Array(n), reuse=new Int32Array(n);
  for (let i=0;i<n;i++) prior[i]=old.physical.get(a.ids[i])??-1;
  const buf=new Int32Array(3+8*Math.min(65536, Math.max(64,2*a.layout.placements.length)));
  const end=grid_migration(cols,slots,cell,b.ids.length,prior,old.table,next.table,
    new Int32Array(codes.size+1),new Int32Array(slots),new Int32Array(cols),
    new Int32Array(4*slots),reuse,buf,cap,step,true);
  if (end<0) return null;
  const pages=new Array(n),steps=new Array((end-3)/8);
  for (let page=0;page<n;page++) pages[page]={page,reuse:reuse[page]};
  for (let i=3;i<end;i+=8) {
    const source=buf[i];
    steps[(i-3)/8]={kind:source<0?'upload':'copy',source,sx:buf[i+1],sy:buf[i+2],
      page:buf[i+3],x:buf[i+4],y:buf[i+5],w:buf[i+6],h:buf[i+7]};
  }
  return {pages,steps,staging_bytes:String(buf[0]),copy_bytes:String(buf[1]),upload_bytes:String(buf[2])};
}

export function fastRequest(engine,b,a,options) {
  if (options!==undefined) return request(engine,b,a,options);
  return uniformPlan(b,a,size,a.ids.length*pageBytes,limit) ?? request(engine,b,a);
}
