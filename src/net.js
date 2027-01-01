// The net: red pipes, white padding at the bottom of the back, and a mesh of cords that hangs a little. One draw call for the frame, one for the cords.
import * as T from 'three';
import { GOAL_Z, NET_W, NET_H } from './logic.js';

const R = 0.03, W = NET_W / 2 + R, DEEP = 0.95, ROOF = 0.5; // the roof is shorter than the floor
function pipes(list) { // each: [points, thickness, colour], round, in one mesh
  const pos = [], nor = [], col = [], idx = [], c = new T.Color(); for (const [pts, r, color] of list) { const curve = pts.length > 2 ? new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal') : new T.LineCurve3(...pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(curve, pts.length > 2 ? 28 : 1, r, 10), at = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); c.set(color); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); for (const i of g.index.array) idx.push(at + i); g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// The back runs round in a bow. k: 0 at the left post, 1 at the right one; deep: how far back it goes there.
const bow = (k, deep) => { const x = 2 * k - 1, s = Math.sign(x) * (1 - (1 - Math.abs(x)) ** 2.2), a = Math.min(1, (1 - Math.abs(x)) / 0.32); return [s * (W + 0.1 * Math.sin(Math.min(1, a) * Math.PI / 2) * (deep / DEEP)), deep * Math.sin(a * Math.PI / 2)]; };
function cords() { // back and sides: from the bow on the ice up to the one under the roof; then the roof
  const n = 24, m = 5, pos = [], uv = [], idx = [], grid = (f, cols, rows) => { const at = pos.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const [x, y, z, u, v] = f(i / cols, j / rows); pos.push(x, y, z); uv.push(u, v); if (i && j) { const a = at + j * (cols + 1) + i; idx.push(a - cols - 2, a - cols - 1, a, a - cols - 2, a, a - 1); } } };
  grid((k, h) => { const [x0, z0] = bow(k, DEEP), [x1, z1] = bow(k, ROOF), sag = 0.05 * Math.sin(h * Math.PI) * Math.min(1, z0 * 2); return [x0 + (x1 - x0) * h, 0.02 + (NET_H + R - 0.02) * h, GOAL_Z + z0 + (z1 - z0) * h + sag, k * 3.5, h * 1.3]; }, n, m);
  grid((k, h) => { const [x, z] = bow(k, ROOF); return [x, NET_H + R - 0.045 * Math.sin(h * Math.PI) * Math.sin(k * Math.PI), GOAL_Z + z * h, x * 1.1, z * h * 1.1]; }, n, 2);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function twine() { // eight meshes to a picture, each a diamond with knots; a little shade under every cord
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), s = 512 / 10; g.lineCap = 'round';
  for (const [w, color, off] of [[11, 'rgba(70,92,108,.5)', 2.5], [8, '#ffffff', 0]]) { g.strokeStyle = g.fillStyle = color; g.lineWidth = w; for (let i = -10; i <= 20; i++) { g.beginPath(); g.moveTo(i * s, off); g.lineTo(i * s + 512, 512 + off); g.moveTo(i * s, 512 + off); g.lineTo(i * s + 512, off); g.stroke(); } for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) { g.beginPath(); g.arc((x + (y % 2) / 2) * s, y * s / 2 * 2 / 2 + off, w * 0.8, 0, 7); g.fill(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
export function addNet(scene, sunk) {
  const y = NET_H + R, RED = 0xd8212f, low = Array.from({ length: 15 }, (_, i) => { const [x, z] = bow(i / 14, DEEP); return [x, 0.03, GOAL_Z + z]; }), high = Array.from({ length: 15 }, (_, i) => { const [x, z] = bow(i / 14, ROOF); return [x, y, GOAL_Z + z]; });
  const g = pipes([[[[-W, 0, GOAL_Z], [-W, y, GOAL_Z]], R, RED], [[[W, 0, GOAL_Z], [W, y, GOAL_Z]], R, RED], [[[-W - R, y, GOAL_Z], [W + R, y, GOAL_Z]], R, RED], [high, 0.02, RED], [low, 0.045, 0xf3f6f8], [[[0, 0.03, GOAL_Z + DEEP], [0, y, GOAL_Z + ROOF]], 0.018, RED], [[[0, 0.03, GOAL_Z + 0.35], [0, 0.03, GOAL_Z + DEEP]], 0.02, 0xf3f6f8]]);
  const frame = new T.Mesh(g, new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x555555 })), web = new T.Mesh(cords(), new T.MeshBasicMaterial({ map: twine(), transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: 0.03 })), low2 = new T.Mesh(g, sunk(new T.MeshLambertMaterial({ vertexColors: true }))); low2.scale.y = -1; low2.position.y = -0.001; web.renderOrder = 1; scene.add(frame, web, low2); return [frame, web, low2];
}
