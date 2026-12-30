// Builds assets/player.bin + player.json: a human head and neck (Quaternius, CC0)
// in hockey gear made here, as one skinned mesh so a player is one draw call.
// Only needed when the look of the gear changes:
//   node tools/bake-player.mjs "<folder with Superhero_Male_FullBody.gltf>" "<T_Superhero_Male_Ligh.png>"
// The pack: https://quaternius.itch.io/universal-base-characters (needs ffmpeg for the texture)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GRIP } from '../src/pose.js'; // where the stick runs through the hand
const [dir, skinPng] = process.argv.slice(2), out = new URL('../assets/', import.meta.url);

/* ---------- read the model ---------- */
const G = JSON.parse(fs.readFileSync(path.join(dir, 'Superhero_Male_FullBody.gltf'))), bin = fs.readFileSync(path.join(dir, decodeURIComponent(G.buffers[0].uri)));
const acc = i => {
  const a = G.accessors[i], v = G.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType], c = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
  const o = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(o, o + a.count * c * T.BYTES_PER_ELEMENT));
};
const skin = G.skins[0], inv = acc(skin.inverseBindMatrices);
const joint = {}; skin.joints.forEach((q, k) => { const m = inv.subarray(k * 16, k * 16 + 16); joint[G.nodes[q].name] = [0, 1, 2].map(r => -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14])); });
const BONES = { hips: 'pelvis', spine1: 'spine_01', spine2: 'spine_02', spine3: 'spine_03', neck: 'neck_01', head: 'Head' };
for (const [s, n] of [['L', 'l'], ['R', 'r']]) Object.assign(BONES, { ['clav' + s]: 'clavicle_' + n, ['arm' + s]: 'upperarm_' + n, ['fore' + s]: 'lowerarm_' + n, ['hand' + s]: 'hand_' + n, ['thigh' + s]: 'thigh_' + n, ['shin' + s]: 'calf_' + n, ['foot' + s]: 'foot_' + n });
const names = Object.keys(BONES), id = n => names.indexOf(n), J = n => joint[BONES[n]];

/* ---------- collect vertices ---------- */
const V = []; let tris = []; // V: [x,y,z, nx,ny,nz, r,g,b, [[bone,weight]..], [u,v] on the number patches]
const tag = part => { for (const t of tris) t.part ??= part; }; // names everything built since the last call
const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const C = { jersey: hex(0xf1f4f7), white: hex(0xf4f7fa), orange: hex(0xf26a21), navy: hex(0x1a2747), palm: hex(0xe6dcc8), black: hex(0x15191d), grey: hex(0x4a545e), steel: hex(0xc9d3da) };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mirror = f => { for (const s of [1, -1]) f(s, s > 0 ? 'L' : 'R'); };

