// Start the attack: you stand behind your own net, the puck comes round the boards, you stop it and pass to the one man nobody covers. Pure; main.js draws it and moves your hands.
import { LEVELS, build, CARRY } from './play.js';
import { GOAL_Z, PUCK_R } from './logic.js';
export const OUTLET = 'goalie-trainer-outlet', PUCKS = 10, MOST = 3, STAND = 3.85; // storage key; pucks in a round; points for the best pass; where your head is (z)
// By league: how fast the puck comes (m/s), how long until he is at you (s), how often the free man changes at the last moment, how often a covered man has room all the same. ring: seconds until a ring shows the free man.
export const OUT = [
  { rim: 8, limit: 4.6, turn: 0, loose: 0.35, ring: 0.9 }, { rim: 9, limit: 4, turn: 0, loose: 0.3, ring: 2 }, { rim: 10, limit: 3.5, turn: 0.15, loose: 0.25, ring: null },
  { rim: 11, limit: 3, turn: 0.25, loose: 0.2, ring: null }, { rim: 12.5, limit: 2.6, turn: 0.4, loose: 0.15, ring: null }, { rim: 14, limit: 2.2, turn: 0.5, loose: 0.1, ring: null }];
const QUICK = 0.6, REACH = 0.8, AIM = 9 * Math.PI / 180, CX = 6.5, CZ = -3.6, R = 8, FROM = -12; // QUICK: this share of his time is fast; AIM: how well you have to look at a man
const SPOT = side => [{ x: -8.5, z: 2.6, name: 'the left corner' }, { x: -12.6, z: -1.2, name: 'the left boards' }, { x: 5.5 * side, z: -0.5, name: 'the middle' }, { x: 12.6, z: -1.2, name: 'the right boards' }, { x: 8.5, z: 2.6, name: 'the right corner' }];
const hyp = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// The way round the boards, in metres from where it starts: down the side, round the corner, and off the end boards to you (x = 0, z = to).
export const ROUND = CZ - FROM + R * Math.PI / 2 + CX;
export function rimAt(d, side, to) {
  const a = CZ - FROM, b = a + R * Math.PI / 2; if (d < a) return { x: side * (CX + R), z: FROM + d }; if (d < b) { const t = (d - a) / R; return { x: side * (CX + R * Math.cos(t)), z: CZ + R * Math.sin(t) }; }
  const x = CX - (d - b), k = clamp((CX - x) / (CX - 1.5), 0, 1); return { x: side * x, z: CZ + R + (to - CZ - R) * k * k * (3 - 2 * k) };
}
const inNet = p => p.z > GOAL_Z - 0.05 && (Math.abs(p.x) < 1 && p.z < 1.85 || Math.abs(p.x) < 0.7 && p.z < 2.1);
// Does this lane stay clear of the net?
export function past(from, to) { for (let i = 1; i < 40; i++) if (inNet({ x: from.x + (to.x - from.x) * i / 40, z: from.z + (to.z - from.z) * i / 40 })) return false; return true; }

