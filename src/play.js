// One rush by one player, planned up front: skating path, dekes, fakes, shot.
// Pure like logic.js (no 3D library), so `npm test` can check it.
// Local frame of a player: a = towards the forehand side, b = forwards.
import { GOAL_Z, PUCK_R, launch, pickTarget, atPost } from './logic.js';

// s: 1 shoots right (stick on the right side), -1 shoots left.
export const PLAYERS = [
  { home: { x: -5.5, z: -15 }, s: 1 }, { home: { x: 0, z: -16 }, s: -1 }, { home: { x: 5.5, z: -15 }, s: 1 },
];

// tell: seconds before release from which the blade shows the true direction.
// load: how long the shot is prepared. lie: head keeps looking at the wrong corner.
// kmh: how hard they shoot on average. skate: how fast they skate on a rush, on average. pass: how fast they pass (all km/h). hold: shortest time on the stick, once: chance of a one-timer, react: seconds to a
// rebound. tier: 0..2 for lists with three entries (team.js). key: the number older versions saved results under.
// The steps between the leagues are estimates, not measurements.
export const LEVELS = [
  { name: 'U16', key: 0, tier: 0, kmh: 50, skate: 16, tell: 0.45, load: 1.35, fake: 0, moves: [0, 1], spread: 0.5, lie: 0, pass: 40, hold: 0.95, once: 0, react: 0.75 },
  { name: 'U18', key: 3, tier: 0, kmh: 65, skate: 18, tell: 0.36, load: 1.18, fake: 0.2, moves: [0, 1], spread: 0.65, lie: 0.12, pass: 45, hold: 0.8, once: 0.2, react: 0.66 },
  { name: 'U20', key: 4, tier: 1, kmh: 70, skate: 19, tell: 0.32, load: 1.08, fake: 0.3, moves: [0, 2], spread: 0.75, lie: 0.18, pass: 50, hold: 0.72, once: 0.35, react: 0.62 },
  { name: 'Suomi-sarja', key: 1, tier: 1, kmh: 80, skate: 20, tell: 0.28, load: 1, fake: 0.4, moves: [0, 2], spread: 0.8, lie: 0.25, pass: 55, hold: 0.65, once: 0.45, react: 0.58 },
  { name: 'Mestis', key: 5, tier: 2, kmh: 95, skate: 22, tell: 0.22, load: 0.9, fake: 0.52, moves: [1, 2], spread: 0.9, lie: 0.45, pass: 60, hold: 0.58, once: 0.58, react: 0.51 },
  { name: 'SM-liiga', key: 2, tier: 2, kmh: 105, skate: 24, tell: 0.16, load: 0.8, fake: 0.65, moves: [1, 3], spread: 1, lie: 0.7, pass: 70, hold: 0.52, once: 0.7, react: 0.45 },
];
// The three speeds you can set, in km/h; a league brings its own (of: under which name).
export const SPEEDS = { speed: { of: 'kmh', min: 30, max: 120, step: 5 }, skate: { of: 'skate', min: 8, max: 28, step: 1 }, pass: { of: 'pass', min: 20, max: 100, step: 5 } };
export const clampSpeed = (id, v, level = 0) => { const { of, min, max, step } = SPEEDS[id]; return Math.min(max, Math.max(min, Math.round((Number(v) || LEVELS[level][of]) / step) * step)); };
// A play is planned at one pace and played at another: `rate` seconds of the plan go by in each real second. So everything skated gets faster, and
// what must stay as it is in real time is planned `rate` times longer: how long a shot is loaded, how long the blade shows the
// direction (tell), and the puck's way through the air. Hands and decisions go half along (`soft`): at twice the speed a deke would be a blur.
export const PACE = 12, rateOf = skate => skate / PACE, soft = rate => Math.sqrt(rate), easy = rate => Math.max(1, rate / 1.6); // easy: nobody races back to the line.
// PACE: km/h on a rush at rate 1, measured (a test does it again)
// What a player does with the puck. shoot: gets it away at once, from where he is, not so well aimed. wait: looks for the
// perfect shot, with more moves, more passes and the corners. eager: how likely he shoots instead of passing on.
export const STYLES = [{ id: 'shoot', name: 'Shoots early', eager: 0.75 }, { id: 'mixed', name: 'Mixed', eager: 0.4 }, { id: 'wait', name: 'Waits', eager: 0.12 }];
export const nextStyle = id => STYLES[(STYLES.findIndex(s => s.id === id) + 1) % STYLES.length].id;
export function styled(lv, style) {
  if (style === 'shoot') return { ...lv, load: lv.load * 0.85, moves: [0, lv.moves[0]], fake: lv.fake * 0.4, lie: lv.lie * 0.5, hold: lv.hold * 0.75, once: Math.min(0.9, lv.once * 1.4) };
  if (style === 'wait') return { ...lv, moves: lv.moves.map(n => Math.min(3, n + 1)), fake: Math.min(0.8, lv.fake + 0.15), hold: lv.hold * 1.35 + 0.1, once: lv.once * 0.6 };
  return lv;
}
export const sooner = (lv, k) => (k ? { ...lv, load: Math.max(Math.min(lv.load, 0.9), lv.load * (1 + k) / 2), tell: lv.tell * k } : lv); // a drill where they get it away faster; the best cannot wind up any faster
export function finer(p, style, rnd) { // mixed keeps the target
  const s = Math.sign(p.x); if (Math.abs(p.x) < 0.3) return p; // through the middle, low or high
  if (style === 'shoot') return { ...p, x: p.x * 0.78, y: p.y > 0.4 ? p.y - 0.12 * rnd() : p.y }; if (style === 'wait') return { ...p, x: s * (0.7 + rnd() * 0.12), y: p.y > 0.4 ? 0.95 + rnd() * 0.17 : p.y };
  return p;
}