// tube through rings; rings: {c, u, v, ru, rv, col, w}; e: superellipse exponent
function loft(rings, seg, flip, e = 2.3, caps = false) {
  const P = rings.map(r => Array.from({ length: seg }, (_, i) => {
    const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e), k = q * (1 + (r.fold || 0) * Math.sin(t * 5 + r.c[1] * 31 + r.c[0] * 27));
    return [0, 1, 2].map(j => r.c[j] + r.u[j] * r.ru * c * k + r.v[j] * r.rv * s * k);
  }));
  const N = P.map((row, i) => row.map((p, j) => {
    const a = P[Math.max(0, i - 1)][j], b = P[Math.min(P.length - 1, i + 1)][j], c = row[(j + seg - 1) % seg], d = row[(j + 1) % seg];
    const x = [0, 1, 2].map(k => b[k] - a[k]), y = [0, 1, 2].map(k => d[k] - c[k]); const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1;
    return n.map(k => k / l * (flip ? -1 : 1));
  }));
  for (let i = 0; i < rings.length - 1; i++) {
    const o = V.length, col = rings[i].col;
    for (const r of [i, i + 1]) for (let j = 0; j < seg; j++) V.push([...P[r][j], ...N[r][j], ...col, rings[r].w(P[r][j])]);
    for (let j = 0; j < seg; j++) { const a = o + j, b = o + (j + 1) % seg, c = a + seg, d = b + seg; flip ? tris.push([a, b, c], [b, d, c]) : tris.push([a, c, b], [b, c, d]); }
  }
  if (caps) for (const i of [0, rings.length - 1]) {
    const o = V.length, r = rings[i], q = rings[i ? i - 1 : 1], n = [0, 1, 2].map(k => r.c[k] - q.c[k]), l = Math.hypot(...n) || 1, nn = n.map(k => k / l), col = rings[Math.min(i, rings.length - 2)].col;
    V.push([...r.c, ...nn, ...col, r.w(r.c)]); P[i].forEach(p => V.push([...p, ...nn, ...col, r.w(p)]));
    for (let j = 0; j < seg; j++) tris.push([o, o + 1 + j, o + 1 + (j + 1) % seg]);
  }
}
// rounded box; keep(p) can cut holes; e: 2 = ball, bigger = boxier
function blob(c, h, col, w, { e = 3, seg = 16, row = 10, keep = null } = {}) {
  const o = V.length, sp = (v, p) => Math.sign(v) * Math.abs(v) ** p, q = 2 / e;
  for (let i = 0; i <= row; i++) for (let j = 0; j <= seg; j++) {
    const a = (i / row - 0.5) * Math.PI, b = j / seg * Math.PI * 2, x = sp(Math.cos(a), q) * sp(Math.cos(b), q), y = sp(Math.sin(a), q), z = sp(Math.cos(a), q) * sp(Math.sin(b), q);
    const n = [sp(x, e - 1) / h[0], sp(y, e - 1) / h[1], sp(z, e - 1) / h[2]], l = Math.hypot(...n) || 1;
    const p = [c[0] + x * h[0], c[1] + y * h[1], c[2] + z * h[2]]; V.push([...p, ...n.map(k => k / l), ...(typeof col === 'function' ? col(p) : col), w]);
  }
  for (let i = 0; i < row; i++) for (let j = 0; j < seg; j++) {
    const a = o + i * (seg + 1) + j, b = a + 1, c2 = a + seg + 1, d = c2 + 1;
    for (const t of [[a, c2, b], [b, c2, d]]) if (!keep || t.every(k => keep(V[k]))) tris.push(t);
  }
}
// round tube through points, with its own radius at each; wide stretches it along z
function tube(pts, rad, col, w, wide = 1, seg = 9) {
  const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), L = pts.length, P = [], R = [];
  for (let i = 0; i < L - 1; i++) for (const t of i === L - 2 ? [0, 0.5, 1] : [0, 0.5]) { const n = [i - 1, i, i + 1, i + 2].map(k => clamp(k, 0, L - 1)); P.push([0, 1, 2].map(k => cat(...n.map(q => pts[q][k]), t))); R.push(cat(...n.map(q => rad[q]), t)); }
  const o = V.length, unit = a => { const l = Math.hypot(...a) || 1; return a.map(k => k / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let side = null;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = unit(b.map((x, k) => x - a[k]));
    side = unit(cr(t, side ? cr(side, t) : Math.abs(t[2]) > 0.8 ? [1, 0, 0] : cr([0, 0, 1], t))); const up = cr(side, t);
    for (let j = 0; j < seg; j++) { const q = j / seg * Math.PI * 2, n = [0, 1, 2].map(k => side[k] * Math.cos(q) + up[k] * Math.sin(q)); V.push([p[0] + n[0] * R[i], p[1] + n[1] * R[i], p[2] + n[2] * R[i] * wide, ...n, ...col, w]); }
    if (i) for (let j = 0; j < seg; j++) { const c = o + i * seg + j, d = o + i * seg + (j + 1) % seg; tris.push([c - seg, d - seg, c], [d - seg, d, c]); }
  });
  for (const i of [0, P.length - 1]) { const n = unit(P[i].map((x, k) => x - P[i ? i - 1 : 1][k])), m = V.length; V.push([...P[i], ...n, ...col, w]); for (let j = 0; j < seg; j++) tris.push([m, o + i * seg + j, o + i * seg + (j + 1) % seg]); }
}
const solid = n => [[id(n), 1]];

