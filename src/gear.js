// The goalie's own gear: catcher, blocker, stick and leg pads.
// Catcher and blocker are modelled in WebXR's grip space, so they sit on the hand
// that holds the controller: -y is where the fingers point, +y the wrist, -z the
// thumb side. The catcher is drawn for a left hand (palm towards +x), the blocker
// for a right hand (back of the hand towards +x); the other hand gets the mirror image.
import * as T from 'three';
import { PAD, STICK, onShaft } from './logic.js';
import { TORSO } from './body.js';
import { plain, tints, NAME } from './paint.js';
import { PADS, PAD_ART, BLOCKERS, BLOCKER_ART, CATCHERS, CUFFS, palmArt, STICKS, JERSEYS, FONTS, letters } from './makes.js';

// The models are drawn with these letters: a is the first area of the piece in AREAS (paint.js), b the second and so on (d is the name).
// `wear` fills in the colours you chose. A number is a colour that is never painted.
const SLOT = Object.fromEntries([...'abcdefgh'].map((l, i) => [l, i]));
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
    // a flat drawing (x, y) given thickness round z = 0
    slab(pts, thick, color) {
      const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p.x, p.y))), { depth: thick - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, steps: 1 }); g.translate(0, 0, -thick / 2 + 0.002);
      const at = g.attributes.position, o = pos.length / 3;
      pos.push(...at.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < at.count; i++) { dye(color); col.push(c.r, c.g, c.b); idx.push(o + i); } g.dispose();
    },
    geometry() {
      // make every triangle face the way its normals point, so nothing needs two sides
      for (let t = 0; t < idx.length; t += 3) {
        const [a, b, d] = [idx[t], idx[t + 1], idx[t + 2]].map(i => i * 3), u = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), w = [0, 1, 2].map(k => pos[d + k] - pos[a + k]);
        const g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        if (g[0] * (nor[a] + nor[b] + nor[d]) + g[1] * (nor[a + 1] + nor[b + 1] + nor[d + 1]) + g[2] * (nor[a + 2] + nor[b + 2] + nor[d + 2]) < 0) { const x = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = x; }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.userData.slot = slot; return g;
    },
  };
  return api;
}
// Gives a shape from the kit its colours: numbers from `tints`.
function dyeShape(g, colors) {
  const { slot } = g.userData, at = g.attributes.color, c = colors.map(p => new T.Color(p));
  slot.forEach((s, i) => { if (s >= 0) at.setXYZ(i, c[s].r, c[s].g, c[s].b); }); at.needsUpdate = true;
}
const dyed = () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
function picture(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

// A bent sheet for a picture: f(u, v) -> [x, y, z], u to the right and v up in the picture.
function sheetFor(nu, nv, f) {
  const g = new T.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position; for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) p.setXYZ(i * (nu + 1) + j, ...f(j / nu, 1 - i / nv)); g.computeVertexNormals(); return g;
}

