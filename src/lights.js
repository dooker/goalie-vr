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