/* ---------- head and neck from the model, colours from its texture ---------- */
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', skinPng, '-vf', 'scale=1024:1024', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 26 });
const texel = (u, v) => { const x = clamp(Math.floor((u - Math.floor(u)) * 1024), 0, 1023), y = clamp(Math.floor((v - Math.floor(v)) * 1024), 0, 1023), o = (y * 1024 + x) * 3; return [raw[o], raw[o + 1], raw[o + 2]]; };
const boneOf = skin.joints.map(q => names.findIndex(n => BONES[n] === G.nodes[q].name));
const span = {};
for (const [mesh, color] of [['SuperHero_Male', texel], ['Eyes', null], ['Eyebrows', () => [52, 36, 26]]]) {
  const p = G.meshes[G.nodes.find(n => n.name === mesh).mesh].primitives[0], A = p.attributes, P = acc(A.POSITION), N = acc(A.NORMAL), U = acc(A.TEXCOORD_0), Jn = acc(A.JOINTS_0), W = acc(A.WEIGHTS_0), I = acc(p.indices), map = new Map(), first = V.length;
  // the eyeball's iris and pupil are painted by distance from the front of the eye
  const eye = i => { const s = Math.sign(P[i * 3]), d = Math.hypot(P[i * 3] - s * 0.0335, P[i * 3 + 1] - 1.699); return d < 0.0028 ? [12, 12, 14] : d < 0.0066 ? [74, 104, 128] : [232, 234, 236]; };
  for (let t = 0; t < I.length; t += 3) {
    const T = [I[t], I[t + 1], I[t + 2]]; if (!T.every(i => P[i * 3 + 1] > 1.56 || (P[i * 3 + 1] > 1.47 && Math.hypot(P[i * 3], P[i * 3 + 2] + 0.03) < 0.078))) continue;
    tris.push(T.map(i => {
      if (!map.has(i)) {
        const w = []; for (let k = 0; k < 4; k++) if (W[i * 4 + k] > 0.01) w.push([Math.max(0, boneOf[Jn[i * 4 + k]]), W[i * 4 + k]]);
        map.set(i, V.length); V.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], ...(color ? color(U[i * 2], U[i * 2 + 1]) : eye(i)), mesh === 'SuperHero_Male' ? w : solid('head')]);
      }
      return map.get(i);
    }));
  }
  span[mesh] = [first, V.length];
}

