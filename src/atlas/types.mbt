///|
#derive(ToJson, @json.FromJson)
pub(all) struct Sprite {
  id : String
  w : Int32
  h : Int32
}

///|
#derive(ToJson, @json.FromJson)
pub(all) struct Placement {
  id : String
  page : Int32
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
#derive(ToJson, @json.FromJson)
pub(all) struct Layout {
  width : Int32
  height : Int32
  pages : Int32
  placements : Array[Placement]
}

///|
priv struct Rect {
  x : Int32
  y : Int32
  w : Int32
  h : Int32
}

///|
fn Placement::rect(self : Placement) -> Rect {
  { x: self.x, y: self.y, w: self.w, h: self.h, }
}

///|
fn Rect::contains(self : Rect, r : Rect) -> Bool {
  self.x <= r.x &&
  self.y <= r.y &&
  r.x + r.w <= self.x + self.w &&
  r.y + r.h <= self.y + self.h
}

///|
fn Rect::intersects(self : Rect, r : Rect) -> Bool {
  self.x < r.x + r.w &&
  r.x < self.x + self.w &&
  self.y < r.y + r.h &&
  r.y < self.y + self.h
}

///|
pub extend Sprite with @json.ToJson::{to_json}

///|
pub extend Sprite with @json.FromJson::{from_json}

///|
pub extend Placement with @json.ToJson::{to_json}

///|
pub extend Placement with @json.FromJson::{from_json}

///|
pub extend Layout with @json.ToJson::{to_json}

///|
pub extend Layout with @json.FromJson::{from_json}
