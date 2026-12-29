// The goalie's own gear: catcher, blocker, stick and leg pads.
// Catcher and blocker are modelled in WebXR's grip space, so they sit on the hand
// that holds the controller: -y is where the fingers point, +y the wrist, -z the
// thumb side. The catcher is drawn for a left hand (palm towards +x), the blocker
// for a right hand (back of the hand towards +x); the other hand gets the mirror image.
import * as T from 'three';
import { PAD, STICK, onShaft } from './logic.js';
import { TORSO } from './body.js';
import { plain, hex, css, ink } from './paint.js';

const TAN = 0xb98350, DARK = 0x241a14;
// The colours you choose (paint.js): main, second and third. The models are drawn with these words, and `wear` fills in the colours.
const WHITE = 'a', RED = 'b', NAVY = 'c', SLOT = { a: 0, b: 1, c: 2 };
// where the puck is stopped, in the same space (used by the save check)
export const POCKET = { x: 0.065, y: -0.085, z: -0.055, r: 0.165 };
export const CUFF = { x: -0.005, y: 0.105, z: 0, h: { x: 0.05, y: 0.075, z: 0.09 } };
export const BOARD = { x: 0.075, y: 0.045, z: 0, h: { x: 0.03, y: 0.19, z: 0.103 } };

/* ---------- small modelling kit: everything ends up in one coloured mesh ---------- */
function kit() {
  const pos = [], nor = [], col = [], idx = [], slot = [], c = new T.Color(), dye = color => { slot.push(SLOT[color] ?? -1); c.set(typeof color === 'string' ? 0xffffff : color); };
  const api = {
    // grid of points; f(i, j) -> [x, y, z]; color(i, j) -> hex
    sheet(ni, nj, f, color, wrap = false) {
      const o = pos.length / 3, at = (i, j) => f(Math.min(ni, Math.max(0, i)), wrap ? (j + nj) % nj : Math.min(nj, Math.max(0, j)));
      const a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
      for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) {
        const p = f(i, wrap ? j % nj : j); pos.push(...p);
        a.fromArray(at(i + 1, j)).sub(b.fromArray(at(i - 1, j))); n.fromArray(at(i, j + 1)).sub(b.fromArray(at(i, j - 1))); n.cross(a).normalize().negate(); if (!(n.lengthSq() > 0.5)) n.set(0, 1, 0);
        nor.push(n.x, n.y, n.z); dye(typeof color === 'function' ? color(i, j) : color); col.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { const p = o + i * (nj + 1) + j, q = p + nj + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    },
    // rounded box (e: 2 = ball, bigger = boxier), turned by `rot` (Euler angles)
    blob(c0, h, color, { e = 3, rot = [0, 0, 0], ni = 12, nj = 18 } = {}) {
      const q = new T.Quaternion().setFromEuler(new T.Euler(...rot)), v = new T.Vector3(), sp = (x, p) => Math.sign(x) * Math.abs(x) ** p, k = 2 / e;
      api.sheet(ni, nj, (i, j) => {
        const a = (i / ni - 0.5) * Math.PI * 0.998, b = j / nj * Math.PI * 2, r = Math.cos(a) ** k;
        v.set(r * sp(Math.cos(b), k) * h[0], sp(Math.sin(a), k) * h[1], r * sp(Math.sin(b), k) * h[2]).applyQuaternion(q); return [v.x + c0[0], v.y + c0[1], v.z + c0[2]];
      }, color, true);
    },
    // round tube along points
    tube(points, r, color, closed = false) {
      const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed), g = new T.TubeGeometry(curve, points.length * 4, r, 7, closed), o = pos.length / 3;
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { dye(color); col.push(c.r, c.g, c.b); }
      for (const i of g.index.array) idx.push(o + i);
    },
    mesh() {
      // make every triangle face the way its normals point, so nothing needs two sides
      for (let t = 0; t < idx.length; t += 3) {
        const [a, b, d] = [idx[t], idx[t + 1], idx[t + 2]].map(i => i * 3), u = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), w = [0, 1, 2].map(k => pos[d + k] - pos[a + k]);
        const g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        if (g[0] * (nor[a] + nor[b] + nor[d]) + g[1] * (nor[a + 1] + nor[b + 1] + nor[d + 1]) + g[2] * (nor[a + 2] + nor[b + 2] + nor[d + 2]) < 0) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.userData.slot = slot;
      return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    },
  };
  return api;
}
// Gives a mesh from the kit its colours: three numbers from PAINTS.
function dyeMesh(mesh, paints) {
  const { slot } = mesh.geometry.userData, at = mesh.geometry.attributes.color, c = paints.map(p => new T.Color(hex(p)));
  slot.forEach((s, i) => { if (s >= 0) at.setXYZ(i, c[s].r, c[s].g, c[s].b); }); at.needsUpdate = true;
}
// The brand name, as wide as it fits. flip: this one is worn mirrored, so the letters are drawn the other way round.
function brandOn(c, name, x, y, w, size, color, flip) {
  if (!name) return; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.font = `italic 900 ${size}px system-ui, sans-serif`; const k = Math.min(1, w / c.measureText(name).width); c.scale(k, 1);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(name, 0, 0); c.restore();
}
function picture(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* ---------- catcher ---------- */
// The pocket's outline, seen from the shooter: angle 0 = thumb side, 90 deg = fingertips.
function rimAt(t, k = 1) {
  const c = Math.cos(t), s = Math.sin(t), web = Math.exp(-(((t - 0.95) / 0.55) ** 2)); // the T stands out between thumb and fingers
  const u = 0.045 + (0.122 + 0.022 * web) * c * k, v = 0.082 + (0.138 + 0.03 * web) * s * k * (s < 0 ? 0.86 : 1);
  return [u, v, 0.112 + 0.03 * web + 0.012 * Math.cos(2 * t)];
}
const DEEP = 0.135; // depth of the pocket under the rim
function dish(r, t, off = 0) { // r 0..1 from the middle to the rim; off: thickness outwards
  const [u, v, x] = rimAt(t, r), d = Math.sqrt(Math.max(0, 1 - (r * 0.985) ** 2.4)), g = 1 + off * 3.2;
  return [x - DEEP * d - off * (0.35 + 0.65 * d), -(0.082 + (v - 0.082) * g), -(0.045 + (u - 0.045) * g)];
}
// The catcher closed: thumb side and finger side fold towards each other round a line from the heel of the hand to the T. The cuff
// stays. A second shape for the same points; `squeeze` in buildGear says how far.
function foldable(mesh) {
  const g = mesh.geometry, P = g.attributes.position, N = g.attributes.normal, pos = [], nor = [], T0 = 0.97, along = [-Math.sin(T0), -Math.cos(T0)], side = [along[1], -along[0]], p = new T.Vector3(), n = new T.Vector3(), axis = new T.Vector3(0, ...along), foot = new T.Vector3(-0.02, -0.082, -0.045);
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); const s = (p.y - foot.y) * side[0] + (p.z - foot.z) * side[1], ease = (v, a, b) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const a = -Math.sign(s) * FOLD * ease(Math.abs(s), 0, 0.075) * ease(-p.y, -0.035, 0.045), l = p.clone().sub(foot).dot(axis), on = foot.clone().addScaledVector(axis, l);
    p.sub(on).applyAxisAngle(axis, a).add(on); n.applyAxisAngle(axis, a); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
  }
  g.morphAttributes.position = [new T.Float32BufferAttribute(pos, 3)]; g.morphAttributes.normal = [new T.Float32BufferAttribute(nor, 3)]; mesh.updateMorphTargets(); mesh.frustumCulled = false;
}
const FOLD = 0.62; // radians for each half
function buildCatcher() {
  const g = new T.Group(), K = kit(), TAU = Math.PI * 2, inWeb = (r, t) => r > 0.4 && t > 0.42 && t < 1.55;

  // padded back: finger side, palm and thumb; open behind the webbing
  const N = 48;
  K.sheet(N, 9, (i, j) => dish(0.02 + 0.96 * j / 9, 1.52 + (TAU - 1.08) * i / N, 0.022 + 0.006 * Math.abs(Math.sin(i / N * Math.PI * 7))), (i, j) => { const t = 1.52 + (TAU - 1.08) * i / N; return j > 7 ? RED : t > 1.6 && t < 3.3 && j > 2 && j < 5 ? RED : WHITE; });
  // leather binding round the whole opening
  K.tube(Array.from({ length: 28 }, (_, i) => { const p = dish(1, i / 28 * TAU); return [p[0] + 0.004, p[1], p[2]]; }), 0.0115, DARK, true);
  // the T: a stiff bar down the middle of the web, a cross bar at its top
  K.tube([0.42, 0.62, 0.82, 1].map(r => dish(r, 0.97, 0.004)), 0.0125, RED);
  K.tube([0.58, 0.77, 0.97, 1.17, 1.36].map(t => dish(0.985, t, 0.006)), 0.0165, RED);
  // finger rolls and the thumb on the back
  const roll = (pts, r) => { K.tube(pts, r, WHITE); for (const p of [pts[0], pts[pts.length - 1]]) K.blob(p, [r, r, r], WHITE, { e: 2, ni: 8, nj: 10 }); };
  for (let i = 0; i < 4; i++) { const t = 1.74 + i * 0.35; roll([dish(0.3, t, 0.03), dish(0.58, t, 0.04), dish(0.84, t, 0.036)], 0.016); }
  roll([dish(0.45, -0.5, 0.034), dish(0.66, -0.3, 0.044), dish(0.84, -0.02, 0.04)], 0.021);

  // cuff: a stiff board bent round the wrist, with a stripe and a binding
  const cuff = (a, v, off) => { const R = 0.066 + off + 0.02 * v; return [-0.03 - Math.cos(a) * R * 0.85 + 0.028, 0.03 + v * 0.155, Math.sin(a) * R * 1.35]; };
  const arc = i => (i / 20 - 0.5) * 4.1;
  K.sheet(20, 32, (i, j) => cuff(arc(i), j / 32, 0.016), (i, j) => (j > 10 && j < 18 ? RED : j > 27 ? NAVY : WHITE));
  K.sheet(20, 2, (i, j) => cuff(arc(i), j / 2, 0), NAVY);
  K.tube([...Array.from({ length: 9 }, (_, i) => cuff((i / 8 - 0.5) * 4.1, 1, 0.008)), ...Array.from({ length: 9 }, (_, i) => cuff((0.5 - i / 8) * 4.1, 0, 0.008))], 0.0085, DARK, true);
  K.blob([-0.045, 0.018, 0.0], [0.024, 0.055, 0.056], WHITE, { e: 2.6 }); // back of the hand
  K.blob([-0.055, 0.09, 0], [0.012, 0.018, 0.075], NAVY, { e: 4 }); // strap
  g.add(K.mesh());

  // inside: leather palm with stitches, see-through laced webbing by the thumb
  const tex = picture(512, 512, (c, w) => {
    c.fillStyle = '#b98350'; c.fillRect(0, 0, w, w); c.lineCap = 'round';
    const P = (r, t) => [w / 2 + Math.cos(t) * r * w / 2, w / 2 - Math.sin(t) * r * w / 2];
    const shade = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2); shade.addColorStop(0, 'rgba(60,34,16,.55)'); shade.addColorStop(0.7, 'rgba(60,34,16,.12)'); shade.addColorStop(1, 'rgba(60,34,16,0)'); c.fillStyle = shade; c.fillRect(0, 0, w, w);
    c.strokeStyle = '#7d5230'; c.lineWidth = 5; for (let i = 0; i < 5; i++) { const t = 1.75 + i * 0.38; c.beginPath(); c.moveTo(...P(0.34, t)); c.lineTo(...P(0.96, t)); c.stroke(); }
    c.setLineDash([7, 9]); c.strokeStyle = '#ead2b0'; c.lineWidth = 3; for (const r of [0.93, 0.36]) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(...P(r, 1.62 + i / 60 * (TAU - 1.27))); c.stroke(); } c.setLineDash([]);
    // cut the web open, then lace it
    c.save(); c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...P(1.2, 0.4 + i / 20 * 1.17)); for (let i = 20; i >= 0; i--) c.lineTo(...P(0.4, 0.4 + i / 20 * 1.17)); c.closePath(); c.clip(); c.clearRect(0, 0, w, w);
    c.lineWidth = 8.5; for (const s of [1, -1]) for (let k = -14; k < 15; k++) { c.strokeStyle = s > 0 ? '#2b2019' : '#3b2b20'; c.beginPath(); const [x, y] = P(0.7, 0.98), a = 0.98 + s * 0.785; const ox = Math.cos(a + 1.571) * k * 25, oy = -Math.sin(a + 1.571) * k * 25; c.moveTo(x + ox - Math.cos(a) * 400, y + oy + Math.sin(a) * 400); c.lineTo(x + ox + Math.cos(a) * 400, y + oy - Math.sin(a) * 400); c.stroke(); }
    c.restore(); c.strokeStyle = '#2b2019'; c.lineWidth = 13; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...P(0.4, 0.4 + i / 20 * 1.17)); c.stroke(); for (const t of [0.4, 1.57]) { c.beginPath(); c.moveTo(...P(0.4, t)); c.lineTo(...P(1, t)); c.stroke(); }
  });
  const D = new T.BufferGeometry(), pos = [], uv = [], idx = [], nr = 12, nt = 44;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const r = i / nr, t = j / nt * TAU; pos.push(...dish(r, t)); uv.push(0.5 + Math.cos(t) * r * 0.5, 0.5 + Math.sin(t) * r * 0.5); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  D.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); D.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); D.setIndex(idx); D.computeVertexNormals();
  g.add(new T.Mesh(D, new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: T.DoubleSide })));
  g.children.forEach(foldable); return g;
}