/* ---------- jersey ---------- */
const chain = [['hips', 0.97], ['spine1', 1.08], ['spine2', 1.19], ['spine3', 1.31]];
tag('head');
const torsoW = p => {
  const y = p[1]; let w = [];
  if (y <= 0.97) { const k = clamp((0.95 - y) / 0.2, 0, 1) * 0.3 * sm(0.02, 0.12, Math.abs(p[0])); w = [[id('hips'), 1 - k], [id(p[0] > 0 ? 'thighL' : 'thighR'), k]]; }
  else if (y >= 1.31) w = [[id('spine3'), 1]];
  else for (let i = 0; i < 3; i++) if (y >= chain[i][1] && y < chain[i + 1][1]) { const k = sm(chain[i][1], chain[i + 1][1], y); w = [[id(chain[i][0]), 1 - k], [id(chain[i + 1][0]), k]]; }
  return w;
};
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const T = [[0.735, 0.25, 0.2, 'jersey'], [0.79, 0.25, 0.198, 'jersey'], [0.83, 0.248, 0.196, 'jersey'], [0.86, 0.246, 0.194, 'jersey'], [0.95, 0.232, 0.182, 'jersey'], [1.05, 0.216, 0.164, 'jersey'], [1.15, 0.218, 0.168, 'jersey'], [1.25, 0.234, 0.174, 'jersey'], [1.34, 0.25, 0.174, 'jersey'], [1.41, 0.252, 0.164, 'jersey'], [1.46, 0.232, 0.146, 'jersey'], [1.5, 0.176, 0.122, 'jersey'], [1.515, 0.142, 0.115, 'jersey'], [1.53, 0.116, 0.108, 'jersey'], [1.55, 0.094, 0.1, 'jersey']];
loft(T.map(([y, a, b, col]) => ({ c: [0, y, y > 1.45 ? -0.035 : -0.03], u: X, v: Z, ru: a, rv: b, col: C[col], w: torsoW, fold: y < 1.3 ? 0.018 : 0 })), 30, false, 2.4);
tag('torso');
// neck guard: closes the collar and hides where the model's skin ends
const guardW = p => { const k = sm(1.49, 1.57, p[1]); return [[id('spine3'), 1 - k], [id('neck'), k]]; };
loft([[1.495, 0.115, 0.09, -0.04], [1.52, 0.112, 0.104, -0.034], [1.545, 0.088, 0.09, -0.032], [1.57, 0.077, 0.083, -0.027], [1.592, 0.073, 0.08, -0.021], [1.6, 0.066, 0.073, -0.02]].map(([y, a, b, z]) => ({ c: [0, y, z], u: X, v: Z, ru: a, rv: b, col: C.navy, w: guardW })), 24, false, 2.1);
tag('guard');
mirror((s, n) => {
  const w = p => { const x = Math.abs(p[0]); if (x < 0.3) { const k = sm(0.13, 0.27, x); return [[id('spine3'), 1 - k], [id('arm' + n), k]]; } const k = sm(0.395, 0.53, x); return [[id('arm' + n), 1 - k], [id('fore' + n), k]]; };
  const A = [[0.13, 0.085, 'jersey'], [0.17, 0.108, 'jersey'], [0.22, 0.115, 'jersey'], [0.27, 0.108, 'jersey'], [0.33, 0.096, 'jersey'], [0.39, 0.09, 'jersey'], [0.43, 0.092, 'jersey'], [0.465, 0.096, 'jersey'], [0.5, 0.092, 'jersey'], [0.535, 0.087, 'jersey'], [0.56, 0.084, 'jersey'], [0.61, 0.071, 'jersey'], [0.655, 0.066, 'jersey'], [0.675, 0.06, 'jersey']];
  loft(A.map(([x, r, col]) => ({ c: [s * x, 1.452 - (x < 0.22 ? (0.22 - x) * 0.3 : 0), -0.064], u: Y, v: Z, ru: r, rv: r * 1.02, col: C[col], w, fold: 0.03 })), 18, s > 0, 2.2);

  blob([s * 0.2, 1.445, -0.06], [0.125, 0.096, 0.112], C.jersey, [[id('spine3'), 0.55], [id('arm' + n), 0.45]], { e: 2.3, seg: 18, row: 12 });
  tag('sleeve' + n);

  /* ---------- pants, socks ---------- */
  const lw = p => { const y = p[1]; if (y > 0.8) { const k = sm(0.8, 0.98, y); return [[id('thigh' + n), 1 - k], [id('hips'), k]]; } const k = sm(0.62, 0.47, y); return [[id('thigh' + n), 1 - k], [id('shin' + n), k]]; };
  const sock = p => { const k = sm(0.62, 0.47, p[1]); return [[id('thigh' + n), 1 - k], [id('shin' + n), k]]; };
  const Q = [[0.98, 0.075, 0.12, 'navy'], [0.9, 0.095, 0.135, 'navy'], [0.8, 0.114, 0.148, 'navy'], [0.7, 0.12, 0.138, 'navy'], [0.6, 0.114, 0.128, 'navy'], [0.55, 0.112, 0.124, 'navy'], [0.525, 0.11, 0.122, 'navy'], [0.49, 0.106, 0.116, 'navy']];
  loft(Q.map(([y, a, b, col]) => ({ c: [s * 0.117, y, -0.035], u: X, v: Z, ru: a, rv: b, col: C[col], w: lw, fold: 0.012 })), 18, true, 2.6);
  tag('pants');
  const S = [[0.6, 0.082, 0.094, -0.03, 'jersey'], [0.54, 0.084, 0.1, -0.022, 'jersey'], [0.47, 0.08, 0.094, -0.028, 'jersey'], [0.4, 0.077, 0.088, -0.038, 'jersey'], [0.365, 0.076, 0.086, -0.042, 'jersey'], [0.34, 0.075, 0.084, -0.045, 'jersey'], [0.305, 0.073, 0.081, -0.05, 'jersey'], [0.23, 0.066, 0.072, -0.062, 'jersey'], [0.17, 0.06, 0.066, -0.07, 'jersey']];
  loft(S.map(([y, a, b, z, col]) => ({ c: [s * 0.114, y, z], u: X, v: Z, ru: a, rv: b, col: C[col], w: sock })), 16, true, 2.2);
  tag('sock');

  /* ---------- skate: boot, holder, steel; the ice is at y = -0.065 ---------- */
  const f = solid('foot' + n), x0 = s * 0.114;
  loft([[0.235, 0.058, 0.066, -0.082], [0.2, 0.06, 0.07, -0.084], [0.13, 0.057, 0.078, -0.078], [0.08, 0.052, 0.085, -0.07]].map(([y, a, b, z]) => ({ c: [x0, y, z], u: X, v: Z, ru: a, rv: b, col: C.black, w: () => f })), 14, true, 2.3);
  loft([[-0.158, 0.04, 0.045, 0.05], [-0.13, 0.047, 0.06, 0.06], [-0.05, 0.049, 0.062, 0.06], [0.03, 0.05, 0.052, 0.05], [0.09, 0.05, 0.043, 0.041], [0.135, 0.04, 0.034, 0.034], [0.158, 0.02, 0.02, 0.03]].map(([z, a, b, y]) => ({ c: [x0, y, z], u: X, v: Y, ru: a, rv: b, col: C.black, w: () => f })), 14, true, 2.6, true);
  blob([x0, 0.17, 0.0], [0.03, 0.06, 0.012], C.white, f, { seg: 8, row: 6 });
  for (const z of [-0.09, 0.075]) blob([x0, -0.018, z], [0.016, 0.026, 0.055], C.white, f, { seg: 8, row: 6 });
  blob([x0, -0.05, -0.005], [0.0035, 0.016, 0.148], C.steel, f, { e: 4, seg: 10, row: 4 });

  /* ---------- glove: fingers and thumb wrapped around the stick ---------- */
  // u: across the stick, away from the wrist; v: towards the back of the hand; w: along the stick, towards the blade
  const h = solid('hand' + n), g = x => s * x, H = J('hand' + n), cg = Math.cos(GRIP.tilt), sg = Math.sin(GRIP.tilt);
  const BIG = 1.13, at = (u, v, w) => [H[0] + s * (GRIP.x + (u * cg + w * sg) * BIG), H[1] + GRIP.y + v * BIG, H[2] + (w * cg - u * sg) * BIG];
  const roll = (path, r, col) => tube(path.map(q => at(...q)), r, col, h);
  // a block of padding: middle, half sizes (along the finger, thick, across), turned by `a` around the stick
  const pad = (u, v, w, hu, hv, hw, a, col = C.navy, lean = 0) => {
    const o = V.length; blob([0, 0, 0], [hu * BIG, hv * BIG, hw * BIG], col, h, { e: 4.5, seg: 12, row: 6 });
    const ca = Math.cos(a), sa = Math.sin(a), cl = Math.cos(lean), sl = Math.sin(lean), spin = (x, y, z) => { const x1 = x * cl + z * sl, z1 = z * cl - x * sl; return [x1 * ca - y * sa, x1 * sa + y * ca, z1]; };
    for (const q of V.slice(o)) { const P = at(...spin(q[0], q[1], q[2]).map((x, k) => x / BIG + [u, v, w][k])), n = spin(q[3], q[4], q[5]); [q[0], q[1], q[2]] = P; [q[3], q[4], q[5]] = [s * (n[0] * cg + n[2] * sg), n[1], -n[0] * sg + n[2] * cg]; }
  };
  // each finger: a light inside that closes around the stick, two blocks of padding outside
  [[0.046, 1, 0.1], [0.0155, 1.04, 0.03], [-0.0145, 1, -0.02], [-0.043, 0.9, -0.08]].forEach(([w, k, fan]) => {
    roll([[-0.03, 0.03, w * 0.95], [0.004, 0.034, w], [0.027 * k, 0.022, w], [0.032 * k, 0.0, w], [0.024 * k, -0.022, w], [0.004, -0.031, w], [-0.016, -0.026, w]], [0.012, 0.0125, 0.012, 0.0125, 0.012, 0.0125, 0.009], C.palm);
    pad(0.024 * k, 0.041, w, 0.024 * k, 0.012, 0.0138, -0.62, C.navy, fan);
    pad(0.046 * k, 0.008, w, 0.0215 * k, 0.0115, 0.0135, -1.55);
    pad(0.034 * k, -0.029, w, 0.0165 * k, 0.0105, 0.013, -2.5);
  });
  // back of the hand: two rows of blocks, then the big one under the cuff
  for (const w of [0.045, 0.0155, -0.0145, -0.043]) { pad(-0.018, 0.057, w, 0.0175, 0.0125, 0.0138, -0.12); pad(-0.054, 0.058, w * 0.98, 0.0165, 0.013, 0.0138, 0.05); }
  tube([at(-0.1, 0.024, -0.008), at(-0.07, 0.03, 0), at(-0.035, 0.036, 0), at(0.0, 0.038, 0)], [0.038, 0.034, 0.024, 0.012], C.navy, h, 1.65); // the hand itself
  tube([at(-0.075, 0.008, -0.006), at(-0.05, 0.014, -0.004), at(-0.02, 0.026, -0.002)], [0.02, 0.022, 0.014], C.palm, h, 2.1); // leather palm
  // thumb: lies along the stick towards the blade, over the side the fingers come round to
  roll([[-0.07, 0.022, 0.034], [-0.05, 0.004, 0.058], [-0.034, -0.014, 0.078], [-0.014, -0.03, 0.094], [0.0, -0.036, 0.102]], [0.022, 0.021, 0.016, 0.0145, 0.009], C.navy);
  pad(-0.059, 0.004, 0.066, 0.017, 0.0125, 0.024, 0.95, C.navy, 0.25);
  pad(-0.033, -0.03, 0.097, 0.0165, 0.0115, 0.0215, 0.75, C.navy, 0.35);
  loft([[0.632, 0.076], [0.645, 0.077], [0.668, 0.075], [0.7, 0.069], [0.714, 0.054]].map(([x, r], i) => ({ c: [g(x), 1.456, -0.064], u: Y, v: Z, ru: r, rv: r * 1.06, col: i === 1 ? C.orange : C.navy, w: () => solid('fore' + n) })), 14, s > 0, 2.4, true); // stiff cuff, stays with the forearm
});

