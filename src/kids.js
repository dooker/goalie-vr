// After a win: children at the glass, with signs that have your name on them. You have three pucks, and throw them over the glass. Pure. glassfans.js draws it, main.js gives it your hands.
import { RINK, G, PUCK_R } from './logic.js';
export const SPOT = { x: 11.9, z: -6.4 }, GLASS = { x: RINK.x + 0.05, top: 2.95, low: 1.16 }, PUCKS = 3, BUCKET = { x: 12.55, y: 0.72, z: -5.72 }, BENCH = 0.55, PUSH = 1.25; // where you stand; the glass; where the pucks are; the children stand on a bench; how much further a puck flies than your hand throws it
export const ROW = [-8.95, -8.05, -7.12, -5.95, -5.0, -4.1].map((z, i) => ({ x: RINK.x + 0.72 + (i % 2) * 0.16, z, tall: [1.26, 1.12, 1.34, 1.05, 1.28, 1.18][i] })); // six of them
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// What the signs say. won: this game; given: how many pucks you have given away until now. The more, the more signs.
export function signsFor({ club, pct = null, zero = false, given = 0, year = 0 }) {
  const all = ['PUCK PLEASE?', 'YOU ARE MY HERO', `#1 ${club}`, zero ? 'NOTHING GETS IN!' : pct >= 93 ? `${Math.round(pct)}% WALL` : 'WHAT A SAVE!', 'BEST GOALIE EVER', year > 1 ? `${year} YEARS A FAN` : 'MY FIRST GAME!']; return all.slice(0, clamp(3 + Math.floor(given / 3), 3, ROW.length));
}
// The throw that lands with child i, from p: for a flat screen, where you only point.
export function throwTo(p, i) { const k = ROW[i], to = { x: k.x, y: BENCH + k.tall + 0.18, z: k.z }, t = 1.25; return { x: (to.x - p.x) / t, y: (to.y - p.y) / t + G * t / 2, z: (to.z - p.z) / t }; }
// A good throw that would only just miss is helped along: over the glass, and to the child it was meant for.
export function helped(p, v) {
  if (v.x < 1.1 || v.y < 0.8) return v; const t = (GLASS.x - p.x) / v.x, y = p.y + v.y * t - G * t * t / 2; if (t > 1.6 || y < 1.7) return v; const z = p.z + v.z * (ROW[2].x - p.x) / v.x, i = ROW.reduce((b, k, j) => (Math.abs(k.z - z) < Math.abs(ROW[b].z - z) ? j : b), 0); if (Math.abs(ROW[i].z - z) > 1.3) return v; const w = throwTo(p, i); return { x: w.x + (v.x - w.x) * 0.12, y: Math.max(w.y, w.y + (v.y - w.y) * 0.12), z: w.z + (v.z - w.z) * 0.12 };
}
// How fast a hand threw: the quickest three moments in a row of the last few, since fingers always open a little late.
export function throwOf(list) { let best = { x: 0, y: 0, z: 0 }, top = -1; for (let i = 0; i + 3 <= list.length; i++) { const m = { x: 0, y: 0, z: 0 }; for (let j = i; j < i + 3; j++) { m.x += list[j].x / 3; m.y += list[j].y / 3; m.z += list[j].z / 3; } const s = Math.hypot(m.x, m.y, m.z); if (s > top) { top = s; best = m; } } return best; }
export function makeKids() {
  const K = { left: PUCKS, pucks: [], row: ROW.map(() => ({ has: 0, joy: 0, reach: 0, look: null })), given: 0, t: 0, over: false, end: null };
  // hand: 0 left, 1 right. You take one out of the bucket, or one that came back to you.
  K.take = (hand, p) => { if (K.pucks.some(q => q.hand === hand)) return false; const back = K.pucks.find(q => q.free && q.lies && near(q, p) < 0.5); if (back) { back.free = back.lies = false; back.hand = hand; return true; } if (!K.left || near(p, BUCKET) > 0.42) return false; K.left--; K.pucks.push({ ...p, vx: 0, vy: 0, vz: 0, hand, free: false, kid: null, lies: false, spin: 0, out: false }); return true; };
  K.held = hand => K.pucks.find(q => q.hand === hand) ?? null; K.move = (hand, p) => { const q = K.held(hand); if (q) Object.assign(q, { x: p.x, y: p.y, z: p.z }); };
  K.toss = (hand, v, push = PUSH) => { const q = K.held(hand); if (!q) return false; q.hand = null; q.free = true; const w = helped(q, { x: v.x * push, y: v.y * push, z: v.z * push }); q.vx = w.x; q.vy = w.y; q.vz = w.z; q.age = 0; return true; };
  // Returns what happened: { k: 'glass' | 'ice' | 'over' | 'catch' | 'found' | 'done', kid, at }
  K.step = dt => {
    const out = []; K.t += dt; for (const k of K.row) { k.joy = Math.max(0, k.joy - dt * 0.28); k.reach = Math.max(0, k.reach - dt * 2.5); k.look = null; }
    for (const q of K.pucks) {
      if (!q.free) continue; q.age += dt; q.spin += dt * 9; if (q.lies) { if (q.out) { q.wait -= dt; if (q.wait <= 0) give(q, q.by, 'found', out); } continue; } const x0 = q.x, n = Math.max(1, Math.ceil(dt / 0.008));
      for (let i = 0; i < n && q.free && !q.lies; i++) {
        const h = dt / n; q.vy -= G * h; const px = q.x; q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h;
        if (!q.out && px < GLASS.x && q.x >= GLASS.x) { if (q.y > GLASS.top) { q.out = true; out.push({ k: 'over', at: { x: q.x, y: q.y, z: q.z } }); } else { q.x = GLASS.x - 0.02; q.vx *= -0.35; q.vz *= 0.7; q.vy *= 0.7; out.push({ k: 'glass', at: { x: q.x, y: q.y, z: q.z } }); } }
        else if (q.out && q.x < GLASS.x + 0.05) { q.x = GLASS.x + 0.05; q.vx = Math.abs(q.vx) * 0.3; }
        if (q.out) { const i = ROW.findIndex((k, j) => Math.hypot(k.x - q.x, k.z - q.z) < 0.62 && q.y < BENCH + k.tall + 0.42 && q.y > BENCH + 0.35 && q.vy < 0); if (i >= 0) { give(q, i, 'catch', out); break; } if (q.x > RINK.x + 1.65) { q.x = RINK.x + 1.65; q.vx *= -0.2; } }
        if (q.y < PUCK_R) { q.y = PUCK_R; if (Math.abs(q.vy) > 0.8) { if (!q.out) out.push({ k: 'ice', at: { x: q.x, y: q.y, z: q.z } }); q.vy *= -0.25; q.vx *= 0.7; q.vz *= 0.7; } else { q.lies = true; if (q.out) { q.by = ROW.reduce((b, k, j) => (Math.abs(k.z - q.z) < Math.abs(ROW[b].z - q.z) ? j : b), 0); q.wait = 0.9; } else { q.free = q.lies = false; q.hand = 'gone'; K.left++; } } } // one that did not get over is back in the bucket
      }
      if (q.free && !q.lies) for (const [j, k] of ROW.entries()) if (Math.abs(k.z - q.z) < 1.5 && q.x > GLASS.x - 1.5) { K.row[j].reach = 1; K.row[j].look = { x: q.x, y: q.y, z: q.z }; }
    }
    K.pucks = K.pucks.filter(q => q.hand !== 'gone'); if (K.given >= PUCKS && K.end == null) K.end = 3.2; if (K.end != null && !K.over) { K.end -= dt; if (K.end <= 0) { K.over = true; out.push({ k: 'done' }); } } return out;
  };
  const give = (q, i, k, out) => { q.free = q.lies = false; q.kid = i; K.given++; const m = K.row[i]; m.has++; m.joy = 1; K.row.forEach((o, j) => { if (j !== i) o.joy = Math.max(o.joy, 0.45); }); out.push({ k, kid: i, at: { x: ROW[i].x, y: BENCH + ROW[i].tall, z: ROW[i].z } }); }; return K;
}
/* ---------- what is kept ---------- */
export const FANS = 'goalie-trainer-fans', cleanFans = o => { const int = v => (Number.isInteger(v) && v > 0 ? Math.min(v, 1e6) : 0); return { given: int(o?.given), nights: int(o?.nights) }; };
