// Eyes on the puck: does your head follow it all the way in? Goalie coaches say "see it into your glove". Pure; only in the headset, which knows where your head points, not your eyes.
import { LEVELS } from './play.js';
export const EYES = 'goalie-trainer-eyes', SHOTS = 12, SEES = { full: 13, none: 42, near: 0.35, least: 5 }; // degrees between your head and the puck: all points, and none; near: closer than this it is at your face and says nothing; least: so many pictures of it, or there is no score
const deg = 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), POINTS = a => clamp((SEES.none - a) / (SEES.none - SEES.full), 0, 1);
export const gradeOf = n => (n >= 85 ? 'All the way in' : n >= 65 ? 'Nearly all the way' : n >= 40 ? 'You lost it on the way' : 'You looked somewhere else');
// One shot after the other. The way close to you counts most: everybody sees it leave the blade.
export function makeGaze() {
  let s = null; return {
    start(from, eye) { s = { long: Math.max(0.5, Math.hypot(from.x - eye.x, from.z - eye.z)), sum: 0, all: 0, late: 0, lateAll: 0, n: 0 }; },
    look(dt, eye, dir, puck) {
      if (!s || dt <= 0) return; const x = puck.x - eye.x, y = puck.y - eye.y, z = puck.z - eye.z, d = Math.hypot(x, y, z); if (d < SEES.near || z > 0.1) return;
      const a = Math.acos(clamp((x * dir.x + y * dir.y + z * dir.z) / d / (Math.hypot(dir.x, dir.y, dir.z) || 1), -1, 1)) * deg, k = clamp(1 - Math.hypot(x, z) / s.long, 0, 1), w = (0.4 + 1.6 * k) * dt, p = POINTS(a); s.sum += p * w; s.all += w; s.n++; if (k > 0.6) { s.late += p * dt; s.lateAll += dt; }
    },
    // { score: 0 to 100, late: the last part alone or null }, or null when there was too little to see
    end() { const o = s; s = null; return !o || o.n < SEES.least || !o.all ? null : { score: Math.round(100 * o.sum / o.all), late: o.lateAll ? Math.round(100 * o.late / o.lateAll) : null }; },
  };
}
export const meanOf = log => { const l = log.filter(e => Number.isFinite(e.eyes)); return l.length ? Math.round(l.reduce((s, e) => s + e.eyes, 0) / l.length) : null; };
// The training: twelve shots, and only your eyes count.
export function makeEyes({ level }) {
  const S = { id: 'eyes', title: 'Eyes on the puck', level, rapid: false, shots: 0, saves: 0, list: [], fresh: true };
  return Object.assign(S, {
    over: () => S.shots >= SHOTS, now: () => ({ drill: 'stand', name: 'Eyes on the puck' }), kmh: () => LEVELS[level].kmh * 0.85,
    shot({ saved, post = false, eyes = null, late = null }) { S.shots++; if (saved && !post) S.saves++; S.list.push({ eyes, late, saved: !!saved }); return eyes == null ? 'Not measured' : `Eyes ${eyes}: ${gradeOf(eyes).toLowerCase()}`; },
    line: () => { const m = meanOf(S.list); return m == null ? 'Follow it in' : `Eyes ${m}`; }, hint: () => `Shot ${Math.min(SHOTS, S.shots + 1)} of ${SHOTS}: turn your head with the puck, into your glove`,
  });
}
export function sumEyes(list) {
  const on = list.filter(o => o.eyes != null), good = on.filter(o => o.eyes >= 65), bad = on.filter(o => o.eyes < 65), pct = l => (l.length ? Math.round(100 * l.filter(o => o.saved).length / l.length) : null), late = on.filter(o => o.late != null);
  return { shots: list.length, mean: meanOf(on), late: late.length ? Math.round(late.reduce((s, o) => s + o.late, 0) / late.length) : null, saves: list.filter(o => o.saved).length, good: good.length, savedGood: pct(good), savedBad: pct(bad) };
}
// A round as it is saved: [minutes since 1970, eyes 0 to 100, shots, saves, level]
export const roundOfEyes = (list, level, now = Date.now()) => { const o = sumEyes(list); return o.mean == null ? null : [Math.round(now / 60000), o.mean, o.shots, o.saves, level]; };
export const cleanEyes = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 5 && r.every(v => Number.isInteger(v) && v >= 0) && r[1] <= 100 && r[2] > 0 && LEVELS[r[4]]).slice(-500) : []);