/* ---------- helmet ---------- */
const hd = solid('head'), hc = [0, 1.722, -0.012];
const open = v => v[1] > 1.752 - 0.02 * Math.abs(v[0]) / 0.1 || (v[2] < 0.012 && v[1] > 1.655 + clamp((v[2] + 0.06) * 0.5, -0.02, 0.05));
blob(hc, [0.1, 0.112, 0.127], C.white, hd, { e: 2.35, seg: 40, row: 28, keep: open });
blob([0, 1.79, -0.02], [0.05, 0.052, 0.1], C.white, hd, { e: 2.6, seg: 16, row: 10 });
blob([0, 1.76, 0.085], [0.082, 0.009, 0.034], C.white, hd, { e: 2.6, seg: 20, row: 6 });
mirror(s => { blob([s * 0.0985, 1.7, -0.005], [0.008, 0.034, 0.028], C.white, hd, { seg: 10, row: 8 }); });
loft(Array.from({ length: 13 }, (_, i) => { const t = (i / 12 - 0.5) * 2.5, c = Math.cos(t); return { c: [Math.sin(t) * 0.082, 1.68 - 0.082 * c, 0.0 + 0.045 * c], u: Y, v: Z, ru: 0.003, rv: 0.009, col: C.black, w: () => hd }; }), 6, false);

