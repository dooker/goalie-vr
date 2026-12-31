// The marks of the crease routes (routes.js): a ring on the ice for each, and a light over the one you go to. Four draw calls, only while they are there.
import * as T from 'three';
const NEXT = 0xffd447, DONE = 0x5fd38a, LAST = 0x1d8cff, LATER = 0x8fb8d6;
export function buildMarks(scene) {
  let G = null; const flat = (g, c, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, side: T.DoubleSide })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; };
  const make = () => { const ring = new T.RingGeometry(0.2, 0.27, 36).rotateX(-Math.PI / 2); G = { rings: [0, 1, 2].map(() => flat(ring, LATER, 0.9)), light: flat(new T.CylinderGeometry(0.22, 0.26, 1.1, 28, 1, true).translate(0, 0.55, 0), NEXT, 0.22), t: 0 }; };
  return {
    open(list) { G ??= make() ?? G; G.rings.forEach((r, i) => { r.visible = i < list.length; if (list[i]) r.position.set(list[i].x, 0.02 + i * 0.002, list[i].z); }); },
    // on: the one to go to; set: you stand on the last one
    step(dt, list, on, set) { if (!G) return; G.t += dt; const wave = 1 + 0.09 * Math.sin(G.t * 9); list.forEach((p, i) => { const r = G.rings[i]; if (!r) return; const last = i === list.length - 1; r.visible = i >= on || i === on - 1; r.material.color.setHex(i < on || last && set ? DONE : i > on ? LATER : last ? LAST : NEXT); r.material.opacity = i > on ? 0.35 : i < on ? 0.5 : 0.95; r.scale.setScalar(i === on && !(last && set) ? wave : 1); }); const p = list[on]; G.light.visible = !!p && !set; if (p) { G.light.position.set(p.x, 0, p.z); G.light.material.color.setHex(on === list.length - 1 ? LAST : NEXT); } },
    // where you really stood: a red ring beside the right one
    stood(p) { if (!G) return; const r = G.rings[2]; r.visible = !!p; if (p) { r.position.set(p.x, 0.026, p.z); r.material.color.setHex(0xe2595f); r.material.opacity = 0.95; r.scale.setScalar(1); } },
    close() { if (G) [...G.rings, G.light].forEach(o => { o.visible = false; }); },
  };
}