// load: seconds; pace: how hard it is, next to the others.
export const SHOTS_BY = {
  wrist: { load: 0.42, pace: [0.7, 0.95] }, snap: { load: 0.27, pace: [0.65, 0.9] },
  slap: { load: 0.62, pace: [0.85, 1] }, backhand: { load: 0.4, pace: [0.5, 0.7] },
};
// How hard one shot is, as a share of the average: over all the types he may pick (list) it comes out at 1.
export function hardness(type, list, spread, rnd) { const at = (t, k) => { const [lo, hi] = SHOTS_BY[t].pace; return hi - k * (hi - lo) * spread; }; return at(type, rnd()) / (list.reduce((s, t) => s + at(t, 0.5), 0) / list.length); }
export const MIX = { rush: ['wrist', 'wrist', 'wrist', 'snap', 'snap', 'snap', 'slap', 'slap', 'backhand'], break: ['wrist', 'snap', 'snap', 'backhand', 'backhand'] };

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

/* ---------- hands: keyframes for puck, blade, shoulders and eyes ---------- */
// a,b puck; oa,ob,y blade away from the puck; c side of the puck the blade is on;
// w how much the blade is set for a shot at (ax, ay); bh backhand; tw shoulders
// turned to the forehand side; cr knee bend; lx where the head looks on the goal line. az: how deep the aim is (a pass).
export const CARRY = { a: 0.3, b: 0.98, oa: 0, ob: 0, y: 0, c: 0.045, w: 0, ax: 0, ay: 0.4, az: GOAL_Z, bh: 0, tw: 0.12, cr: 0.35, lx: 0 };
const FIELDS = Object.keys(CARRY), SPLINE = new Set(['a', 'b', 'oa', 'ob', 'y']);

export function makeKeys() {
  const list = [{ t: 0, ...CARRY }];
  return { list, get last() { return list[list.length - 1]; }, add(t, o) { list.push({ ...list[list.length - 1], ...o, t: Math.max(t, list[list.length - 1].t + 0.02) }); } };
}
// The blade hops over the puck to its other side.
function hop(k, t, o, c, q = 1) { k.add(t - 0.05 * q, { ...o, y: 0 }); k.add(t, { ...o, y: 0.045, c: 0 }); k.add(t + 0.05 * q, { ...o, y: 0, c }); }