tag('rest');

/* ---------- number and name: patches laid on the cloth, so they bend with it ---------- */
const mix = (a, b, k) => { const w = new Map(); for (const [q, m] of [[a, 1 - k], [b, k]]) for (const [bone, x] of q[9]) w.set(bone, (w.get(bone) || 0) + x * m); return [...a.slice(0, 9).map((x, i) => x + (b[i] - x) * k), [...w]]; };
// first point of `part` that a ray from o along d meets
function hit(part, o, d) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  let best = null, near = 1e9;
  for (const t of tris) if (t.part === part) {
    const [a, b, c] = t.map(i => V[i]), e = sub(b, a), f = sub(c, a), h = cr(d, f), det = dot(e, h); if (Math.abs(det) < 1e-12) continue;
    const s = sub(o, a), u = dot(s, h) / det, q = cr(s, e), v = dot(d, q) / det, k = dot(f, q) / det;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 && k > 0 && k < near) { near = k; best = u + v > 1e-9 ? mix(a, mix(b, c, v / (u + v)), u + v) : a; }
  }
  if (!best) throw new Error('patch is off the ' + part); return best;
}
// at(i, j) with i, j in 0..1 (right, up) gives the ray's start; uv: [left, bottom, right, top] in the picture
function patch(part, at, d, uv, nx, ny) {
  const o = V.length;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const q = hit(part, at(i / nx, j / ny), d).slice(0, 10); for (let k = 0; k < 3; k++) q[k] -= d[k] * 0.005; q[10] = [uv[0] + (uv[2] - uv[0]) * i / nx, uv[1] + (uv[3] - uv[1]) * j / ny]; V.push(q); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; tris.push([a, a + 1, b], [a + 1, b + 1, b]); }
  tag('marks');
}
const NUM = [0, 0, 0.5, 1], NAME = [0.5, 0.375, 1, 0.625];
patch('torso', (i, j) => [0.15 - i * 0.3, 1.03 + j * 0.3, -1], [0, 0, 1], NUM, 20, 16);
patch('torso', (i, j) => [-0.15 + i * 0.3, 1.36 + j * 0.075, 1], [0, 0, -1], NAME, 20, 6);
patch('torso', (i, j) => [-0.12 + i * 0.24, 1.1 + j * 0.24, 1], [0, 0, -1], [0.5, 0, 0.6875, 0.375], 14, 12); // the logo of the team
const turn = 0.1, dn = [0, -Math.cos(turn), -Math.sin(turn)]; // the side of the arm the goalie sees with both hands on the stick
mirror((s, n) => patch('sleeve' + n, (i, j) => { const k = s * (0.0575 - i * 0.115); return [s * (0.435 - j * 0.115), 1.452 - dn[1] + k * dn[2], -0.064 - dn[2] - k * dn[1]]; }, dn, NUM, 10, 8));

