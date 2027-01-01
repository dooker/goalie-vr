// Several shapes in one, so that they are drawn at once. Each may bring a colour of its own ([shape, colour]); it is kept in the points.
import * as T from 'three';
export function cans(list) {
  const pos = [], nor = [], col = [], idx = [], C = new T.Color(); let n = 0, any = false; for (const one of list) { const [g, color] = Array.isArray(one) ? one : [one, null], p = g.attributes.position, m = g.attributes.normal; pos.push(...p.array); nor.push(...m.array); C.set(color ?? 0xffffff); any ||= color != null; for (let i = 0; i < p.count; i++) col.push(C.r, C.g, C.b); for (const i of g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i)) idx.push(i + n); n += p.count; g.dispose(); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); if (any) out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); out.setIndex(idx); return out;
}