export function dribble(k, t0, t1, rnd, q = 1) { // q: how much slower than planned
  let t = t0 + 0.12 * q, out = true;
  while (t < t1 - 0.16 * q) {
    hop(k, t, { a: 0.3 + (out ? 0.15 : -0.17) * (0.7 + rnd() * 0.6), b: 0.94 + rnd() * 0.08, tw: 0.1, w: 0 }, out ? 0.045 : -0.045, q);
    t += (0.24 + rnd() * 0.16) * q; out = !out;
  }
  k.add(t1, { a: 0.3, b: 0.98, y: 0, c: 0.045 });
}

export const MOVES = {
  dangle: { dur: 0.82, jink: -0.5, run(k, t) {
    hop(k, t + 0.17, { a: 0.5, b: 0.9, tw: 0.2, w: 0, cr: 0.5 }, 0.045);
    hop(k, t + 0.47, { a: -0.4, b: 0.86, tw: -0.2 }, -0.045);
    hop(k, t + 0.76, { a: 0.42, b: 0.88, tw: 0.15 }, 0.045);
  } },
  toedrag: { dur: 0.56, jink: -0.55, run(k, t) {
    k.add(t + 0.18, { a: 0.5, b: 1.18, tw: 0.05, cr: 0.6, w: 0 });
    k.add(t + 0.44, { a: 0.36, b: 0.6, tw: 0.25 });
    k.add(t + 0.56, { a: 0.34, b: 0.74 });
  } },
  fakeshot: { dur: 0.78, jink: -0.45, fake: true, run(k, t, f) {
    k.add(t + 0.1, { w: 0.6, ax: f.x, ay: f.y, lx: f.x });
    k.add(t + 0.32, { a: 0.6, b: 0.02, w: 1, tw: 0.5, cr: 0.8 });
    k.add(t + 0.45, { a: 0.55, b: 0.42, tw: 0.1 });
    k.add(t + 0.6, { a: 0.24, b: 0.76, w: 0.3, tw: 0 });
    k.add(t + 0.78, { a: 0.14, b: 0.92, w: 0, cr: 0.5 });
  } },
  lookoff: { dur: 0.42, jink: 0.25, fake: true, run(k, t, f) {
    k.add(t + 0.16, { lx: f.x, ax: f.x, ay: f.y, w: 0.6, tw: 0.25, a: 0.3, b: 0.85 });
    k.add(t + 0.42, { lx: f.x, w: 0.5, a: 0.3, b: 0.85 });
  } },
};

