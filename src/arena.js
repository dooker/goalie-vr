// The building around the rink: boards, glass, stands full of people, light ribbons, roof and lamps.
// Made after photos of real Finnish arenas, but every name on the boards is made up. Everything still and in few pieces:
// each function below is one draw call, and nothing here is lit, so its light and dark is painted in.
import * as T from 'three';
import { RINK } from './logic.js';
import { BENCH, BOX } from './match.js';
import { CLUBS, ink } from './clubs.js';
import { hex, css } from './paint.js';

const { x: X, near: N, far: F, r: R } = RINK, Q = R * Math.PI / 2, WIDE = 2 * (X - R), LONG = N - F - 2 * R;
const LINES = [[X - R, N, -1, 0, 0, 1, WIDE], [-X + R, N - R, 0], [-X, N - R, 0, -1, -1, 0, LONG], [-X + R, F + R, 1], [-X + R, F, 1, 0, 0, -1, WIDE], [X - R, F + R, 2], [X, F + R, 0, 1, 1, 0, LONG], [X - R, N - R, 3]];
export const AROUND = 2 * WIDE + 2 * LONG + 4 * Q;
// s metres along the boards (behind the goal towards the left, then all the way round), `off` metres outside them. n: which way is out.
export function around(s, off = 0) {
  s = ((s % AROUND) + AROUND) % AROUND;
  for (const l of LINES) {
    const long = l.length > 3 ? l[6] : Q; if (s > long) { s -= long; continue; }
    if (l.length > 3) return { x: l[0] + l[2] * s + l[4] * off, z: l[1] + l[3] * s + l[5] * off, nx: l[4], nz: l[5], k: 1 };
    const a = (l[2] + s / Q) * Math.PI / 2, nx = -Math.sin(a), nz = Math.cos(a); return { x: l[0] + nx * (R + off), z: l[1] + nz * (R + off), nx, nz, k: (R + off) / R };
  }
  return around(0, off);
}
const STOPS = []; { let s = 0; for (const l of LINES) { const n = l.length > 3 ? Math.ceil(l[6] / 9) : 10, long = l.length > 3 ? l[6] : Q; for (let i = 0; i < n; i++) STOPS.push(s + long * i / n); s += long; } STOPS.push(AROUND); }
// The benches are on the goalie's right (match.js says where): there is no glass in front of them. From and to, along the boards.
const RIGHT = 2 * WIDE + LONG + 3 * Q, OPEN = [BENCH.them, BENCH.us].map(z => [-0.5, 0.5].map(k => RIGHT + z + k * BENCH.long - (F + R))); for (const o of OPEN) STOPS.push(...o); STOPS.sort((a, b) => a - b);

