// The mask you paint yourself: a list of shapes and strokes, not a picture, so it is small, sharp at any size and can be undone. Pure; masks.js puts it on the helmet, easel.js lets you paint.
// Places are on the helmet's own map (see masks.js) in thousandths: u the way round the opening, v from the edge of the opening (0) to the back of the head (1000).
// An entry: { c: color, s: brush, m: 1 on both sides, p: [u, v, u, v, …] }, { c, f: 1 } all in one color, { b: id } one of the ready masks to start from,
// { k: shape, c, z: how big, t: turned, degrees, p: [u, v], m: 1 on both sides, x: 1 the other way round } a shape you put there and can move, color, turn and resize.
import { PAINTS, hex } from './paint.js';
export const MASK = 'goalie-trainer-mask', SIZES = [0.0045, 0.01, 0.02, 0.038], MOST = 14000, UNDO = 60, BIG = [0.014, 0.021, 0.03, 0.042, 0.058, 0.08]; // BIG: how large a shape can be, half of it, metres;
// // SIZES: how thick a brush is, half of it, metres on the helmet; MOST: numbers in all strokes together
const TALL = 0.29, ROUND = 0.88, css = i => '#' + hex(i).toString(16).padStart(6, '0'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = v => ROUND * Math.sin(2.1 * clamp(1 - v / 1000, 0.02, 1)); // how far it is round the helmet there, metres: little at the back, where all ways meet
export const lengthOf = list => list.reduce((n, e) => n + (e.p?.length ?? 1), 0), mirrorOf = u => ((500 - u) % 1000 + 1000) % 1000;
const near = (from, u) => { let d = (u - from) % 1000; if (d > 500) d -= 1000; if (d < -500) d += 1000; return from + d; }; // the short way round
const far = (a, b) => Math.hypot((b[0] - a[0]) / 1000 * round((a[1] + b[1]) / 2), (b[1] - a[1]) / 1000 * TALL); // metres
function dot(g, W, H, u, v, r) { const x = ((u % 1000 + 1000) % 1000) / 1000 * W, y = (1 - v / 1000) * H, ry = r / TALL * H, rx = Math.min(W / 2, r / round(v) * W); for (const at of [x, x - W, x + W]) if (at + rx > 0 && at - rx < W) { g.beginPath(); g.ellipse(at, y, rx, ry, 0, 0, 7); g.fill(); } }
/* ---------- shapes ---------- */
// Each is a list of outlines in a square from -1 to 1, y up. A second outline is a hole.
const ring = (n, r = 1, at = 0) => Array.from({ length: n }, (_, i) => [r * Math.sin(at + i / n * 2 * Math.PI), r * Math.cos(at + i / n * 2 * Math.PI)]), heart = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI; return [Math.sin(a) ** 3 * 0.98, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5 + 0.12]; });
export const SHAPES = [['Circle', [ring(28)]], ['Ring', [ring(28), ring(28, 0.62).reverse()]], ['Square', [[[-0.85, 0.85], [0.85, 0.85], [0.85, -0.85], [-0.85, -0.85]]]], ['Triangle', [[[0, 0.95], [0.95, -0.75], [-0.95, -0.75]]]], ['Star', [Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 0.42 : 1; return [r * Math.sin(a), r * Math.cos(a)]; })]], ['Heart', [heart]],
  ['Bolt', [[[0.25, 1], [-0.62, -0.12], [-0.08, -0.12], [-0.3, -1], [0.62, 0.22], [0.08, 0.22]]]], ['Flame', [[[0.05, 1], [0.42, 0.45], [0.36, 0.12], [0.62, 0.32], [0.72, -0.25], [0.45, -0.8], [0, -1], [-0.45, -0.8], [-0.7, -0.3], [-0.52, 0.2], [-0.3, -0.05], [-0.22, 0.5]]]], ['Stripe', [[[-0.24, 1.9], [0.24, 1.9], [0.24, -1.9], [-0.24, -1.9]]]], ['Cross', [[[-0.3, 1], [0.3, 1], [0.3, 0.3], [1, 0.3], [1, -0.3], [0.3, -0.3], [0.3, -1], [-0.3, -1], [-0.3, -0.3], [-1, -0.3], [-1, 0.3], [-0.3, 0.3]]]]].map(([name, lines]) => ({ name, lines }));
