// The warm-up before a game, for everybody who does not shoot at you: both teams are on the ice with all their men, each in its own half. Pure: who is
// where and does what; flock.js draws them. prep.js says which drills you get, main.js plays those with the men it calls (`call`).
// What they do is what teams really do: laps of their half, two lines that come in one after the other, a half circle of shooters, passing in pairs.
// Everything is planned in the coordinates of our own half; for the others (team 0) it is the same, turned half round.
import { GOAL_Z, PUCK_R } from './logic.js';
import { MID, within, keepNet, standsBy } from './match.js';
import { CARRY, build, makeKeys, shotKeys, readKeys, clamp, lerp, smooth } from './play.js';
export const ALL = 15, HALF = MID + 1.2; // men of a team; nobody goes further up the ice than HALF

/* ---------- how a man can stand: still pictures that flock.js mixes ---------- */
// Everything starts and ends in `glide`. skate: one stride, round and round. shot and pass: so many pictures a second, the puck leaves at `go`.
const AHEAD = 9, STILL = { yaw: 0, lean: 0, pitch: 0, stride: 0, phase: 0 }, FPS = 12;
const ACTS = { shot: { type: 'wrist', load: 0.5, y: 0.7, go: 0.7, long: 1.5 }, pass: { type: 'snap', load: 0.3, y: 0.02, go: 0.4, long: 1 } };
export const CLIPS = { glide: 0, stand: 1, skate: { at: 2, n: 16 } }; let count = 18; for (const k in ACTS) { const n = Math.round(ACTS[k].long * FPS) + 1; CLIPS[k] = { at: count, n, go: ACTS[k].go, long: ACTS[k].long }; count += n; }
export const SIDE = count; // pictures for one side: first those of a man who shoots right, then left
export const PICTURES = [1, -1].flatMap(s => {
  const put = (h, k = {}, more = {}) => Object.assign(build(s, { x: 0, z: 0 }, { ...STILL, ...k }, { ...CARRY, az: AHEAD, ...h }), { look: { x: 0, y: 1, z: AHEAD } }, more);
  const act = ({ type, load, y, go, long }) => { const k = makeKeys(); k.list[0].az = AHEAD; shotKeys(k, type, go, load, 0.25, { x: 0, y }, 0); const n = Math.round(long * FPS); return Array.from({ length: n + 1 }, (_, i) => { const u = i / FPS, h = readKeys(k.list, u), q = smooth((long - u) / 0.25); return put({ ...h, ...(q < 1 ? Object.fromEntries(['a', 'b', 'y', 'w', 'tw', 'cr', 'c', 'oa', 'ob'].map(f => [f, lerp(CARRY[f], h[f], q)])) : {}) }); }); };
  return [put({}), put({ cr: 0.1 }, {}, { tall: 0.8 }), ...Array.from({ length: 16 }, (_, i) => put({}, { stride: 0.85, phase: i / 16, pitch: 0.06 })), ...Object.values(ACTS).flatMap(act)];
});

