// Your dressing room: your gear on a stand in your place, your masks and trophies in the cabinet, and your best saves in frames on the wall. main.js hides the
// rink while it is open and puts the gear on its stand; the menu board hangs in the middle. Built when you come in, and only then does it cost anything.
import * as T from 'three';
import { MASKS, artCount } from './masks.js';
import { PLACES } from './logic.js';
import { hex } from './paint.js';
import { buildHead } from './head.js';
export const STAND = { x: -1.72, z: -1.9, yaw: 2.35 }; // where your gear stands, turned to you
const W = 3.1, BACK = -2.62, FRONT = 2.2, HIGH = 3.1, WOOD = 0x8a6242, DARKER = 0x5f4029, SHELF = { x: 0.94, w: 1.94, z: BACK + 0.2, masks: [1.36, 0.94], cups: 1.78, hooks: 0.84 }, METAL = [0xb87542, 0xc7d0d6, 0xf0b92e];
const FRAMES = [[-2.35, 2.52], [-1.58, 2.52], [1.52, 2.6, 0.3], [2.3, 2.6, 0.3]];

// Many simple shapes, each with a colour, made into one thing to draw.
function pile() {
  const pos = [], nor = [], col = [], c = new T.Color(), v = new T.Vector3(), N = new T.Matrix3();
  return {
    put(geo, color, x, y, z, turn = 0, size = 1) { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), turn), new T.Vector3(size, size, size)), g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal; c.set(color); N.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } geo.dispose(); },
    box(color, w, h, d, x, y, z, turn = 0) { this.put(new T.BoxGeometry(w, h, d), color, x, y, z, turn); }, // x, y, z: its middle
    done() { const g = new T.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); return g; },
  };
}
// The walls, the places of the others with their jerseys, the bench and the cabinet, in the colours of your team.
// goods: what you bought for the room (money.js)
function walls(paint, goods = []) {
  const has = id => goods.includes(id), GOLD = 0xe2ad28;
  const P = pile(), [a, b, c] = paint.map(hex), D = FRONT - BACK, mid = (FRONT + BACK) / 2;
  P.box(has('wood') ? 0x7a5333 : 0x2b3136, 2 * W, 0.04, D, 0, -0.02, mid); if (has('wood')) for (let i = 0; i < 31; i++) for (let k = 0; k < 3; k++) P.box([0xa9784c, 0xb98556, 0x9c6d43, 0xb27d50][(i * 7 + k * 5) % 4], 0.19, 0.008, D / 3 - 0.012, -W + 0.1 + i * 0.2, 0.001, BACK + D * (k + 0.5) / 3 + (i % 2 ? 0.12 : -0.12)); P.box(c, 2.5, 0.012, 1.7, 0, 0.006, -0.2); P.box(a, 2.3, 0.014, 1.5, 0, 0.007, -0.2); P.box(0x39424a, 2 * W, 0.04, D, 0, HIGH + 0.02, mid);
  for (const [w, x, z, turn] of [[2 * W, 0, BACK, 0], [2 * W, 0, FRONT, 0], [D, -W, mid, Math.PI / 2], [D, W, mid, Math.PI / 2]]) { P.box(0xc9d3d9, w, HIGH, 0.05, x, HIGH / 2, z, turn); P.box(a, w, 0.12, 0.062, x, 2.12, z, turn); P.box(b, w, 0.03, 0.064, x, 2.03, z, turn); }
  // a place on the bench: two sides, a shelf, the seat and a jersey on its hook. x, z: the middle at the wall; turn: which way it looks
  const place = (x, z, turn, w, jersey, gold = false) => { const WOOD = gold ? GOLD : 0x8a6242, DARKER = gold ? 0x3a2a12 : 0x5f4029, s = Math.sin(turn), k = Math.cos(turn), at = (u, y, d, bw, bh, bd, color) => P.box(color, bw, bh, bd, x + u * k + d * s, y, z - u * s + d * k, turn); at(0, 0.95, 0.04, w, 1.9, 0.03, DARKER); for (const q of [-1, 1]) at(q * w / 2, 0.95, 0.24, 0.04, 1.9, 0.44, WOOD); at(0, 1.9, 0.24, w + 0.04, 0.04, 0.46, WOOD); at(0, 0.44, 0.24, w - 0.03, 0.05, 0.42, WOOD); at(0, 0.2, 0.42, w - 0.03, 0.4, 0.03, DARKER);
    if (jersey) { at(0, 1.3, 0.13, 0.44, 0.62, 0.09, a); at(0, 1.1, 0.13, 0.45, 0.07, 0.1, b); for (const q of [-1, 1]) { at(q * 0.28, 1.36, 0.13, 0.14, 0.46, 0.08, a); at(q * 0.28, 1.2, 0.13, 0.15, 0.06, 0.09, b); } at(0, 1.98, 0.22, 0.24, 0.17, 0.27, c); at(0.05, 0.53, 0.26, 0.26, 0.13, 0.2, 0x1c2227); } };
  place(STAND.x - 0.1, BACK + 0.02, 0, 1.36, false, has('throne')); for (let i = 0; i < 4; i++) { if (!(i === 2 && has('arcade'))) place(-W + 0.02, -1.4 + i * 0.92, Math.PI / 2, 0.88, true); if (!((i === 1 || i === 2) && has('sofa'))) place(W - 0.02, -1.0 + i * 0.92, -Math.PI / 2, 0.88, true); } things(P, has, paint); for (let i = 0; i < 6; i++) place(-2.3 + i * 0.92, FRONT - 0.02, Math.PI, 0.88, true);
  const { x, w, z } = SHELF, m = x + w / 2; P.box(DARKER, w, 1.9, 0.03, m, 0.95, BACK + 0.04); for (const q of [x, x + w]) P.box(WOOD, 0.045, 2.32, 0.42, q, 1.16, z); for (const y of [...SHELF.masks, SHELF.cups, 2.32]) P.box(WOOD, w, 0.035, 0.42, m, y, z); P.box(WOOD, w, 0.5, 0.4, m, 0.25, z); for (const q of [-1, 1]) P.box(DARKER, w / 2 - 0.05, 0.4, 0.02, m + q * w / 4, 0.25, z + 0.21); return P.done();
}
// What stands in the room because you bought it.
function things(P, has, paint) {
  const [a, b] = paint.map(hex), leaf = [0x2f7d4a, 0x3c9658, 0x276a3e];
  if (has('plant')) { P.put(new T.CylinderGeometry(0.15, 0.11, 0.3, 18), b, -0.94, 0.15, -2.36); for (let i = 0; i < 15; i++) { const t = i * 2.4, up = 0.55 + 0.4 * (i % 5) / 4; P.put(new T.ConeGeometry(0.055, up, 5).translate(0, up / 2, 0).rotateZ(0.15 + 0.5 * ((i * 3) % 7) / 7).rotateY(t), leaf[i % 3], -0.94, 0.28, -2.36); } }
  if (has('stereo')) { P.box(0x5f4029, 1.3, 0.3, 0.36, 0, 0.17, -2.36); P.box(0x15191d, 0.42, 0.14, 0.28, 0, 0.39, -2.34); P.box(0x6fe0ff, 0.2, 0.04, 0.01, 0, 0.4, -2.196); for (const q of [-1, 1]) { P.put(new T.CylinderGeometry(0.018, 0.018, 0.02, 14).rotateX(Math.PI / 2), 0xb9c4cb, q * 0.16, 0.39, -2.195); P.box(0x15191d, 0.24, 0.32, 0.26, q * 0.44, 0.48, -2.35); for (const [y, r] of [[0.42, 0.085], [0.56, 0.045]]) { P.put(new T.CylinderGeometry(r, r, 0.02, 20).rotateX(Math.PI / 2), 0x39424a, q * 0.44, y, -2.215); P.put(new T.CylinderGeometry(r * 0.4, r * 0.4, 0.02, 16).rotateX(Math.PI / 2), 0xd8212f, q * 0.44, y, -2.208); } } }
  if (has('fridge')) { const x = 2.72, z = -1.8, t = -Math.PI / 2; P.box(0xd8212f, 0.6, 1.62, 0.62, x, 0.82, z, t); P.box(0x0f1c26, 0.5, 1.2, 0.02, x - 0.312, 0.92, z, t); P.box(0xffffff, 0.5, 0.16, 0.022, x - 0.312, 1.54, z, t); P.box(0xb9c4cb, 0.025, 0.5, 0.04, x - 0.335, 0.95, z + 0.26, t); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const c = [0x6fc3ea, 0xb4e02c, 0xee7623, 0xf3f5f6][r]; P.put(new T.CylinderGeometry(0.032, 0.032, 0.17, 10), c, x - 0.335, 0.47 + r * 0.28, z - 0.18 + k * 0.09); } for (let r = 0; r < 4; r++) P.box(0x6a7780, 0.5, 0.012, 0.06, x - 0.33, 0.375 + r * 0.28, z, t); }
  if (has('sofa')) { const x = 2.62, z = 0.38, t = -Math.PI / 2, L = 0x5a2f1d, M = 0x6e3b25; P.box(L, 1.76, 0.24, 0.74, x, 0.24, z, t); P.box(L, 1.76, 0.6, 0.2, x + 0.3, 0.56, z, t); for (const q of [-1, 1]) { P.box(L, 0.2, 0.46, 0.76, x, 0.35, z + q * 0.8, t); P.box(M, 0.68, 0.14, 0.56, x - 0.06, 0.42, z + q * 0.35, t); P.box(M, 0.66, 0.36, 0.12, x + 0.17, 0.66, z + q * 0.35, t); P.box(q > 0 ? a : b, 0.32, 0.3, 0.1, x + 0.02, 0.62, z + q * 0.52, t + q * 0.3); for (const f of [-0.3, 0.3]) P.box(0x1c2227, 0.05, 0.12, 0.05, x + f, 0.06, z + q * 0.78); } }
  if (has('arcade')) { const x = -2.68, z = 0.44, t = Math.PI / 2; P.box(a, 0.66, 0.95, 0.62, x, 0.475, z, t); P.box(a, 0.66, 0.86, 0.4, x - 0.11, 1.36, z, t); for (const q of [-1, 1]) P.box(b, 0.03, 1.78, 0.66, x + 0.01, 0.89, z + q * 0.335, t); P.box(0x15191d, 0.62, 0.04, 0.34, x + 0.2, 0.97, z, t); P.put(new T.BoxGeometry(0.54, 0.44, 0.03), 0x0b1d2a, x + 0.1, 1.27, z, t); P.box(0xcfeeff, 0.48, 0.38, 0.012, x + 0.118, 1.27, z, t); P.box(0x1d5fb8, 0.48, 0.012, 0.014, x + 0.119, 1.27, z, t); for (const q of [-1, 1]) P.box(0xd8212f, 0.012, 0.1, 0.014, x + 0.12, 1.27, z + q * 0.2, t); P.put(new T.CylinderGeometry(0.014, 0.014, 0.012, 10).rotateX(Math.PI / 2), 0x12181d, x + 0.122, 1.33, z - 0.06, t); P.box(0xffd447, 0.6, 0.16, 0.03, x + 0.1, 1.68, z, t); P.box(0x7a1420, 0.44, 0.06, 0.034, x + 0.102, 1.68, z, t); P.put(new T.CylinderGeometry(0.01, 0.01, 0.1, 8), 0xb9c4cb, x + 0.22, 1.03, z + 0.17); P.put(new T.SphereGeometry(0.026, 12, 10), 0xd8212f, x + 0.22, 1.09, z + 0.17); [0xffd447, 0x5fd38a, 0x6fc3ea].forEach((c, i) => P.put(new T.CylinderGeometry(0.02, 0.02, 0.02, 12), c, x + 0.22, 1, z - 0.02 - i * 0.07)); }
}
const lathe = pts => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 28);
// A cup for everything you won, and medals on hooks.
function prizes(list) {
  const P = pile(), cups = list.filter(t => t.kind === 'cup').slice(0, 7), medals = list.filter(t => t.kind === 'medal').slice(0, 9), { x, w, z } = SHELF;
  cups.forEach((t, i) => { const X = x + w * (i + 1) / (cups.length + 1), y = SHELF.cups + 0.018, m = METAL[t.metal - 1], big = t.rank === 1 ? 1.08 : t.rank === 2 ? 1.15 : 1; P.put(new T.CylinderGeometry(0.075, 0.085, 0.07, 24), 0x241812, X, y + 0.035 * big, z, 0, big); P.put(lathe([[0.055, 0.07], [0.018, 0.1], [0.014, 0.16], [0.03, 0.19], [0.08, 0.25], [0.098, 0.34], [0.104, 0.4], [0.097, 0.4], [0.085, 0.33], [0, 0.24]]), m, X, y, z, 0, big); for (const q of [-1, 1]) P.put(new T.TorusGeometry(0.052, 0.009, 8, 20).translate(q * 0.113, 0.32, 0), m, X, y, z, 0, big); });
  medals.forEach((t, i) => { const X = x + 0.12 + (w - 0.24) * (i + 0.5) / Math.max(5, medals.length), y = SHELF.hooks; for (const q of [-1, 1]) P.put(new T.BoxGeometry(0.02, 0.2, 0.004).rotateZ(q * 0.14).translate(q * 0.014, -0.02, 0), q < 0 ? 0xd8212f : 0x1d5fb8, X, y, z + 0.1); P.put(new T.CylinderGeometry(0.042, 0.042, 0.009, 28).rotateX(Math.PI / 2).translate(0, -0.15, 0), METAL[t.metal - 1], X, y, z + 0.1); P.put(new T.TorusGeometry(0.034, 0.004, 6, 24).translate(0, -0.15, 0.006), 0xffffff, X, y, z + 0.1); });
  return P.done();
}
// One of your best saves, as a picture: the net from where you stand, the corner that was saved, and how hard the shot was.
function picture(g, x, y, w, h, o, left) {
  g.fillStyle = '#17120e'; g.fillRect(x, y, w, h); g.fillStyle = '#f2efe6'; g.fillRect(x + 14, y + 14, w - 28, h - 28); if (!o) { g.fillStyle = '#9aa3a8'; g.font = '600 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Your next great save', x + w / 2, y + h / 2); return; }
  const X = x + 150, Y = y + 48, B = w - 300, H = 170, i = PLACES.findIndex(p => p[0] === o.place), top = o.place === 'TC'; g.strokeStyle = '#c3ccd1'; g.lineWidth = 2; for (let k = 1; k < 12; k++) { g.beginPath(); g.moveTo(X + B * k / 12, Y); g.lineTo(X + B * k / 12, Y + H); g.stroke(); } for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(X, Y + H * k / 8); g.lineTo(X + B, Y + H * k / 8); g.stroke(); }
  g.strokeStyle = '#d8212f'; g.lineWidth = 12; g.beginPath(); g.moveTo(X, Y + H); g.lineTo(X, Y); g.lineTo(X + B, Y); g.lineTo(X + B, Y + H); g.stroke(); const c = top ? 1 : i < 0 ? 1 : left ? i % 3 : 2 - i % 3, r = top || i < 0 ? 0 : Math.floor(i / 3), px = X + B * (c + 0.5) / 3, py = Y + H * (r + 0.5) / 3; g.fillStyle = 'rgba(29,95,184,.25)'; g.beginPath(); g.arc(px, py, 38, 0, 7); g.fill(); g.fillStyle = '#12181d'; g.beginPath(); g.ellipse(px, py, 20, 14, -0.3, 0, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#12181d'; g.font = '800 38px system-ui, sans-serif'; g.fillText(`${Math.round(o.kmh)} km/h`, x + w / 2, y + h - 82); g.fillStyle = '#4b5a64'; g.font = '500 27px system-ui, sans-serif'; g.fillText(PLACES[i]?.[1] ?? 'Top center', x + w / 2, y + h - 42);
}
// A name in glowing tubes.
function glow(g, name, paint) {
  const c = paint.map(hex).find(v => Math.max(v >> 16, v >> 8 & 255, v & 255) > 150 && Math.min(v >> 16, v >> 8 & 255, v & 255) < 120) ?? 0x35d0ff, css = '#' + c.toString(16).padStart(6, '0'); g.clearRect(0, 0, 1024, 192); g.fillStyle = '#10161c'; g.beginPath(); g.roundRect(8, 8, 1008, 176, 26); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let s = 128; const font = () => { g.font = `italic 800 ${s}px system-ui, sans-serif`; }; font(); s = Math.min(s, s * 920 / g.measureText(name).width); font();
  g.shadowColor = css; g.strokeStyle = css; for (const [blur, w] of [[44, 9], [22, 7]]) { g.shadowBlur = blur; g.lineWidth = w; g.strokeText(name, 512, 98); } g.shadowBlur = 5; g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.strokeText(name, 512, 98); g.shadowBlur = 0;
}
export function buildRoom(scene) {
  let made = null, open = false, hot = null, was = '';
  function make() {
    const group = new T.Group(), hall = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ vertexColors: true })), gold = new T.Mesh(new T.BufferGeometry(), new T.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x9a9a9a, side: T.DoubleSide })), c = document.createElement('canvas'); c.width = 1024; c.height = 768; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const art = new T.MeshBasicMaterial({ map: tex, fog: false }), frames = FRAMES.map(([x, y, off = 0.06], i) => { const g = new T.PlaneGeometry(0.68, 0.51), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (uv.getX(k) + i % 2) / 2, (uv.getY(k) + 1 - Math.floor(i / 2)) / 2); const m = new T.Mesh(g, art); m.position.set(x, y, BACK + off); return m; });
    const lamps = new T.Mesh((() => { const P = pile(); for (const x of [-1.5, 1.5]) P.box(0xffffff, 0.2, 0.03, 2.6, x, HIGH - 0.03, -0.4); return P.done(); })(), new T.MeshBasicMaterial({ color: 0xfff6e6, fog: false }));
    // the masks, six on each shelf; nobody is in them. The last one is the one you wear, on the stand
    const heads = MASKS.slice(0, 12).map((m, i) => { const g = new T.Group(), H = buildHead(g, true); H.head.visible = true; g.position.set(SHELF.x + SHELF.w * (i % 6 + 0.5) / 6, SHELF.masks[Math.floor(i / 6)] + 0.205, SHELF.z + 0.06); g.rotation.y = Math.PI + 0.55 * (g.position.x - 0.4) / 2; group.add(g); return { id: m.id, g, H }; });
    const own = new T.Group(), H = buildHead(own, true); H.head.visible = true; const pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.34, 12), new T.MeshLambertMaterial({ color: WOOD })); // the neon sign on the left wall, and the lights round your own place
    const nc = document.createElement('canvas'); nc.width = 1024; nc.height = 192; const nt = new T.CanvasTexture(nc); nt.colorSpace = T.SRGBColorSpace; const neon = new T.Mesh(new T.PlaneGeometry(2.6, 0.4875), new T.MeshBasicMaterial({ map: nt, transparent: true, depthWrite: false, fog: false })); neon.position.set(-W + 0.05, 2.55, -0.5); neon.rotation.y = Math.PI / 2; neon.raycast = () => {};
    const bulbs = new T.Mesh((() => { const P = pile(), x = STAND.x - 0.1, z = BACK + 0.5; for (let i = 0; i < 9; i++) P.put(new T.SphereGeometry(0.022, 10, 8), 0xffffff, x - 0.6 + i * 0.15, 1.93, z); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) P.put(new T.SphereGeometry(0.018, 10, 8), 0xffffff, x + q * 0.68, 0.35 + i * 0.18, z - 0.02); return P.done(); })(), new T.MeshBasicMaterial({ color: 0xffe9b0, fog: false }));
    group.add(own, pole, hall, gold, lamps, neon, bulbs, ...frames); scene.add(group); return { group, hall, gold, frames, heads, own, H, pole, c, tex, nc, nt, neon, bulbs };
  }
  const ball = new T.Sphere(), hit = new T.Vector3();
  return {
    get on() { return open; }, get group() { return made?.group; },
    // paint: your team's colours, gear and mask: what you wear, has: whether a mask is yours, prizes: trophies.js, saves: the ones for the wall
    open({ paint, gear, mask, has, trophies, saves, left, goods = [], team = '' }) {
      made ??= make(); const R = made; open = true; R.group.visible = true; R.saves = saves; const key = JSON.stringify([paint, goods, team, gear.cage, gear.jersey, mask, trophies, saves.map(o => o.id), left, artCount(), MASKS.map(m => has(m.id))]); if (key === was) return; was = key;
      R.hall.geometry.dispose(); R.hall.geometry = walls(paint, goods); R.neon.visible = goods.includes('neon'); R.bulbs.visible = goods.includes('throne'); if (R.neon.visible) glow(R.nc.getContext('2d'), team, paint); R.nt.needsUpdate = true; R.gold.geometry.dispose(); R.gold.geometry = prizes(trophies); R.gold.visible = trophies.length > 0; const g = R.c.getContext('2d'); FRAMES.forEach((_, i) => picture(g, i % 2 * 512, Math.floor(i / 2) * 384, 512, 384, saves[i], left)); R.tex.needsUpdate = true;
      for (const o of R.heads) { o.H.wear(gear, o.id); const k = has(o.id) ? 1 : 0.09; o.H.head.children.forEach(m => m.material.color.setScalar(k)); } R.H.wear(gear, mask);
    },
    // where the mask goes on the stand. at: where the eyes would be, q: which way they look, neck: the top of the chest
    stand(at, q, neck) { const { own, pole } = made; own.position.copy(at); own.quaternion.copy(q); pole.position.set((neck.x * 2 + at.x) / 3, neck.y + 0.1, (neck.z * 2 + at.z) / 3); },
    close() { open = false; hot = null; if (made) made.group.visible = false; },
    // what a ray points at: a mask to wear or a save to watch
    at(ray) { if (!open) return null; for (const o of made.heads) { ball.center.copy(o.g.position); ball.radius = 0.17; if (ray.ray.intersectSphere(ball, hit)) return 'mask:' + o.id; } const f = ray.intersectObjects(made.frames)[0], i = f ? made.frames.indexOf(f.object) : -1; return i >= 0 && made.saves[i] ? 'watch:' + made.saves[i].id : null; },
    hover(id) { if (!open || id === hot) return; hot = id; for (const o of made.heads) o.g.scale.setScalar(id === 'mask:' + o.id ? 1.16 : 1); made.frames.forEach((f, i) => f.scale.setScalar(id && made.saves[i] && id === 'watch:' + made.saves[i].id ? 1.07 : 1)); },
  };
}