/* ---------- stripes: cut the cloth along a line so the edge between two colours is sharp ---------- */
function paint(part, f, edges, cols) {
  const made = new Map();
  tris = tris.flatMap(t => {
    if (!part.includes(t.part)) return [t];
    const out = [];
    cols.forEach((col, k) => {
      let poly = t.map(i => ({ q: V[i], f: f(V[i]), key: String(i) }));
      for (const [lim, sign] of [[edges[k - 1], 1], [edges[k], -1]]) if (lim !== undefined) poly = poly.flatMap((a, i) => {
        const b = poly[(i + 1) % poly.length], x = (a.f - lim) * sign, y = (b.f - lim) * sign, r = x >= 0 ? [a] : [];
        if (x * y < 0) { const [p, q] = a.key < b.key ? [a, b] : [b, a]; r.push({ q: mix(p.q, q.q, (lim - p.f) / (q.f - p.f)), f: lim, key: `(${p.key}|${q.key}@${lim})` }); }
        return r;
      });
      if (poly.length < 3) return;
      const ids = poly.map(p => { const key = p.key + '#' + k; if (!made.has(key)) { const q = p.q.slice(); if (col) [q[6], q[7], q[8]] = C[col]; made.set(key, V.length); V.push(q); } return made.get(key); });
      for (let i = 1; i < ids.length - 1; i++) { const n = [ids[0], ids[i], ids[i + 1]]; n.part = t.part; out.push(n); }
    });
    return out;
  });
}
const bands = (from, wide, gap) => [from, from + wide, from + wide + gap, from + 2 * wide + gap, from + 2 * wide + 2 * gap, from + 3 * wide + 2 * gap], TRIO = [null, 'navy', null, 'orange', null, 'navy', null];
const sleeves = ['sleeveL', 'sleeveR'], across = p => Math.abs(p[0]), height = p => p[1];
paint(['torso'], height, bands(0.775, 0.024, 0.006), TRIO);
paint(['sock'], height, bands(0.3, 0.026, 0.006), TRIO);
paint(sleeves, across, bands(0.475, 0.024, 0.006), TRIO);
paint(['torso', ...sleeves], p => Math.min(p[1] - 1.495 + 0.05 * sm(-0.03, -0.1, p[2]) + 0.42 * Math.max(0, across(p) - 0.07), 0.315 - across(p)), [0, 0.014], [null, 'orange', 'navy']);
paint(['torso'], height, [1.532], [null, 'orange']);