/* ---------- the ways they skate ---------- */
// Round the whole half, behind the net too. s: metres from the start.
const BOX = { x: 11.9, near: 3.25, far: -23.1, r: 6.6 }, SX = 2 * (BOX.x - BOX.r), SZ = BOX.near - BOX.far - 2 * BOX.r, Q = BOX.r * Math.PI / 2;
export const LAP = 2 * (SX + SZ) + 4 * Q;
export function lap(s) {
  s = ((s % LAP) + LAP) % LAP; const { x, near, far, r } = BOX, turn = (cx, cz, a0, u) => ({ x: cx + r * Math.cos(a0 + u / r), z: cz + r * Math.sin(a0 + u / r) });
  if (s < SZ) return { x, z: far + r + s }; s -= SZ; if (s < Q) return turn(x - r, near - r, 0, s); s -= Q; if (s < SX) return { x: x - r - s, z: near }; s -= SX; if (s < Q) return turn(-x + r, near - r, Math.PI / 2, s); s -= Q;
  if (s < SZ) return { x: -x, z: near - r - s }; s -= SZ; if (s < Q) return turn(-x + r, far + r, Math.PI, s); s -= Q; if (s < SX) return { x: -x + r + s, z: far }; return turn(x - r, far + r, Math.PI * 1.5, s - SX);
}
// Two lines at the blue line: one from the right, one from the left, a man every BEAT seconds. He comes in, shoots, turns away and goes back along the boards.
export const BEAT = 1.7, LINERS = 10; const ROUND = BEAT * LINERS, FIRE = 2.5;
const WAY = [[0, 9.4, -18.6], [0.9, 7.6, -15.6], [1.8, 4.2, -11], [FIRE, 2.6, -7.8], [3.3, 3.4, -4.9], [4.2, 7, -3], [5.2, 11.4, -4.6], [6.5, 13.2, -10.5], [7.7, 12.9, -17], [8.6, 11.8, -21.2]].map(([t, x, z]) => ({ t, x, z })), BACK = WAY.at(-1).t;
WAY.forEach((p, i) => { const a = WAY[Math.max(0, i - 1)], b = WAY[Math.min(WAY.length - 1, i + 1)], d = b.t - a.t; p.vx = i ? (b.x - a.x) / d : -1; p.vz = i ? (b.z - a.z) / d : 2; });
const inLine = s => { const q = (ROUND - s) / (2 * BEAT), k = Math.floor(q) + smooth(((q % 1) - 0.6) / 0.4); return { x: 9.4 + 0.45 * k, z: -18.6 - 1.45 * k }; };
export function liner(s) { // s: seconds since it was his turn; x > 0 is the line on the right
  s = ((s % ROUND) + ROUND) % ROUND; if (s >= BACK) { const a = WAY.at(-1), b = inLine(s), k = smooth((s - BACK) / 0.8); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }
  let i = 0; while (i < WAY.length - 2 && WAY[i + 1].t < s) i++; const A = WAY[i], B = WAY[i + 1], h = B.t - A.t, u = (s - A.t) / h, u2 = u * u, u3 = u2 * u, p = f => (2 * u3 - 3 * u2 + 1) * A[f] + (u3 - 2 * u2 + u) * h * A['v' + f] + (3 * u2 - 2 * u3) * B[f] + (u3 - u2) * h * B['v' + f]; return { x: p('x'), z: p('z') };
}
const ARC = Array.from({ length: 5 }, (_, i) => { const a = (i - 2) * 0.52; return { x: 9.2 * Math.sin(a), z: GOAL_Z - 9.2 * Math.cos(a) }; }), ARC_BEAT = 1.35; // the half circle
const PAIRS = [[[1.9, -20.6], [8, -20.2]], [[-8, -20.2], [-1.9, -20.6]]], TO_AND_FRO = 3.4, SPARE = [[9.3, -18], [-9.3, -18], [0, -21.6]];
const PLAN = [['laps', 32], ['lines', 70], ['arc', 48]]; // of the others: what, and for how many seconds

const ROOM = { x: 8.4, z: -17.5 }; // the players of your drill skate and shoot in here: whoever has nothing to do there gets out, by the shortest way

