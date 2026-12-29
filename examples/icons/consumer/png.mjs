// One narrowly bounded fast path for non-interlaced 8-bit indexed PNGs.
// Validate before dispatch. Unsupported legal encodings use the original decoder.
// The package reader also pins the complete input before any cache lookup.
import {inflateSync,crc32} from 'node:zlib';
import codec from '../../../studio/vendor/pngjs.cjs';

const sig=Buffer.from([137,80,78,71,13,10,26,10]);
function check(ok,what) { if(!ok) throw new Error('PNG: '+what); }

function chunks(png,side) {
  check(Buffer.isBuffer(png)&&png.length>=33&&png.subarray(0,8).equals(sig),'signature');
  let at=8, n=0, colors=0, palette, alpha, data, ended=false, fast=true, indexed=false;
  while(at<png.length) {
    check(png.length-at>=12,'truncated chunk');
    const length=png.readUInt32BE(at), start=at+8, end=start+length;
    check(end+4<=png.length,'chunk length');
    const type=png.toString('latin1',at+4,start);
    check(crc32(png.subarray(at+4,end))===png.readUInt32BE(end),'CRC '+type);
    if(n++===0) {
      check(type==='IHDR' && length===13,'IHDR');
      check(png.readUInt32BE(start)===side&&png.readUInt32BE(start+4)===side,'dimensions');
      check(png[start+10]===0&&png[start+11]===0&&png[start+12]<=1,'encoding');
      indexed=png[start+9]===3;
      fast=indexed && png[start+8]===8 && !png[start+12];
    } else if(type==='PLTE') {
      check(!palette && !data && length>=3 && length<=768 && length%3===0,'palette');
      colors=length/3;
      palette=png.subarray(start,end);
    } else if(type==='tRNS') {
      check(!alpha && !data,'transparency order');
      if(indexed) check(palette && length>0 && length<=colors,'palette transparency');
      alpha=png.subarray(start,end);
    } else if(type==='IDAT') {
      if(data) fast=false;
      if(indexed) check(palette,'missing palette');
      data=png.subarray(start,end);
    } else if(type==='IEND') {
      check(length===0 && end+4===png.length && data,'end or trailing bytes');
      ended=true;
    } else {
      check(type!=='IHDR','second IHDR');
      fast=false;
    }
    at=end+4;
  }
  check(ended,'missing IEND');
  return fast?{palette,alpha,data}:null;
}

function expand(info,side,output) {
  const {palette,alpha,data}=info, count=palette.length/3;
  const capacity=(side+1)*side;
  // zlib validates Adler-32. A short or overlong stream must never be retried
  // with a more permissive implementation.
  const inflated=inflateSync(data,{maxOutputLength:capacity,info:true});
  const pixels=inflated.buffer;
  check(pixels.length===capacity && inflated.engine.bytesWritten===data.length,'compressed extent');
  let raw=true;
  for(let offset=0;offset<capacity;offset+=side+1) {
    check(pixels[offset]<=4,'invalid row filter');
    if(pixels[offset]!==0) raw=false;
  }
  if(!raw) return false;
  // Byte views keep the original RGB underneath alpha=0 on either endianness.
  const words=new Uint32Array(count), bytes=new Uint8Array(words.buffer);
  for(let i=0;i<count;i++) {
    bytes[4*i]=palette[3*i];
    bytes[4*i+1]=palette[3*i+1];
    bytes[4*i+2]=palette[3*i+2];
    bytes[4*i+3]=alpha?.[i]??255;
  }
  const out=new Uint32Array(output.buffer,output.byteOffset,side*side);
  let pos=0;
  for(let row=0;row<side;row++) {
    const first=row*(side+1)+1;
    for(let x=first;x<first+side;x++) {
      const index=pixels[x];
      if(index>=count) throw new Error('PNG: palette index');
      out[pos++]=words[index];
    }
  }
  return true;
}

// Writes only into private scratch memory. On error the entire pending generation is discarded.
export function decodeInto(png,side,dst,native=true) {
  check(Number.isInteger(side)&&side>0&&side<=1024 && Buffer.isBuffer(dst) &&
        dst.length===side*side*4,'output extent');
  const info=chunks(png,side);
  if(native && info && dst.byteOffset%4===0 && expand(info,side,dst)) return 'indexed';
  const image=codec.PNG.sync.read(png);
  check(image.width===side && image.height===side && image.data.length===dst.length,'decoded extent');
  dst.set(image.data);
  return 'pngjs';
}
