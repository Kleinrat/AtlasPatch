// All input images are decoded RGBA8, with no premultiplication or row padding.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const size = 72, cols = 8, slots = cols * cols, width = size * cols, height = width;
export const tile = size * size * 4, pageBytes = tile * slots, limit = 262144;
export const sha = data => createHash('sha256').update(data).digest('hex');
export const digest = pages => {
  const h = createHash('sha256');
  for (const page of pages) h.update(page);
  return h.digest('hex');
};

// Fix the slot order in the manifest so a first install and an upgrade agree.
// A manifest can also preserve the previous order by appending new IDs.
export function frame(items) {
  const pages = Math.ceil(items.length / slots);
  const ids = Array.from({length:pages}, (_,i) => 100 + i);
  const placements = items.map(({id}, i) => ({
    id, page:Math.floor(i / slots), x:i % cols * size,
    y:Math.floor(i / cols) % cols * size, w:size, h:size
  }));
  const layout = {width, height, pages, placements};
  const keys = Object.fromEntries(items.map(({id, key}) => [id,key]));
  assert.equal(Object.keys(keys).length, items.length);
  const token = sha(JSON.stringify([ids,layout,keys]));
  // Independent compact reference image, streamed one scanline at a time.
  const h = createHash('sha256'), line = Buffer.alloc(width * 4);
  for (let i = 0; i < pages * slots; i += cols) {
    for (let y = 0; y < size; y++) {
      line.fill(0);
      for (let col = 0; col < cols && i + col < items.length; col++)
        items[i+col].pixels.copy(line, col*size*4, y*size*4, (y+1)*size*4);
      h.update(line);
    }
  }
  return {items, layout, ids, keys, token, expected:h.digest('hex')};
}