export function shotKeys(k, type, tR, load, tell, target, lookAt, rate = 1) {
  const at = u => tR - load * u, aim = { ax: target.x, ay: target.y, w: 1, c: 0.045, lx: lookAt };
  const rise = 0.12 + 0.55 * target.y, tl = Math.min(tell, load * 0.92);
  // by `tl` before release the blade is set; what comes before keeps the old aim
  const set = tR - tl, pre = { w: Math.max(0.5, k.last.w), y: 0 };
  const path = {
    wrist: [[1, { a: 0.5, b: 0.42, tw: 0.25, cr: 0.6 }], [0.5, { a: 0.6, b: -0.06, tw: 0.6, cr: 0.85 }], [0.24, { a: 0.57, b: 0.22, tw: 0.35, cr: 0.8 }], [0, { a: 0.45, b: 0.8, tw: -0.1, cr: 0.55 }]],
    snap: [[1, { a: 0.5, b: 0.45, tw: 0.25, cr: 0.6 }], [0.45, { a: 0.55, b: 0.28, tw: 0.4, cr: 0.8 }], [0, { a: 0.48, b: 0.74, tw: 0, cr: 0.6 }]],
    slap: [[1, { a: 0.45, b: 0.85, tw: 0.3, cr: 0.5 }], [0.45, { a: 0.52, b: 0.7, oa: 0.1, ob: -1.15, y: 0.95, tw: 0.85, cr: 0.5 }], [0.16, { a: 0.52, b: 0.7, oa: 0.06, ob: -0.55, y: 0.22, tw: 0.4, cr: 0.8 }], [0, { a: 0.52, b: 0.72, oa: 0, ob: 0, y: 0, tw: -0.05, cr: 0.7 }]],
    backhand: [[1, { a: -0.1, b: 0.84, tw: -0.1, cr: 0.6 }], [0.45, { a: -0.5, b: 0.62, tw: -0.5, cr: 0.7 }], [0, { a: -0.38, b: 0.78, tw: 0.05, cr: 0.55 }]],
  }[type];
  const back = type === 'backhand' ? { bh: 1, c: -0.045 } : { bh: 0, c: 0.045 };
  // one list of times, with the aim switched on at `set`
  const steps = path.map(([u, o]) => ({ t: at(u), o }));
  if (!steps.some(p => Math.abs(p.t - set) < 0.02)) {
    const i = steps.findIndex(p => p.t > set), A = steps[i - 1], B = steps[i], q = (set - A.t) / (B.t - A.t), o = {};
    for (const f of new Set([...Object.keys(A.o), ...Object.keys(B.o)])) o[f] = lerp(A.o[f] ?? 0, B.o[f] ?? 0, smooth(q));
    steps.splice(i, 0, { t: set, o });
  }
  steps.forEach((p, i) => k.add(p.t, { ...p.o, ...back, ...(p.t >= set - 0.021 || i === steps.length - 1 ? aim : pre) }));
  // follow-through towards the target, then back to skating
  const sg = type === 'backhand' ? -1 : 1, big = type === 'slap' ? 1.25 : 1, out = 0.36 * Math.min(1, rise * big); // the higher it ends, the further the arms reach out
  const q = Math.min(rate, 2.2), z = Math.min(rate, 1.6); // the follow-through takes as long as it does, but he lets go of the aim before he turns away
  k.add(tR + 0.12 * q, { a: (sg > 0 ? 0.26 : -0.12), b: (sg > 0 ? 1.3 : 1.15) + out * 0.8, y: rise * big, tw: -0.3 * sg, cr: 0.45 });
  k.add(tR + 0.32 * q, { a: sg > 0 ? 0.12 : 0.05, b: (sg > 0 ? 1.32 : 1.15) + out, y: rise * big * 1.15, tw: -0.3 * sg });
  k.add(tR + 0.58 * z, { a: 0.26, b: 1.06 + out * 0.3, y: rise * big * 0.22, tw: -0.12 * sg }); // blade down first, then back
  k.add(tR + 0.85 * z, { ...CARRY, w: 0.2, bh: back.bh, lx: target.x });
  k.add(tR + 1.4 * z, { ...CARRY });
}

export function readKeys(list, t) {
  const n = list.length; let i = 0;
  if (t <= list[0].t) return { ...list[0] };
  if (t >= list[n - 1].t) return { ...list[n - 1] };
  while (list[i + 1].t < t) i++;
  const A = list[i], B = list[i + 1], P = list[i - 1] || A, N = list[i + 2] || B, h = B.t - A.t, u = (t - A.t) / h, e = smooth(u), o = {};
  for (const f of FIELDS) {
    if (!SPLINE.has(f) || A[f] === B[f]) { o[f] = lerp(A[f], B[f], e); continue; }
    const m0 = (B[f] - P[f]) / (B.t - P.t || 1) * h, m1 = (N[f] - A[f]) / (N.t - A.t || 1) * h, u2 = u * u, u3 = u2 * u;
    o[f] = (2 * u3 - 3 * u2 + 1) * A[f] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * B[f] + (u3 - u2) * m1;
  }
  o.y = Math.max(0, o.y);
  return o;
}

