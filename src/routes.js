// Crease routes: marks light up on the ice, you move to each one and stand still on it, and the last one is on the line of a shot that is about to come.
// Pure: main.js tells where your head is, marks.js draws the marks. Only in the headset: a screen cannot see your feet.
import { GOAL_Z } from './logic.js';
import { LEVELS } from './play.js';
export const ROUTES = 'goalie-trainer-routes', RUNS = 10, MARK = { r: 0.27, still: 0.45, hold: 0.12, slow: 4 }; // r: how close is there; still: slower than this (m/s) is standing; hold: for so long; slow: seconds until a mark on the way gives up
export const LEAD = [2.7, 2.45, 2.25, 2.05, 1.85, 1.7]; // for each league: seconds between the last mark and the shot
const DEPTH = 1.0, SPOTS = [{ x: -0.72, z: 0.45 }, { x: 0.72, z: 0.45 }, { x: 0, z: -0.3 }, { x: -0.6, z: -0.05 }, { x: 0.6, z: -0.05 }, { x: 0, z: 0.35 }], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// How much smaller it gets when the play area is small. size: { w, l } or null.
export const scaleFor = size => (size ? clamp((Math.min(size.w, size.l) - 0.7) / 1.4, 0.55, 1) : 1), ROOM = 2.1; // ROOM: metres each way for the full size
// Where to stand for a shot from there: on the line from the puck to the middle of the net, a metre out; by the post when it comes from the side.
export function markFor(from, k = 1) { const x = from.x, z = from.z - GOAL_Z, l = Math.hypot(x, z) || 1; return { x: clamp(x / l * DEPTH, -0.72, 0.72) * k, z: Math.min(0.5, GOAL_Z + z / l * DEPTH) * k }; }
export function makeRoutes({ level, size = null, rnd = Math.random }) {
  const k = scaleFor(size), S = { id: 'routes', title: 'Crease routes', level, rapid: false, shots: 0, saves: 0, list: [], fresh: true, k, marks: [], on: -1, t: 0, lead: LEAD[level], state: '', still: 0, last: null };
  const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), spots = SPOTS.map(p => ({ x: p.x * k, z: p.z * k })); let from = { x: 0, z: 0 };
  // from: where the shot will leave the blade. The way there has one mark before it, later two, never two close together.
  S.begin = shotFrom => { const end = markFor(shotFrom, k), n = S.shots < 3 ? 1 : 2, way = []; let p = from; for (let i = 0; i < n; i++) { const next = i === n - 1 ? end : null, ok = spots.filter(q => apart(q, p) > 0.5 * k && (!next || apart(q, next) > 0.5 * k)), l = ok.length ? ok : spots; p = l[Math.floor(rnd() * l.length)]; way.push(p); } S.marks = [...way, end]; S.on = 0; S.t = 0; S.still = 0; S.state = 'way'; S.now2 = { ms: null, inTime: false, saved: false }; from = end; return S.marks; };
  // head: { x, z }. Returns what happened: 'set' (you stand on a mark), 'on' (the next one lights up), 'go' (the shooter starts: the shot comes in `lead` seconds).
  S.walk = (dt, head) => {
    const out = []; if (!/way|last/.test(S.state)) return out; if (!S.told) { S.told = true; out.push({ k: 'on', i: S.on }); } S.t += dt; const v = S.last && dt > 0 ? apart(head, S.last) / dt : 9; S.last = { ...head }; const m = S.marks[S.on], there = apart(head, m) < MARK.r; S.still = there && v < MARK.still ? S.still + dt : 0;
    const set = S.still >= MARK.hold; if (S.state === 'last') { if (set && S.now2.ms == null) { S.now2.ms = Math.round(S.t * 1000); S.now2.inTime = true; out.push({ k: 'set', i: S.on, ms: S.now2.ms, end: true }); } return out; }
    if (set || S.t > MARK.slow) { if (set) out.push({ k: 'set', i: S.on, ms: Math.round(S.t * 1000) }); S.on++; S.t = 0; S.still = 0; out.push({ k: 'on', i: S.on }); if (S.on === S.marks.length - 1) { S.state = 'last'; out.push({ k: 'go' }); } } return out;
  };
  S.release = () => { if (S.state === 'last') S.state = 'shot'; return S.now2; };
  return Object.assign(S, {
    over: () => S.shots >= RUNS, now: () => ({ drill: 'stand', name: 'Crease routes' }), kmh: () => LEVELS[level].kmh * 0.9,
    shot({ saved, post = false }) { S.shots++; if (saved && !post) S.saves++; const o = { ...S.now2, saved: !!saved }; S.list.push(o); S.told = false; S.state = ''; return o.inTime ? `In place after ${(o.ms / 1000).toFixed(1)} s` : 'Too late: you were still on your way'; },
    line: () => `${S.list.filter(o => o.inTime).length} of ${S.shots || 0} in time`, hint: () => `Move ${Math.min(RUNS, S.shots + 1)} of ${RUNS}: stand still on each mark`,
  });
}
export function sumRoutes(list) { const ms = list.filter(o => o.ms != null).map(o => o.ms), n = list.length; return { shots: n, inTime: list.filter(o => o.inTime).length, saves: list.filter(o => o.saved).length, mean: ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : null, best: ms.length ? Math.min(...ms) : null, late: list.filter(o => !o.inTime && !o.saved).length }; }
// A round as it is saved: [minutes since 1970, in time, shots, mean ms, saves, level]
export const roundOfRoutes = (list, level, now = Date.now()) => { const o = sumRoutes(list); return [Math.round(now / 60000), o.inTime, o.shots, o.mean ?? 0, o.saves, level]; };
export const cleanRoutes = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 6 && r.every(v => Number.isInteger(v) && v >= 0) && r[2] > 0 && LEVELS[r[5]]).slice(-500) : []);
