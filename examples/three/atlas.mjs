// Share WebGL 2 textures with a Three.js WebGLRenderer. AtlasPatch owns the
// handles. One ExternalTexture per requested ID carries the sprite's UV range.
import { ExternalTexture } from "three";
import { migrationBank } from "../webgl/migration.mjs";

export function createThreeAtlas(renderer, core) {
  const gl = renderer.getContext();
  const bank = migrationBank(gl, core);
  const views = new Map();
  let positions = new Map();

  function bind(view, rect) {
    const { width, height } = bank.current.layout;
    view.sourceTexture = bank.texture(rect.page);
    // PlaneGeometry's top edge has v=1. Raw RGBA row 0 is at v=0.
    view.offset.set(rect.x / width, (rect.y + rect.h) / height);
    view.repeat.set(rect.w / width, -rect.h / height);
    view.updateMatrix();
  }

  function commit() {
    positions = new Map(bank.current.layout.placements.map(p => [p.id, p]));
    for (const [id, view] of views) {
      if (positions.has(id)) {
        bind(view, positions.get(id));
      } else {
        views.delete(id);
        view.sourceTexture = null;
        view.dispose();
      }
    }
  }

  // Advance between renderer.render calls. The bank keeps its own bindings
  // scoped, so an in-progress update never invalidates the current material.
  function wrap(tx) {
    return {
      stagingBytes: tx.stagingBytes,
      cancel: tx.cancel,
      advance() {
        const result = tx.advance();
        if (result.done) commit();
        return result;
      },
    };
  }

  return {
    async begin(target, options) { return wrap(await bank.begin(target, options)); },
    get current() { return bank.current; },
    texture(id) {
      if (bank.unavailable || !positions.has(id)) return null;
      if (!views.has(id)) {
        const view = new ExternalTexture();
        bind(view, positions.get(id));
        views.set(id, view);
      }
      return views.get(id);
    },
    contextLost() {
      bank.contextLost();
      for (const view of views.values()) view.sourceTexture = null;
    },
    async restore(options) { return wrap(await bank.restore(options)); },
    dispose() {
      bank.dispose();
      for (const view of views.values()) {
        view.sourceTexture = null;
        view.dispose();
      }
      views.clear();
      positions.clear();
    },
  };
}
