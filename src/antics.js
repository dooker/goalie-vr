// The mascot of the home team: who it is, where it goes and what it does. Pure. mascot.js gives it a body, main.js tells it what happens in the game.
import { selfOf, numberOf } from './clubs.js';
import { RINK } from './logic.js';
// One for every logo (crests.js). The names are made up.
export const MASCOTS = { mask: ['walrus', 'NAPPI'], vee: ['eagle', 'KIITO'], bolt: ['ram', 'JYSKE'], flake: ['snowman', 'LUMO'], fox: ['fox', 'REPE'], fell: ['troll', 'MÖYKKY'], shard: ['penguin', 'KIDE'], auger: ['pike', 'HAMMAS'], wolf: ['wolf', 'HUKKA'], pine: ['owl', 'HUHU'], bear: ['bear', 'TASSU'], letter: ['moose', 'SARVI'] };
export const mascotOf = club => { const [kind, name] = MASCOTS[selfOf(club).logo] ?? MASCOTS.letter; return { kind, name, shy: numberOf(club.name) % 3 }; };
export const WALK = { x: -(RINK.x + 0.85), y: 0.62, usual: -13, near: -5.2, from: -4.5, to: -21 }, ICE = { in: { x: -14, z: -11 }, you: { x: -5.6, z: -5.4 }, them: { x: -4.4, z: -6 } }; // behind the glass on your left: the benches are on the other side
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), REST = { y: 0, roll: 0, bow: 0, twist: 0, head: 0, nod: 0, tip: 0, lx: 0, lz: 0.25, rx: 0, rz: 0.25, l: 0, r: 0 }; // lx, lz: the left arm forward and out; l, r: the legs; head, nod, tip: the head to the side, down, tilted
// How it holds itself: way, and the time since it began.
function poseOf(way, t, v) {
  const s = Math.sin, o = { ...REST }, b = t * Math.PI * 2 * 2.1; // the beat of its dance
  if (way === 'walk') { const p = t * 9; Object.assign(o, { l: 0.5 * s(p), r: -0.5 * s(p), lx: -0.5 * s(p), rx: 0.5 * s(p), roll: 0.07 * s(p), y: 0.03 * Math.abs(s(p)) }); }
  else if (way === 'dance') { const k = Math.floor(t / 1.9) % 3; o.y = 0.1 * Math.abs(s(b / 2)); o.roll = 0.16 * s(b / 2); o.twist = 0.35 * s(b / 4); o.tip = -0.2 * s(b / 2); o.l = 0.25 * s(b / 2); o.r = -0.25 * s(b / 2); if (k === 0) Object.assign(o, { lz: 2.5 + 0.35 * s(b), rz: 2.5 - 0.35 * s(b) }); else if (k === 1) Object.assign(o, { lz: 1.4 + 1.1 * s(b / 2), rz: 1.4 - 1.1 * s(b / 2) }); else Object.assign(o, { lx: 1.3 + 0.6 * s(b), rx: 1.3 - 0.6 * s(b), lz: 0.3, rz: 0.3 }); }
  else if (way === 'bang') { const p = t * 15; Object.assign(o, { lx: 1.75 + 0.45 * s(p), rx: 1.75 - 0.45 * s(p), lz: 0.15, rz: 0.15, bow: 0.12, nod: 0.1 * s(p) }); }
  else if (way === 'tease') { const k = Math.floor(t / 2.2) % 3; if (k === 0) Object.assign(o, { lx: 2.3, rx: 2.3, lz: 0.5 + 0.2 * s(t * 14), rz: 0.5 + 0.2 * s(t * 14), tip: 0.25 * s(t * 5) }); /* hands at its ears */ else if (k === 1) Object.assign(o, { rx: 1.55, rz: 0.1, bow: 0.16, y: 0.05 * Math.abs(s(t * 11)), nod: 0.18 * s(t * 11), lz: 0.7, lx: -0.2 }); /* points at you and laughs */ else Object.assign(o, { twist: 0.4 * s(t * 8), roll: 0.12 * s(t * 8), lz: 0.9, rz: 0.9 }); }
  else if (way === 'sad') Object.assign(o, { nod: 0.5, bow: 0.14, lz: 0.08, rz: 0.08, head: 0.25 * s(t * 1.6) });
  else if (way === 'clap') { const c = s(t * 16); Object.assign(o, { lx: 1.45, rx: 1.45, lz: -0.12 + 0.2 * c, rz: -0.12 + 0.2 * c, y: 0.03 * Math.abs(s(t * 8)) }); }
  else if (way === 'wave') Object.assign(o, { rz: 2.6 + 0.35 * s(t * 7), roll: 0.05 * s(t * 3.5), tip: 0.12 * s(t * 3.5) });
  else if (way === 'slide') Object.assign(o, { lz: 1.2, rz: 1.2, bow: 0.08, l: 0.15, r: -0.15 });
  else Object.assign(o, { y: 0.012 * s(t * 2.4), roll: 0.03 * s(t * 1.2), head: 0.35 * s(t * 0.5) }); if (v > 0.2 && !/walk|slide/.test(way)) { o.l = 0.4 * s(t * 9); o.r = -o.l; } return o;
}
// home: whose hall it is (1: yours). A mascot of the others makes fun of you.
export function makeMascot({ home = 1, rnd = Math.random } = {}) {
  const A = { x: WALK.x, y: WALK.y, z: WALK.usual, yaw: Math.PI / 2, way: 'wave', t: 0, pose: { ...REST }, on: 'walk', bang: 0 }; let left = 3, to = WALK.usual, then = null, mine = home === 1, lead = 0; const pick = l => l[Math.floor(rnd() * l.length)], act = (way, long, z = null) => { if (A.way !== way) { A.way = way; A.t = 0; } left = long; if (z != null) to = z; then = null; };
  const FEEL = {
    goal(e) { if (e.team === home) { mine ? act('dance', 8) : act('dance', 4.5, WALK.near); if (!mine) then = ['tease', 5]; } else act('sad', 4); }, save(e) { mine ? act(e.big ? 'dance' : 'clap', e.big ? 3 : 1.8) : e.big && act('sad', 2); }, post() { act('sad', 1.6); }, stop() { if (!mine) act('clap', 1.6); },
    penalty(e) { if (e.quiet) return; e.team === home ? act('sad', 3) : act(mine ? 'dance' : 'tease', 3.5, mine ? null : WALK.near); }, scrum() { act('bang', 4); }, gloves() { act('bang', 9); }, line() { act('bang', 9); }, madgo() { act('bang', 12); }, madend(e) { act((e.won === 'him' ? 0 : 1) === home ? 'dance' : 'sad', 3); }, fightend(e) { act(e.team === home ? 'dance' : 'sad', 3); }, dirty(e) { act(e.team === home ? 'sad' : 'bang', 3); }, sixth() { act('bang', 5); }, solo(e) { e.team !== home ? act('bang', 3.5) : act('clap', 3); }, nostick() { mine ? act('sad', 2) : act('tease', 4, WALK.near); }, bump() { if (!mine) act('tease', 3, WALK.near); },
    horn() { act(lead >= 0 ? 'dance' : 'sad', 6); }, period() { act('wave', 4); }, over(e) { if (e.winner === home) { A.on = 'ice'; Object.assign(A, ICE.in, { y: 0 }); act('slide', 99); } else act('sad', 60); },
  };
  // events: from match.js. S: { phase, lead: goals the home team is ahead }. Returns { bangs: true in the moment its paws hit the glass, says: it has begun to tease you }
  A.step = (dt, events = [], S = {}) => {
    const out = { bangs: false, says: false }, was = A.way; lead = S.lead ?? 0; for (const e of events) FEEL[e.k]?.(e); A.t += dt; left -= dt;
    if (left <= 0 && A.on === 'walk') { if (then) act(...then); else { const quiet = S.phase !== 'live', l = mine ? ['idle', 'wave', 'clap', 'bang', 'dance'] : quiet ? ['tease', 'tease', 'idle', 'dance'] : ['idle', 'tease', 'bang', 'wave']; const way = pick(l); act(way, 3 + rnd() * 5, way === 'tease' ? WALK.near : clamp(WALK.usual + (rnd() - 0.5) * 14, WALK.to, WALK.from)); } }
    let v = 0, face; if (A.on === 'ice') { const p = mine ? ICE.you : ICE.them, dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz); v = Math.min(5, d * 1.6); if (d > 0.02) { A.x += dx / d * v * dt; A.z += dz / d * v * dt; } if (d < 0.6 && A.way === 'slide') act(mine ? 'dance' : 'tease', 99); face = Math.atan2(-A.x, -A.z); }
    else { const d = to - A.z, busy = /bang|sad/.test(A.way); v = busy ? 0 : Math.min(2.2, Math.abs(d) * 2); A.z += Math.sign(d) * Math.min(Math.abs(d), v * dt); face = v > 0.6 && !/dance|tease/.test(A.way) ? (d > 0 ? 0 : Math.PI) : A.way === 'tease' || A.way === 'wave' ? Math.atan2(-A.x, -A.z) : Math.PI / 2; }
    const show = A.on === 'walk' && v > 0.6 && !/dance|tease/.test(A.way) ? 'walk' : A.way, k = 1 - Math.exp(-dt * 13), P = poseOf(show, A.t, v); for (const n in P) A.pose[n] += (P[n] - A.pose[n]) * k; const turn = Math.atan2(Math.sin(face - A.yaw), Math.cos(face - A.yaw)); A.yaw += turn * (1 - Math.exp(-dt * 6));
    if (A.way === 'bang' && v < 0.3 && A.t > 0.3) { const n = Math.floor(A.t * 15 / Math.PI); if (n !== A.bang) { A.bang = n; out.bangs = true; } } if (A.way === 'tease' && was !== 'tease') out.says = true; return out;
  };
  return A;
}
export const TEASES = ['sticks its tongue out at you', 'laughs at you', 'shows you how big the hole is', 'waves goodbye to you', 'covers its eyes'];
