// What lies on the ice: the halves of a broken stick, and in a fight whole sticks and gloves (match.js, M.bits). One draw call for each kind, and only while there is one.
import * as T from 'three';
const MOST = 14, SHAFT = 0x23282d, TAPE = 0xe9edf0, RED = 0xd8212f, WOOD = 0xe2bd84, NAVY = 0x1a2747, PAINT = 0xf4f7fa;
const box = (w, h, d, x, y, z, color, turn = 0) => [new T.BoxGeometry(w, h, d).rotateY(turn).translate(x, y, z), color];
// Where it broke: a few long splinters. to: which way they point.
const torn = (x, y, wide, to) => [[0, 0, 0.13], [0.35, 0.12, 0.08], [-0.35, -0.1, 0.1]].map(([z, up, long]) => [new T.ConeGeometry(0.007 + wide * 0.12, long, 4).rotateZ(-to * (Math.PI / 2 + up)).translate(x + to * long * 0.45, y, z * wide), WOOD]);
const blade = (x, color) => box(0.3, 0.014, 0.075, x, 0.01, 0.05, color, -0.5), low = color => [box(0.56, 0.02, 0.03, 0, 0.012, 0, SHAFT), blade(0.4, color), ...torn(-0.28, 0.012, 0.03, -1)], whole = color => [box(1.32, 0.02, 0.03, 0, 0.012, 0, SHAFT), box(0.17, 0.024, 0.034, -0.6, 0.012, 0, TAPE), blade(0.78, color)];
const SHAPES = {
  low: low(TAPE), low0: low(RED), stick: whole(TAPE), stick0: whole(RED),
  top: [box(0.72, 0.02, 0.03, 0, 0.012, 0, SHAFT), box(0.17, 0.024, 0.034, -0.3, 0.012, 0, TAPE), ...torn(0.36, 0.012, 0.03, 1)],
  glove: [box(0.13, 0.07, 0.11, 0, 0.04, 0, NAVY), box(0.1, 0.05, 0.1, 0.1, 0.032, 0, NAVY), box(0.05, 0.045, 0.09, 0.03, 0.035, 0.075, NAVY, 0.6), box(0.1, 0.085, 0.13, -0.1, 0.045, 0, PAINT)],
  gtop: [box(0.62, 0.026, 0.032, 0, 0.014, 0, PAINT), box(0.14, 0.03, 0.036, -0.27, 0.014, 0, NAVY), ...torn(0.31, 0.014, 0.032, 1)],
  glow: [box(0.56, 0.026, 0.09, 0, 0.014, 0, PAINT), box(0.2, 0.028, 0.092, 0.05, 0.014, 0, NAVY), box(0.39, 0.026, 0.09, 0.42, 0.014, 0.1, TAPE, -0.5), ...torn(-0.28, 0.014, 0.08, -1)],
};
function melt(list) {
  const pos = [], nor = [], col = [], c = new T.Color(), g = new T.BufferGeometry(); for (const [o, paint] of list) { const n = o.toNonIndexed(); for (const v of n.attributes.position.array) pos.push(v); for (const v of n.attributes.normal.array) nor.push(v); c.set(paint); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b); o.dispose(); n.dispose(); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
export function buildLitter(scene) {
  const wood = new T.MeshLambertMaterial({ vertexColors: true }), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3(), all = {};
  for (const k in SHAPES) { const m = new T.InstancedMesh(melt(SHAPES[k]), wood, MOST); m.count = 0; m.visible = false; m.frustumCulled = false; m.name = 'litter'; scene.add(m); all[k] = m; }
  // list: [{ kind, x, z, yaw, k: 1 and less while somebody picks it up }]
  return { all, show(list = []) { for (const k in all) { const m = all[k]; let n = 0; for (const b of list) if (b.kind === k && n < MOST) m.setMatrixAt(n++, M.compose(at.set(b.x, 0.004, b.z), q.setFromAxisAngle(up, b.yaw), size.setScalar(Math.max(0.01, b.k)))); m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = true; } } };
}