/* ---------- catcher ---------- */
// The pocket's outline, seen from the shooter: angle 0 = thumb side, 90 deg = fingertips.
// far: how much the T end stands out (CATCHERS)
function rimAt(t, k, far) {
  const c = Math.cos(t), s = Math.sin(t), web = far * Math.exp(-(((t - 0.95) / 0.55) ** 2)); // the T stands out between thumb and fingers
  const u = 0.045 + (0.122 + 0.022 * web) * c * k, v = 0.082 + (0.138 + 0.03 * web) * s * k * (s < 0 ? 0.86 : 1);
  return [u, v, 0.112 + 0.03 * web + 0.012 * Math.cos(2 * t)];
}
const DEEP = 0.135; // depth of the pocket under the rim
function dishOf(far, r, t, off = 0) { // r 0..1 from the middle to the rim; off: thickness outwards
  const [u, v, x] = rimAt(t, r, far), d = Math.sqrt(Math.max(0, 1 - (r * 0.985) ** 2.4)), g = 1 + off * 3.2;
  return [x - DEEP * d - off * (0.35 + 0.65 * d), -(0.082 + (v - 0.082) * g), -(0.045 + (u - 0.045) * g)];
}
// The catcher closed: thumb side and finger side fold towards each other round a line from the heel of the hand to the T. The cuff
// stays. A second shape for the same points; `squeeze` in buildGear says how far.
function foldable(g) {
  const P = g.attributes.position, N = g.attributes.normal, pos = [], nor = [], T0 = 0.97, along = [-Math.sin(T0), -Math.cos(T0)], side = [along[1], -along[0]], p = new T.Vector3(), n = new T.Vector3(), axis = new T.Vector3(0, ...along), foot = new T.Vector3(-0.02, -0.082, -0.045);
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); const s = (p.y - foot.y) * side[0] + (p.z - foot.z) * side[1], ease = (v, a, b) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const a = -Math.sign(s) * FOLD * ease(Math.abs(s), 0, 0.075) * ease(-p.y, -0.035, 0.045), l = p.clone().sub(foot).dot(axis), on = foot.clone().addScaledVector(axis, l);
    p.sub(on).applyAxisAngle(axis, a).add(on); n.applyAxisAngle(axis, a); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
  }
  g.morphAttributes.position = [new T.Float32BufferAttribute(pos, 3)]; g.morphAttributes.normal = [new T.Float32BufferAttribute(nor, 3)]; return g;
}
const FOLD = 0.62; // radians for each half
// -> [the glove, its inside, the name on the cuff]
function buildCatcher(make) {
  const M = CATCHERS[make], C = CUFFS[make], K = kit(), TAU = Math.PI * 2, dish = (r, t, off) => dishOf(M.web, r, t, off), F = M.finger;

  // padded back: finger side, palm and thumb; open behind the webbing
  const N = 48, swirl = { gooli: (t, j) => j > 7 || t > 1.6 && t < 3.3 && j > 2 && j < 5, routa: (t, j) => t > 3.4 && t < 5 || j > 8, halla: (t, j) => j === 6, tuisku: (t, j) => j > 5 }[make];
  K.sheet(N, 9, (i, j) => dish(0.02 + 0.96 * j / 9, 1.52 + (TAU - 1.08) * i / N, 0.022 + 0.006 * Math.abs(Math.sin(i / N * Math.PI * 7))), (i, j) => (swirl(1.52 + (TAU - 1.08) * i / N, j) ? 'b' : 'a'));
  // leather binding round the whole opening
  K.tube(Array.from({ length: 28 }, (_, i) => { const p = dish(1, i / 28 * TAU); return [p[0] + 0.004, p[1], p[2]]; }), M.rim, 'f', true);
  // the T: what holds the web between thumb and fingers
  const bar = (r, ...pts) => K.tube(pts.map(([a, t, off = 0.004]) => dish(a, t, off)), r, 'e'), top = (r, from, to) => bar(r, ...[0, 1, 2, 3, 4].map(i => [0.985, from + (to - from) * i / 4, 0.006]));
  if (make === 'gooli') { bar(0.0125, [0.42, 0.97], [0.62, 0.97], [0.82, 0.97], [1, 0.97]); top(0.0165, 0.58, 1.36); } // one stiff bar and a cross bar
  if (make === 'routa') { for (const t of [0.76, 1.18]) bar(0.0115, [0.42, 0.97 + (t - 0.97) * 1.5], [0.62, t], [0.82, t], [1, t]); top(0.019, 0.46, 1.48); } // two bars under a wide one
  if (make === 'halla') top(0.013, 0.42, 1.54); // only a laced top
  if (make === 'tuisku') { bar(0.013, [0.42, 0.97], [0.55, 0.97], [0.68, 0.97]); for (const s of [-1, 1]) bar(0.0115, [0.66, 0.97], [0.8, 0.97 + s * 0.14], [1, 0.97 + s * 0.34]); top(0.0125, 0.6, 1.34); } // a Y
  // finger rolls and the thumb on the back
  const roll = (pts, r) => { K.tube(pts, r, 'a'); for (const p of [pts[0], pts[pts.length - 1]]) K.blob(p, [r, r, r], 'a', { e: 2, ni: 8, nj: 10 }); };
  for (let i = 0; i < 4; i++) { const t = 1.74 + i * 0.35; roll([dish(0.3, t, 0.03), dish(0.58, t, 0.04), dish(0.84, t, 0.036)], F); }
  roll([dish(0.45, -0.5, 0.034), dish(0.66, -0.3, 0.044), dish(0.84, -0.02, 0.04)], F + 0.005);

  // cuff: a stiff board bent round the wrist, with a stripe and a binding
  const [flare, long] = M.cuff, cuff = (a, v, off) => { const R = 0.066 + off + flare * v; return [-0.03 - Math.cos(a) * R * 0.85 + 0.028, 0.03 + v * long, Math.sin(a) * R * 1.35]; };
  const arc = i => (i / 20 - 0.5) * 4.1;
  const fine = make === 'tuisku' ? 4 : 1; // a slanted colour needs more points, or it turns into stairs
  K.sheet(20 * fine, 32 * fine, (i, j) => cuff(arc(i / fine), j / 32 / fine, 0.016), (i, j) => C.at(j / 32 / fine, arc(i / fine)));
  K.sheet(20, 2, (i, j) => cuff(arc(i), j / 2, 0), 'c');
  K.tube([...Array.from({ length: 9 }, (_, i) => cuff((i / 8 - 0.5) * 4.1, 1, 0.008)), ...Array.from({ length: 9 }, (_, i) => cuff((0.5 - i / 8) * 4.1, 0, 0.008))], 0.0085, 'f', true);
  K.blob([-0.045, 0.018, 0.0], [0.024, 0.055, 0.056], 'a', { e: 2.6 }); // back of the hand
  K.blob([-0.055, 0.09, 0], [0.012, 0.018, make === 'halla' ? 0.05 : 0.075], 'c', { e: 4 }); // strap
  if (make === 'halla') for (const v of [0.25, 0.75]) K.tube([-1.7, -0.9, 0, 0.9, 1.7].map(a => cuff(a, v, 0.017)), 0.005, 'f'); // two laced straps
  // the name on the back of the cuff, the right way up when the fingers point up
  const [n0, n1] = C.name, label = sheetFor(12, 1, (u, v) => cuff((0.5 - u) * 1.9, n1 + (n0 - n1) * v, 0.018));

  const D = new T.BufferGeometry(), pos = [], uv = [], idx = [], nr = 12, nt = 44;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const r = i / nr, t = j / nt * TAU; pos.push(...dish(r, t)); uv.push(0.5 + Math.cos(t) * r * 0.5, 0.5 + Math.sin(t) * r * 0.5); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  D.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); D.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); D.setIndex(idx); D.computeVertexNormals();
  return [K.geometry(), D, label].map(foldable);
}