/* ---------- skating: a smooth path through knots ---------- */
export function readPath(play, t) {
  const K = play.path, n = K.length; t = clamp(t, 0, K[n - 1].t);
  let i = 0; while (i < n - 2 && K[i + 1].t < t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, u = (t - A.t) / h, u2 = u * u, u3 = u2 * u;
  const p = f => (2 * u3 - 3 * u2 + 1) * A[f] + (u3 - 2 * u2 + u) * h * A['v' + f] + (3 * u2 - 2 * u3) * B[f] + (u3 - u2) * h * B['v' + f];
  let x = p('x'); const z = p('z');
  const stay = 1 - smooth((t - play.tR) / 1.6);
  for (const j of play.jinks) x += j.dx * smooth((t - j.t) / (0.5 * (play.rate > 1 ? soft(play.rate) : 1))) * stay;
  return { x, z };
}

const FPS = 30;
export function skate(play, until = play.end) { // heading, lean and stride for every 1/30 s
  const n = Math.ceil(until * FPS) + 1, T = { yaw: [], lean: [], pitch: [], stride: [], phase: [] };
  let { yaw = null, lean = 0, pitch = 0, stride = 0, phase = 0 } = play.start ?? {}; const quick = play.quick ?? 6, rate = play.rate ?? 1; // rad/s
  const h = 1 / FPS, at = i => readPath(play, i * h); let a = at(-1), p = a, b = at(0);
  for (let i = 0; i < n; i++) {
    const t = i * h; a = p; p = b; b = at(i + 1); const vx = (b.x - a.x) / (2 * h), vz = (b.z - a.z) / (2 * h), sp = Math.hypot(vx, vz);
    const net = play.turn ? play.turn(t, p) : Math.atan2(-p.x, GOAL_Z - p.z), left = play.end - t; // turn: faces something else than the net
    const follow = play.steady && (t < play.tR || play.steady === 'always') ? 0 : t < play.tR ? (play.along ?? 0.45) * smooth(t) * smooth((play.tR - t - 0.35) / 0.6) : smooth((t - play.tR - 0.5) / 0.8) * smooth((left - 0.15) / 0.9);
    let d = sp > 0.3 ? Math.atan2(vx, vz) - net : 0; d = Math.atan2(Math.sin(d), Math.cos(d));
    let want = net + d * follow;
    if (yaw === null) yaw = want;
    let turn = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
    yaw += clamp(turn * 0.25, -quick * h, quick * h);
    const ax = (b.x - 2 * p.x + a.x) / (h * h), az = (b.z - 2 * p.z + a.z) / (h * h);
    lean += (clamp((ax * -Math.cos(yaw) + az * Math.sin(yaw)) * rate * rate / 9.8, -0.4, 0.4) - lean) * 0.2; // to the player's right
    pitch += (clamp((ax * Math.sin(yaw) + az * Math.cos(yaw)) * rate * rate / 9.8, -0.25, 0.3) - pitch) * 0.2;
    const effort = t < play.tR ? smooth(t / 0.3) * lerp(0.18, 1, smooth((play.busy - t) / 0.4)) : smooth((t - play.tR - 1) / 0.6) * smooth((left - 0.8) / 0.8);
    stride += (effort - stride) * 0.2; phase += h / rate * (0.75 + 0.12 * Math.min(sp * rate, 9)) * (stride > 0.05 ? 1 : 0);
    T.yaw.push(yaw); T.lean.push(lean); T.pitch.push(pitch); T.stride.push(stride); T.phase.push(phase);
  }
  return T;
}
export function readSkate(T, t) {
  const f = clamp(t * FPS, 0, T.yaw.length - 1.001), i = Math.floor(f), k = f - i, o = {};
  for (const n in T) o[n] = lerp(T[n][i], T[n][i + 1], k);
  return o;
}

// From home H to the shooting spot R, past the net and round the boards back home.
export function rushPath(H, R, vR, tR, rnd, sway = 2.6, w = 1) { // w: how much longer the way back takes (easy)
  const mid = { x: lerp(H.x, R.x, 0.55) + (rnd() - 0.5) * sway, z: lerp(H.z, R.z, 0.55) }, tm = tR * (0.48 + rnd() * 0.12);
  const pace = 2 + rnd() * 3, dx = R.x - H.x, dz = R.z - H.z, len = Math.hypot(dx, dz);
  const side = Math.sign(H.x) || (rnd() < 0.5 ? -1 : 1), near = Math.min(R.z + vR * 0.6, -2.45);
  return [
    { t: 0, x: H.x, z: H.z, vx: 0, vz: 0 },
    { t: tm, x: mid.x, z: mid.z, vx: dx / len * pace, vz: dz / len * pace },
    { t: tR, x: R.x, z: R.z, vx: (rnd() - 0.5) * 0.9, vz: vR },
    { t: tR + 0.95 * w, x: R.x + side * 0.7, z: near, vx: side * 2.2 / w, vz: 0 },
    { t: tR + 2.9 * w, x: side * 6.4, z: Math.min(R.z, -4.2), vx: side * 1.8 / w, vz: -2.4 / w },
    { t: tR + 4.9 * w, x: side * 9, z: -11.5, vx: 0, vz: -3.4 / w },
    { t: tR + 6.9 * w, x: H.x + side * 0.9, z: H.z - 1.7, vx: -side * 1.4 / w, vz: 0.5 / w },
    { t: tR + 8.1 * w, x: H.x, z: H.z, vx: 0, vz: 0 },
  ];
}

/* ---------- the plan ---------- */
// kmh: the average of all shots. rate: how much faster than planned it is played (rateOf). tell and tR are in the plan's seconds.
export function makePlay({ player, drill, level, kmh, gloveLeft, style = 'mixed', iron = 0, rate = 1, rnd = Math.random }) {
  const pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))], P = PLAYERS[player], lv = sooner(styled(LEVELS[level], style), drill.late);
  const kind = drill.kind || 'rush', zone = pick(drill.zones), good = finer(pickTarget(zone, gloveLeft, rnd), style, rnd), target = iron && rnd() < iron ? atPost(good, rnd) : good; // iron: how often it hits the post
  const type = pick(MIX[kind]), q = soft(rate), load = SHOTS_BY[type].load * lv.load * rate, tell = lv.tell * rate;
  const wrong = { x: target.x > 0.1 ? -0.6 : target.x < -0.1 ? 0.6 : pick([-0.6, 0.6]), y: rnd() < 0.5 ? 0.9 : 0.1 };

  // which moves come before the shot
  let count = drill.calm ? 0 : lv.moves[0] + Math.floor(rnd() * (lv.moves[1] - lv.moves[0] + 1));
  if (kind === 'break') count = Math.max(1, count);
  const moves = [];
  for (let i = 0; i < count; i++) {
    const pool = rnd() < lv.fake ? ['fakeshot', 'lookoff'] : ['dangle', 'toedrag'];
    const left = pool.filter(m => m !== moves[moves.length - 1]); moves.push(pick(left));
  }
  const busyFor = load + moves.reduce((s, m) => s + MOVES[m].dur * q, 0) + 0.1;
  // the last one: ten metres in less than 1.25 real seconds is more than anybody can skate
  const tR = Math.max(2.1 + rnd() * 1.7, busyFor + 1.1 + rnd() * 0.5, 1.25 * rate), busy = tR - busyFor;

  // sideways cuts that go with the moves; the shooting spot already includes them
  const jinks = []; let t = busy, sum = 0; const side0 = -P.s; // forehand side in world x, facing the net
  for (const m of moves) { const dx = MOVES[m].jink * side0 * (0.7 + rnd() * 0.5); jinks.push({ t: t + 0.12 * q, dx }); sum += dx; t += MOVES[m].dur * q; }

  const far = kind === 'break' ? { x: (rnd() - 0.5) * 1.3, z: -3.75 + rnd() * 0.4 } : { x: (rnd() - 0.5) * 4.6, z: (type === 'slap' ? -7.2 : -6.8) + rnd() * 1.7 };
  const R = { x: far.x - sum, z: far.z }, H = P.home, vR = kind === 'break' ? 1.3 + rnd() * 0.5 : 1.5 + rnd() * 1.5;
  // a way in that is too fast somewhere for anybody to skate is drawn again
  const w = easy(rate), top = path => { let m = 0, q = null; for (let u = 0; u <= tR; u += 0.05) { const p = readPath({ path, jinks, tR, rate }, u); if (q) m = Math.max(m, Math.hypot(p.x - q.x, p.z - q.z) * 20 * rate); q = p; } return m; };
  let path = rushPath(H, R, vR, tR, rnd, 2.6, w), most = top(path); for (let n = 0; n < 8 && most > Math.max(11.5, 7.7 * rate); n++) { const other = rushPath(H, R, vR, tR, rnd, 2.6 - 0.3 * n, w), m = top(other); if (m < most) { path = other; most = m; } }

  const k = makeKeys(); dribble(k, 0.3, busy, rnd, q); t = busy;
  for (const m of moves) { const t0 = t, slow = { add: (u, o) => k.add(t0 + (u - t0) * q, o) }; MOVES[m].run(slow, t0, wrong); t += MOVES[m].dur * q; }
  const lies = rnd() < lv.lie;
  shotKeys(k, type, tR, load, tell, target, lies ? wrong.x : target.x, rate);

  const play = { player, s: P.s, kind, type, moves, zone, target, wrong, tR, busy, rate, tell: Math.min(tell, load * 0.92), path, jinks, keys: k.list, end: tR + 8.1 * w };
  play.skate = skate(play);
  const speed = Math.max(25, kmh * hardness(type, MIX[kind], lv.spread, rnd)), from = samplePlay(play, tR).puck;
  play.shot = { player, zone, type, kmh: speed, from, target, ...launch(from, target, speed) };
  return play;
}

