// The water bottle on the net, the drops when you drink, and the scratches your blade leaves in the crease (rituals.js). Three things to draw, two of them only when there is something to see.
import * as T from 'three';
import { BOTTLE } from './rituals.js';
const MARKS = 90, DROPS = 26;
function shape(color) {
  const pos = [], nor = [], col = [], c = new T.Color(), add = (g, paint) => { const n = g.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); c.set(paint); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b); };
  add(new T.CylinderGeometry(0.036, 0.038, 0.16, 16).translate(0, 0.08, 0), color); add(new T.CylinderGeometry(0.0375, 0.0375, 0.04, 16).translate(0, 0.075, 0), 0xf6f8fa); add(new T.CylinderGeometry(0.016, 0.036, 0.035, 16).translate(0, 0.178, 0), 0xd8212f); add(new T.CylinderGeometry(0.007, 0.01, 0.045, 10).translate(0, 0.216, 0), 0xf6f8fa);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
export function buildBottle(scene) {
  const flask = new T.Mesh(shape(0xb4e02c), new T.MeshLambertMaterial({ vertexColors: true })), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), drops = [];
  const marks = new T.InstancedMesh(new T.PlaneGeometry(0.035, 0.2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), MARKS), wet = new T.InstancedMesh(new T.SphereGeometry(0.011, 6, 5), new T.MeshBasicMaterial({ color: 0xd4f1ff }), DROPS); let n = 0;
  marks.count = 0; wet.count = 0; marks.frustumCulled = wet.frustumCulled = false; marks.renderOrder = -1; flask.visible = marks.visible = wet.visible = false; scene.add(flask, marks, wet);
  return {
    flask, get marked() { return marks.count; },
    open() { n = 0; marks.count = 0; drops.length = 0; flask.visible = true; },
    close() { flask.visible = marks.visible = wet.visible = false; marks.count = 0; drops.length = 0; },
    mark({ x, z, yaw }) { const i = n++ % MARKS; marks.setMatrixAt(i, M.compose(V.set(x + (Math.random() - 0.5) * 0.06, 0.006 + i * 0.00002, z), Q.setFromEuler(E.set(0, yaw + (Math.random() - 0.5) * 0.3, 0)), S.set(0.5 + Math.random(), 1, 0.7 + Math.random() * 0.8))); marks.count = Math.min(MARKS, n); marks.instanceMatrix.needsUpdate = true; marks.visible = true; },
    // from the bottle to the mouth, and a few of them beside it
    squirt(from, to) { for (let i = 0; i < 9 && drops.length < DROPS; i++) { const t = 0.16 + Math.random() * 0.08, w = 0.05; drops.push({ x: from.x, y: from.y, z: from.z, vx: (to.x - from.x) / t + (Math.random() - 0.5) * w * 9, vy: (to.y - from.y) / t + 4.9 * t + (Math.random() - 0.5) * 0.5, vz: (to.z - from.z) / t + (Math.random() - 0.5) * w * 9, t: -i * 0.02 }); } },
    step(dt, B, shown) {
      flask.visible = shown; if (shown) { flask.position.set(B.x, B.y, B.z); flask.rotation.set(B.tilt * (B.at === 'hand' ? 1.9 : 1), 0, 0); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if ((d.t += dt) < 0) continue; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0.01 || d.t > 0.7) drops.splice(i, 1); }
      wet.count = drops.length; wet.visible = drops.length > 0; if (wet.visible) { drops.forEach((d, i) => wet.setMatrixAt(i, M.compose(V.set(d.x, d.y, d.z), Q.identity(), S.setScalar(1)))); wet.instanceMatrix.needsUpdate = true; }
    },
    top: B => ({ x: B.x, y: B.y + BOTTLE.high, z: B.z }),
  };
}
