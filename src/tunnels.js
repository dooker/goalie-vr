// The way from the benches to the dressing rooms: one tunnel for each team, through the stand, with its name above and light inside. And the small things
// that make a hall: the bench to sit on, bottles, spare sticks and the stairs between the seats. All of it is painted, not lit, and costs two draw calls,
// one of them shared with the walls behind the benches (arena.js).
import * as T from 'three';
import { BENCH, TUNNEL } from './match.js';
import { ink, selfOf, coloursOf } from './clubs.js';
import { crest } from './crests.js';
import { hex, css } from './paint.js';

// The lower half of the picture of the benches (1024 x 1024): one strip for each team, yours first. What is where in it: [x, y, w, h].
const SIGN = [0, 0, 512, 96], MURAL = [0, 96, 512, 160], LOGO = [512, 0, 256, 256], patch = k => [776 + k % 4 * 62, 8 + Math.floor(k / 4) * 62, 46, 46], MAIN = patch(0), OTHER = patch(1), CONCRETE = patch(2), DARK = patch(3), RUBBER = patch(4), LAMP = patch(5), STEEL = patch(6);
export function paintTunnels(g, w, h, clubs) {
  [clubs[1], clubs[0]].forEach((club, i) => {
    const y = h / 2 + i * 256, { main, other } = coloursOf(club), { logo } = selfOf(club), pen = ink(club.paint), look = { main, other }, FONT = 'system-ui, sans-serif'; g.save(); g.beginPath(); g.rect(0, y, w, 256); g.clip(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = css(hex(club.paint[0])); g.fillRect(0, y, 512, 96); g.fillStyle = css(hex(club.paint[1])); g.fillRect(0, y + 84, 512, 12); let size = 62; g.font = `italic 900 ${size}px ${FONT}`; size *= Math.min(1, 360 / g.measureText(club.name).width); g.font = `italic 900 ${size}px ${FONT}`; const wide = g.measureText(club.name).width; g.fillStyle = pen.fill; g.fillText(club.name, 256 + 42, y + 45); crest(g, logo, 256 - wide / 2 - 8, y + 43, 78, look, club.name);
    const wall = g.createLinearGradient(0, y + 96, 0, y + 256); wall.addColorStop(0, '#dfe6ea'); wall.addColorStop(1, '#aebac2'); g.fillStyle = wall; g.fillRect(0, y + 96, 512, 160); g.fillStyle = css(main); g.fillRect(0, y + 186, 512, 70); g.fillStyle = css(other); g.fillRect(0, y + 180, 512, 6); for (const x of [90, 256, 422]) crest(g, logo, x, y + 144, 74, look, club.name);
    g.fillStyle = css(main); g.fillRect(512, y, 256, 256); crest(g, logo, 640, y + 122, 190, look, club.name);
    [css(main), css(other), '#8b979f', '#1a242c', '#14191d', '#fff6de', '#c3ced6'].forEach((c, k) => { g.fillStyle = c; g.fillRect(768 + k % 4 * 62, y + Math.floor(k / 4) * 62, 62, 62); }); g.restore();
  });
}
// Adds them to the mesh of the walls. o: { pos, uv, col, idx }.
export function tunnels(o, { x: X, FRONT, FLOOR, STEP, rows, open, kind }) {
  const cut = Math.min(rows, 5), H = TUNNEL.high, TOP = H + 0.72, half = TUNNEL.wide / 2, x0 = X + FRONT - 0.05, out = x0 + cut * STEP + 0.15, end = kind === 'lake' ? out - 0.1 : x0 + 7;
  [TUNNEL.us, TUNNEL.them].forEach((z, i) => {
    // p: four corners, from below on the left; part: of the picture; k: how light each corner is
    const quad = (p, part, k = 1) => { const at = o.pos.length / 3, [x, y, w, h] = part, u = [x / 1024, (x + w) / 1024], v = [1 - (512 + i * 256 + y + h) / 1024, 1 - (512 + i * 256 + y) / 1024]; p.forEach(([a, b, c], n) => { o.pos.push(a, b, z + c); o.uv.push(u[n === 1 || n === 2 ? 1 : 0], v[n > 1 ? 1 : 0]); const l = Array.isArray(k) ? k[n] : k; o.col.push(l, l, l); }); o.idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
    const flat = (a, b, c, d, y, part, k) => quad([[a, y, c], [b, y, c], [b, y, d], [a, y, d]], part, k);
    // the mat from the gate in the boards, and the floor
    flat(X + 0.16, end, -half, half, 0.013, DARK, open ? 1.6 : 1.1); flat(X + 0.16, end, -0.95, 0.95, 0.018, RUBBER, 1.2); for (const s of [-1, 1]) flat(X + 0.16, end, s * 0.95 - 0.06, s * 0.95 + 0.06, 0.022, MAIN, 1.1);
    for (const s of [-1, 1]) { // inside: walls with the logo, two lines of light; outside: concrete up to the seats
      const w = s * half, e = s * (half + 0.28), near = w - s * 0.012; quad([[x0, 0, w], [end, 0, w], [end, H, w], [x0, H, w]], MURAL, [0.72, 1.05, 1.12, 0.8]); for (const y of [0.28, 2.18]) quad([[x0 + 0.05, y, near], [end, y, near], [end, y + 0.055, near], [x0 + 0.05, y + 0.055, near]], LAMP, 1.25);
      quad([[x0, 0, e], [out, 0, e], [out, TOP, e], [x0, TOP, e]], CONCRETE, [0.45, 0.3, 0.55, 0.75]); quad([[x0 - 0.02, 0, w], [x0 - 0.02, 0, e], [x0 - 0.02, H, e], [x0 - 0.02, H, w]], MAIN, [0.7, 0.7, 1, 1]);
    }
    quad([[x0, H, -half], [end, H, -half], [end, H, half], [x0, H, half]], DARK, 0.9); for (let x = x0 + 0.7; x < end - 0.3; x += 1.5) flat(x, x + 0.22, -0.9, 0.9, H - 0.012, LAMP, 1.3);
    quad([[end, 0, -half], [end, 0, half], [end, H, half], [end, H, -half]], LOGO, [0.8, 0.8, 1.15, 1.15]); flat(x0 - 0.02, out, -half - 0.28, half + 0.28, TOP, CONCRETE, [0.95, 0.6, 0.6, 0.95]); quad([[out, H, -half - 0.28], [out, H, half + 0.28], [out, TOP, half + 0.28], [out, TOP, -half - 0.28]], CONCRETE, 0.4);
    // the sign, a hand in front of the wall and lit from below
    const f = x0 - 0.2, a = half + 0.28; quad([[f, H, -a], [f, H, a], [f, TOP + 0.06, a], [f, TOP + 0.06, -a]], SIGN, [1.05, 1.05, 1, 1]); flat(f, x0, -a, a, TOP + 0.06, STEEL, 0.9); flat(f, x0, -a, a, H, LAMP, 1.2); for (const s of [-1, 1]) quad([[f, H, s * a], [x0, H, s * a], [x0, TOP + 0.06, s * a], [f, TOP + 0.06, s * a]], MAIN, 0.6);
    // the gate in the boards: its two gaps and the handle
    for (const s of [-1, 1]) quad([[X - 0.006, 0.02, s * 0.95 - 0.014], [X - 0.006, 0.02, s * 0.95 + 0.014], [X - 0.006, 1.08, s * 0.95 + 0.014], [X - 0.006, 1.08, s * 0.95 - 0.014]], DARK, 0.8); quad([[X - 0.02, 0.9, 0.62], [X - 0.02, 0.9, 0.86], [X - 0.02, 0.95, 0.86], [X - 0.02, 0.95, 0.62]], STEEL, 1);
  });
}
// What stands about: one mesh, coloured by its corners.
export function fittings(H, material, { FRONT, FLOOR, STEP, RISE, rows, AROUND, around, holes }) {
  const pos = [], col = [], idx = [], c = new T.Color(), quad = (p, color, k = 1) => { const at = pos.length / 3; c.set(color).multiplyScalar(k); for (const q of p) { pos.push(...q); col.push(c.r, c.g, c.b); } idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
  const box = (a, b, y0, y1, z0, z1, color, k = 1) => { quad([[a, y1, z0], [b, y1, z0], [b, y1, z1], [a, y1, z1]], color, k); quad([[a, y0, z0], [a, y0, z1], [a, y1, z1], [a, y1, z0]], color, k * 0.72); quad([[b, y0, z0], [b, y0, z1], [b, y1, z1], [b, y1, z0]], color, k * 0.5); for (const z of [z0, z1]) quad([[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], color, k * 0.6); };
  for (const [z, own] of [[BENCH.us, 1], [BENCH.them, 0]]) {
    const x = BENCH.x, a = z - BENCH.long / 2, b = z + BENCH.long / 2; box(x + 0.15, x + 1.6, 0, BENCH.floor, a, b, 0x33424d); box(x + 0.8, x + 1.04, BENCH.floor + 0.38, BENCH.floor + 0.44, a + 0.3, b - 0.3, 0xb98a55); for (const k of [-0.4, 0, 0.4]) box(x + 0.88, x + 0.96, BENCH.floor, BENCH.floor + 0.38, z + k * BENCH.long - 0.04, z + k * BENCH.long + 0.04, 0x59656e);
    for (let i = 0; i < 7; i++) { const q = a + 0.7 + i * 1.27 + (i * 5 % 3) * 0.07; box(x + 0.05, x + 0.115, 1.16, 1.33, q, q + 0.065, i % 2 ? 0xf2f6f8 : own ? 0x9fe0ff : 0xffe08a); box(x + 0.066, x + 0.099, 1.33, 1.375, q + 0.016, q + 0.049, 0xd8212f); } // bottles on the boards
    for (const [k, n] of [[-0.31, 3], [0.17, 2]]) for (let i = 0; i < n; i++) box(x + 0.02, x + 0.14, 1.16 + i * 0.03, 1.185 + i * 0.03, z + k * BENCH.long, z + k * BENCH.long + 0.3, i % 2 ? 0xdfe8ee : 0xffffff); // towels
    for (let i = 0; i < 9; i++) { const q = own ? a - 0.12 - i * 0.085 : b + 0.1 + i * 0.085, l = 1.72 + (i * 7 % 4) * 0.05; quad([[x + 1.35, 0.1, q], [x + 1.35, 0.1, q + 0.035], [x + 1.58, l, q + 0.035], [x + 1.58, l, q]], i % 3 ? 0x23282d : 0xc9a36a); quad([[x + 1.545, l - 0.22, q - 0.002], [x + 1.545, l - 0.22, q + 0.037], [x + 1.577, l, q + 0.037], [x + 1.577, l, q - 0.002]], 0xf0f3f5); } // spare sticks, at the end away from the tunnel
  }
  if (H.kind !== 'lake') for (let s = 0; s < AROUND - 1.4; s += 11.5) { // stairs between the seats, with a yellow edge
    if (holes.some(([a, b]) => s + 1.3 > a - 0.3 && s < b + 0.3)) continue; const at = (q, off, y) => { const p = around(q, off); return [p.x, y, p.z]; }, strip = (o1, y1, o2, y2, color, k) => quad([at(s + 0.1, o1, y1), at(s + 1.2, o1, y1), at(s + 1.2, o2, y2), at(s + 0.1, o2, y2)], color, k);
    for (let r = 0; r < rows; r++) { const a = FRONT + r * STEP, y = FLOOR + r * RISE, k = 1 - 0.55 * r / rows, m = a + STEP / 2, e = a + STEP - 0.012; strip(a, y + 0.012, m, y + 0.012, 0x9aa7b0, k * 0.8); strip(m, y, m, y + RISE / 2, 0x9aa7b0, k * 0.45); strip(m, y + RISE / 2, e, y + RISE / 2, 0x9aa7b0, k * 0.8); strip(e, y + RISE / 2, e, y + RISE, 0x9aa7b0, k * 0.45); strip(m - 0.004, y + RISE / 2 - 0.045, m - 0.004, y + RISE / 2, 0xffd447, k * 0.8); strip(e - 0.004, y + RISE - 0.045, e - 0.004, y + RISE, 0xffd447, k * 0.8); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new T.Mesh(g, Object.assign(material.clone(), { side: T.DoubleSide })); m.frustumCulled = false; return m;
}