/* ---------- blocker ---------- */
// -> [the painted board, everything else]
function buildBlocker(make) {
  const M = BLOCKERS[make], K = kit(), W = BOARD.h.z, Y0 = BOARD.y - BOARD.h.y, H = BOARD.h.y * 2;
  // the board: flat over the hand, its finger end bent outwards; corners rounded
  const bend = y => BOARD.x + M.flare * Math.max(0, (-0.03 - y) / 0.115) ** 2 - 0.012 * Math.max(0, (y - 0.12) / 0.115) ** 2;
  const width = v => { const e = Math.min(v, 1 - v) * H, r = M.r; return W - (e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0); };
  const face = (off, dome) => (i, j) => { const v = i / 24, y = Y0 + v * H, z = (j / 12 - 0.5) * 2; return [bend(y) + off + dome * (1 - z ** 4), y, z * width(v)]; };
  const f = face(0.016, M.dome), front = sheetFor(12, 24, (u, v) => f(v * 24, 12 - u * 12));
  K.sheet(24, 12, face(-0.012, 0), 'h');
  const ends = [0, 0.012, 0.035, 0.07, 0.12, 0.18, 0.3, 0.5, 0.7, 0.82, 0.88, 0.93, 0.965, 0.988, 1], along = (v, s) => [bend(Y0 + v * H) + 0.012, Y0 + v * H, s * width(v)];
  const edge = make !== 'gooli' ? [...ends.map(v => along(v, 1)), ...[...ends].reverse().map(v => along(v, -1))] : Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, k = (Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7) ** (-1 / 7), y = BOARD.y + Math.sin(a) * k * BOARD.h.y, v = (y - Y0) / H; return [bend(y) + 0.009, y, Math.sign(Math.cos(a)) * Math.min(Math.abs(Math.cos(a) * k) * W, width(Math.min(1, Math.max(0, v))))]; });
  K.tube(edge, M.rim, 'e', true);
  if (make === 'halla') for (const y of [-0.02, 0.012]) K.tube([-0.075, -0.04, 0, 0.04, 0.075].map(z => [bend(y) + 0.02 + M.dome * (1 - (z / W) ** 4), y, z]), 0.009, 'b'); // two rolls across the board

  // the hand inside: palm, curled fingers round the stick, thumb, finger guard, cuff
  K.blob([0.028, 0.012, 0], [0.034, 0.048, 0.05], 'a', { e: 2.8 });
  for (let i = 0; i < 4; i++) K.blob([0.0, -0.034 + 0.003 * i, -0.036 + i * 0.024], [0.034, 0.021, 0.0125], 'g', { e: 2.4, ni: 8, nj: 12 });
  K.blob([-0.022, 0.0, -0.04], [0.016, 0.036, 0.017], 'g', { e: 2.4, rot: [0.5, 0, 0.3], ni: 8, nj: 12 });
  K.blob([0.034, -0.045, -0.062], [0.036, 0.05, 0.013], 'a', { e: 3, rot: [0, 0, 0.15] });
  K.blob([0.034, -0.045, -0.071], [0.018, 0.03, 0.007], 'b', { e: 3, rot: [0, 0, 0.15] });
  K.sheet(6, 18, (i, j) => { const a = j / 18 * Math.PI * 2, r = 0.047 + 0.006 * i / 6; return [0.004 + Math.cos(a) * r * 0.85, 0.05 + i / 6 * 0.13, Math.sin(a) * r * 1.1]; }, i => (i > 4 ? 'b' : 'f'), true);
  K.blob([0.004, 0.12, 0], [0.047, 0.012, 0.06], 'e', { e: 4 });
  return [front, K.geometry()];
}