// A shot out of a game that is going on (match.js): from how he stands and skates right now, always at the goalie's net. at: { x, z, vx, vz } and the
// skate state, h: his hands. tR: when it must leave (a one-timer), or null. solo: { x, z } he starts from there and comes in all alone (a shootout).
export function planShot({ at, h, s, level, kmh, gloveLeft, type, zones, moves = [], tR = null, off = 0, iron = 0.07, solo = null, rnd = Math.random }) {
  const pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))], lv = LEVELS[level], zone = pick(zones), good = pickTarget(zone, gloveLeft, rnd); let target = good;
  if (rnd() < off) target = rnd() < 0.5 ? { ...good, x: (good.x < 0 ? -1 : 1) * (1.08 + rnd() * 0.5) } : { ...good, y: 1.4 + rnd() * 0.4 }; else if (rnd() < iron) target = atPost(good, rnd); // off: how often he misses the net
  const load = SHOTS_BY[type].load * lv.load, tell = Math.min(lv.tell, load * 0.92), wrong = { x: target.x > 0 ? -0.6 : 0.6, y: rnd() < 0.5 ? 0.9 : 0.1 }, dekes = moves.reduce((t, m) => t + MOVES[m].dur, 0);
  const net = Math.atan2(-at.x, GOAL_Z - at.z), round = Math.abs(Math.atan2(Math.sin(at.yaw - net), Math.cos(at.yaw - net))); tR = solo ? Math.max(4.2, 2.6 + dekes + load) + rnd() * 0.5 : tR ?? load + 0.12 + dekes + 0.22 * Math.max(0, round - 0.5);
  const busy = tR - load - dekes - 0.05, jinks = []; let t = busy, sum = 0; for (const m of moves) { const dx = MOVES[m].jink * -s * (0.7 + rnd() * 0.5); jinks.push({ t: t + 0.12, dx }); sum += dx; t += MOVES[m].dur; }
  let path; if (solo) { const side = rnd() < 0.5 ? -1 : 1, R = { x: (rnd() - 0.5) * 1.2 - sum, z: -3.7 + rnd() * 0.5 }, m = tR * 0.45; path = [{ t: 0, x: at.x, z: at.z, vx: 0, vz: 0.5 }, { t: m, x: side * (2 + rnd() * 2.5), z: solo.z + (R.z - solo.z) * 0.5, vx: 0, vz: (R.z - solo.z) / tR * 1.35 }, { t: tR, ...R, vx: 0, vz: 1.6 }, { t: tR + 1, x: R.x + side * 1.2, z: R.z + 0.6, vx: side * 1.6, vz: 0 }]; }
  else { const go = Math.min(tR, 1.1) * 0.62, R = { x: at.x + at.vx * go - sum * 0, z: at.z + at.vz * go }, k = 0.4; if (R.z > -2.3 && Math.abs(R.x) < 2.4) R.z = Math.max(Math.min(at.z, -1.7), -2.3); path = [{ t: 0, x: at.x, z: at.z, vx: at.vx, vz: at.vz }, { t: tR, ...R, vx: at.vx * k, vz: R.z > -3 ? 0 : at.vz * k }, { t: tR + 1, x: R.x + at.vx * k * 0.6, z: R.z + (R.z > -3 ? 0 : at.vz * k * 0.6), vx: at.vx * 0.2, vz: 0 }]; }
  const k = makeKeys(); Object.assign(k.list[0], h, { t: 0 }); if (solo) dribble(k, 0.5, busy, rnd); else if (busy > 0.15) k.add(Math.min(busy, 0.2), { ...CARRY }); t = busy; for (const m of moves) { MOVES[m].run(k, t, wrong); t += MOVES[m].dur; }
  shotKeys(k, type, tR, load, tell, target, rnd() < lv.lie ? wrong.x : target.x);
  const play = { s, type, zone, target, jinks: jinks.map(j => ({ ...j, dx: solo ? j.dx : j.dx * 0.7 })), tR, busy: solo ? busy : 0, rate: 1, tell, path, keys: k.list, end: tR + 0.95, quick: 9, steady: solo ? undefined : true, start: at }; play.skate = skate(play);
  const speed = Math.max(25, kmh), from = samplePlay(play, tR).puck; play.shot = { zone, type, kmh: speed, from, target, ...launch(from, target, speed) }; return play;
}

