// Paper that falls from the roof, and lies on the ice. One draw call. For the farewell (ceremony.js) and for the cup (chalice.js).
import * as T from 'three';
import { bright } from './clubs.js';
import { css, hex } from './paint.js';
const BITS = 260;
export function buildConfetti(scene) {
  let bits = null, fall = []; const M = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), ONE = new T.Vector3(1, 1, 1);
  return {
    // club: whose colours; at: the middle of where it falls
    begin(club, at = { x: 0, z: -6 }) {
      if (!bits) { bits = new T.InstancedMesh(new T.PlaneGeometry(0.07, 0.045), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), BITS); bits.frustumCulled = false; scene.add(bits); } const a = [css(hex(club.paint[0])), css(hex(club.paint[1])), bright(club.paint), '#ffd447', '#ffffff'].map(c => new T.Color(c));
      fall = Array.from({ length: BITS }, (_, i) => { bits.setColorAt(i, a[i % a.length]); return { x: at.x + (Math.random() - 0.5) * 13, y: 9 + Math.random() * 11, z: at.z + (Math.random() - 0.5) * 11, v: 1.1 + Math.random() * 0.9, w: 2 + Math.random() * 5, p: Math.random() * 7 }; }); bits.count = 0; bits.visible = true; bits.instanceColor.needsUpdate = true;
    },
    step(dt) {
      if (!bits?.visible) return; bits.count = BITS; fall.forEach((b, i) => { b.y -= b.v * dt; b.p += b.w * dt; if (b.y < 0.02) b.y = 0.02; const lies = b.y <= 0.02; bits.setMatrixAt(i, M.compose(V.set(b.x + (lies ? 0 : 0.25 * Math.sin(b.p * 0.5)), b.y, b.z), Q.setFromEuler(lies ? E.set(Math.PI / 2, 0, i) : E.set(b.p, b.p * 0.7, i)), ONE)); }); bits.instanceMatrix.needsUpdate = true;
    },
    end() { if (bits) bits.visible = false; }, get mesh() { return bits; },
  };
}
