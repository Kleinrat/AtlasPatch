import assert from 'node:assert/strict';
import {apply} from './receiver.mjs';
import {size,cols,slots,width,height,tile,pageBytes,limit,sha,digest} from './frame.mjs';
import {catalog,materialize} from './png-reader.mjs';
export * from './frame.mjs';

// Retain the old input helper without shipping an uncompressed RGBA archive.
export function load(name, known) {
  const {next} = materialize({items:[]},catalog(name),'cold');
  for (const {key,pixels} of next.items) {
    if (known.has(key)) assert.ok(known.get(key).equals(pixels),'content key conflict');
    else known.set(key,pixels);
  }
  return next.items;
}

export function rebuild(f) {
  const pages = f.ids.map((_,i) => (i + 1) * slots > f.items.length ?
    Buffer.alloc(pageBytes) : Buffer.allocUnsafeSlow(pageBytes));
  for (let i = 0; i < f.items.length; i++) {
    const {page, x, y} = f.layout.placements[i], src = f.items[i].pixels;
    for (let row = 0; row < size; row++)
      src.copy(pages[page], ((y + row)*width+x)*4, row*size*4, (row+1)*size*4);
  }
  return pages;
}

// Read just the upload rectangles, including partial rows split by a step cap.
// The source can be the old producer's full target atlas or a decoded tile grid.
export function pack(f, plan, baked) {
  const out = Buffer.allocUnsafeSlow(Number(plan.upload_bytes));
  let pos = 0;
  for (const s of plan.steps) if (s.kind === 'upload') {
    for (let row = s.y; row < s.y + s.h; ++row) {
      if (baked) {
        const from = (row * width + s.x) * 4;
        pos += baked[s.page].copy(out, pos, from, from + s.w * 4);
      } else {
        let x = s.x;
        while (x < s.x + s.w) {
          const item = s.page * slots + Math.floor(row / size) * cols + Math.floor(x / size);
          const n = Math.min(size - x % size, s.x + s.w - x);
          const start = (row % size * size + x % size) * 4;
          const copied = f.items[item].pixels.copy(out, pos, start, start + n*4);
          assert.equal(copied, n * 4);
          pos += copied;
          x += n;
        }
      }
    }
  }
  assert.equal(pos, out.length);
  return out;
}

export function request(engine, b, a, options = {}) {
  const args = {before:b.layout, after:a.layout, before_ids:b.ids, after_ids:a.ids,
    before_keys:b.keys, target_keys:a.keys, max_step_bytes:limit,
    max_staging_bytes:a.ids.length * pageBytes, ...options};
  return JSON.parse(engine.migration_json(JSON.stringify(args)));
}

// Two in-memory records. The application has a trusted base snapshot and target manifest.
// Never use the incoming plan to choose the verification digest or resource limits.
export function send(engine, b, a, method, override) {
  const full = method === 'full';
  const plan = full ? null : override ?? request(engine,b,a);
  if (plan?.error) throw new Error(plan.error);
  const baked = method === 'reuse' ? null : rebuild(a);
  const payload = full ? baked : pack(a, plan, baked);
  const header = Buffer.from(JSON.stringify({base:b.token, target:a.token, layout:a.layout, ids:a.ids, plan}));
  return {header, payload};
}

export function receive(b, old, a, packet, full = false) {
  const {header,payload} = packet;
  const {base,target,layout,ids,plan} = JSON.parse(header.toString('utf8'));
  assert.equal(base,b.token,'stale generation');
  assert.equal(target,a.token,'stale manifest');
  assert.equal(sha(JSON.stringify([ids,layout,a.keys])),target,'bad slot table');
  const verify = pages => digest(pages) === a.expected;
  if (full) {
    assert.equal(plan,null);
    assert.equal(payload.length,ids.length);
    const pages = payload.map(src => {
      assert.equal(src.length,pageBytes);
      return Buffer.from(src);
    });
    assert.ok(verify(pages));
    const bytes = pages.length * pageBytes;
    return {pages, uploaded:bytes, staged:bytes, copied:0, cross:0, clear:0};
  }
  assert.ok(plan);
  return apply(old,plan,payload,verify,{
    width,height,before_ids:b.ids,after_ids:ids,max_step_bytes:limit,max_staging_bytes:ids.length*pageBytes
  });
}

export function transfer(engine, b, old, a, method) {
  const packet = send(engine,b,a,method);
  const {pages,...r} = receive(b,old,a,packet,method === 'full');
  const wirePixels = method === 'full' ? packet.payload.reduce((n,p) => n+p.length,0) : packet.payload.length;
  assert.equal(wirePixels,r.uploaded);
  const targetBytes = a.ids.length * pageBytes;
  const metrics = {...r, wirePixels, header:packet.header.length, wireTotal:wirePixels+packet.header.length,
    producerAtlas:method === 'reuse' ? 0 : targetBytes, packed:method === 'full' ? 0 : wirePixels,
    receiverWrites:r.copied+r.uploaded+r.clear};
  return {pages,metrics,packet};
}