/* ---------- everything the body needs to know at time t ---------- */
export function samplePlay(play, t) {
  const h = readKeys(play.keys, t), p = readPath(play, t), k = readSkate(play.skate, t);
  const o = build(play.s, p, k, h); if (play.watch) o.look = play.watch(t, o); return o;
}
// Standing in line; `out`: looks up the ice instead of at the net.
export const idleYaw = P => P.out ? Math.atan2(-P.home.x, -15 - P.home.z) : Math.atan2(-P.home.x, GOAL_Z - P.home.z);
export function idlePose(P) {
  const yaw = idleYaw(P);
  return build(P.s, P.home, { yaw, lean: 0, pitch: 0, stride: 0, phase: 0 }, { ...CARRY });
}
export function build(s, p, k, h) { // also for the players of a game (match.js), who are not planned up front
  const fx = Math.sin(k.yaw), fz = Math.cos(k.yaw), ex = -fz * s, ez = fx * s; // forwards, forehand side
  const puck = { x: p.x + ex * h.a + fx * h.b, y: PUCK_R, z: p.z + ez * h.a + fz * h.b };
  // blade angle: 0 = toe points out to the forehand side, 90 deg = toe forwards
  const dx = h.ax - puck.x, dz = h.az - puck.z, phi = Math.atan2(dx * ex + dz * ez, dx * fx + dz * fz);
  const loose = Math.PI / 2 - clamp(h.a / 0.5, -1, 1) * 0.95, th = lerp(loose, Math.PI * h.bh - phi, h.w);
  const na = -Math.sin(th), nb = Math.cos(th); // blade face direction
  const blade = { a: h.a - na * h.c + h.oa, b: h.b - nb * h.c + h.ob, y: h.y, th, loft: h.w * lerp(0.05, 0.75, clamp(h.ay / 1.1, 0, 1)) * (h.bh > 0.5 ? -1 : 1) };
  const sg = h.bh > 0.5 ? -1 : 1, face = { x: (ex * na + fx * nb) * sg, z: (ez * na + fz * nb) * sg };
  return { s, x: p.x, z: p.z, ...k, puck, blade, face, tw: h.tw, cr: h.cr, look: { x: h.lx, y: 0.75, z: GOAL_Z } };
}