// step(dt, { z, blade, hit }): z: where the puck should pass (in front of you), hit(p): your stick or a pad is on it. pass(dir): { x, z }. Both return what happened.
export function makeOutlet({ level, n = PUCKS, rnd = Math.random }) {
  const L = LEVELS[level], K = OUT[level], O = { level, n, i: 0, phase: 'set', t: 0, list: [], points: 0, puck: { x: 0, y: PUCK_R, z: -30, on: false }, mates: [], foes: [], free: -1, side: 1, over: false, limit: K.limit, line: 3, now: null };
  const mid = () => ({ x: 0, z: O.line }), man = (x, z, more) => ({ x, z, vx: 0, vz: 0, yaw: 0, phase: rnd(), to: { x, z }, ...more });
  const cover = (f, m) => { const d = hyp(m.to.x, m.to.z - O.line), ux = m.to.x / d, uz = (m.to.z - O.line) / d, off = f.loose ? 1.25 : 0.15 + 0.3 * f.k, F = O.mates[O.free].to, at = s => ({ x: m.to.x - ux * 1.7 - uz * off * s, z: clamp(m.to.z - uz * 1.7 + ux * off * s, -30, 4.2) }), lane = p => { const e = hyp(F.x, F.z - O.line), vx = F.x / e, vz = (F.z - O.line) / e; return Math.abs(p.x * vz - (p.z - O.line) * vx); }; f.to = [at(1), at(-1)].sort((a, b) => lane(b) - lane(a))[0]; /* on the side away from the free man's lane */ f.of = m.i; };
  function deal() {
    O.side = rnd() < 0.5 ? -1 : 1; const centre = rnd() < 0.5 ? -1 : 1, was = O.free; do O.free = Math.floor(rnd() * 5); while (O.free === was);
    const old = O.mates, spots = SPOT(centre); O.mates = spots.map((s, i) => { const from = old[i] ?? { x: s.x + (rnd() - 0.5) * 3, z: s.z - 2 - rnd() * 2 }; return { ...man(from.x, from.z), yaw: old[i]?.yaw ?? 0, i, name: s.name, to: { x: s.x + (rnd() - 0.5) * 0.7, z: s.z + (rnd() - 0.5) * 0.5 } }; });
    const wait = O.mates.filter(m => m.i !== O.free); O.foes = wait.map((m, i) => { const o = O.foes[i], f = { ...man(o?.x ?? m.to.x * 0.55, o?.z ?? m.to.z - 5 - rnd() * 2), yaw: o?.yaw ?? 0, k: rnd(), loose: rnd() < K.loose }; cover(f, m); return f; });
    const fx = O.mates[O.free].to.x, s = -Math.sign(fx), h = O.hunter; O.hunter = { ...man(h?.x ?? s * 4, h?.z ?? -7), yaw: h?.yaw ?? 0, s, to: { x: s * 3.4, z: -5.5 } };
    O.turn = rnd() < K.turn; O.d = 0; O.phase = 'set'; O.t = 0; O.puck = { ...rimAt(0, O.side, O.line), y: PUCK_R, on: false }; O.now = { stop: false, to: null, ms: null, points: 0, free: O.free };
  }
  // At the last moment one of them leaves his man and takes the free one.
  function swap() { O.turn = false; const fx = O.mates[O.free].to.x, near = O.foes.map(f => f).sort((a, b) => hyp(a.x - fx, a.z - O.mates[O.free].to.z) - hyp(b.x - fx, b.z - O.mates[O.free].to.z))[0], left = near.of; near.loose = false; cover(near, O.mates[O.free]); O.free = O.now.free = left; const s = -Math.sign(O.mates[left].to.x); if (s !== O.hunter.s) { O.hunter.s = s; O.hunter.to = { x: s * 3.4, z: -5.5 }; } }
  function go(m, dt, top) { const dx = m.to.x - m.x, dz = m.to.z - m.z, d = hyp(dx, dz), v = Math.min(top, d * 2.6), k = 1 - Math.exp(-dt * 5), wx = d > 0.02 ? dx / d * v : 0, wz = d > 0.02 ? dz / d * v : 0; m.vx += (wx - m.vx) * k; m.vz += (wz - m.vz) * k; m.x += m.vx * dt; m.z += m.vz * dt; const s = hyp(m.vx, m.vz), want = s > 1.6 ? Math.atan2(m.vx, m.vz) : Math.atan2(O.puck.x - m.x, O.puck.z - m.z); m.yaw += turnTo(m.yaw, want) * (1 - Math.exp(-dt * 7)); m.speed = s; m.phase = (m.phase + dt * (0.15 + s * 0.16)) % 1; }
  const end = (out, points, why, more = {}) => { O.now.points = points; O.now.why = why; O.points += points; O.list.push(O.now); O.phase = 'show'; O.t = 0; out.push({ k: 'end', points, why, ...more }); };
  function roll(dt, out) { // the pass on its way
    const P = O.puck, F = O.fly, was = { ...P }; P.x += F.x * dt; P.z += F.z * dt; if (!F.in && inNet(P)) { P.x = was.x; P.z = was.z; out.push({ k: 'net', at: { ...P } }); return end(out, 0, 'net'); }
    const foe = [...O.foes, O.hunter].find(f => hyp(f.x - P.x, f.z - P.z) < REACH && hyp(f.x - O.from.x, f.z - O.from.z) > 1.5); if (foe) { O.thief = foe; return end(out, 0, 'cut'); }
    const m = O.mates.find(m => hyp(m.x - P.x, m.z - P.z) < 0.95); if (m) { O.got = m; O.now.to = m.i; const good = m.i === O.free; return end(out, good ? (O.now.ms <= K.limit * QUICK * 1000 ? MOST : MOST - 1) : 1, good ? 'free' : 'through'); }
    if (Math.abs(P.x) > 14.6 || P.z > 4.6 || P.z < -18) return end(out, 0, 'nobody');
  }
  O.pass = dir => {
    const out = []; if (O.phase !== 'mine') return out; const a = Math.atan2(dir.x, -dir.z); if (!Number.isFinite(a) || hyp(dir.x, dir.z) < 1e-6) return out; const P = O.puck, best = O.mates.map(m => ({ m, b: Math.abs(turnTo(a, Math.atan2(m.x - P.x, -(m.z - P.z)))) })).sort((x, y) => x.b - y.b)[0];
    const to = best.b < AIM ? best.m : { x: P.x + dir.x, z: P.z + dir.z }, d = hyp(to.x - P.x, to.z - P.z), v = L.pass / 3.6; O.from = { x: P.x, z: P.z }; O.fly = { x: (to.x - P.x) / d * v, z: (to.z - P.z) / d * v }; O.now.ms = Math.round(O.t * 1000); O.phase = 'pass'; O.t = 0; out.push({ k: 'pass', at: { ...P } }); return out;
  };
  O.step = (dt, { z = O.line, hit = () => false } = {}) => {
    const out = []; if (O.over || !(dt > 0)) return out; O.t += dt; const top = L.skate / 3.6 + 1.6;
    for (const m of O.mates) go(m, dt, top); for (const f of O.foes) go(f, dt, top);
    const H = O.hunter; if (O.phase === 'mine') { const k = clamp(O.t / K.limit, 0, 1), way = [O.chase, { x: H.s * 2.9, z: 0.6 }, { x: O.puck.x + H.s * 1.05, z: O.puck.z - 0.25 }], a = hyp(way[1].x - way[0].x, way[1].z - way[0].z), b = hyp(way[2].x - way[1].x, way[2].z - way[1].z), d = (a + b) * k, q = d < a ? [way[0], way[1], d / a] : [way[1], way[2], (d - a) / b], x = q[0].x + (q[1].x - q[0].x) * q[2], w = q[0].z + (q[1].z - q[0].z) * q[2]; H.vx = (x - H.x) / dt; H.vz = (w - H.z) / dt; H.x = x; H.z = w; H.speed = (a + b) / K.limit; H.yaw += turnTo(H.yaw, Math.atan2(H.vx, H.vz)) * (1 - Math.exp(-dt * 7)); H.phase = (H.phase + dt * (0.15 + H.speed * 0.16)) % 1; } else { if (O.phase === 'pass' || O.phase === 'show') H.to = { x: H.x + H.vx * 0.1, z: H.z + H.vz * 0.1 }; go(H, dt, top); }
    if (O.phase === 'set') { O.line = z; if (O.t > (O.i ? 0.7 : 1.6)) { O.phase = 'rim'; O.t = 0; O.puck.on = true; out.push({ k: 'rim', at: { ...O.puck }, side: O.side }); } }
    else if (O.phase === 'rim') {
      const all = ROUND; for (let i = 0; i < 4; i++) { O.d += K.rim * dt / 4; const p = O.d < all ? rimAt(O.d, O.side, O.line) : { x: -O.side * (O.d - all), z: O.line }; O.puck.x = p.x; O.puck.z = p.z; if (Math.abs(p.x) < 1.6 && hit(O.puck)) { O.phase = 'mine'; O.t = 0; O.now.stop = true; O.chase = { x: H.x, z: H.z }; out.push({ k: 'stop', at: { ...O.puck } }); break; } }
      if (O.turn && O.d > all - K.rim * 0.9) swap(); if (O.phase === 'rim' && O.d > all + 4) { out.push({ k: 'gone' }); end(out, 0, 'missed'); }
    } else if (O.phase === 'mine') { if (O.t >= K.limit) { O.now.ms = Math.round(K.limit * 1000); O.thief = H; end(out, 0, 'late'); } }
    else if (O.phase === 'pass') { for (let i = 0; i < 4 && O.phase === 'pass'; i++) roll(dt / 4, out); }
    else if (O.phase === 'show') { if (O.now.why === 'missed') O.puck.x -= O.side * K.rim * 0.6 * dt; if (Math.abs(O.puck.x) > 13) O.puck.on = false; if (O.t > 1.7) { O.got = O.thief = null; O.i++; if (O.i >= n) { O.over = true; out.push({ k: 'done' }); } else deal(); } }
    return out;
  };
  // Who to mark with a ring, in the easy leagues.
  O.hint = () => (O.phase === 'mine' && K.ring != null && O.t > K.ring ? O.mates[O.free] : null);
  // What movePlayer wants: [the others, yours]. Who has the puck holds it on his blade.
  const pose = m => { const s = Math.min(1, (m.speed ?? 0) / 6), o = build(1, { x: m.x, z: m.z }, { yaw: m.yaw, lean: 0, pitch: 0.12 + 0.2 * s, stride: s, phase: m.phase }, { ...CARRY }); o.look = { x: O.puck.x, y: 0.5, z: O.puck.z }; return o; };
  O.poses = () => { const l = [[...O.foes, O.hunter].map(pose), O.mates.map(pose)], g = O.phase === 'show' ? O.got ? l[1][O.mates.indexOf(O.got)] : O.thief ? l[0][[...O.foes, O.hunter].indexOf(O.thief)] : null : null; if (g) { const k = Math.min(1, O.t / 0.25); O.puck.x += (g.puck.x - O.puck.x) * k; O.puck.z += (g.puck.z - O.puck.z) * k; } return l; };
  deal(); return O;
}
export const WORDS = { free: ['The free man!', ''], through: ['Lucky!', ''], cut: ['Cut off', 'He was covered'], nobody: ['Nobody there', 'Look at a teammate'], net: ['Off the net', 'Pass round it'], late: ['Too slow', 'He took it from you'], missed: ['Past you', 'Stick on the ice'] };
const mean = l => (l.length ? Math.round(l.reduce((s, v) => s + v, 0) / l.length) : null);
export const sumOut = list => { const sent = list.filter(p => p.to != null), free = list.filter(p => p.why === 'free'); return { pucks: list.length, points: list.reduce((s, p) => s + p.points, 0), stops: list.filter(p => p.stop).length, free: free.length, arrived: sent.length, lost: list.filter(p => p.why === 'late' || p.why === 'cut').length, ms: mean(free.map(p => p.ms)) }; };
// Kept: [minutes since 1970, points, to the free man, pucks, stopped, ms until the pass to him (0: none), level, 1 in the headset]. Only ever add at the end.
export const roundOfOut = (list, level, vr, now = Date.now()) => { const s = sumOut(list); return [Math.round(now / 60000), s.points, s.free, s.pucks, s.stops, s.ms ?? 0, level, vr ? 1 : 0]; };
export const cleanOut = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 8 && r.every(v => Number.isInteger(v) && v >= 0) && r[3] > 0 && LEVELS[r[6]]).slice(-500) : []);
export const bestOut = (all, level) => all.filter(r => r[6] === level && r[3] === PUCKS).reduce((b, r) => (!b || r[1] > b[1] ? r : b), null);
