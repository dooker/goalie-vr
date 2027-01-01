// What the shooter saw: which parts of the net were open as the puck left his blade. Pure. replay.js draws it, main.js hands in the goalie's shapes (logic.js, body.js).
import { GOAL_Z, NET_W, NET_H, PUCK_R, PLACES, goalPlace, add, dot, unrotate } from './logic.js';
export const GRID = { x: 26, y: 18 }, CELL = { w: NET_W / GRID.x, h: NET_H / GRID.y };
export const spotOf = i => ({ x: -NET_W / 2 + CELL.w * (i % GRID.x + 0.5), y: CELL.h * (Math.floor(i / GRID.x) + 0.5), z: GOAL_Z });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// How close two lines come to each other: a to a + d, and c - v to c + v.
function apart(a, d, c, v) {
  const p = add(c, v, -1), e = add({ x: 0, y: 0, z: 0 }, v, 2), r = add(a, p, -1), A = dot(d, d), E = dot(e, e), f = dot(e, r); let s, t;
  if (E < 1e-9) { t = 0; s = clamp(-dot(d, r) / A, 0, 1); } else { const k = dot(d, r), b = dot(d, e), n = A * E - b * b; s = n > 1e-9 ? clamp((b * f - k * E) / n, 0, 1) : 0; t = (b * s + f) / E; if (t < 0) { t = 0; s = clamp(-k / A, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - k) / A, 0, 1); } }
  const q = add(add(r, d, s), e, -t); return Math.hypot(q.x, q.y, q.z);
}
// Does the puck on its way from a to b meet this shape?
export function meets(a, b, s) {
  const d = add(b, a, -1); if (s.r) return apart(a, d, s.c, s.v ?? { x: 0, y: 0, z: 0 }) <= s.r + PUCK_R;
  let o = add(a, s.c, -1), w = d; if (s.q) { o = unrotate(o, s.q); w = unrotate(w, s.q); } let from = 0, to = 1;
  for (const k of ['x', 'y', 'z']) { const h = s.h[k] + PUCK_R; if (Math.abs(w[k]) < 1e-9) { if (Math.abs(o[k]) > h) return false; continue; } const p = (-h - o[k]) / w[k], q = (h - o[k]) / w[k]; from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q)); if (from > to) return false; }
  return true;
}
// from: where the shot left. shapes: the goalie at that moment. { cells: 1 for each open one, open: 0 to 1, places: how much of the net is open in each of the nine places }
export function openings(from, shapes, { head = null, gloveLeft = true } = {}) {
  const body = shapes.filter(s => s.name !== 'post'), a = { x: from.x, y: Math.max(PUCK_R, from.y ?? PUCK_R), z: from.z }, n = GRID.x * GRID.y, cells = new Uint8Array(n), places = {}; let open = 0;
  for (let i = 0; i < n; i++) { const b = spotOf(i); if (body.some(s => meets(a, b, s))) continue; cells[i] = 1; open++; const p = goalPlace({ at: b, from, off: false, head: head ?? { x: 0, y: 1.5, z: 0 }, gloveLeft, aim: true }); places[p] = (places[p] ?? 0) + 1 / n; }
  return { cells, open: open / n, places };
}
// In words, for the line under the picture. place: where the shot went (PLACES), or null.
export function wordsOf(o, place = null) {
  const pct = Math.round(o.open * 100); if (pct < 2) return 'You left nothing open'; const [most] = Object.entries(o.places).sort((a, b) => b[1] - a[1])[0] ?? [], name = id => PLACES.find(p => p[0] === id)?.[1].toLowerCase();
  return `${pct}% open${place && place === most ? ', and he found it' : name(most) ? `, most: ${name(most)}` : ''}`;
}