/* ---------- leg pad ---------- */
// +y runs up to the knee and thigh, +x is the outer side, -z faces the shooter. Its size is the one the bounces use.
// -> [the board with all that hangs on it, the painted front]
function buildPad(make) {
  const M = PADS[make], K = kit(), { w, h, d } = PAD, X = w / 2, Y = h / 2, Z = d / 2, N = 36, ring = M.e < 5 ? 48 : 28;
  // face and sides: a board with rounded ends, a little narrower over the thigh, the shin bulging forward
  const row = i => -Y + h * i / N, inset = y => { const e = Math.min(y + Y, Y - y), r = M.r; return (e < r ? r - Math.sqrt(Math.max(0, r * r - (r - e) ** 2)) : 0) + M.taper * Math.max(0, (y - 0.12) / (Y - 0.12)) ** 2; };
  const shin = y => M.shin * Math.sin(Math.min(1, Math.max(0, (y + Y) / (Y + 0.1))) * Math.PI);
  const at = (i, j) => { const y = row(i), a = j / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** M.e + Math.abs(s) ** M.e) ** (-1 / M.e); return [c * k * (X - inset(y)), y, s * k * (Z - 0.012) + (s < 0 ? -shin(y) * (1 - (c * k) ** 2) : 0)]; };
  K.sheet(N, ring, at, (i, j) => (Math.sin(j / ring * Math.PI * 2) > 0.75 ? 'h' : 'e'), true);
  for (const e of [0, N]) K.sheet(1, ring, (i, j) => (i ? at(e, e ? (ring - j) % ring : j) : [0, row(e), 0]), 'e', true); // the two ends face opposite ways
  // the edge
  const side = (x, z, r, ys, s = 1) => K.tube(ys.map(y => [s * (X - inset(y) + x), y, z]), r, 'f'), all = [-0.37, -0.15, 0.1, 0.34];
  if (make === 'gooli') side(-0.012, -Z + 0.016, 0.009, all); // piping down the outer side
  if (make === 'routa') for (const y of [-0.2, 0.2]) K.blob([X - 0.002, y, -0.01], [0.006, 0.19, 0.045], 'f', { e: 8 }); // two flat plates on the outer side
  if (make === 'halla') { for (const s of [-1, 1]) side(-0.012, -Z + 0.034, 0.017, [-0.36, -0.2, 0, 0.2, 0.36], s); for (const y of [0.05, 0.098, 0.146]) K.tube([-0.92, -0.5, 0, 0.5, 0.92].map(u => [u * (X - 0.012), y, -(Z - 0.012) * (1 - Math.abs(u) ** M.e) ** (1 / M.e) - 0.004]), 0.0165, y === 0.098 ? 'b' : 'a'); } // stuffed rolls down both sides and across the knee
  if (make === 'tuisku') { side(-0.008, -Z + 0.03, 0.007, all); side(-0.004, 0.01, 0.007, all); K.blob([-X + 0.03, 0.12, Z - 0.004], [0.034, 0.09, 0.03], 'f', { e: 2.6 }); } // two thin lines, and a cushion under the knee
  // the leg, its straps and the skate behind it
  K.blob([-0.01, -0.02, Z + 0.035], [0.062, 0.34, 0.055], 'h', { e: 2.4, ni: 10, nj: 14 });
  for (const [y, t] of { gooli: [[-0.22, 0.014], [0, 0.014], [0.2, 0.014]], routa: [[-0.16, 0.034], [0.16, 0.034]], halla: [[-0.28, 0.011], [-0.15, 0.011], [-0.02, 0.011], [0.11, 0.011], [0.24, 0.011]], tuisku: [[-0.2, 0.012], [-0.04, 0.03], [0.22, 0.012]] }[make]) K.blob([-0.01, y, Z + 0.035], [0.069, t, 0.062], 'g', { e: 3, ni: 6, nj: 14 });
  K.blob([-0.03, -Y + 0.085, Z + 0.03], [0.045, 0.05, 0.13], 0x1b1f24, { e: 2.8, ni: 10, nj: 14 }); K.blob([-0.03, -Y + 0.021, Z + 0.03], [0.005, 0.019, 0.14], 0xb9c4cb, { e: 5, ni: 6, nj: 10 });
  // the painted front, laid just over the board
  const front = sheetFor(M.e < 5 ? 20 : 10, 40, (t, v) => { const u = (t * 2 - 1) * 0.93, y = (v - 0.5) * (h - 0.012); return [u * (X - inset(y)), y, -(Z - 0.012) * (1 - Math.abs(u) ** M.e) ** (1 / M.e) - shin(y) * (1 - u * u) - (M.e < 5 ? 0.004 : 0.002)]; });
  { const n = front.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getZ(i) > 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  return [K.geometry(), front];
}

