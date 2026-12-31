// The lights of the reaction trainer: eight discs round the goalie, two draw calls for all of them. react.js says where and when.
import * as T from 'three';
import { SIZE } from './react.js';
const OFF = new T.Color(0x24506e), ON = new T.Color(0xffd447), HIT = new T.Color(0x5fd38a), MISS = new T.Color(0xff6b74), RIM = 0x0b2233;
export function buildLights(scene) {
  let discs = null, rims = null, glow = [], n = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), c = new T.Color();
  function make(count) { // only when it is used for the first time
    discs = new T.InstancedMesh(new T.CircleGeometry(SIZE * 0.62, 28), new T.MeshBasicMaterial({ transparent: true, opacity: 0.9, fog: false }), count); rims = new T.InstancedMesh(new T.RingGeometry(SIZE * 0.66, SIZE * 0.76, 32), new T.MeshBasicMaterial({ color: RIM, fog: false }), count); for (const m of [discs, rims]) { m.frustumCulled = false; scene.add(m); }
  }
  const put = (i, k) => { discs.setMatrixAt(i, M.compose(P.set(places[i].x, places[i].y, places[i].z + 0.006), Q, S.setScalar(k))); }; // a little in front of its ring, or the two would flicker
  let places = [];
  return {
    open(list) { if (!discs) make(list.length); places = list; n = list.length; glow = Array.from({ length: n }, () => ({ k: 0, color: ON })); for (let i = 0; i < n; i++) { put(i, 1); rims.setMatrixAt(i, M.setPosition(places[i].x, places[i].y, places[i].z)); discs.setColorAt(i, OFF); } discs.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = discs.instanceColor.needsUpdate = true; discs.visible = rims.visible = true; },
    // now: the one that is lit, or null; hit: { i, ok } once, when it was touched or went out
    step(dt, now, hit) { if (!discs?.visible) return; if (hit) glow[hit.i] = { k: 1, color: hit.ok ? HIT : MISS }; for (let i = 0; i < n; i++) { const g = glow[i], lit = i === now; g.k = Math.max(0, g.k - dt * 2.5); discs.setColorAt(i, lit ? ON : c.copy(OFF).lerp(g.color, g.k)); put(i, lit ? 1.12 : 1 + 0.25 * g.k); } discs.instanceColor.needsUpdate = discs.instanceMatrix.needsUpdate = true; },
    close() { if (discs) discs.visible = rims.visible = false; },
  };
}
// The glass of "read the shot" (reader.js): a picture of the goal, a dot for each hand, and where the puck really goes. Four draw calls, only there.
export function buildGlass(scene) {
  let G = null; const flat = (g, color, o = 0.9) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, transparent: true, opacity: o, depthTest: false, fog: false, side: T.DoubleSide })); m.renderOrder = 30; m.visible = false; scene.add(m); return m; };
  const make = () => { G = { pane: flat(new T.BufferGeometry(), 0x1d5fb8, 0.3), rim: new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffd447, depthTest: false, fog: false })), dots: [0, 1].map(() => flat(new T.CircleGeometry(0.035, 20), 0xffffff)), ring: flat(new T.RingGeometry(0.075, 0.1, 28), 0x5fd38a) }; G.rim.renderOrder = 31; G.rim.frustumCulled = G.pane.frustumCulled = false; G.rim.visible = false; scene.add(G.rim); };
  return {
    open(m) { if (!G) make(); const p = m.flatMap(q => [q.x, q.y, q.z]); G.pane.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.pane.geometry.setIndex([0, 1, 2, 0, 2, 3]); G.rim.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.pane.visible = G.rim.visible = true; G.ring.visible = false; },
    dots(list, color = 0xffffff) { G?.dots.forEach((d, i) => { const p = list[i]; d.visible = !!p; if (p) { d.position.set(p.x, p.y, p.z + 0.004); d.material.color.setHex(color); } }); },
    answer(p, ok) { if (!G) return; G.ring.visible = true; G.ring.position.set(p.x, p.y, p.z + 0.006); G.ring.material.color.setHex(ok ? 0x5fd38a : 0xff6b74); },
    close() { if (G) [G.pane, G.rim, G.ring, ...G.dots].forEach(o => { o.visible = false; }); },
  };
}
