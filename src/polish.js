// The ice machine: you drive it over your end of the ice, and what it has passed is clean. Pure. machine.js draws it, main.js puts you at the wheel.
// It is slow on purpose, and never turns fast: whoever is carried along must not feel sick.
import { RINK } from './logic.js';
export const JOB = { long: 100, wide: 4.6, fast: 3.4, turn: 0.5, most: 1.05, ahead: 1, round: 1.5, back: 0.5, far: -16.6, out: -23 }; // seconds; how wide it cleans; metres and radians a second; how far you turn the wheel for all of it; the middle of its body before you, and its size; where it cleans, behind you; where your end stops, and how far you may drive on
export const CELL = 0.5, COLS = Math.round(2 * RINK.x / CELL), ROWS = Math.round((RINK.near - JOB.far) / CELL), AIMS = [60, 78, 92]; // the squares of ice; how many of a hundred for bronze, silver and gold
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), at = (c, r) => ({ x: -RINK.x + (c + 0.5) * CELL, z: RINK.near - (r + 0.5) * CELL });
// How far a point is outside the boards, d metres in from them, and which way back. Only our end is round here.
export function wall(x, z, d = 0) {
  const { x: X, near: N, r: R } = RINK, cx = X - R, cz = N - R; if (z > cz && Math.abs(x) > cx) { const dx = Math.abs(x) - cx, dz = z - cz, l = Math.hypot(dx, dz), over = l - (R - d); return over > 0 ? { x: Math.sign(x) * (cx + dx / l * (R - d)), z: cz + dz / l * (R - d), over } : null; }
  const X2 = clamp(x, d - X, X - d), Z2 = Math.min(z, N - d), over = Math.hypot(x - X2, z - Z2); return over > 0 ? { x: X2, z: Z2, over } : null;
}
export const medalOf = pct => AIMS.filter(a => pct >= a).length;
export function makeJob() {
  const ice = new Float32Array(COLS * ROWS), own = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const p = at(c, r); if (!wall(p.x, p.z)) own.push(r * COLS + c); } const mine = new Set(own); // ice: how clean each square is, 0 to 1
  const J = { x: 11.9, z: -17.5, yaw: Math.PI, v: 0, w: 0, t: 0, left: JOB.long, ice, mine, clean: 0, pct: 0, fresh: true, over: false, bumps: 0 }; let hit = 0;
  // wheel: -1 (left) to 1 (right); go: 0 to 1, below 0 backwards. Returns what happened: 'bump', 'medal' (one more is safe), 'soon' (ten seconds left), 'over'.
  J.step = (dt, { wheel = 0, go = 0 }) => {
    const out = []; if (J.over) return out; const was = J.left, had = medalOf(J.pct); J.t += dt; J.left = Math.max(0, J.left - dt); hit -= dt;
    const want = clamp(go, -0.4, 1) * JOB.fast; J.v += clamp(want - J.v, -2.6 * dt, 1.5 * dt); const w = -clamp(wheel, -1, 1) * JOB.turn * clamp(J.v / 1.6, -1, 1); J.w += (w - J.w) * (1 - Math.exp(-dt * 3)); J.yaw += J.w * dt; const s = Math.sin(J.yaw), c = Math.cos(J.yaw); J.x -= s * J.v * dt; J.z -= c * J.v * dt; if (J.z < JOB.out) J.z = JOB.out;
    const b = wall(J.x - s * JOB.ahead, J.z - c * JOB.ahead, JOB.round); if (b) { J.x = b.x + s * JOB.ahead; J.z = b.z + c * JOB.ahead; if (J.v > 1.5 && hit <= 0 && b.over > 0.02) { out.push('bump'); J.bumps++; } hit = 0.8; J.v *= Math.exp(-dt * 0.7); }
    if (Math.abs(J.v) > 0.1) { const px = J.x + s * JOB.back, pz = J.z + c * JOB.back, half = JOB.wide / 2, reach = half + 1, c0 = Math.floor((px - reach + RINK.x) / CELL), c1 = Math.ceil((px + reach + RINK.x) / CELL), r0 = Math.floor((RINK.near - pz - reach) / CELL), r1 = Math.ceil((RINK.near - pz + reach) / CELL);
      for (let r = Math.max(0, r0); r < Math.min(ROWS, r1); r++) for (let q = Math.max(0, c0); q < Math.min(COLS, c1); q++) { const i = r * COLS + q; if (ice[i] || !mine.has(i)) continue; const p = at(q, r), dx = p.x - px, dz = p.z - pz, side = dx * c - dz * s, along = dx * s + dz * c; if (Math.abs(side) < half && Math.abs(along) < 0.45) { ice[i] = 1; J.clean++; J.fresh = true; } } }
    J.pct = Math.floor(100 * J.clean / own.length); if (medalOf(J.pct) > had) out.push('medal'); if (was > 10 && J.left <= 10) out.push('soon'); if (J.left <= 0 || J.pct >= 99) { J.over = true; out.push('over'); } return out;
  };
  J.points = () => J.clean + (J.pct >= 99 ? Math.round(J.left) * 10 : 0); return J;
}
// The wheel: the line between your two hands, held like a real one. a: left, b: right, both from your seat. One hand alone keeps it as it was.
export const wheelOf = (a, b) => (a && b && Math.hypot(b.x - a.x, b.y - a.y) > 0.08 ? clamp(Math.atan2(a.y - b.y, b.x - a.x) / JOB.most, -1, 1) : null);
/* ---------- what is kept: your best, and how often you have done it ---------- */
export const ICEJOB = 'goalie-trainer-icejob'; const int = (v, m) => (Number.isInteger(v) && v > 0 ? Math.min(v, m) : 0);
export const cleanJob = o => ({ best: int(o?.best, 100), done: int(o?.done, 1e6) }), keepJob = (K, pct) => ({ k: { best: Math.max(K.best, pct), done: K.done + 1 }, first: pct > K.best });
export const paysFor = pct => [0, 20, 50, 100][medalOf(pct)]; // euros, when it is part of your career