/* ---------- the men ---------- */
export function makeWarmup({ rnd = Math.random, skate = 20 } = {}) {
  const fast = clamp(skate / 3.6, 4.5, 6.4), W = { t: 0, plan: 0, since: 0, far: standsBy(), men: [], heard: [] };
  for (const team of [0, 1]) for (let i = 0; i < ALL; i++) { const p = lap(-i * 3.1); W.men.push({ id: team * ALL + i, team, i, s: (i * 7) % 3 ? 1 : -1, x: p.x, z: p.z, vx: 0, vz: 0, yaw: 0, roll: 0, on: true, job: 'laps', n: i, of: ALL, home: null, wide: (rnd() - 0.5) * 1.3, phase: rnd(), mode: 'skate', m: 0.6, act: null, frames: [0, 0, 0, 0, 0], puck: { x: 0, y: PUCK_R, z: 0, vx: 0, vy: 0, vz: 0, on: false, held: false, fly: null }, shotAt: -1 }); }
  const them = W.men.slice(0, ALL), ours = W.men.slice(ALL), give = (men, job) => men.forEach((m, n) => { Object.assign(m, { job, n, of: men.length, shotAt: -1 }); });
  // Who does what. Each time others: nobody does the same thing all the time.
  function share(k) {
    const list = them.map((_, i) => them[(i + k * 5) % ALL]), what = PLAN[k % PLAN.length][0]; if (what === 'laps') return give(list, 'laps');
    if (what === 'lines') { give(list.slice(0, LINERS), 'lines'); give(list.slice(LINERS, LINERS + 4), 'pairs'); give(list.slice(LINERS + 4), 'spare'); } else { give(list.slice(0, 5), 'arc'); give(list.slice(5, 9), 'pairs'); give(list.slice(9), 'laps'); }
  }
  function rest(k) { const free = ours.filter(m => m.on && m.job !== 'home'), list = free.map((_, i) => free[(i + k * 4) % free.length]); if (W.t < 14) return give(list, 'laps'); give(list.slice(0, 4), 'pairs'); give(list.slice(4, 6), 'spare'); give(list.slice(6), 'laps'); }
  let turn = 0, eased = false; share(0);
  // The next drill: these of your men (their places in the team) shoot now. homes: where they begin. now: they stand there at once. was: where those who
  // shot until now are (id -> { x, z, yaw }): from there they skate back to the others.
  W.call = (ids, homes, now = false, was = {}) => {
    turn++; for (const m of ours) { const p = was[m.i]; if (!m.on) { m.on = true; if (p) Object.assign(m, { x: p.x, z: p.z, yaw: p.yaw, vx: 0, vz: 0, mode: 'rest', m: 0 }); m.job = 'laps'; } const k = ids.indexOf(m.i); m.home = null; if (k >= 0) { m.job = 'home'; m.home = homes[k]; m.puck.on = false; if (now) { Object.assign(m, { x: homes[k].x, z: homes[k].z, on: false }); } } else if (m.job === 'home') m.job = 'laps'; } rest(turn);
  };
  W.seated = () => { for (const m of ours) if (m.job === 'home') m.on = false; }; // from now on they are the players of the drill

  // Where he should be u seconds from now, and where he looks when he stands.
  const NET = { x: 0, z: GOAL_Z }, goal = (m, u) => {
    const t = W.t + u, side = m.n % 2 ? -1 : 1; if (m.job === 'home') return { ...m.home, face: NET };
    if (m.job === 'lines') { const s = (t - m.n * BEAT + ROUND) % ROUND, p = liner(s); return { x: p.x * side, z: p.z, s, face: NET }; } if (m.job === 'arc') return { ...ARC[m.n], face: NET };
    if (m.job === 'pairs') { const P = PAIRS[m.n >> 1], [x, z] = P[m.n % 2], [fx, fz] = P[1 - m.n % 2]; return { x, z, face: { x: fx, z: fz } }; } if (m.job === 'spare') { const [x, z] = SPARE[m.n % SPARE.length]; return { x, z, face: NET }; }
    const s = t * fast - m.n * LAP / Math.max(m.of, 9) * (m.of > 9 ? 0.92 : 0.62), p = lap(s), q = lap(s + 0.1), l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { x: p.x + (q.z - p.z) / l * m.wide * 0.6, z: p.z - (q.x - p.x) / l * m.wide * 0.6, face: null };
  };
  const world = (team, p) => (team ? p : { ...p, x: -p.x, z: 2 * MID - p.z });
  // The puck on his blade, in a picture.
  const blade = m => { const [a, b, k, c, w] = m.frames, at = i => PICTURES[i].puck, x = lerp(lerp(at(a).x, at(b).x, k), at(c).x, w), z = lerp(lerp(at(a).z, at(b).z, k), at(c).z, w), sn = Math.sin(m.yaw), cs = Math.cos(m.yaw); return { x: m.x + x * cs + z * sn, y: PUCK_R, z: m.z - x * sn + z * cs }; };
  const act = (m, what) => { if (!m.act) m.act = { what, t: -0.3, gone: false }; }; // first he glides, then he shoots

  function shoot(m) { // at their own goalie, who stops most of it
    const from = blade(m), x = (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.5), y = 0.08 + rnd() ** 1.4 * 0.95, d = Math.hypot(x - from.x, GOAL_Z - from.z), T = d / (20 + rnd() * 7), P = m.puck, saved = rnd() < 0.78, wide = !saved && rnd() < 0.3;
    P.held = false; P.on = true; P.fly = { t: 0, T, from, to: { x: wide ? x * 1.7 : x, y, z: GOAL_Z }, saved, wide }; W.heard.push({ k: 'wrist', at: world(m.team, from), loud: 0.9 }); if (m.team === 0 && !wide && !W.far.save) W.far.save = { t: 0, at: T * 0.93, p: { x: saved ? x : x * 0.4, y } };
  }
  function pass(m, to) { const from = blade(m); m.puck.held = false; m.puck.fly = { t: 0, T: Math.hypot(to.x - from.x, to.z - from.z) / 14, from, to: { x: to.x, y: PUCK_R, z: to.z }, pass: true }; }
  function movePuck(m, dt) {
    const P = m.puck, F = P.fly; if (!P.on) return; if (P.held) return void Object.assign(P, blade(m));
    if (F) { F.t += dt; const k = Math.min(1, F.t / F.T); P.x = lerp(F.from.x, F.to.x, k); P.z = lerp(F.from.z, F.to.z, k); P.y = Math.max(PUCK_R, lerp(F.from.y, F.to.y, k) + (F.pass ? 0 : 0.5 * k * (1 - k)));
      if (F.pass) { if (k >= 1) { P.fly = null; P.vx = P.vy = P.vz = 0; } return; }
      if (F.saved && P.z > GOAL_Z - 0.9) { P.fly = null; const s = P.x < 0 ? -1 : 1; Object.assign(P, { vx: s * (3 + rnd() * 5), vy: rnd(), vz: -(1 + rnd() * 5) }); W.heard.push({ k: P.y < 0.5 ? 'pad' : 'glove', at: world(m.team, P), loud: 0.7 }); }
      else if (k >= 1) { P.fly = null; Object.assign(P, F.wide ? { vx: Math.sign(P.x) * 2, vy: 0, vz: 9 } : { vx: 0, vy: 0, vz: 3.5, net: true }); } return; }
    if (P.y > PUCK_R || P.vy > 0) { P.vy -= 9.8 * dt; P.y = Math.max(PUCK_R, P.y + P.vy * dt); if (P.y === PUCK_R) P.vy = 0; }
    const v = Math.hypot(P.vx, P.vz); if (v < 0.02) return; const slow = Math.max(0, v - 1.6 * dt) / v; P.vx *= slow; P.vz *= slow; P.x += P.vx * dt; P.z += P.vz * dt; if (P.net && P.z > GOAL_Z + 0.75) { P.vz = 0; P.net = false; }
    const w = within(P, 0.06); if (w) { const n = P.vx * w.n.x + P.vz * w.n.z; if (n < 0) { P.vx -= 1.5 * n * w.n.x; P.vz -= 1.5 * n * w.n.z; } P.x = w.x; P.z = w.z; }
  }
  const take = m => { m.puck.on = m.puck.held = true; m.puck.fly = null; m.puck.net = false; };

  function handle(m, to, dt) { // what he does with the puck where he is
    const there = Math.hypot(to.x - m.x, to.z - m.z) < 0.9, P = m.puck;
    if (m.job === 'lines') { if (to.s < 0.3 && !P.held) take(m); if (P.held && !m.act && to.s > FIRE - CLIPS.shot.go - 0.3 && to.s < FIRE) act(m, 'shot'); }
    else if (m.job === 'arc') { const s = (W.t - W.since - 5 - m.n * ARC_BEAT) % (5 * ARC_BEAT); if (there && s > 0) { if (s < 0.4 && !P.held && !m.act) take(m); if (P.held && !m.act && s > 0.7 && s < 1.2) act(m, 'shot'); } }
    else if (m.job === 'pairs') {
      const mate = W.men.find(o => o.team === m.team && o.job === 'pairs' && o.n === (m.n ^ 1)); if (m.n % 2 || !mate) { if (P.on && P.held) P.on = P.held = false; return; } // the puck belongs to the first of the two
      m.both = there && Math.hypot(goal(mate, 0).x - mate.x, goal(mate, 0).z - mate.z) < 0.9 && Math.hypot(m.vx, m.vz) + Math.hypot(mate.vx, mate.vz) < 0.5 ? (m.both ?? 0) + dt : 0; if (!m.both) { if (!P.held && !P.fly) take(m); return; }
      const s = (m.both - 0.6) % TO_AND_FRO, half = TO_AND_FRO / 2, giver = s < half ? m : mate, u = s % half; if (m.both > 0.6 && u < 0.2 && !P.fly && !giver.act) { giver.act = { what: 'pass', t: -0.05, gone: false, puck: m, to: giver === m ? mate : m }; }
      if (!P.fly && !(giver.act?.puck === m && giver.act.gone)) { P.held = false; Object.assign(P, blade(m.both > 0.6 && u >= 0.2 ? (giver.act && !giver.act.gone ? giver : giver === m ? mate : m) : giver)); }
    } else if (m.job === 'laps') { if (m.team === 0 && m.n % 3 === 0 && !P.held && !P.fly) take(m); } else if (P.held && m.job !== 'home') { P.held = false; Object.assign(P, { vx: m.vx * 0.5, vz: m.vz * 0.5, vy: 0 }); }
    if (m.job === 'home') P.on = P.held = false; if (m.team === 1 && !P.held && !P.fly && m.job !== 'pairs') P.on = false; // no pucks lie about in front of you
  }
  function pose(m, dt, v) { // which pictures, and how much of each: everything goes through `glide`, so nothing ever jumps
    const o = m.s > 0 ? 0 : SIDE, A = m.act; let want = v > 0.7 ? 'skate' : 'rest'; if (A) { A.t += dt; want = 'act'; if (A.t >= CLIPS[A.what].long) m.act = null; }
    if (m.mode !== want) { m.m = Math.max(0, m.m - dt * 5); if (!m.m) m.mode = want; } else { const full = want === 'skate' ? smooth((v - 0.5) / 2) * (0.55 + 0.45 * m.push) : 1; m.m += clamp(full - m.m, -dt * 3, dt * (want === 'act' ? 9 : 3)); }
    m.phase += dt * (0.7 + 0.1 * Math.min(v, 8)) * (m.mode === 'skate' ? 1 : 0); let a = CLIPS.glide, b = CLIPS.stand, k = m.m, w = 0;
    if (m.mode === 'skate') { const S = CLIPS.skate, f = (m.phase % 1) * S.n; a = S.at + Math.floor(f) % S.n; b = S.at + (Math.floor(f) + 1) % S.n; k = f % 1; w = 1 - m.m; } else if (m.mode === 'act') { const C = CLIPS[A?.what ?? 'pass'], f = clamp(A?.t ?? 99, 0, C.long - 0.001) * FPS; a = C.at + Math.min(C.n - 1, Math.floor(f)); b = Math.min(C.at + C.n - 1, a + 1); k = f % 1; w = 1 - m.m; }
    const F = m.frames; F[0] = a + o; F[1] = b + o; F[2] = k; F[3] = CLIPS.glide + o; F[4] = w;
    if (A && !A.gone && A.t >= CLIPS[A.what].go) { A.gone = true; if (A.puck) { if (!A.puck.puck.fly && A.puck.puck.on) { const P = A.puck.puck; pass(m, blade(A.to)); if (P !== m.puck) { P.held = false; P.fly = m.puck.fly; m.puck.fly = null; } } } else if (m.puck.held) shoot(m); }
  }
  // men: the players of the drill you play now ({ x, z }): the others keep away from them.
  W.step = (dt, men = []) => {
    if (!(dt > 0)) return; W.t += dt; W.heard.length = 0; if (W.t - W.since > PLAN[W.plan % PLAN.length][1]) { W.since = W.t; share(++W.plan); } if (!eased && W.t >= 14) { eased = true; rest(turn); }
    for (const m of W.men) {
      if (!m.on) continue; const to = goal(m, 0), next = goal(m, 0.05), run = m.job === 'home' ? 8.6 : 7.4; if (m.team && m.job !== 'home' && m.z > ROOM.z && (m.job !== 'laps' || Math.abs(m.x) < ROOM.x && m.z < GOAL_Z)) { to.x = next.x = (m.x < 0 ? -1 : 1) * (ROOM.x + 1.5); to.z = next.z = m.job === 'laps' ? m.z - 1 : ROOM.z - 1.4; } let dx = to.x - m.x, dz = to.z - m.z, d = Math.hypot(dx, dz), fx = (next.x - to.x) / 0.05, fz = (next.z - to.z) / 0.05; const near = smooth((4 - d) / 3), pull = d ? Math.min(d * 1.8, Math.sqrt(2 * 3.4 * d), run) / d : 0; if (Math.hypot(fx, fz) > 14) fx = fz = 0;
      let wx = dx * pull + fx * near, wz = dz * pull + fz * near; const l = Math.hypot(wx, wz); if (l > run) { wx *= run / l; wz *= run / l; }
      const away = (o, r, push) => { const ex = m.x - o.x, ez = m.z - o.z, e = Math.hypot(ex, ez); if (e < r && e > 1e-4) { const k = (1 - e / r) * push / e; wx += ex * k - ez * k * 0.5; wz += ez * k + ex * k * 0.5; } }; // to the side too, or two who meet head on would both stop
      for (const o of W.men) if (o !== m && o.team === m.team && o.on) away(o, 1.5, 7); if (m.team) for (const o of men) away(o, 2, 9); away({ x: 0, z: GOAL_Z + 0.4 }, 2.1, 9);
      const k = Math.min(1, 9 * dt / (Math.hypot(wx - m.vx, wz - m.vz) || 1)), ox = m.vx, oz = m.vz; { const l = Math.hypot(wx, wz); if (l > run) { wx *= run / l; wz *= run / l; } } m.vx += (wx - m.vx) * k; m.vz += (wz - m.vz) * k; m.x += m.vx * dt; m.z += m.vz * dt; for (const o of W.men) if (o.id < m.id && o.team === m.team && o.on) { const ex = m.x - o.x, ez = m.z - o.z, e = Math.hypot(ex, ez); if (e < 0.75 && e > 1e-4) { const p = Math.min(0.75 - e, 2.4 * dt) / e / 2; m.x += ex * p; m.z += ez * p; o.x -= ex * p; o.z -= ez * p; } } const out = within(m, 0.45); if (out) { m.x = out.x; m.z = out.z; } m.z = Math.max(m.z, HALF);
      const v = Math.hypot(m.vx, m.vz), aim = m.act?.what === 'shot' ? NET : m.act?.to ?? null, face = aim || !(v > 0.9) ? aim ?? to.face : null, want = face ? Math.atan2(face.x - m.x, face.z - m.z) : v > 0.3 ? Math.atan2(m.vx, m.vz) : m.yaw, r = Math.atan2(Math.sin(want - m.yaw), Math.cos(want - m.yaw)); m.yaw += clamp(r * 7, -5, 5) * dt;
      const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), ax = (m.vx - ox) / dt, az = (m.vz - oz) / dt; m.roll += (clamp((ax * -cs + az * sn) / 9.8, -0.3, 0.3) - m.roll) * (1 - Math.exp(-dt * 5)); m.push = clamp((m.push ?? 0) + (v < Math.hypot(wx, wz) - 0.3 || (Math.floor(W.t * 0.35 + m.i * 0.37) % 3) ? 1 : -1) * dt * 1.5, 0, 1); // he strides, and glides for a while
      handle(m, to, dt); pose(m, dt, v); if (m.team && m.mode === 'skate' && m.m > 0.4) { const f = Math.floor(m.phase * 2); if (f !== m.foot && Math.hypot(m.x, m.z) < 13) W.heard.push({ k: 'skate', at: m, loud: 0.55 }); m.foot = f; }
    }
    for (const m of W.men) if (m.on) movePuck(m, dt); // after everybody has moved
    let near = null; for (const m of them) { const P = m.puck; if (P.on && !P.net && (P.fly && !P.fly.pass || P.held && m.job !== 'pairs' && m.job !== 'laps') && P.z > -19 && (!near || P.fly || !near.fly && P.z > near.z)) near = P; } keepNet(W.far, near ?? { x: 0, y: 0, z: -14 }, dt);
  };
  return W;
}
