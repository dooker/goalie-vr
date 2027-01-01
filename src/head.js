// The goalie's head as others see it: face, helmet with its cage, and the neck down to the jersey. Only for the picture of a replay: in the
// game itself you would look into it. The origin is between the eyes, -z is ahead, metres.
import * as T from 'three';
import { tints } from './paint.js';
import { paintMask } from './masks.js';
import { HAIR } from './oldtime.js';
const SKIN = 0xe3b08c, STEEL = 0xb9c4cb, DARK = 0x20262c, CAGE = { black: 0x15191d, gold: 0xe2ad28 };
const HEAD = { c: [0, -0.03, 0.082], r: [0.122, 0.158, 0.15] }; // the helmet is an egg: its middle and how far it reaches each way
const egg = (d, k = 1) => new T.Vector3(...HEAD.c.map((c, i) => c + d.getComponent(i) * HEAD.r[i] * k));
// The opening for the face: a point on its edge, a going round from the right side over the top.
const rim = a => { const x = Math.sin(0.92) * Math.cos(a), y = Math.sin(a) * (Math.sin(a) > 0 ? 0.52 : 0.68) - 0.04; return new T.Vector3(x, y, -Math.sqrt(Math.max(0.05, 1 - x * x - y * y))).normalize(); };
function shell() { // from the edge of the opening back round the head
  const N = 48, M = 18, pos = [], uv = [], idx = [], back = new T.Vector3(0, 0.12, 1).normalize(), d = new T.Vector3();
  for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
    const from = rim(j / N * Math.PI * 2), all = from.angleTo(back), k = i / M; d.copy(from).multiplyScalar(Math.sin((1 - k) * all)).addScaledVector(back, Math.sin(k * all)).normalize();
    const p = egg(d, 1 + 0.05 * Math.max(0, -d.y - 0.45) - 0.03 * Math.max(0, d.y - 0.8)); pos.push(p.x, p.y, p.z); uv.push(j / N, k);
    if (i < M && j < N) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Many small shapes made one, with their colours in it: one thing to draw instead of thirty.
function melt(group, steel) { // steel: this material's places are kept, so that the cage can get another colour
  const pos = [], nor = [], col = [], cage = [], v = new T.Vector3(), N = new T.Matrix3(); group.updateMatrixWorld(true);
  for (const o of group.children) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color; N.getNormalMatrix(o.matrix); for (let i = 0; i < p.count; i++) { if (o.material === steel) cage.push(col.length / 3); v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } }
  const g = new T.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.userData.cage = cage; return g;
}
export function buildHead(scene, empty = false, fine = 1) { // empty: only the mask, with nobody in it; fine: how much sharper its picture is
  const head = new T.Group(), parts = new T.Group(), M = (color, o) => new T.MeshLambertMaterial({ color, ...o }), skin = M(SKIN), dark = M(DARK), steel = M(STEEL), white = M(0xffffff), c = document.createElement('canvas'); c.width = 512 * fine; c.height = 256 * fine;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); parts.add(o); return o; };
  const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = add(new T.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const shellMesh = new T.Mesh(shell(), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); head.add(shellMesh); if (fine > 1) tex.anisotropy = 4;
  if (!empty) { ball(1, skin, HEAD.c[0], HEAD.c[1] - 0.004, HEAD.c[2], HEAD.r[0] * 0.86, HEAD.r[1] * 0.9, HEAD.r[2] * 0.86);
  ball(0.017, skin, 0, -0.03, -0.052, 0.9, 1.5, 1.1); ball(0.03, dark, 0, -0.082, -0.028, 1, 0.22, 0.5); // nose, mouth
  for (const s of [-1, 1]) { ball(0.017, white, s * 0.038, 0.004, -0.032, 1.15, 0.8, 0.7); ball(0.0085, dark, s * 0.037, 0.003, -0.043); const b = ball(0.024, dark, s * 0.04, 0.03, -0.037, 1.1, 0.26, 0.5); b.rotation.z = s * 0.3; } }
  // the cage, a little in front of the face
  const wire = (pts, r, closed = false) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), closed ? 48 : 16, r, 5, closed), steel), out = (x, y) => egg(new T.Vector3(x, y, -Math.sqrt(Math.max(0.02, 1 - x * x - y * y))), 1.1);
  wire(Array.from({ length: 32 }, (_, i) => egg(rim(i / 32 * Math.PI * 2), 1.02)), 0.0062, true);
  const side = y => { for (let a = 0; a < 200; a++) { const p = rim(y > -0.04 ? a / 200 * Math.PI / 2 : -a / 200 * Math.PI / 2); if (Math.abs(p.y - y) < 0.006) return p.x; } return 0.6; };
  for (const y of [-0.5, -0.3, -0.12, 0.13, 0.3]) { const x = side(y); wire([-1, -0.6, 0, 0.6, 1].map(k => out(x * k, y)), 0.0034); } // the widest gap is for the eyes
  for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) wire([-0.6, -0.3, -0.12].map(y => out(x * (1 - 0.25 * Math.max(0, -y - 0.12)), y)), 0.0034); for (const x of [-0.22, 0.22]) wire([0.13, 0.3, 0.42].map(y => out(x, y)), 0.0034);
  if (fine === 1) add(new T.CylinderGeometry(0.1, 0.075, 0.07, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76), M(0xf1f4f7, { side: T.DoubleSide }), 0, -0.205, 0.055); // the guard that hangs in front of the throat
  const rest = new T.Mesh(melt(parts, steel), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); head.add(rest); let caged = null;
  const cage = id => { if (id === caged) return; caged = id; const a = rest.geometry.attributes.color, k = new T.Color(CAGE[id] ?? STEEL); for (const i of rest.geometry.userData.cage) a.setXYZ(i, k.r, k.g, k.b); a.needsUpdate = true; };
  // The old days (oldtime.js): a mask of plaster and cloth right on the face, held by straps, with the hair behind it. Made when it is first worn.
  let old = null; const makeOld = () => {
    const bits = new T.Group(), bit = (geo, color, p, s, tilt = 0) => { const o = new T.Mesh(geo, M(color)); o.position.set(...p); o.scale.set(...s); o.rotation.x = tilt; bits.add(o); }, [cx, cy, cz] = HEAD.c, [a, b, d] = HEAD.r, hair = HAIR[0];
    bit(new T.SphereGeometry(1, 20, 14), SKIN, [cx, cy, cz], [a * 0.88, b * 0.92, d * 0.88]); bit(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, [cx, cy + 0.006, cz + 0.008], [a * 0.99, b, d * 0.96], 0.62); bit(new T.SphereGeometry(1, 16, 10), hair, [cx, cy - 0.055, cz + 0.07], [a * 0.8, b * 0.52, d * 0.48]); for (const s of [-1, 1]) bit(new T.SphereGeometry(1, 10, 8), SKIN, [s * a * 0.9, cy - 0.005, cz + 0.005], [0.012, 0.03, 0.02]);
    const strap = (e, lift) => bit(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => { const q = 0.95 + i / 14 * (2 * Math.PI - 1.9); return egg(new T.Vector3(Math.sin(q) * Math.cos(e), Math.sin(e) + lift * Math.sin((q - 0.95) / 2), -Math.cos(q) * Math.cos(e)), 1.03); })), 28, 0.0055, 5), 0x1b1713, [0, 0, 0], [1, 1, 1]); strap(0.42, 0.1); strap(-0.28, 0);
    const pos = [], uv = [], idx = [], N = 32, R = 12; for (let i = 0; i <= R; i++) for (let j = 0; j <= N; j++) { const r = i / R, q = j / N * Math.PI * 2, u = r * Math.cos(q), v = r * Math.sin(q), az = u * 1.15, el = v * 0.82 - 0.1, n = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)), p = egg(n, 1.035 + 0.11 * Math.exp(-((n.x / 0.15) ** 2) - ((n.y + 0.05) / 0.24) ** 2) + 0.03 * Math.exp(-(((n.y - 0.4) / 0.1) ** 2)) - 0.035 * Math.exp(-(((Math.abs(n.x) - 0.33) / 0.13) ** 2) - ((n.y - 0.21) / 0.1) ** 2)); pos.push(p.x, p.y, p.z); uv.push(0.5 + u / 2, 0.5 + v / 2); if (i < R && j < N) { const s = i * (N + 1) + j, t = s + N + 1; idx.push(s, s + 1, t, s + 1, t + 1, t); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const map = new T.CanvasTexture(c2); map.colorSpace = T.SRGBColorSpace;
    old = new T.Group(); old.add(new T.Mesh(melt(bits), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })), new T.Mesh(g, new T.MeshLambertMaterial({ map, side: T.DoubleSide }))); old.userData = { g: c2.getContext('2d'), map }; head.add(old);
  };
  const paintOld = color => { const { g, map } = old.userData, W = 256, hole = (x, y, a, b) => { g.beginPath(); g.ellipse(x * W, y * W, a * W, b * W, 0, 0, 7); g.fill(); }; const s = g.createRadialGradient(W * 0.5, W * 0.42, 10, W * 0.5, W * 0.5, W * 0.52); s.addColorStop(0, '#f3ead2'); s.addColorStop(0.75, '#e2d4b2'); s.addColorStop(1, '#9c8558'); g.fillStyle = s; g.fillRect(0, 0, W, W);
    g.fillStyle = '#' + color.toString(16).padStart(6, '0'); for (const x of [-0.065, 0.035]) g.fillRect((0.5 + x) * W, 0, 0.03 * W, 0.19 * W); g.fillStyle = '#1c140d'; for (const k of [-1, 1]) { hole(0.5 + k * 0.143, 0.3, 0.085, 0.05); hole(0.5 + k * 0.025, 0.5, 0.011, 0.02); for (const [x, y] of [[0.3, 0.44], [0.33, 0.53], [0.29, 0.61], [0.1, 0.77], [0.2, 0.73]]) hole(0.5 + k * x, y, 0.012, 0.012); } hole(0.5, 0.65, 0.085, 0.018);
    for (const k of [-1, 1]) { g.fillStyle = '#efe9e0'; hole(0.5 + k * 0.143, 0.303, 0.045, 0.027); g.fillStyle = '#2a3c4a'; hole(0.5 + k * 0.143, 0.303, 0.02, 0.024); } map.needsUpdate = true; };
  const neck = new T.Mesh(new T.CylinderGeometry(0.07, 0.088, 1, 16), skin), collar = new T.Mesh(new T.CylinderGeometry(0.09, 0.15, 0.09, 20), M(DARK)), way = new T.Vector3(), UP = new T.Vector3(0, 1, 0), top = new T.Vector3(); scene.add(head, neck, collar);
  const show = v => { head.visible = neck.visible = collar.visible = v; }; show(false);
  return {
    head, show, c, tex, g: c.getContext('2d'), shell: shellMesh,
    wear(gear, mask = 'usual', aged = false) { if (aged && !old) makeOld(); if (old) old.visible = aged; shellMesh.visible = rest.visible = !aged; if (aged) paintOld(tints('jersey', gear.jersey)[0]); const t = tints('jersey', gear.jersey), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); paintMask(g, c.width, c.height, mask, t[0], t[1]); tex.needsUpdate = true; collar.material.color.set(t[4]); cage(gear.cage); }, cage,
    // p, q: where the eyes are and look; to: the top of the chest (goalieBody's neck), turn: how the chest is turned
    put(p, q, to, turn) {
      head.position.copy(p); head.quaternion.copy(q); top.set(0, -0.1, 0.095).applyQuaternion(head.quaternion).add(head.position); way.copy(top).sub(to); const l = way.length() + 0.05;
      neck.quaternion.setFromUnitVectors(UP, way.normalize()); neck.scale.y = l; neck.position.copy(to).addScaledVector(way, l / 2 - 0.05); collar.quaternion.copy(turn); collar.position.copy(to).addScaledVector(UP, 0.01);
    },
  };
}