// A band all the way round. bands: [off, y] below, [off, y] above, colour, brightness below and above, and which part of the picture's height. per: metres for one picture.
function sweep(bands, material, per = 1, skip = []) {
  const pos = [], uv = [], col = [], idx = [], c = new T.Color();
  for (const [lo, hi, color = 0xffffff, dark = 1, light = dark, v0 = 0, v1 = 1, slip = 0] of bands) {
    STOPS.forEach((s, i) => { // the last point is the first again
      const at = pos.length / 3; for (const [[off, y], v, k] of [[lo, v0, dark], [hi, v1, light]]) { const p = around(s === AROUND ? 0 : s, off); pos.push(p.x, y, p.z); uv.push(s / per + slip, v); c.set(color).multiplyScalar(k).toArray(col, col.length); }
      if (i && !skip.some(([a, b]) => s > a + 0.01 && s < b + 0.01)) idx.push(at - 2, at, at + 1, at - 2, at + 1, at - 1);
    });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (material.vertexColors) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, material); m.frustumCulled = false; return m;
}
export function picture(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return Object.assign(t, o);
}
const FONT = 'system-ui, sans-serif', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8';
const say = (g, s, x, y, size, color, weight = 900, more = '') => { g.font = `${more} ${weight} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
// Made-up brands, the same as on the gear.
const ADS = [['I GOOLI!', '#fff', RED], ['ROUTA', '#fff', NAVY], ['HALLA', '#f6fafc', BLUE], ['TUISKU', '#e8f3fa', '#1f7a4a'], ['I GOOLI!', NAVY, YEL], ['ROUTA', '#f6fafc', RED], ['HALLA', BLUE, '#fff'], ['TUISKU', '#fff', NAVY]];

const RISE = 0.42, STEP = 0.85, ROWS = 11, FLOOR = 0.7, FRONT = 1.7; // the lower stand
const UP = FRONT + ROWS * STEP, LOW = FLOOR + ROWS * RISE; // where it ends

export function buildArena(scene) {
  scene.background = new T.Color(0x050b12); scene.fog = new T.Fog(0x050b12, 30, 125);
  const plain = new T.MeshBasicMaterial({ vertexColors: true });
  scene.add(boards(), kicks(plain), stands(plain), upper(), ribbons(), roof(plain), lamps(), banners(), ...people(), glass()); benches(scene);
}

function boards() { // white with ads, some of them on a colour
  const per = AROUND / 4;
  return sweep([[[0, 0.2], [0, 1.08]]], new T.MeshBasicMaterial({ map: picture(4096, 128, (g, w, h) => {
    const one = w / ADS.length; ADS.forEach(([name, back, front], i) => {
      const x = i * one; g.fillStyle = back === '#fff' || back[1] === 'f' || back[1] === 'e' ? '#f4f8fa' : back; g.fillRect(x, 0, one, h); say(g, name, x + one / 2, h * 0.54, 84, front, 900, 'italic');
      g.fillStyle = 'rgba(11,34,51,.35)'; g.fillRect(x, 0, 2, h); g.fillRect(x + one / 2, 0, 1, h * 0.12);
    });
    const shade = g.createLinearGradient(0, 0, 0, h); shade.addColorStop(0, 'rgba(255,255,255,.12)'); shade.addColorStop(0.5, 'rgba(255,255,255,0)'); shade.addColorStop(1, 'rgba(11,34,51,.2)'); g.fillStyle = shade; g.fillRect(0, 0, w, h);
  }) }), per);
}
// What stands behind the benches: a wall with the name of the team, and the doors.
// What the walls behind the benches say: [the others, you].
export const walls = { paint: () => {} };
export function benches(scene) {
  const g = new T.BufferGeometry(), pos = [], uv = [], idx = []; [[BENCH.us, 1, BENCH.long], [BENCH.them, 1, BENCH.long], [BOX.us, -1, 4], [BOX.them, -1, 4]].forEach(([z, side, long], i) => { const x = side * (X + 1.62), a = z - side * long / 2, b = z + side * long / 2, at = pos.length / 3; pos.push(x, 0, a, x, 0, b, x, 1.95, b, x, 1.95, a); const wide = long === 4 ? 1 / 3 : 1, v = 1 - (i % 2 + 1) / 2; uv.push(0, v, wide, v, wide, v + 0.5, 0, v + 0.5); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); });
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const draw = (c, w, h, clubs = [CLUBS[1], CLUBS[0]]) => { [clubs[1], clubs[0]].forEach(({ name, paint }, i) => { const ink2 = ink(paint); c.fillStyle = css(hex(paint[0])); c.fillRect(0, i * h / 2, w, h / 2); c.fillStyle = css(hex(paint[1])); c.fillRect(0, (i + 0.44) * h / 2, w, h * 0.03); for (const k of [0.17, 0.5, 0.83]) say(c, name, w * k, (i + 0.24) * h / 2, name.length > 7 ? 46 : 60, ink2.fill, 900, 'italic'); }); };
  const map = picture(1024, 512, draw), m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, map })); scene.add(m); walls.paint = clubs => { draw(map.image.getContext('2d'), 1024, 512, clubs); map.needsUpdate = true; }; return m;
}
function kicks(m) { // the yellow plate at the ice, the blue rail on top
  return sweep([[[-0.02, 0], [-0.02, 0.2], 0xffd447, 0.8, 1], [[-0.02, 0.2], [0, 0.2], 0xffd447, 1], [[-0.03, 1.08], [-0.03, 1.16], 0x1d5fb8, 0.9, 1], [[-0.03, 1.16], [0.14, 1.16], 0x1d5fb8, 1.25]], m);
}
function glass() { // hardly there: a little white, a post every 2.4 metres and the light along the top
  const per = AROUND / 60;
  const m = sweep([[[0.05, 1.16], [0.05, 2.95]]], new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(256, 256, (g, w, h) => {
    const veil = g.createLinearGradient(0, 0, w, h); veil.addColorStop(0, 'rgba(205,228,242,.05)'); veil.addColorStop(0.45, 'rgba(225,240,250,.13)'); veil.addColorStop(0.55, 'rgba(205,228,242,.05)'); veil.addColorStop(1, 'rgba(205,228,242,.07)'); g.fillStyle = veil; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(190,208,220,.75)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); g.fillStyle = 'rgba(230,242,250,.6)'; g.fillRect(0, 0, w, 4);
  }) }), per, OPEN); m.renderOrder = -1; return m; // before the puck's shadow and the signs, which are nearer
}
function stands(m) { // concrete steps with blue seats, the wall behind them, and dark all the way up
  const bands = [[[0.14, 1.12], [0.14, 0], 0x101c27, 1], [[0, 0], [FRONT, 0], 0x16232f, 1], [[FRONT, 0], [FRONT, FLOOR], 0x22333f, 1]];
  for (let r = 0; r < ROWS; r++) { const a = FRONT + r * STEP, y = FLOOR + r * RISE, k = 1 - 0.55 * r / ROWS; bands.push([[a, y], [a + STEP, y], 0x3a4d5b, k], [[a + STEP, y], [a + STEP, y + RISE], 0x1b3f66, k * 0.75, k]); }
  bands.push([[UP, LOW], [UP, LOW + 1.2], 0x0d1822, 1], [[UP, LOW + 1.9], [UP + 0.6, LOW + 1.9], 0x0a141d, 1], [[UP + 0.6, LOW + 1.9], [UP + 0.6, LOW + 3.5], 0x0c1620, 1], [[UP + 0.6, LOW + 3.5], [UP - 0.2, LOW + 3.5], 0x060d14, 1], [[UP + 4.2, LOW + 10.5], [UP + 4.2, 18.5], 0x070e15, 1], [[UP + 4.2, 18.5], [UP - 9, 19.5], 0x070e15, 1]);
  return sweep(bands, m);
}
const LEDS = [[LOW + 1.2, LOW + 1.9, UP - 0.05], [LOW + 3.5, LOW + 4.2, UP - 0.25]];
function ribbons() { // two bands of light
  const m = sweep(LEDS.map(([a, b, off]) => [[off, a], [off, b]]), new T.MeshBasicMaterial({ fog: false, map: picture(2048, 64, (g, w, h) => {
    const back = g.createLinearGradient(0, 0, w, 0); for (const [at, c] of [[0, '#0f3f8f'], [0.25, '#1d5fb8'], [0.3, '#a8141f'], [0.55, '#d8212f'], [0.6, '#0f3f8f'], [1, '#0f3f8f']]) back.addColorStop(at, c); g.fillStyle = back; g.fillRect(0, 0, w, h);
    [['I GOOLI!', '#fff'], ['ROUTA', '#cfe4ff'], ['I GOOLI!', '#fff'], ['TUISKU', '#ffe1e3'], ['HALLA', '#cfe4ff'], ['I GOOLI!', YEL]].forEach(([s, c], i) => { const x = (i + 0.5) * w / 6; say(g, s, x, h * 0.54, 44, c); g.fillStyle = 'rgba(255,255,255,.55)'; for (const d of [-128, 128]) g.fillRect(x + d - 14, h / 2 - 3, 28, 6); });
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); // the lamps it is made of
  }) }), AROUND / 4); m.name = 'ribbons'; return m; // the show before a game lets them beat with the music
}

const COATS = [0x1b2b3a, 0x22384b, 0x141d27, 0x2b3742, 0x3b2a26, 0x1d5fb8, 0xb61d2a, 0xd9e2e8, 0xc9a93a, 0x4a5966, 0x173a63, 0x7b2430], SKIN = [0xe2b391, 0xd6a27e, 0xc08a66, 0x8a5a3c, 0xeac3a5];
const some = a => a[Math.floor(Math.random() * a.length)];
// The lower stand: a body and a head for everyone, two draw calls. Darker towards the back.
function people() {
  const list = [];
  for (let r = 0; r < ROWS; r++) { const off = FRONT + (r + 0.42) * STEP; for (let s = 0.3; s < AROUND;) { const p = around(s, off); s += 0.62 / p.k; if (s % 11.5 < 1.3 || Math.random() < 0.13) continue; list.push({ p, r, y: FLOOR + r * RISE, up: Math.random() < 0.06 ? 0.3 : Math.random() * 0.06, k: (1 - 0.6 * r / ROWS) * (0.8 + Math.random() * 0.3) }); } }
  const body = shape([[0.25, 0, 0.17], [0.27, 0.62, 0.13], [0.13, 0.76, 0.08]], [0.35, 0.95, 1.15]), head = shape([[0.06, -0.14, 0.09], [0.11, 0.02, 0.12], [0.115, 0.03, 0.13], [0.04, 0.15, 0.04]], [0.8, 1.1, 0.24, 0.2]);
  const plainBody = shape([[0.25, 0, 0.17], [0.24, 0.74, 0.1]], [0.45, 1.05]), plainHead = shape([[0.09, -0.14, 0.09], [0.115, 0.04, 0.13], [0.05, 0.15, 0.04]], [1, 0.75, 0.2]), part = (a, b) => list.filter(({ p }) => p.z > a && p.z <= b);
  return [seat(part(0, 99), body, head), seat(part(-20, 0), body, head), seat(part(-99, -20), plainBody, plainHead)].flat(); // behind the goalie, near and far: what nobody looks at costs nothing, and the far ones are simpler
}
function seat(list, body, head) {
  const m = new T.MeshBasicMaterial({ vertexColors: true }), A = new T.InstancedMesh(body, m, list.length), B = new T.InstancedMesh(head, m, list.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(), c = new T.Color();
  list.forEach(({ p, y, up: stands, k }, i) => {
    const big = 0.92 + Math.random() * 0.16; q.setFromAxisAngle(up, Math.atan2(-p.nx, -p.nz) + (Math.random() - 0.5) * 0.5);
    A.setMatrixAt(i, M.compose(v.set(p.x, y + 0.32 + stands, p.z), q, one.set(big, big, big))); A.setColorAt(i, c.set(some(COATS)).multiplyScalar(k));
    B.setMatrixAt(i, M.compose(v.set(p.x - p.nx * 0.04, y + 0.32 + stands + 0.9 * big, p.z - p.nz * 0.04), q, one.set(big * 0.9, big * 1.12, big))); B.setColorAt(i, c.set(some(SKIN)).multiplyScalar(k * 0.9));
  });
  return [A, B];
}
// An upper body as seen from the ice: front, sides and shoulders. rings: half width, height, half depth. The back is never seen.
function shape(rings, light) {
  const pos = [], col = [], idx = []; rings.forEach(([w, y, d], i) => { for (const [x, z, k] of [[-w, -d, 0.6], [-w * 0.8, d, 0.9], [w * 0.8, d, 1], [w, -d, 0.6]]) { pos.push(x, y, z); col.push(k * light[i], k * light[i], k * light[i]); } });
  for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < 3; i++) { const a = r * 4 + i; idx.push(a, a + 1, a + 5, a, a + 5, a + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// The upper stand is far away: a painted crowd on a slope.
function upper() {
  // steeper than a real one: from the ice you would only see hats
  const rows = 10, rise = 0.64, bands = Array.from({ length: rows }, (_, r) => [[UP + r * 0.42, LOW + 4.2 + r * rise], [UP + r * 0.42, LOW + 4.2 + (r + 1) * rise], 0xffffff, 1.1 - 0.07 * r, 1.1 - 0.07 * r, r / rows, (r + 1) / rows, 0]);
  return sweep(bands, new T.MeshBasicMaterial({ vertexColors: true, map: picture(2048, 512, (g, w, h) => {
    g.fillStyle = '#070d13'; g.fillRect(0, 0, w, h); const css = (hex, k) => { const c = new T.Color(hex); return `rgb(${[c.r, c.g, c.b].map(v => Math.round(255 * Math.sqrt(v) * k)).join()})`; };
    for (let r = 0; r < rows; r++) { const y = r * h / rows, k = 0.55; g.save(); g.beginPath(); g.rect(0, y, w, h / rows); g.clip(); g.fillStyle = '#0d1f30'; g.fillRect(0, y + 22, w, 40); // one row of people, seen down to the chest
      for (let x = 24; x < w - 24; x += 48) { if (x % 1024 < 90 || Math.random() < 0.14) continue; const a = x + (Math.random() - 0.5) * 10, d = Math.random() * 5; g.fillStyle = css(some(COATS), k); g.beginPath(); g.roundRect(a - 21, y + 24 + d, 42, 50, 13); g.fill(); g.fillStyle = css(some(SKIN), k * 0.9); g.beginPath(); g.ellipse(a, y + 15 + d, 9, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(14,11,10,.85)'; g.beginPath(); g.ellipse(a, y + 9 + d, 9.6, 7, 0, 0, 7); g.fill(); if (Math.random() < 0.02) { g.fillStyle = '#dfeaf2'; g.fillRect(a + 12, y + 28, 5, 8); } }
      g.restore(); }
  }) }), AROUND / 8);
}

const TOP = 15.5;
function sticks(list, color = 0x1c2831) { // thin beams from a to b in one mesh. list: [a, b, thickness, brightness, colour]
  const pos = [], col = [], idx = [], c = new T.Color(), u = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), side = new T.Vector3(1, 0, 0);
  for (const [a, b, w = 0.1, k = 1, own = color] of list) {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.crossVectors(d, Math.abs(d.y) > 0.9 ? side : up).normalize().multiplyScalar(w / 2); v.crossVectors(u, d).normalize().multiplyScalar(w / 2);
    const at = pos.length / 3; for (const p of [a, b]) for (const [i, j, l] of [[-1, -1, 1], [1, -1, 1], [1, 1, 0.55], [-1, 1, 0.55]]) { pos.push(p[0] + u.x * i + v.x * j, p[1] + u.y * i + v.y * j, p[2] + u.z * i + v.z * j); c.set(own).multiplyScalar(k * l).toArray(col, col.length); }
    for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; idx.push(at + i, at + 4 + i, at + 4 + n, at + i, at + 4 + n, at + n); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
function roof(m) { // steel under the roof, and the net at the other end
  const list = [], H = 1.7, W = 23;
  for (let z = N + 11; z > F - 4; z -= 7.5) { list.push([[-W, TOP, z], [W, TOP, z], 0.22], [[-W, TOP + H, z], [W, TOP + H, z], 0.22, 0.7]); for (let i = 0; i < 14; i++) { const x = -W + i * W / 7, y = i % 2 ? TOP + H : TOP; list.push([[x, y, z], [x + W / 7, i % 2 ? TOP : TOP + H, z], 0.11, 0.9]); } }
  for (const x of [-13, -6.5, 6.5, 13]) list.push([[x, TOP - 0.1, N + 12], [x, TOP - 0.1, F - 5], 0.26, 1.2]);
  const z = F + 4, d = z - 0.9, RED = 0xd8212f, NET = 0xb9c6cf; for (const x of [-0.94, 0.94]) list.push([[x, 0, z], [x, 1.25, z], 0.07, 1, RED], [[x, 0, z], [x, 0, d], 0.06, 1, RED], [[x, 1.25, z], [x, 0.9, d], 0.04, 1, NET]); list.push([[-0.97, 1.25, z], [0.97, 1.25, z], 0.07, 1.5, RED], [[-0.94, 0, d], [0.94, 0, d], 0.06, 1, RED]);
  for (let i = -4; i <= 4; i++) list.push([[i * 0.2, 0, d], [i * 0.2, 0.9, d], 0.02, 1, NET], [[i * 0.2, 0.9, d], [i * 0.2, 1.22, z], 0.02, 1, NET]); for (let y = 0.2; y < 1; y += 0.2) list.push([[-0.94, y, d], [0.94, y, d], 0.02, 1, NET]);
  const o = new T.Mesh(sticks(list), Object.assign(m.clone(), { side: T.DoubleSide })); o.frustumCulled = false; return o;
}
// Lamps in long rows, each with its glow; turned to whoever stands in the goal.
export const LAMPS = []; for (const x of [-13, -6.5, 6.5, 13]) for (let z = N + 6.4; z > F + 2; z -= 5.2) LAMPS.push([x, TOP - 0.45, z]);
function lamps() {
  const pos = [], uv = [], idx = [], u = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3();
  for (const p of LAMPS) { const s = 1.5; d.set(-p[0], 1.6 - p[1], 6 - p[2]).normalize(); u.set(0, 1, 0).cross(d).normalize().multiplyScalar(s); v.crossVectors(d, u).normalize().multiplyScalar(s); const at = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(p[0] + u.x * i + v.x * j, p[1] + u.y * i + v.y * j, p[2] + u.z * i + v.z * j); uv.push((i + 1) / 2, (j + 1) / 2); } idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, map: picture(128, 128, (g, w) => {
    const c = w / 2, r = g.createRadialGradient(c, c, 2, c, c, c); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.16, 'rgba(235,245,255,.9)'); r.addColorStop(0.26, 'rgba(190,220,255,.28)'); r.addColorStop(0.55, 'rgba(150,195,255,.07)'); r.addColorStop(1, 'rgba(120,170,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w);
  }) })); o.frustumCulled = false; o.renderOrder = -2; return o;
}
function banners() { // under the roof at the other end
  const pos = [], uv = [], idx = [], n = 6; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 3 + (i < n / 2 ? -9 : 9), at = i * 4, z = F + 6; pos.push(x - 1.1, 11.2, z, x + 1.1, 11.2, z, x + 1.1, 14.9, z, x - 1.1, 14.9, z); uv.push(i / n, 0, (i + 1) / n, 0, (i + 1) / n, 1, i / n, 1); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new T.Mesh(g, new T.MeshBasicMaterial({ fog: false, map: picture(1536, 432, (g, w, h) => { for (let i = 0; i < n; i++) { const o = w / n, x = i * o, back = i % 2 ? '#6d1119' : '#123a70'; g.fillStyle = back; g.fillRect(x, 0, o, h); g.strokeStyle = '#a8904a'; g.lineWidth = 8; g.strokeRect(x + 10, 10, o - 20, h - 20); say(g, 'I GOOLI!', x + o / 2, 92, 44, '#d5dee4', 900, 'italic'); say(g, '★', x + o / 2, 205, 110, '#c9a93a'); say(g, '1 2 3 4 5 6'.split(' ')[i], x + o / 2, 340, 110, '#d5dee4'); } }) }));
}

// The cube the scoreboard is the front of, hanging from the roof. One mesh; w, h: the size of the board.
export function hangCube(w, h, y) {
  const deep = 4, a = w / 2 + 0.16, b = h / 2 + 0.16, z = -0.03, list = []; for (const x of [-a + 0.4, a - 0.4]) for (const d of [-0.5, -deep + 0.5]) list.push([[x, b, d], [x * 1.25, TOP - y, d], 0.05, 1.6]);
  const g = sticks(list), pos = [...g.attributes.position.array], col = [...g.attributes.color.array], idx = [...g.index.array], c = new T.Color();
  const face = (p, color, k = 1) => { const at = pos.length / 3; p.forEach(q => { pos.push(...q); c.set(color).multiplyScalar(k).toArray(col, col.length); }); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
  const D = z - deep, e = b - 0.3; face([[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]], 0x1a242d); face([[a, -b, z], [a, -b, D], [a, b, D], [a, b, z]], 0x0d1720); face([[-a, -b, D], [-a, -b, z], [-a, b, z], [-a, b, D]], 0x0d1720); face([[a, -b, D], [-a, -b, D], [-a, b, D], [a, b, D]], 0x0d1720); face([[-a, -b, D], [a, -b, D], [a, -b, z], [-a, -b, z]], 0x060c12);
  for (const s of [-1, 1]) face(s > 0 ? [[a + 0.01, -e, z - 0.3], [a + 0.01, -e, D + 0.3], [a + 0.01, e, D + 0.3], [a + 0.01, e, z - 0.3]] : [[-a - 0.01, -e, D + 0.3], [-a - 0.01, -e, z - 0.3], [-a - 0.01, e, z - 0.3], [-a - 0.01, e, D + 0.3]], 0x1d5fb8, 0.8); // its other screens
  face([[a - 0.3, -e, D - 0.01], [-a + 0.3, -e, D - 0.01], [-a + 0.3, e, D - 0.01], [a - 0.3, e, D - 0.01]], 0x1d5fb8, 0.8);
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new T.Float32BufferAttribute(col, 3)); o.setIndex(idx);
  return new T.Mesh(o, new T.MeshBasicMaterial({ vertexColors: true }));
}
