// CPU sampler for trusted migration_json plans bound to the current generation.
// Each row is a sorted list of at most four disjoint RGBA8 spans. A span
// owns bytes or borrows a view, never a pointer to a previous generation.
// Gaps are transparent black. Coordinates and lengths within a row are bytes.
const LIMIT = 4
function check(ok) {
  if (!ok) throw new RangeError("invalid RGBA8 page, plan or upload")
}
function inside(pos, size, end) {
  return Number.isSafeInteger(pos) && pos >= 0 &&
    Number.isSafeInteger(size) && size > 0 && pos + size <= end
}
function pixels(value, length) {
  check(value instanceof Uint8Array && value.length === length)
  return value
}

export function createRowAtlas(width, height, count, initial = new Map()) {
  check(inside(0,width,65536) && inside(0,height,65536) && inside(count,1,65537))
  const stride = width * 4
  const pages = new Array(count)
  // Import once. Copy individual rows so a small view cannot pin a whole
  // retired sheet. Buffer.slice() would alias its caller's mutable memory.
  for (const [page, image] of initial) {
    check(inside(page,1,count))
    pixels(image,stride*height)
    const rows = pages[page] = []
    for (let i = 0; i < image.length; i += stride) {
      rows.push([{at:0, data:new Uint8Array(image.subarray(i,i+stride))}])
    }
  }
  return generation(width,height,pages)
}

function generation(width,height,pages) {
  const stride = width * 4
  // Return an unsigned 0xRRGGBBAA value, never a mutable view.
  function read(page,x,y) {
    check(inside(page,1,pages.length) && inside(x,1,width) && inside(y,1,height))
    for (const {at,data} of pages[page]?.[y] ?? []) {
      const i = x*4-at
      if (i >= 0 && i < data.length) {
        return ((data[i]<<24)|(data[i+1]<<16)|(data[i+2]<<8)|data[i+3]) >>> 0
      }
    }
    return 0
  }
  // Optional explicit readback for verification or a contiguous consumer.
  function materialize(page) {
    check(inside(page,1,pages.length))
    const out = new Uint8Array(stride*height)
    pages[page]?.forEach((row,y) => {
      for (const {at,data} of row) out.set(data,y*stride+at)
    })
    return out
  }

  function apply(plan, upload) {
    check(Array.isArray(plan.pages) && plan.pages.length <= 65536 && Array.isArray(plan.steps))
    const pending = new Map()
    const dest = plan.pages.map(({page,reuse},i) => {
      check(page === i)
      if (reuse === -1) {
        pending.set(page,new Map())
        return []
      }
      check(inside(reuse,1,pages.length))
      return pages[reuse]
    })
    check(String(pending.size*stride*height) === plan.staging_bytes)
    let planned = 0, uploadBytes = 0
    for (const s of plan.steps) {
      const {page,x,y,w,h,sx,sy,source,kind} = s
      const rows = pending.get(page)
      check(rows && inside(x,w,width) && inside(y,h,height))
      if (kind === "copy") {
        check(inside(source,1,pages.length) && inside(sx,w,width) && inside(sy,h,height))
        planned += 4*w*h
      } else {
        check(kind === "upload" && source === -1 && sx === x && sy === y)
        uploadBytes += 4*w*h
      }
      for (let j = 0; j < h; j++) {
        if (!rows.has(y+j)) rows.set(y+j,[])
        rows.get(y+j).push({at:x*4, end:(x+w)*4, source, from:sx*4, row:sy+j})
      }
    }
    check(String(planned) === plan.copy_bytes && String(uploadBytes) === plan.upload_bytes)

    let copyBytes = 0, stagingBytes = 0
    for (const [page,rows] of pending) for (const [y,spans] of rows) {
      const parts = []
      let last = 0, copied = 0
      for (const {at,end,source,from,row} of spans.sort((a,b) => a.at-b.at)) {
        check(at >= last)
        last = end
        if (source === -1) {
          parts.push({at,size:end-at})
          continue
        }
        // Clip both edges, including after several updates. Never expose
        // unrelated pixels in the old row, even when alpha is zero.
        for (const old of pages[source]?.[row] ?? []) {
          const left = Math.max(old.at,from)
          const right = Math.min(old.at+old.data.length,from+end-at)
          if (left >= right) continue
          const data = old.data.subarray(left-old.at,right-old.at)
          parts.push({at:at+left-from,data})
          copied += data.length
        }
      }
      // Bound lookup cost under repeated fragmentation. Write uploads
      // directly to the fallback row, with no intermediate pixel buffer.
      const dense = parts.length > LIMIT ? new Uint8Array(stride) : null
      if (dense) {
        stagingBytes += stride
        copyBytes += copied
      }
      for (const p of parts) {
        const bytes = p.data ?? pixels(upload(page,p.at/4,y,p.size/4),p.size)
        if (dense) dense.set(bytes,p.at)
        else if (!p.data) {
          p.data = new Uint8Array(bytes)
          stagingBytes += p.size
        }
      }
      dest[page][y] = dense ? [{at:0,data:dense}] : parts
    }
    return {next:generation(width,height,dest), copyBytes, uploadBytes, stagingBytes,
      avoidedCopyBytes:planned-copyBytes}
  }
  return {read,materialize,apply}
}
