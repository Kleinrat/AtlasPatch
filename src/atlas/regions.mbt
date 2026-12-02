///|
/// A dirty horizontal span in tile coordinates. The end column is exclusive.
#derive(@json.FromJson)
pub(all) struct TileRun {
  row : Int32
  start : Int32
  end : Int32
}

///|
pub extend TileRun with @json.FromJson::{from_json}

///|
/// Pixel rectangle to copy from the target atlas at the same coordinates.
#derive(ToJson)
pub struct PatchRegion {
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
pub extend PatchRegion with @json.ToJson::{to_json}

///|
/// Combine dirty tiles on one page into non-overlapping pixel rectangles.
/// Supply non-overlapping runs in row then column order; empty rows may be
/// omitted. Adjacent runs in a row are joined. Identical runs in successive
/// rows are extended vertically. Results are clipped to the page, in (y,x)
/// order. Work is proportional to the number of runs, even for sparse pages.
pub fn patch_regions(
  width : Int32,
  height : Int32,
  tile : Int32,
  runs : Array[TileRun],
) -> Result[Array[PatchRegion], String] {
  if width < 1 || width > 16384 || height < 1 || height > 16384 {
    return Err("page dimensions must be in 1..16384")
  }
  if tile < 1 {
    return Err("tile must be positive")
  }
  let cols = 1 + (width - 1) / tile
  let rows = 1 + (height - 1) / tile
  for i, run in runs {
    if run.row < 0 ||
      run.row >= rows ||
      run.start < 0 ||
      run.start >= run.end ||
      run.end > cols {
      return Err("tile run outside the page or empty")
    }
    if i > 0 {
      let previous = runs[i - 1]
      if run.row < previous.row ||
        (run.row == previous.row && run.start < previous.end) {
        return Err("tile runs must be ordered and non-overlapping")
      }
    }
  }
  let regions : Array[PatchRegion] = []
  let latest : Map[Int32, Int32] = Map([])
  let mut i = 0
  while i < runs.length() {
    let first = runs[i]
    let mut end_column = first.end
    i += 1
    while i < runs.length() &&
          runs[i].row == first.row &&
          runs[i].start == end_column {
      end_column = runs[i].end
      i += 1
    }
    let x = first.start * tile
    let y = first.row * tile
    let w = @cmp.minimum(width, end_column * tile) - x
    let bottom = @cmp.minimum(height, (first.row + 1) * tile)
    if latest.get(first.start) is Some(index) {
      let last = regions[index]
      if last.y + last.h == y && last.w == w {
        regions[index] = { ..last, h: bottom - last.y, }
        continue
      }
    }
    latest[first.start] = regions.length()
    regions.push({ x, y, w, h: bottom - y, })
  }
  Ok(regions)
}