/* ---------- stick ---------- */
// Drawn flat (x along the blade from the heel, y up) at its real size, then given thickness.
function buildStick(make) {
  const M = STICKS[make], K = kit(), { blade: B, high: BH, width: PW, paddle: P, grip, above, curve } = STICK, w = PW / 2, on = onShaft, end = P + 0.01, thin = 0.0155, bar = (a, b, k) => [on(a, k), on(b, k), on(b, -k), on(a, -k)];
  const half = l => { const k = l > P - M.neck ? 1 - (l - P + M.neck) / (M.neck + 0.01) : 1, s = Math.sin(Math.min(1, Math.max(0, (l - 0.04) / (P - 0.04))) * Math.PI); return thin + (w * (1 - (1 - M.waist) * s) - thin) * (M.neck > 0.06 ? k * k * (3 - 2 * k) : k); };
  const steps = M.waist < 1 || M.neck > 0.06 ? Array.from({ length: 25 }, (_, i) => 0.04 + (end - 0.04) * i / 24) : [0.04, P - M.neck, end], hug = (a, b, tilt, k = 0) => [on(a + tilt, half(a + tilt) + k), on(b + tilt, half(b + tilt) + k), on(b, -half(b) - k), on(a, -half(a) - k)];
  K.slab([...steps.map(l => on(l, half(l))), ...[...steps].reverse().map(l => on(l, -half(l)))], STICK.thick, 'a'); // paddle with its shoulders
  K.slab(bar(P, grip + above, thin), 0.02, 'e'); // shaft up past the fist
  K.slab(bar(grip + above - 0.09, grip + above + 0.004, 0.0185), 0.024, 'c'); // taped end
  for (const [a, b, tilt, color] of M.bands) K.slab(hug(a, b, tilt, 0.0005), STICK.thick + 0.002, color);
  if (make === 'halla') for (const k of [-0.4, 0.4]) K.slab([on(0.21, w * k + 0.0015), on(0.56, w * k + 0.0015), on(0.56, w * k - 0.0015), on(0.21, w * k - 0.0015)], STICK.thick + 0.0008, 0xb98350); // glued wood
  // blade: rounded toe, a slight bend, tape round a part of it
  const turn = x => Math.max(0, (x - B + M.toe) / M.toe) ** 2, up = x => BH - (0.036 + (M.toe > 0.05 ? 0.012 : 0)) * turn(x), down = x => 0.012 * turn(x);
  const piece = (a, b, k, thick, color) => { // slices along the blade, so that it bends evenly and the tape lies on it everywhere
    const n = 24, m = 20, at = (i, j) => { const x = a + (b - a) * i / n, t = j / m * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = (c ** 10 + s ** 10) ** -0.1, mid = (up(x) + down(x)) / 2; return [x, mid + s * q * (up(x) - mid + k), c * q * thick / 2 + curve * Math.max(0, x) ** 2]; };
    K.sheet(n, m, at, color, true); for (const e of [0, n]) { const o = [0, 1, 2].map(i => (at(e, 0)[i] + at(e, m / 2)[i]) / 2); K.sheet(1, m, (i, j) => (i ? at(e, e ? (m - j) % m : j) : o), color, true); }
  };
  piece(0, B, 0, STICK.thin, 'f'); piece(...M.tape, 0.0005, STICK.thin + 0.0016, 'g');
  return [K.geometry()];
}

