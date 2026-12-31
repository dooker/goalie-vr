// The mask you paint yourself: a list of strokes, not a picture, so it is small, sharp at any size and can be undone. Pure; masks.js puts it on the helmet, easel.js lets you paint.
// Places are on the helmet's own map (see masks.js) in thousandths: u the way round the opening, v from the edge of the opening (0) to the back of the head (1000).
// An entry: { c: color, s: brush, m: 1 on both sides, p: [u, v, u, v, …] }, { c, f: 1 } all in one color, { b: id } one of the ready masks to start from.
import { PAINTS, hex } from './paint.js';
export const MASK = 'goalie-trainer-mask', SIZES = [0.0045, 0.01, 0.02, 0.038], MOST = 14000, UNDO = 60; // SIZES: how thick a brush is, half of it, metres on the helmet; MOST: numbers in all strokes together
const TALL = 0.29, ROUND = 0.88, css = i => '#' + hex(i).toString(16).padStart(6, '0'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = v => ROUND * Math.sin(2.1 * clamp(1 - v / 1000, 0.02, 1)); // how far it is round the helmet there, metres: little at the back, where all ways meet
export const lengthOf = list => list.reduce((n, e) => n + (e.p?.length ?? 1), 0), mirrorOf = u => ((500 - u) % 1000 + 1000) % 1000;
const near = (from, u) => { let d = (u - from) % 1000; if (d > 500) d -= 1000; if (d < -500) d += 1000; return from + d; }; // the short way round
const far = (a, b) => Math.hypot((b[0] - a[0]) / 1000 * round((a[1] + b[1]) / 2), (b[1] - a[1]) / 1000 * TALL); // metres
function dot(g, W, H, u, v, r) { const x = ((u % 1000 + 1000) % 1000) / 1000 * W, y = (1 - v / 1000) * H, ry = r / TALL * H, rx = Math.min(W / 2, r / round(v) * W); for (const at of [x, x - W, x + W]) if (at + rx > 0 && at - rx < W) { g.beginPath(); g.ellipse(at, y, rx, ry, 0, 0, 7); g.fill(); } }
// From one place to the next, or one dot. m: on the other side too.
export function line(g, W, H, e, a, b = a) { g.fillStyle = css(e.c); const r = SIZES[e.s], to = [near(a[0], b[0]), b[1]], n = Math.max(1, Math.ceil(far(a, to) / (r * 0.35))); for (let i = a === b ? n : 0; i <= n; i++) { const u = a[0] + (to[0] - a[0]) * i / n, v = a[1] + (to[1] - a[1]) * i / n; dot(g, W, H, u, v, r); if (e.m) dot(g, W, H, mirrorOf(u), v, r); } }
// base(id): paints a ready mask
export function paintArt(g, W, H, list, base) { for (const e of list) { if (e.b) base(e.b); else if (e.f) { g.fillStyle = css(e.c); g.fillRect(0, 0, W, H); } else for (let i = 0; i < e.p.length; i += 2) line(g, W, H, e, i ? [e.p[i - 2], e.p[i - 1]] : [e.p[0], e.p[1]], i ? [e.p[i], e.p[i + 1]] : undefined); } }
// What lies under a new start cannot be seen: it is not saved.
export const compact = list => list.slice(Math.max(0, list.findLastIndex(e => e.f || e.b)));
export function cleanArt(list, ready = () => true) {
  const whole = (v, n) => Number.isInteger(v) && v >= 0 && v < n, out = (Array.isArray(list) ? list : []).filter(e => e && (e.b ? typeof e.b === 'string' && ready(e.b) : whole(e.c, PAINTS.length) && (e.f || whole(e.s, SIZES.length) && Array.isArray(e.p) && e.p.length > 1 && e.p.length % 2 === 0 && e.p.every(v => whole(v, 1001))))).map(e => (e.b ? { b: e.b } : e.f ? { c: e.c, f: 1 } : { c: e.c, s: e.s, ...(e.m ? { m: 1 } : {}), p: e.p }));
  return lengthOf(out) > MOST * 1.1 ? [] : out;
}
// The painting itself. Every call that changes something returns what has to be drawn: [entry, from, to], 'all', or null.
export function makeArt(list = []) {
  const A = { list: [...list], now: null, full: false }; const put = e => { A.list.push(e); return 'all'; };
  return Object.assign(A, {
    begin(c, s, m, u, v) { A.full = lengthOf(A.list) >= MOST; if (A.full) return null; u = Math.round(u); v = Math.round(v); A.now = { c, s, ...(m ? { m: 1 } : {}), p: [u, v] }; A.list.push(A.now); return [A.now, [u, v]]; },
    to(u, v) { const e = A.now; if (!e) return null; u = Math.round((u % 1000 + 1000) % 1000); v = Math.round(clamp(v, 0, 1000)); const a = e.p.slice(-2); if (far(a, [near(a[0], u), v]) < Math.max(0.003, SIZES[e.s] * 0.3)) return null; if (lengthOf(A.list) >= MOST) { A.full = true; A.now = null; return null; } e.p.push(u, v); return [e, a, [u, v]]; },
    end() { A.now = null; },
    fill: c => put({ c, f: 1 }), base: id => put({ b: id }), undo() { A.full = false; return A.list.pop() ? 'all' : null; },
    last: () => A.list.findLast(e => e.b)?.b ?? null,
  });
}