/* ---------- blocker ---------- */
function buildBlocker() {
  const g = new T.Group(), K = kit(), W = BOARD.h.z, Y0 = BOARD.y - BOARD.h.y, H = BOARD.h.y * 2;
  // the board: flat over the hand, its finger end bent outwards; corners rounded
  const bend = y => BOARD.x + 0.042 * Math.max(0, (-0.03 - y) / 0.115) ** 2 - 0.012 * Math.max(0, (y - 0.12) / 0.115) ** 2;
  const width = v => { const e = Math.min(v, 1 - v) * H, r = 0.032; return W - (e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0); };
  const face = (off, dome) => (i, j) => { const v = i / 24, y = Y0 + v * H, z = (j / 12 - 0.5) * 2; return [bend(y) + off + dome * (1 - z ** 4), y, z * width(v)]; };
  const front = new T.PlaneGeometry(1, 1, 12, 24), p = front.attributes.position, f = face(0.016, 0.006);
  for (let i = 0; i <= 24; i++) for (let j = 0; j <= 12; j++) p.setXYZ(i * 13 + j, ...f(24 - i, 12 - j));
  front.computeVertexNormals();
  const paint = (c, w, h, P = plain().blocker, brand = '', flip = false) => {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, w, h);
    c.fillStyle = css(P[1]); c.fillRect(0, 0, w, 62); c.beginPath(); c.moveTo(0, 330); c.lineTo(w, 250); c.lineTo(w, 335); c.lineTo(0, 415); c.fill();
    c.fillStyle = css(P[2]); c.fillRect(0, 62, w, 16); c.beginPath(); c.moveTo(0, 425); c.lineTo(w, 345); c.lineTo(w, 368); c.lineTo(0, 448); c.fill();
    c.strokeStyle = 'rgba(30,45,60,.35)'; c.lineWidth = 3; c.setLineDash([8, 7]); c.strokeRect(12, 12, w - 24, h - 24); c.setLineDash([]);
    c.strokeStyle = 'rgba(30,45,60,.22)'; c.lineWidth = 5; for (const y of [150, 235]) { c.beginPath(); c.moveTo(14, y); c.lineTo(w - 14, y); c.stroke(); }
    brandOn(c, brand, w / 2, 193, 214, 58, ink(P[0]), flip);
    // puck marks
    c.fillStyle = 'rgba(20,20,22,.28)'; for (const [x, y, a, r] of [[80, 190, 0.4, 24], [170, 120, -0.6, 18], [140, 290, 0.9, 20], [60, 290, -0.2, 14]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r, 4.5, 0, 0, 7); c.fill(); c.restore(); }
  }, art = picture(256, 480, paint); art.userData.paint = paint;
  g.add(new T.Mesh(front, new T.MeshLambertMaterial({ map: art, side: T.DoubleSide })));
  K.sheet(24, 12, face(-0.012, 0), NAVY);
  const edge = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, k = (Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7) ** (-1 / 7), y = BOARD.y + Math.sin(a) * k * BOARD.h.y, v = (y - Y0) / H; return [bend(y) + 0.009, y, Math.sign(Math.cos(a)) * Math.min(Math.abs(Math.cos(a) * k) * W, width(Math.min(1, Math.max(0, v))))]; });
  K.tube(edge, 0.0165, DARK, true);

  // the hand inside: palm, curled fingers round the stick, thumb, finger guard, cuff
  K.blob([0.028, 0.012, 0], [0.034, 0.048, 0.05], WHITE, { e: 2.8 });
  for (let i = 0; i < 4; i++) K.blob([0.0, -0.034 + 0.003 * i, -0.036 + i * 0.024], [0.034, 0.021, 0.0125], TAN, { e: 2.4, ni: 8, nj: 12 });
  K.blob([-0.022, 0.0, -0.04], [0.016, 0.036, 0.017], TAN, { e: 2.4, rot: [0.5, 0, 0.3], ni: 8, nj: 12 });
  K.blob([0.034, -0.045, -0.062], [0.036, 0.05, 0.013], WHITE, { e: 3, rot: [0, 0, 0.15] });
  K.blob([0.034, -0.045, -0.071], [0.018, 0.03, 0.007], RED, { e: 3, rot: [0, 0, 0.15] });
  K.sheet(6, 18, (i, j) => { const a = j / 18 * Math.PI * 2, r = 0.047 + 0.006 * i / 6; return [0.004 + Math.cos(a) * r * 0.85, 0.05 + i / 6 * 0.13, Math.sin(a) * r * 1.1]; }, i => (i > 4 ? RED : NAVY), true);
  K.blob([0.004, 0.12, 0], [0.047, 0.012, 0.06], DARK, { e: 4 });
  g.add(K.mesh()); return g;
}