/* ---------- write ---------- */
tris.sort((a, b) => (a.part === 'marks') - (b.part === 'marks')); // the patches come last: they have their own material
// make every triangle face the way its normals point
for (const t of tris) {
  const [a, b, c] = t.map(i => V[i]), x = [0, 1, 2].map(k => b[k] - a[k]), y = [0, 1, 2].map(k => c[k] - a[k]);
  const g = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  if (g.reduce((s, v, k) => s + v * (a[3 + k] + b[3 + k] + c[3 + k]), 0) < 0) [t[1], t[2]] = [t[2], t[1]];
}
// the model's arms are short for a man of this height: 15% longer between shoulder and cuff
const ARM = [0.212, 0.66, 1.15], longer = x => { const a = Math.abs(x); return Math.sign(x) * (a <= ARM[0] ? a : a <= ARM[1] ? ARM[0] + (a - ARM[0]) * ARM[2] : a + (ARM[1] - ARM[0]) * (ARM[2] - 1)); };
for (const q of V) if (q[1] > 1.2) q[0] = longer(q[0]);
const used = [...new Set(tris.flat())], re = new Map(used.map((v, i) => [v, i])), n = used.length;
const uv = new Uint16Array(n * 2), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), idx = new Uint16Array(tris.length * 3);
used.forEach((v, i) => {
  const q = V[v]; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = q[k]; nor[i * 4 + k] = Math.round(q[3 + k] * 127); col[i * 4 + k] = q[6 + k]; } col[i * 4 + 3] = 255; if (q[10]) q[10].forEach((x, k) => { uv[i * 2 + k] = Math.round(x * 65535); });
  const w = q[9].filter(e => e[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = w.reduce((s, e) => s + e[1], 0); let rest = 255;
  w.forEach((e, k) => { const x = k === w.length - 1 ? rest : Math.round(e[1] / sum * 255); si[i * 4 + k] = e[0]; sw[i * 4 + k] = x; rest -= x; });
});
tris.flat().forEach((v, i) => { idx[i] = re.get(v); });
const bufs = { position: pos, normal: nor, color: col, skinIndex: si, skinWeight: sw, uv, index: idx }, parts = {}, chunks = []; let off = 0;
for (const [k, a] of Object.entries(bufs)) { const b = Buffer.from(a.buffer), pad = (4 - b.length % 4) % 4; parts[k] = [off, a.length]; chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; }
const [f0, f1] = span.SuperHero_Male, face = used.reduce((r, v, i) => (v >= f0 && v < f1 ? [Math.min(r[0], i), Math.max(r[1], i + 1)] : r), [1e9, 0]);
fs.writeFileSync(new URL('player.bin', out), Buffer.concat(chunks));
fs.writeFileSync(new URL('player.json', out), JSON.stringify({ about: 'Head and neck: Universal Base Characters by Quaternius, CC0 1.0. Gear: tools/bake-player.mjs.', vertices: n, triangles: tris.length, marks: tris.filter(t => t.part === 'marks').length, face, parts, joints: Object.fromEntries(names.map(k => [k, J(k).map((x, i) => +(i === 0 && J(k)[1] > 1.2 ? longer(x) : x).toFixed(4))])) }, null, 1));
console.log(n, 'vertices', tris.length, 'triangles', (off / 1024).toFixed(0), 'KB', 'face', face);