/* ---------- the goalie's own body ---------- */
// What you see when you look down: a jersey (navy with red shoulders, as on the logo, until you choose your own), over the chest protector, and the pants.
// Torso: 0 at the neck, -1 at the hips (stretched to length). Limbs: from y=0 to y=1 with radius 1, set in place by `limb`.
function buildBody() {
  const J = kit(), S = kit(), L = kit(), { w, d } = TORSO, ring = 28, N = 20;
  const wide = v => (v < 0.12 ? 0.5 + 0.5 * Math.sin(v / 0.12 * Math.PI / 2) : 1 - 0.1 * Math.min(1, (v - 0.12) / 0.6)), deep = v => (v < 0.15 ? 0.55 + 0.45 * Math.sin(v / 0.15 * Math.PI / 2) : 1 + 0.06 * Math.sin((v - 0.15) / 0.85 * Math.PI));
  const at = (i, j) => { const v = i / N, a = j / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3); return [c * k * w * wide(v), -v, s * k * d * deep(v)]; };
  J.sheet(N, ring, at, 'a', true);
  J.sheet(1, ring, (i, j) => (i ? at(0, j) : [0, 0.03, 0]), 'a', true); J.sheet(1, ring, (i, j) => (i ? [0, -1.02, 0] : at(N, j)), 'a', true);
  const tube = (K, fat, color) => { K.sheet(12, 16, (i, j) => { const v = i / 12, a = j / 16 * Math.PI * 2; return [Math.cos(a) * fat(v), v, Math.sin(a) * fat(v)]; }, color, true); };
  tube(S, v => 1.02 + 0.14 * Math.sin(v * Math.PI), 'a'); // upper arm
  tube(L, v => 1.32 - 0.32 * v, 'a'); // forearm, narrower at the wrist
  const P = kit(); tube(P, v => 1.1 - 0.1 * v, 'h');
  const many = K => { const o = new T.InstancedMesh(K.geometry(), dyed(), 2); o.frustumCulled = false; return o; }, ball = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshLambertMaterial(), 6); ball.frustumCulled = false;
  ball.userData.slot = [...'effeff'].map(c => SLOT[c]); ball.userData.slot.forEach((c, i) => ball.setColorAt(i, new T.Color()));
  const jersey = new T.Mesh(J.geometry(), dyed()), upper = many(S), fore = many(L);
  // A brand's jersey is this same cut with other areas (JERSEYS): the letters are set again, point by point, in the order they were drawn.
  const cut = make => { const M = JERSEYS[make], set = (g, list) => { g.userData.slot = list.map(c => SLOT[c] ?? -1); list.forEach((c, i) => { if (typeof c === 'number') { const k = new T.Color(c); g.attributes.color.setXYZ(i, k.r, k.g, k.b); } }); }, rows = (n, m, f) => Array.from({ length: (n + 1) * (m + 1) }, (_, i) => f(Math.floor(i / (m + 1)), i % (m + 1))), body = i => M.body(i / N);
    set(jersey.geometry, [...rows(N, ring, body), ...rows(1, ring, () => body(0)), ...rows(1, ring, () => body(N))]); set(upper.geometry, rows(12, 16, M.upper)); set(fore.geometry, rows(12, 16, M.fore)); };
  // the name on the chest
  const badge = make => { const [a, b] = JERSEYS[make].name; return sheetFor(12, 3, (u, v) => { const y = b + (a - b) * v, t = -Math.PI / 2 + (0.5 - u) * 1.4, c = Math.cos(t), s = Math.sin(t), k = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3); return [c * k * (w * wide(y) + 0.004), -y, s * k * (d * deep(y) + 0.004)]; }); };
  return { jersey, upper, fore, thigh: many(P), ball, cut, badge }; // ball: shoulders, elbows and wrists, so the sleeves bend without a gap
}

