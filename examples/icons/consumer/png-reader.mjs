import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {size,tile,sha,frame} from './frame.mjs';
import {decodeInto} from './png.mjs';
import codec from '../../../studio/vendor/pngjs.cjs';

// These receipts stand for a manifest obtained separately from the image transport.
// They pin bytes, the ID order and the reference RGBA digest, never a migration plan.
const receipts={
  old:['e51be7fd6cc7fa4a6582a01ea5dd6ab5c021ce6f6367ad9e8b97a70c755096f3',
       'cb540d8c1ea4c02e780435fbb74c4e0866e71f5e897df7b465d67d9263f0492f'],
  new:['3bbb8a1e8c9f820c6047374f4a3318b3324c13bd7d2f51df1cf9c7e0ce6166e3',
       'e07d4a9643e3112ee855354209f697ebf0d24221bd6f370e4bc3a7e800ad3781']
};
const registered=new WeakSet();
const fixture=name=>readFileSync(new URL('../fixtures/'+name,import.meta.url));
function requireValue(ok,message) { if(!ok) throw Error(message); }

export function catalog(name) {
  requireValue(Object.hasOwn(receipts,name),'unknown catalog');
  const [metaHash,packHash]=receipts[name];
  const raw=fixture(name+'.json');
  requireValue(sha(raw)===metaHash,'untrusted inventory');
  const meta=JSON.parse(raw);
  requireValue(meta.size===size && new Set(meta.ids).size===meta.ids.length,'invalid inventory');
  const receipt=Object.freeze({ids:Object.freeze(meta.ids),rgba:meta.rgba_sha256,packHash});
  registered.add(receipt);
  return {receipt,packed:fixture(name+'.pngs')};
}

// No per-image lookup until the complete input has matched its expected receipt.
export function splitRecords(packed,count) {
  const images=new Array(count);
  let offset=0;
  for(let i=0;i<count;i++) {
    requireValue(packed.length-offset>=4,'truncated length');
    const n=packed.readUInt32LE(offset);
    offset+=4;
    requireValue(n>=33 && n<=packed.length-offset,'invalid record size');
    images[i]=packed.subarray(offset,offset+n);
    offset+=n;
  }
  requireValue(offset===packed.length,'trailing data');
  return images;
}

// This call-local index can be built from the retained, verified source generation.
// A missing, stale or damaged optional PNG index falls back to cold decoding.
// A changed source pixel buffer is an error, not a cache miss.
function indexPrevious(before,previous) {
  if(!previous) return null;
  const {receipt:r,packed}=previous;
  if(!registered.has(r) || !Buffer.isBuffer(packed) || packed.buffer instanceof SharedArrayBuffer ||
     sha(packed)!==r.packHash || r.ids.length!==before.items.length)
    return null;
  const images=splitRecords(packed,r.ids.length);
  const hash=createHash('sha256'), index=new Map();
  for(let i=0;i<images.length;i++) {
    const item=before.items[i],png=images[i];
    if(item.id!==r.ids[i]) return null;
    requireValue(item.pixels.length===tile,'bad source extent');
    hash.update(item.pixels);
    index.set(sha(png),{png,pixels:item.pixels});
  }
  requireValue(hash.digest('hex')===r.rgba,'stale source pixels');
  return index;
}

export function materialize(before,target,mode='cold',previous=null) {
  const phases={};
  let last=process.hrtime.bigint();
  function record(name) {
    const now=process.hrtime.bigint();
    phases[name]=Number(now-last);
    last=now;
  }
  requireValue(['legacy','cold','cached'].includes(mode),'unknown mode');
  const {receipt,packed}=target;
  requireValue(registered.has(receipt) && Buffer.isBuffer(packed) &&
    !(packed.buffer instanceof SharedArrayBuffer) && sha(packed)===receipt.packHash,'input digest mismatch');
  const images=splitRecords(packed,receipt.ids.length);
  record('open');
  const index=mode==='cached'?indexPrevious(before,previous):null;
  const counts={indexed:0,pngjs:0,hits:0,fallback:mode==='cached'&&!index};
  record('index');
  const pixels=Buffer.allocUnsafeSlow(images.length*tile);
  for(let i=0;i<images.length;i++) {
    const png=images[i], dst=pixels.subarray(i*tile,(i+1)*tile);
    if(index) {
      const match=index.get(sha(png));
      if(match && match.png.equals(png)) {
        dst.set(match.pixels);
        counts.hits++;
        continue;
      }
    }
    if(mode==='legacy') {
      const image=codec.PNG.sync.read(png);
      requireValue(image.width===size && image.height===size && image.data.length===tile,'bad source PNG');
      dst.set(image.data);
      counts.pngjs++;
    } else counts[decodeInto(png,size,dst)]++;
  }
  record('decode');
  requireValue(sha(pixels)===receipt.rgba,'decoded RGBA digest mismatch');
  const table=new Map(before.items.map(t=>[t.key,t.pixels]));
  const items=receipt.ids.map((id,i)=>{
    const raw=pixels.subarray(i*tile,(i+1)*tile);
    const key=sha(raw);
    if(table.has(key)) requireValue(table.get(key).equals(raw),'content key conflict');
    else table.set(key,raw);
    return {id,key,pixels:raw};
  });
  record('keys');
  const next=frame(items);
  record('manifest');
  return {next,counts,phases};
}