/* ---------- leg pad ---------- */
// +y runs up to the knee and thigh, +x is the outer side, -z faces the shooter. Its size is the one the bounces use.
function buildPad() {
  const K = kit(), { w, h, d } = PAD, X = w / 2, Y = h / 2, Z = d / 2, N = 36, ring = 28;
  // face and sides: a board with rounded ends, a little narrower over the thigh, the shin bulging forward
  const row = i => -Y + h * i / N, inset = y => { const e = Math.min(y + Y, Y - y), r = 0.045; return (e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0) + 0.02 * Math.max(0, (y - 0.12) / (Y - 0.12)) ** 2; };
  const shin = y => 0.012 * Math.sin(Math.min(1, Math.max(0, (y + Y) / (Y + 0.1))) * Math.PI);
  const at = (i, j) => { const y = row(i), a = j / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** 6 + Math.abs(s) ** 6) ** (-1 / 6); return [c * k * (X - inset(y)), y, s * k * (Z - 0.012) + (s < 0 ? -shin(y) * (1 - (c * k) ** 2) : 0)]; };
  K.sheet(N, ring, at, (i, j) => (Math.sin(j / ring * Math.PI * 2) > 0.75 ? NAVY : WHITE), true);
  for (const e of [0, N]) K.sheet(1, ring, (i, j) => (i ? at(e, e ? (ring - j) % ring : j) : [0, row(e), 0]), WHITE, true); // the two ends face opposite ways
  // piping down the outer edge, straps, the leg and the skate behind it
  K.tube([-0.37, -0.15, 0.1, 0.34].map(y => [X - inset(y) - 0.012, y, -Z + 0.016]), 0.009, RED);
  K.blob([-0.01, -0.02, Z + 0.035], [0.062, 0.34, 0.055], NAVY, { e: 2.4, ni: 10, nj: 14 });
  for (const y of [-0.22, 0, 0.2]) K.blob([-0.01, y, Z + 0.035], [0.069, 0.014, 0.062], DARK, { e: 3, ni: 6, nj: 14 });
  K.blob([-0.03, -Y + 0.085, Z + 0.03], [0.045, 0.05, 0.13], 0x1b1f24, { e: 2.8, ni: 10, nj: 14 }); K.blob([-0.03, -Y + 0.021, Z + 0.03], [0.005, 0.019, 0.14], 0xb9c4cb, { e: 5, ni: 6, nj: 10 });
  // the painted front, laid just over the board
  const paint = (c, W, H, P = plain().pads, brand = '', flip = false) => {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, W, H);
    const band = (y, t, color, tip = 0) => { c.fillStyle = color; c.beginPath(); c.moveTo(W, y); c.lineTo(tip * W, y + 70 * (1 - tip)); c.lineTo(tip * W, y + 70 * (1 - tip) + (tip ? 6 : t)); c.lineTo(W, y + t); c.fill(); }; // slants down to the inner side
    band(470, 62, css(P[2]), 0.25); band(548, 22, css(P[1])); band(584, 62, css(P[2]), 0.12); band(662, 22, css(P[1])); band(130, 24, css(P[1])); band(170, 10, css(P[2]), 0.3);
    brandOn(c, brand, W / 2, 234, 206, 62, ink(P[0]), flip);
    c.fillStyle = 'rgba(30,45,60,.28)'; c.fillRect(0, 282, W, 7); c.fillRect(0, 312, W, 4); // the knee break
    c.strokeStyle = 'rgba(30,45,60,.3)'; c.lineWidth = 3; c.setLineDash([9, 8]); c.strokeRect(16, 18, W - 32, H - 36); c.setLineDash([]);
    c.fillStyle = 'rgba(20,20,22,.2)'; for (const [x, y, a, r] of [[90, 400, 0.5, 26], [170, 350, -0.4, 20], [70, 730, 0.2, 24], [150, 230, 1, 18], [190, 440, 0.1, 16]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r, 4.5, 0, 0, 7); c.fill(); c.restore(); }
  }, art = picture(256, 768, paint); art.userData.paint = paint;
  const nx = 10, ny = 40, front = new T.PlaneGeometry(1, 1, nx, ny), p = front.attributes.position;
  for (let i = 0; i <= ny; i++) for (let j = 0; j <= nx; j++) { const u = (j / nx * 2 - 1) * 0.93, y = -(i / ny - 0.5) * (h - 0.012); p.setXYZ(i * (nx + 1) + j, u * (X - inset(y)), y, -(Z - 0.012) * (1 - Math.abs(u) ** 6) ** (1 / 6) - shin(y) * (1 - u * u) - 0.002); }
  front.computeVertexNormals(); { const n = front.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getZ(i) > 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const g = new T.Group(); g.add(K.mesh(), new T.Mesh(front, new T.MeshLambertMaterial({ map: art, side: T.DoubleSide }))); return g;
}