const FLIPPED = 1; // the pad whose picture is mirrored

/* ---------- all of it ---------- */
const BUILD = { glove: buildCatcher, blocker: buildBlocker, pads: buildPad, stick: buildStick }, built = new Map(); // shapes are made the first time a brand is worn, and kept
const shapesOf = (part, make) => { const k = part + ':' + make; if (!built.has(k)) built.set(k, BUILD[part](make)); return built.get(k); };
export function buildGear(scene) {
  const start = plain(), group = (part, ...mats) => { const g = new T.Group(); shapesOf(part, start[part].make).forEach((s, i) => { const m = new T.Mesh(s, mats[i]); if (s.morphAttributes.position) { m.updateMorphTargets(); m.frustumCulled = false; } g.add(m); }); return g; };
  const painted = (w, h, o) => new T.MeshLambertMaterial({ map: picture(w, h), side: T.DoubleSide, ...o }), label = (w, h) => painted(w, h, { side: T.FrontSide, transparent: true, depthWrite: false });
  const glove = group('glove', dyed(), painted(512, 512, { alphaTest: 0.5 }), label(384, 96)), blocker = group('blocker', painted(256, 480), dyed()), stick = group('stick', dyed()), cuffName = glove.children[2]; cuffName.material.side = T.DoubleSide;
  // the name on both sides of the paddle
  const sides = label(512, 64), names = [1, -1].map(side => { const o = new T.Mesh(new T.PlaneGeometry(0.34, 0.0425), sides), a = onShaft(0.36), b = onShaft(0.6), m = onShaft(0.5); o.position.set(m.x, m.y, side * (STICK.thick / 2 + 0.0015)); o.rotation.set(0, side > 0 ? 0 : Math.PI, side * Math.atan2(b.y - a.y, b.x - a.x) + Math.PI); stick.add(o); return o; });
  // the second pad is the first one mirrored; only its painted front is its own, or its letters would be mirrored too
  const board = dyed(), pads = [-1, 1].map(side => { const p = group('pads', board, painted(256, 768)); p.scale.x = side; return p; });
  const own = buildBody(), badge = new T.Mesh(own.badge('gooli'), label(384, 128)), flesh = [own.jersey, own.upper, own.fore, own.thigh, own.ball], soft = [stick, ...pads], all = [glove, blocker, ...soft]; own.jersey.add(badge); scene.add(...all, ...flesh);
  const M4 = new T.Matrix4(), way = new T.Vector3(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), size = new T.Vector3(), spot = new T.Vector3();
  const limb = (mesh, i, { a, b, r }) => { way.copy(b).sub(a); const l = way.length(); Q.setFromUnitVectors(UP, way.divideScalar(l || 1)); mesh.setMatrixAt(i, M4.compose(spot.copy(a), Q, size.set(r, l, r))); };
  const knob = (i, p, r) => own.ball.setMatrixAt(i, M4.compose(spot.copy(p), Q.identity(), size.setScalar(r)));
  const mats = [stick.children[0].material, board, ...pads.map(p => p.children[1].material)]; let worn = start, left = true;
  const redo = (mesh, draw) => { const t = mesh.material.map, c = t?.image; if (!c) return; /* the ghost has no pictures */ draw(c.getContext('2d'), c.width, c.height); t.needsUpdate = true; };
  const only = (mesh, part, size, flip) => { const o = worn[part]; redo(mesh, (c, w, h) => { c.clearRect(0, 0, w, h); letters(c, o.name, w / 2, h * 0.53, w * 0.96, size, tints(part, o)[NAME], flip, { font: FONTS[o.make] }); }); mesh.visible = !!o.name; }; // a picture with nothing but the name
  const shape = (g, part) => shapesOf(part, worn[part].make).forEach((s, i) => { g.children[i].geometry = s; });
  // the pictures that are drawn the other way round for the other hand
  const boardArt = () => { const o = worn.blocker; redo(blocker.children[0], (c, w, h) => BLOCKER_ART[o.make](c, w, h, tints('blocker', o), o.name, !left)); }, byHand = () => { boardArt(); only(cuffName, 'glove', 92, !left); only(names[0], 'stick', 60, !left); names[1].visible = names[0].visible; };
  return {
    glove, blocker, stick, pads, own,
    // which hand wears what: the models are mirrored for the other hand
    squeeze(k) { for (const m of glove.children) m.morphTargetInfluences[0] = k; }, // 0 open, 1 closed
    hands(gloveLeft) { if (gloveLeft === left) return; left = gloveLeft; glove.scale.x = blocker.scale.x = stick.scale.z = gloveLeft ? 1 : -1; byHand(); },
    // puts on a set from paint.js
    wear(g) {
      worn = g; const color = Object.fromEntries(Object.keys(g).filter(p => g[p]?.paint).map(p => [p, tints(p, g[p])])); shape(glove, 'glove'); shape(blocker, 'blocker'); shape(stick, 'stick'); pads.forEach(p => shape(p, 'pads'));
      dyeShape(glove.children[0].geometry, color.glove); dyeShape(blocker.children[1].geometry, color.blocker); dyeShape(stick.children[0].geometry, color.stick); dyeShape(pads[0].children[0].geometry, color.pads); byHand();
      redo(glove.children[1], (c, w) => palmArt(c, w, g.glove.make, color.glove[6], color.glove[7])); pads.forEach((p, i) => redo(p.children[1], (c, w, h) => PAD_ART[g.pads.make](c, w, h, color.pads, g.pads.name, i === FLIPPED)));
      const { make } = g.jersey; if (own.made !== make) { own.made = make; own.cut(make); badge.geometry.dispose(); badge.geometry = own.badge(make); } only(badge, 'jersey', 118, false);
      for (const m of [own.jersey, own.upper, own.fore, own.thigh]) dyeShape(m.geometry, color.jersey); own.ball.userData.slot.forEach((s, i) => own.ball.setColorAt(i, new T.Color(color.jersey[s]))); own.ball.instanceColor.needsUpdate = true;
    },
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