const twin = e => ({ ...e, m: 0, p: [mirrorOf(e.p[0]), e.p[1]], t: -e.t, x: e.x ? 0 : 1 }), middle = e => far([mirrorOf(e.p[0]), e.p[1]], [near(mirrorOf(e.p[0]), e.p[0]), e.p[1]]) < 0.004; // middle: it lies on the line down the middle, where its twin would cover it
// The helmet is close to a ball, and its map has a pole at the back of the head, where all ways meet: a shape is laid on the ball, so it looks the same everywhere.
const OPEN = 2.1, BALL = TALL / OPEN, down = v => OPEN * (1 - v / 1000);
const laid = (p, X, Y) => { const d = Math.hypot(X, Y) / BALL, a = down(p[1]), s = Math.sin(d) / (Math.hypot(X, Y) || 1), x = Math.sin(a) * Math.cos(d) - Y * Math.cos(a) * s, y = X * s, z = Math.cos(a) * Math.cos(d) + Y * Math.sin(a) * s; return [p[0] + Math.atan2(y, x) / (2 * Math.PI) * 1000, clamp(1000 * (1 - Math.acos(clamp(z, -1, 1)) / OPEN), 0, 1000)]; };
// How far it is from a to b on the ball, and which way it starts: [right, up], metres.
const way = (a, b) => { const f = (b[0] - a[0]) / 1000 * 2 * Math.PI, A = down(a[1]), B = down(b[1]), x = Math.sin(B) * Math.sin(f), y = Math.cos(B) * Math.sin(A) - Math.sin(B) * Math.cos(A) * Math.cos(f), z = Math.cos(A) * Math.cos(B) + Math.sin(A) * Math.sin(B) * Math.cos(f), h = Math.hypot(x, y), k = h ? Math.atan2(h, z) * BALL / h : 0; return [x * k, y * k]; };
function shape(g, W, H, e) {
  const r = BIG[e.z], a = e.t * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), to = ([x, y]) => { x *= e.x ? -r : r; y *= r; return laid(e.p, x * c + y * s, -x * s + y * c); }, all = [];
  for (const l of SHAPES[e.k].lines) { const o = []; l.forEach((p, i) => { const q = l[(i + 1) % l.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * r / 0.004)); for (let j = 0; j < n; j++) { const at = to([p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); if (o.length) at[0] = near(o.at(-1)[0], at[0]); o.push(at); } }); const end = near(o.at(-1)[0], o[0][0]); if (Math.abs(end - o[0][0]) > 500) o.push([end, o[0][1]], [end, 1000], [o[0][0], 1000]); all.push(o); } // the pole is inside: along the top edge of the map and back
  for (let at = -2; at < 3; at++) { if (!all[0].some(p => p[0] + at * 1000 > -1) || !all[0].some(p => p[0] + at * 1000 < 1001)) continue; g.beginPath(); for (const o of all) { o.forEach((p, i) => { const x = (p[0] / 1000 + at) * W, y = (1 - p[1] / 1000) * H; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fill('evenodd'); }
}
export function stamp(g, W, H, e) { g.fillStyle = css(e.c); shape(g, W, H, e); if (e.m && !middle(e)) shape(g, W, H, twin(e)); }
const off = (e, u, v) => Math.hypot(...way(e.p, [u, v])); // metres from its middle
// From one place to the next, or one dot. m: on the other side too.
export function line(g, W, H, e, a, b = a) { g.fillStyle = css(e.c); const r = SIZES[e.s], to = [near(a[0], b[0]), b[1]], n = Math.max(1, Math.ceil(far(a, to) / (r * 0.35))); for (let i = a === b ? n : 0; i <= n; i++) { const u = a[0] + (to[0] - a[0]) * i / n, v = a[1] + (to[1] - a[1]) * i / n; dot(g, W, H, u, v, r); if (e.m) dot(g, W, H, mirrorOf(u), v, r); } }
// base(id): paints a ready mask
export function paintArt(g, W, H, list, base) { for (const e of list) { if (e.b) base(e.b); else if (e.k != null) stamp(g, W, H, e); else if (e.f) { g.fillStyle = css(e.c); g.fillRect(0, 0, W, H); } else for (let i = 0; i < e.p.length; i += 2) line(g, W, H, e, i ? [e.p[i - 2], e.p[i - 1]] : [e.p[0], e.p[1]], i ? [e.p[i], e.p[i + 1]] : undefined); } }
// What lies under a new start cannot be seen: it is not saved.
export const compact = list => list.slice(Math.max(0, list.findLastIndex(e => e.f || e.b)));
export function cleanArt(list, ready = () => true) {
  const whole = (v, n) => Number.isInteger(v) && v >= 0 && v < n, out = (Array.isArray(list) ? list : []).filter(e => e && (e.b ? typeof e.b === 'string' && ready(e.b) : whole(e.c, PAINTS.length) && (e.f || e.k != null && whole(e.k, SHAPES.length) && whole(e.z, BIG.length) && Number.isInteger(e.t) && Array.isArray(e.p) && e.p.length === 2 && e.p.every(v => whole(v, 1001)) || whole(e.s, SIZES.length) && Array.isArray(e.p) && e.p.length > 1 && e.p.length % 2 === 0 && e.p.every(v => whole(v, 1001))))).map(e => (e.b ? { b: e.b } : e.f ? { c: e.c, f: 1 } : e.k != null ? { k: e.k, c: e.c, z: e.z, t: e.t % 360, ...(e.m ? { m: 1 } : {}), ...(e.x ? { x: 1 } : {}), p: e.p } : { c: e.c, s: e.s, ...(e.m ? { m: 1 } : {}), p: e.p }));
  return lengthOf(out) > MOST * 1.1 ? [] : out;
}
// The painting itself. Every call that changes something returns what has to be drawn: [stroke, from, to], 'all', or null. sel: the shape you are busy with.
export function makeArt(list = []) {
  const A = { list: [...list], now: null, full: false, sel: null, past: [] }, U = u => Math.round((u % 1000 + 1000) % 1000), V = v => Math.round(clamp(v, 0, 1000)); // past: how it was before each change
  const mark = () => { A.past.push(A.list); if (A.past.length > UNDO) A.past.shift(); A.list = [...A.list]; }, swap = e => { A.list = A.list.map(o => (o === A.sel ? e : o)); A.sel = e; return 'all'; }, whole = e => { mark(); A.list = [e]; A.sel = null; return 'all'; };
  return Object.assign(A, {
    begin(c, s, m, u, v) { A.full = lengthOf(A.list) >= MOST; A.sel = null; if (A.full) return null; u = U(u); v = V(v); mark(); A.now = { c, s, ...(m ? { m: 1 } : {}), p: [u, v] }; A.list.push(A.now); return [A.now, [u, v]]; },
    to(u, v) { const e = A.now; if (!e) return null; u = U(u); v = V(v); const a = e.p.slice(-2); if (far(a, [near(a[0], u), v]) < Math.max(0.003, SIZES[e.s] * 0.3)) return null; if (lengthOf(A.list) >= MOST) { A.full = true; A.now = null; return null; } e.p.push(u, v); return [e, a, [u, v]]; },
    end() { A.now = null; },
    fill: c => whole({ c, f: 1 }), base: id => whole({ b: id }),
    undo() { A.full = false; A.sel = null; if (A.past.length) A.list = A.past.pop(); else if (A.list.length) A.list = A.list.slice(0, -1); else return null; return 'all'; },
    last: () => A.list.findLast(e => e.b)?.b ?? null,
    // a new shape; it is chosen at once
    add(k, c, z, t, m, u, v) { A.full = lengthOf(A.list) >= MOST; if (A.full) return null; mark(); A.sel = { k, c, z, t: Math.round(t), ...(m ? { m: 1 } : {}), p: [U(u), V(v)] }; A.list.push(A.sel); return 'all'; },
    // the shape on top at this place becomes the chosen one, and comes to the front. Touching its twin on the other side turns the two round.
    pick(u, v) { const on = o => off(o, u, v) < BIG[o.z] * (o.k === 8 ? 1.3 : 1) + 0.004, e = A.list.findLast(o => o.k != null && (on(o) || o.m && on(twin(o)))); A.sel = e ?? null; if (!e) return null; const mine = on(e) ? e : { ...twin(e), m: 1 }; mark(); A.list = [...A.list.filter(o => o !== e), mine]; A.sel = mine; A.held = [near(mine.p[0], u) - mine.p[0], v - mine.p[1]]; return 'all'; },
    // it goes where the hand goes; turn: how much the helmet bends away under it, degrees
    move(u, v, turn = 0) { if (!A.sel) return null; const [a, b] = A.held ?? [0, 0]; return swap({ ...A.sel, p: [U(u - a), V(v - b)], t: Math.round(A.sel.t + turn) }); },
    change(o) { if (!A.sel) return null; mark(); return swap({ ...A.sel, ...o }); },
    remove() { if (!A.sel) return null; mark(); const e = A.sel; A.sel = null; A.list = A.list.filter(o => o !== e); return 'all'; },
    free(u, v, z = 2) { return !A.list.some(o => o.k != null && [o, ...(o.m ? [twin(o)] : [])].some(e => off(e, u, v) < (BIG[o.z] + BIG[z]) * 0.85)); }, // there is room for one of this size
  });
}
// Which way is up there, in degrees for `t`: from here to a place that looks a little higher.
export const upFrom = (a, b) => { const [x, y] = way(a, b); return Math.atan2(x, y) * 180 / Math.PI; };
export const closer = (a, b, k) => [a[0] + (near(a[0], b[0]) - a[0]) * k, a[1] + (b[1] - a[1]) * k]; // part of the way, for a steadier hand