/* ---------- the goalie's own body ---------- */
// What you see when you look down: a jersey (navy with red shoulders, as on the logo, until you choose your own), over the chest protector, and the pants.
// Torso: 0 at the neck, -1 at the hips (stretched to length). Limbs: from y=0 to y=1 with radius 1, set in place by `limb`.
function buildBody() {
  const NAVY = 'a', RED = 'b', GOLD = 'c', J = kit(), S = kit(), L = kit(), { w, d } = TORSO, ring = 28, N = 20;
  const wide = v => (v < 0.12 ? 0.5 + 0.5 * Math.sin(v / 0.12 * Math.PI / 2) : 1 - 0.1 * Math.min(1, (v - 0.12) / 0.6)), deep = v => (v < 0.15 ? 0.55 + 0.45 * Math.sin(v / 0.15 * Math.PI / 2) : 1 + 0.06 * Math.sin((v - 0.15) / 0.85 * Math.PI));
  const at = (i, j) => { const v = i / N, a = j / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3); return [c * k * w * wide(v), -v, s * k * d * deep(v)]; };
  J.sheet(N, ring, at, i => { const v = i / N; return v < 0.24 ? RED : v < 0.29 ? GOLD : v > 0.93 ? 0x10181f : v > 0.84 ? RED : v > 0.79 ? GOLD : NAVY; }, true);
  J.sheet(1, ring, (i, j) => (i ? at(0, j) : [0, 0.03, 0]), RED, true); J.sheet(1, ring, (i, j) => (i ? [0, -1.02, 0] : at(N, j)), 0x10181f, true);
  const tube = (K, fat, color) => { K.sheet(12, 16, (i, j) => { const v = i / 12, a = j / 16 * Math.PI * 2; return [Math.cos(a) * fat(v), v, Math.sin(a) * fat(v)]; }, color, true); };
  tube(S, v => 1.02 + 0.14 * Math.sin(v * Math.PI), i => (i < 5 ? RED : i < 6 ? GOLD : NAVY)); // upper arm
  tube(L, v => 1.32 - 0.32 * v, i => (i < 5 ? NAVY : i < 6 ? GOLD : i < 9 ? RED : i < 10 ? GOLD : NAVY)); // forearm, narrower at the wrist
  const P = kit(); tube(P, v => 1.1 - 0.1 * v, 0x16202a);
  const many = K => { const m = K.mesh(), o = new T.InstancedMesh(m.geometry, m.material, 2); o.frustumCulled = false; return o; }, ball = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshLambertMaterial(), 6); ball.frustumCulled = false;
  ball.userData.slot = [RED, NAVY, NAVY, RED, NAVY, NAVY].map(c => SLOT[c]); ball.userData.slot.forEach((c, i) => ball.setColorAt(i, new T.Color()));
  return { jersey: J.mesh(), upper: many(S), fore: many(L), thigh: many(P), ball }; // ball: shoulders, elbows and wrists, so the sleeves bend without a gap
}

