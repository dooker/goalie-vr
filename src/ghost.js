// A see-through goalie who shows where to stand in a drill: on the line from the puck to the middle of the net, a metre out. Only in the headset: there you can move.
// makeGhost is pure (where he is, how well you follow him); buildGhost draws him with the same shapes as your own gear.
import * as T from 'three';
import { buildGear } from './gear.js';
import { buildHead } from './head.js';
import { stickPose, add } from './logic.js';
import { goalieBody } from './body.js';
import { markFor } from './routes.js';
export const GHOST = { near: 0.24, fade: 0.6, top: 3.2, soft: 7, alpha: 0.5 }; // near: this close counts as in his place (metres); fade: from so far away he is fully there; top: how fast he moves (m/s)
// k: how much smaller everything is in a small play area (routes.js)
export function makeGhost(k = 1) {
  const S = { at: null, a: 0, on: false, time: 0, good: 0, in: false };
  // puck: where it is now, while the attackers come, or null: then he fades out. you: { x, z }. Returns 'in' the moment you reach his place.
  S.step = (dt, puck, you) => {
    if (!puck) { S.a = Math.max(0, S.a - dt * 9); S.on = S.a > 0; return null; } const to = markFor(puck, k); if (!S.at || !S.on && S.a === 0) S.at = { ...to };
    const x = to.x - S.at.x, z = to.z - S.at.z, l = Math.hypot(x, z), go = Math.min(l, Math.min(GHOST.top, l * GHOST.soft) * dt); if (l > 1e-4) { S.at.x += x / l * go; S.at.z += z / l * go; }
    const d = Math.hypot(you.x - S.at.x, you.z - S.at.z), want = Math.max(0, Math.min(1, (d - 0.14) / GHOST.fade)) * GHOST.alpha; S.a += (want - S.a) * (1 - Math.exp(-dt * 10)); S.on = true; S.time += dt; const was = S.in; S.in = d < (was ? GHOST.near * 1.3 : GHOST.near); if (S.in) S.good += dt; return S.in && !was ? 'in' : null;
  };
  S.share = () => (S.time > 0.4 ? Math.round(100 * S.good / S.time) : null); S.fresh = () => { S.time = S.good = 0; S.in = false; }; return S;
}
export const ghostWord = p => (p == null ? '' : p >= 75 ? `With the ghost ${p}%: perfect` : p >= 45 ? `With the ghost ${p}%` : `With the ghost only ${p}%`);
export function buildGhost(scene, FACE) {
  let made = null; const Q = new T.Quaternion(), turn = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), V = new T.Vector3();
  function make() {
    const g = new T.Group(); g.visible = false; scene.add(g); const gear = buildGear(g), head = buildHead(g, true), m = new T.MeshLambertMaterial({ color: 0x8fdcff, emissive: 0x1f6f9f, transparent: true, opacity: 0, fog: false }), edge = { value: 1 };
    m.onBeforeCompile = s => { s.uniforms.edge = edge; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float edge; void main() {').replace('#include <opaque_fragment>', 'float rim2 = 1.0 - abs(dot(normalize(vViewPosition), normal)); diffuseColor.a *= 0.55 + 1.1 * rim2 * rim2; outgoingLight += vec3(0.25, 0.5, 0.6) * rim2 * rim2;\n#include <opaque_fragment>'); };
    gear.bodied = true; gear.show(true); head.show(true); g.traverse(o => { if (!o.isMesh) return; if (o.material.transparent && !o.material.alphaTest) { o.visible = false; o.userData.off = true; return; } o.material = m; o.renderOrder = 3; if (o.isInstancedMesh) o.instanceColor = null; }); return { g, gear, head, m };
  }
  return {
    get group() { return made?.g ?? null; }, warm() { made ??= make(); }, hide() { if (made) made.g.visible = false; },
    // S: makeGhost; tall: how high your eyes are when you stand; left: the catcher on the left hand; puck: what he looks at
    put(S, tall, left, puck) {
      if (!S.on || S.a < 0.01) return this.hide(); made ??= make(); const { g, gear, head, m } = made, s = left ? -1 : 1, yaw = Math.atan2(puck.x - S.at.x, S.at.z - puck.z), eyes = { x: S.at.x, y: tall * 0.87, z: S.at.z }; g.visible = true; m.opacity = S.a; gear.hands(left); gear.squeeze(0);
      turn.setFromAxisAngle(UP, -yaw); const at = (x, y, z) => { V.set(x, 0, z).applyQuaternion(turn); return { x: eyes.x + V.x, y, z: eyes.z + V.z }; };
      for (const [o, f, p] of [[gear.glove, FACE.glove, at(s * 0.4, tall * 0.56, -0.3)], [gear.blocker, FACE.blocker, at(-s * 0.4, tall * 0.5, -0.28)]]) { o.position.copy(p); o.quaternion.copy(f[o.scale.x]).premultiply(turn); }
      const st = stickPose(gear.blocker.position, gear.blocker.quaternion, gear.blocker.scale.x); gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q); const up = (o, y) => { const v = new T.Vector3(0, y, 0).applyQuaternion(o.quaternion).add(o.position); return { x: v.x, y: v.y, z: v.z }; }, hand = [gear.glove, gear.blocker].map(o => { const w = up(o, 0.12); return { ...w, arm: add(up(o, 1.12), w, -1) }; });
      const b = goalieBody(eyes, tall, 0, left ? hand : hand.reverse(), yaw, { x: Math.sin(yaw) * 0.1, z: -Math.cos(yaw) * 0.1 }); b.shapes.filter(q => q.name.endsWith('pad')).forEach((q, i) => { gear.pads[i].position.copy(q.c); gear.pads[i].quaternion.copy(q.q); }); gear.body(b); head.put(V.set(eyes.x, eyes.y, eyes.z), Q.setFromAxisAngle(UP, -yaw), b.neck, b.q);
    },
  };
}