const FLIPPED = 1; // the pad whose picture is mirrored

/* ---------- all of it ---------- */
export function buildGear(scene) {
  const mat = (color, o) => new T.MeshLambertMaterial({ color, ...o }), wood = mat(0xe9e4d8), black = mat(0x1b1f24), red = mat(0xc4202c), tape = mat(0x1b1f24);
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const glove = buildCatcher(), blocker = buildBlocker();
  // the stick, drawn flat (x along the blade from the heel, y up) at its real size, then given thickness
  const stick = new T.Group(), slab = (pts, thick, m) => {
    const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p.x, p.y))), { depth: thick - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -thick / 2 + 0.002);
    const o = new T.Mesh(g, m); stick.add(o); return g;
  };
  const { blade: B, high: BH, width: PW, paddle: P, grip, above, curve } = STICK, w = PW / 2, on = onShaft, bar = (a, b, k) => [on(a, k), on(b, k), on(b, -k), on(a, -k)];
  slab([on(0.04, w), on(P - 0.05, w), on(P + 0.01, 0.0155), on(P + 0.01, -0.0155), on(P - 0.05, -w), on(0.04, -w)], STICK.thick, wood); // paddle with its shoulders
  slab(bar(P, grip + above, 0.0155), 0.02, wood); // shaft up past the fist
  slab(bar(grip + above - 0.09, grip + above + 0.004, 0.0185), 0.024, tape); slab(bar(0.3, 0.35, w + 0.0005), STICK.thick + 0.002, red); // taped end, stripe
  const top = [], low = []; for (let k = 0; k <= 12; k++) { const x = B * k / 12, end = Math.max(0, (x - B + 0.04) / 0.04); top.push({ x, y: BH - 0.036 * end * end }); low.push({ x, y: 0.012 * end * end }); }
  const blade = slab([...low, ...top.reverse()], STICK.thin, black), bp = blade.attributes.position; // blade: rounded toe, a slight bend
  for (let k = 0; k < bp.count; k++) bp.setZ(k, bp.getZ(k) + curve * Math.max(0, bp.getX(k)) ** 2); blade.computeVertexNormals();
  // the brand on both sides of the paddle
  const label = picture(512, 64, () => {}), sides = new T.MeshLambertMaterial({ map: label, transparent: true, depthWrite: false });
  const names = [1, -1].map(side => { const o = new T.Mesh(new T.PlaneGeometry(0.34, 0.0425), sides), a = on(0.36), b = on(0.6), m = on(0.5); o.position.set(m.x, m.y, side * (STICK.thick / 2 + 0.0015)); o.rotation.set(0, side > 0 ? 0 : Math.PI, side * Math.atan2(b.y - a.y, b.x - a.x) + Math.PI); stick.add(o); return o; });
  // the second pad is the first one mirrored; only its painted front is its own, or its letters would be mirrored too
  const pad = buildPad(), pads = [-1, 1].map(side => { if (side < 0) { pad.scale.x = -1; return pad; } const m = pad.clone(), f = m.children[1], { paint } = f.material.map.userData; f.material = f.material.clone(); f.material.map = picture(256, 768, paint); f.material.map.userData.paint = paint; m.scale.x = side; return m; });
  const own = buildBody(), flesh = [own.jersey, own.upper, own.fore, own.thigh, own.ball], soft = [stick, ...pads], all = [glove, blocker, ...soft]; scene.add(...all, ...flesh);
  const M4 = new T.Matrix4(), way = new T.Vector3(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), size = new T.Vector3(), spot = new T.Vector3();
  const limb = (mesh, i, { a, b, r }) => { way.copy(b).sub(a); const l = way.length(); Q.setFromUnitVectors(UP, way.divideScalar(l || 1)); mesh.setMatrixAt(i, M4.compose(spot.copy(a), Q, size.set(r, l, r))); };
  const knob = (i, p, r) => own.ball.setMatrixAt(i, M4.compose(spot.copy(p), Q.identity(), size.setScalar(r)));
  const mats = [wood, black, red, tape, pads[0].children[0].material, ...pads.map(p => p.children[1].material)]; let worn = plain(), left = true;
  const redo = (mesh, ...a) => { const t = mesh.material.map, c = t.image; t.userData.paint(c.getContext('2d'), c.width, c.height, ...a); t.needsUpdate = true; };
  return {
    glove, blocker, stick, pads, own,
    // which hand wears what: the models are mirrored for the other hand
    squeeze(k) { for (const m of glove.children) m.morphTargetInfluences[0] = k; }, // 0 open, 1 closed
    hands(gloveLeft) { if (gloveLeft === left) return; left = gloveLeft; glove.scale.x = blocker.scale.x = stick.scale.z = gloveLeft ? 1 : -1; redo(blocker.children[0], worn.blocker, worn.brand, !left); this.name(); },
    // puts on the colours and the brand from paint.js
    wear(g) {
      worn = g; dyeMesh(glove.children[0], g.glove); dyeMesh(blocker.children[1], g.blocker); redo(blocker.children[0], g.blocker, g.brand, !left);
      dyeMesh(pads[0].children[0], g.pads); pads.forEach((p, i) => redo(p.children[1], g.pads, g.brand, i === FLIPPED)); // the two pads share the board behind the front
      wood.color.set(hex(g.stick[0])); red.color.set(hex(g.stick[1])); tape.color.set(hex(g.stick[2])); this.name();
      for (const m of [own.jersey, own.upper, own.fore]) dyeMesh(m, g.jersey); own.ball.userData.slot.forEach((s, i) => own.ball.setColorAt(i, new T.Color(hex(g.jersey[s])))); own.ball.instanceColor.needsUpdate = true;
    },
    name() { const c = label.image.getContext('2d'); c.clearRect(0, 0, 512, 64); brandOn(c, worn.brand, 256, 34, 490, 60, ink(worn.stick[0]), !left); label.needsUpdate = true; names.forEach(o => { o.visible = !!worn.brand; }); },
    show(v) { all.forEach(o => { o.visible = v; }); flesh.forEach(o => { o.visible = v && this.bodied; }); },
    bodied: true, // off on a flat screen: there the hands float far in front, and arms would hide the puck
    // b: goalieBody(). Its limbs come per side: thigh, upper arm, forearm.
    body(b) {
      own.jersey.position.copy(b.neck); own.jersey.quaternion.copy(b.q); own.jersey.scale.set(b.k, b.long, 1);
      for (const i of [0, 1]) { const [t, u, f] = b.limbs.slice(i * 3); limb(own.thigh, i, t); limb(own.upper, i, u); limb(own.fore, i, f); knob(i * 3, u.a, u.r * 1.12); knob(i * 3 + 1, u.b, u.r * 1.04); knob(i * 3 + 2, f.b, f.r); }
      for (const m of flesh) if (m.isInstancedMesh) m.instanceMatrix.needsUpdate = true;
    },
    // on a flat screen the pads and stick would hide the puck
    seeThrough(v) { mats.forEach(m => { m.transparent = v; m.opacity = v ? 0.45 : 1; m.depthWrite = !v; m.needsUpdate = true; }); },
  };
}
