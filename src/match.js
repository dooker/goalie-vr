// A whole game: two teams, a clock, faceoffs, passes, shots, penalties, overtime and a shootout. Pure, no 3D library: main.js calls
// `step` in every frame and gives it the goalie's gear; a test plays whole games in a second. Nothing is planned up front but the shots:
// they are planned like in the drills (planShot in play.js), so the blade still shows where a shot is going.
// Team 0 are the others: they attack the net of the goalie (+z). Team 1 are the goalie's own men.
// u: metres up the ice for a team, 0 in the middle, 26 at the net they attack. l: to their left.
import { GOAL_Z, NET_W, NET_H, PUCK_R, RINK, G, POSTS, firstTouch, puckAt, touches, launch } from './logic.js';
import { tacticOf, POWER } from './tactics.js';
import { rough } from './rivals.js';
import { purpose, WIT, between as cutOff, carryWay, chanceAt, gapAt, gapSide, getOpen, mood, safe, worth } from './brain.js';
import { rng, some } from './dice.js';
import { EVERY } from './scout.js';
import { callOf, played } from './talk.js';
import { makeMad } from './mad.js';
import { LEVELS, CARRY, SHOTS_BY, clamp, smooth, build, readKeys, readPath, readSkate, planShot, idlePose } from './play.js';

export const LENGTHS = [5, 10, 15, 20], MINOR = 120, EXTRA = 300; // minutes in a period; seconds of a penalty and of overtime
export const MID = (RINK.near + RINK.far) / 2, NET_U = GOAL_Z - MID, BLUE_U = NET_U - 17.5, DOTS = { x: 6.7, end: NET_U - 6.1, blue: NET_U - 19 };
export const BENCH = { x: RINK.x, us: MID + 7, them: MID - 7, long: 9, floor: 0.2 }, BOX = { x: -RINK.x - 1.1, us: MID + 3, them: MID - 3 }; // benches on the goalie's right, the penalty box across from them
export const TUNNEL = { us: MID + 14.2, them: MID - 14.2, wide: 3, high: 2.45 }; // the way to the dressing rooms, through the stand next to each bench (tunnels.js)
export const ROSTER = [[['28', '29', '23', '14', '91'], ['10', '17', '71', '4', '25'], ['19', '86', '13', '7', '33']], [['62', '19', '77', '44', '55'], ['21', '9', '38', '5', '6'], ['16', '27', '93', '3', '24']]];
const BARE = { before: POSTS, now: POSTS, pocket: null, open: false }; // your net without you
const SIXTH = '88', ROLES = { 6: ['C', 'LW', 'RW', 'LD', 'RD', 'X'], 5: ['C', 'LW', 'RW', 'LD', 'RD'], 4: ['C', 'LW', 'LD', 'RD'], 3: ['C', 'LD', 'RD'] };
const FOULS = ['Tripping', 'Hooking', 'Slashing', 'Holding', 'Interference', 'High-sticking', 'Cross-checking', 'Roughing'];
// Pulling the goalie: from how many seconds before the end, for each goal behind. On the way to the bench and back the net is empty and nobody comes for you.
export const PULL = { late: 150, most: 3, walk: 3, them: [0, 90, 120, 150], from: -8, try: 0.09, off: 0.62, crowd: 1.6, rush: 1.5 }; // from, try, off: shots at an empty net; crowd: how much better chances are with six, and rush: how much sooner they shoot
export const COVER = { far: 0.27, low: 0.34, speed: 5 }, TAP = { long: 1.9, gap: 1.35, off: -0.78 }; // how close the catcher has to come to a loose puck to cover it, and how slow that is; after a win: how long each of your men waits for a tap, the room between them, where he stands
// Is the catcher on this puck? p: where it lies, speed: how fast it still is, reach: how much further ahead or back counts (on a flat screen the hands cannot come closer).
export const onPuck = (p, speed, pocket, reach = 0) => p.y < 0.12 && pocket.y < COVER.low && speed < COVER.speed && Math.abs(p.x - pocket.x) < COVER.far && Math.abs(p.z - pocket.z) < COVER.far + reach && p.z < GOAL_Z - PUCK_R;
export const CUT = { far: 1.15, stick: 0.56, keep: 0.62 }; // a pass that comes by him: how far his stick reaches, how often he gets it on the puck, and how often he then has it
// What you do besides stopping pucks. PLAY: how far the puck may lie from your blade, and how fast it may still be, to pass it on. ORDER: seconds a defender stays with the man you pointed at.
// CROWD: how often (per second) one of them comes into your crease, at what distance he bumps into you, how long a goal after that is no goal, how often the referee sees it himself. REVIEW: how long they look, and from how many metres over the line it was offside (more than 0.9 the linesman sees). FALL: how much sooner a man gets hooked who is all alone, and how often that is a penalty shot.
export const PLAY = { reach: 0.8, slow: 9 }, ORDER = 7, CROWD = { often: 0.8, near: 0.85, call: 3, seen: 0.4, rest: 10 }, REVIEW = { look: 4, over: 0.12 }, FALL = { more: 9, shot: 0.8 };
// SCRUM: how often there is pushing after you freeze the puck with one of them close by (more with bad blood), how close, how long, seconds before the next one, and how often it costs: only them, only yours, both.
export const SCRUM = { often: 0.38, heat: 0.45, near: 2.6, long: 5.6, rest: 70, them: 0.22, us: 0.1, both: 0.12, wide: 0.42 };
// STICK: how often a bump takes your stick, how it slides, how close your hand must come to it, after how many seconds one of your men brings you his, and how close he has to come.
export const STICK = { lost: 0.3, hard: 0.05, slide: 2.6, stop: 2.4, long: 1.5, reach: 0.34, low: 0.5, help: 4, give: 1.25 };
// FIST: after a save, at the whistle, your men come by, never while they play. recent: how long ago the save may be, near: from how far they come, rest: seconds between two such visits, long: how long one holds his fist out, most: the faceoff waits no longer than this. off, side: where he stands, from you.
// REST: a time-out, once a game for each team, at a whistle. long: seconds they stand around their goalie, most: with the way there, r: how far from you, calm: seconds of play that the team plays better afterwards: its wits, and how much faster its legs and passes are. late, by: the others take theirs this late in the last period, this many goals behind.
export const REST = { long: 11, most: 19, r: 2.4, calm: 60, wit: 0.16, legs: 1.05, pass: 1.07, late: 150, by: 2 };
export const FIST = { recent: 75, near: 26, rest: 12, long: 2.2, most: 6, off: -0.98, side: 0.46 };
// STAR: how often he does his trick, how much more goes in when he shoots, and seconds until he is named again; far: what a shot from the blue line is worth to one who can.
export const STAR = { often: 0.8, far: 0.09, better: 1.35, rest: 75 };
// OWN: your own shot at their empty net: how far off the middle of it you may look, how fast the puck goes along the ice and up, and how many metres it misses by at most; stop: how often one of them who is next to it gets it.
export const OWN = { aim: 0.17, speed: 21, up: 8, miss: 2.7, stop: 0.3 };
// BREAK: how often a stick breaks: in a slap shot, a one-timer, any other shot, when somebody hits it away; yours: how many of the hard shots that take your stick break it instead.
export const BREAK = { slap: 0.045, once: 0.02, other: 0.004, slash: 0.008, yours: 0.4 }, MAJOR = 300; // MAJOR: seconds for a fight
// DIRTY: a hit on somebody who has given the puck away already (late: from and until how many seconds after that), or on you in your crease. often: per second next to him, near: how close, you: how many of the bumps in your crease, rest: seconds between two, call: seconds until the whistle.
// FIGHT: after that whistle one of his team goes for the one who did it, now and then. most: in one game, long: seconds they hold on to each other, wait: how long he may need to get there.
export const DIRTY = { often: 0.02, late: [0.15, 1], near: 1.9, you: 0.07, rest: 200, call: 0.9 }, FIGHT = { often: 0.36, heat: 0.45, most: 2, long: 8.5, wait: 7, near: 0.43 };
// WILD: how much more often with the fights set to 'many'. LINE: a fight in which everybody takes one of the others: only against a real rival (heat), at most one a game. GOALIE: how often their goalie comes for you:
// during such a line brawl, after a dirty hit on you or a slash of yours, after any other fight; at most once a game.
export const WILD = 3, LINE = { often: 0.22, heat: 0.6, apart: 3.1, longer: 4 }, GOALIE = { line: 0.75, you: 0.22, fight: 0.06, heat: 0.14, most: 1 };
// You can be dirty too. fast: how fast the blade of your stick has to be (m/s), reach: how close to him it comes, near: how close to you he stands, seen: how often the referee sees it, rest: seconds until the next one, clear: how far away the puck is.
export const SLASH = { fast: 5.5, reach: 0.42, near: 2, seen: 0.65, rest: 5, clear: 1.1, angry: 0.7 };
const BLOW = 0.36, LATE = ['Charging', 'Elbowing', 'Boarding', 'Roughing'];
export const FREEZE = 0.9, ROUNDS = 3; // how long the puck has to be held for a whistle; shots for each team in a shootout, before sudden death

export const way = team => (team ? -1 : 1), up = (team, p) => way(team) * (p.z - MID), left = (team, p) => way(team) * p.x, spot = (team, u, l) => ({ x: way(team) * l, z: MID + way(team) * u });
const flip = p => ({ ...p, x: -p.x, z: 2 * MID - p.z }), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
// Inside the boards, `off` metres away from them. n: which way is in, when it was outside.
export function within(p, off = 0) {
  const X = RINK.x - off, A = RINK.near - off, B = RINK.far + off, r = RINK.r - off, cx = clamp(p.x, -X + r, X - r), cz = clamp(p.z, B + r, A - r), dx = p.x - cx, dz = p.z - cz, l = Math.hypot(dx, dz);
  return l <= r ? null : { x: cx + dx / l * r, z: cz + dz / l * r, n: { x: -dx / l, z: -dz / l } };
}
// How far p is from the way between a and b, and how far along it is (0..1).
export function offWay(p, a, b) { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return { d: Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k), k }; }
// Round the net and the crease: where to go first. The ice in front of a net belongs to its goalie.
const WIDE = 1.5, FRONT = -1.65, BACK = 1.4, inBox = (x, d) => Math.abs(x) < WIDE && d > FRONT && d < BACK;
function crosses(a, b) { for (let i = 1; i < 12; i++) if (inBox(a.x + (b.x - a.x) * i / 12, a.d + (b.d - a.d) * i / 12)) return true; return false; }
export function round(from, to) {
  for (const near of [true, false]) {
    const d = p => (near ? p.z - GOAL_Z : 2 * MID - GOAL_Z - p.z), back = q => ({ x: q.x, z: near ? q.d + GOAL_Z : 2 * MID - GOAL_Z - q.d }), a = { x: from.x, d: d(from) }, b = { x: to.x, d: d(to) }; if (a.d < -9 && b.d < -9) continue;
    if (inBox(b.x, b.d)) { const s = Math.sign(b.x || a.x) || 1; if (b.d < -0.6 || Math.abs(b.x) < 0.9 && b.d < 0.3) b.d = FRONT - 0.05; else b.x = s * (WIDE + 0.05); }
    if (inBox(a.x, a.d)) return back(a.d < 0 && Math.abs(a.x) < 1.2 ? { x: a.x, d: FRONT - 0.5 } : { x: Math.sign(a.x || 1) * (WIDE + 0.5), d: a.d });
    if (!crosses(a, b)) { if (b.x !== to.x || b.d !== d(to)) return back(b); continue; }
    let best = null, least = 1e9; for (const x of [-1.85, 1.85]) for (const y of [-2, 1.85]) { const c = { x, d: y }; if (Math.hypot(c.x - a.x, c.d - a.d) < 0.35 || crosses(a, c)) continue; const l = Math.hypot(c.x - a.x, c.d - a.d) + Math.hypot(c.x - b.x, c.d - b.d) + (crosses(c, b) ? 4 : 0); if (l < least) { least = l; best = c; } }
    if (best) return back(best);
  }
  return to;
}
export const mmss = s => { s = Math.max(0, Math.ceil(s - 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// How likely a shot at the other net goes in. The men in front of the goalie's own net have to beat the goalie.
const chance = (d, a, how, tier) => 1.2 * (d < 3 ? 0.2 : d < 6.5 ? 0.15 : d < 10 ? 0.095 : d < 14 ? 0.05 : 0.028) * (0.35 + 0.65 * Math.cos(a)) * (how === 'solo' ? 2 : how === 'once' ? 1.6 : 1) * [1.12, 1, 0.92][tier];

// minutes: a period. periods: 1 or 3. shootout: nothing but that. level: one for both teams, or [them, yours]; so are kmh, skate and pass, the
// zones: where they aim at you (scout.js). heat: 0 to 1, how much the teams hate each other (rivals.js).
// threes: three against three all game long.
// stars: the best man of each team, [{ no, trick }, …] with a trick of snipers.js, or null.
// from: a game that was left, as M.save() wrote it: it goes on with a faceoff at its last whistle.
// speeds that are set, all averages. tactics: how they play (tactics.js), one or both. rosters: the numbers of both teams, three lines of five.
const both = v => (Array.isArray(v) ? v : [v, v]);
// A goalie who plays by himself, in the coordinates of our own net: always on the line to the puck p, and there in time for what is a save (F.save).
export const standsBy = () => ({ x: 0, z: 0, y: 1.6, glove: { x: -0.45, y: 0.9, z: -0.35 }, blocker: { x: 0.45, y: 0.75, z: -0.35 }, down: 0, off: false, save: null });
export function keepNet(F, p, dt, gone = false, hold = false) {
  const d = Math.hypot(p.x, GOAL_Z - p.z) || 1, out = d < 3 ? 0.55 : 1.05, want = gone ? { x: 10, z: -10 } : { x: clamp(p.x / d * out, -0.75, 0.75), z: Math.min(0.55, GOAL_Z - Math.max(0.35, (GOAL_Z - p.z) / d * out)) }, e = 1 - Math.exp(-dt * 5), ex = want.x - F.x, ez = want.z - F.z, l = Math.hypot(ex, ez), v = Math.min(l * 5, gone ? 6 : 2.6) * dt; if (l > 1e-4) { F.x += ex / l * v; F.z += ez / l * v; } F.off = gone && l < 1;
  const s = F.save; if (s && (s.t += dt) > s.at + 0.6) F.save = null; const low = s ? (s.p.y < 0.5 ? 1 : 0.35) : hold ? 1 : 0, q = 1 - Math.exp(-dt * (s ? 11 : 4)); F.down += (low - F.down) * q; F.y += (1.62 - 0.45 * F.down - 0.1 - F.y) * q;
  const at = { glove: { x: F.x - 0.45, y: 0.85 - 0.45 * F.down, z: F.z - 0.38 }, blocker: { x: F.x + 0.45, y: 0.75 - 0.25 * F.down, z: F.z - 0.36 } }; if (s) { const k = s.p.x < F.x ? 'glove' : 'blocker', g = at[k]; g.x = clamp(s.p.x, F.x - 0.85, F.x + 0.85); g.y = clamp(s.p.y, 0.25, 1.25); }
  for (const k of ['glove', 'blocker']) for (const c of ['x', 'y', 'z']) F[k][c] += (at[k][c] - F[k][c]) * (c === 'z' ? e : q);
}
export function makeMatch({ minutes = 5, periods = 3, level = 0, kmh, skate, pass, gloveLeft = true, shootout = false, threes = false, rosters = ROSTER, tactics = 'round', zones = EVERY, heat = 0, crowded = true, fists = true, fights = true, brisk = false, stars = null, from = null, rnd = Math.random }) {
  const levels = both(level), lvs = levels.map(i => LEVELS[i]), kmhs = both(kmh ?? lvs.map(l => l.kmh)), passes = both(pass ?? lvs.map(l => l.pass)), tops = both(skate ?? lvs.map(l => l.skate)).map(v => Math.max(5, v / 3.6 * 1.32)), worse = rough(heat), base = both(tactics).map(tacticOf).map(t => (heat ? { ...t, hit: t.hit * worse.hit, foul: t.foul * worse.foul } : t)), tac = [...base], wits = levels.map(i => WIT[i]), better = t => clamp(levels[t] - levels[1 - t], -4, 4); // better: how many leagues above the others
  const many = fights === 'many' ? WILD : 1, thin = Math.min(1, Math.sqrt(5 / minutes)) * many ** 0.5; /* in a long game not every few minutes: sticks that break, dirty hits */
  const between = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
  let events = [], later = []; /* later: what a button did, between two steps */ const tell = (k, o = {}) => events.push({ k, ...o });
  const M = {
    minutes, periods, level: levels[0], levels, phase: 'break', period: 0, clock: minutes * 60, t: 0, wait: 3, score: [0, 0], shots: [0, 0], saves: 0, byPeriod: [], goals: [], calls: [], fouls: [0, 0], line: [0, 0], other: [2, 2], shift: [0, 0], faces: [0, 0], delayed: null, out: [false, false], six: [false, false], early: [false, false], swap: null, nets: 0, theirNets: 0, chain: { team: null, list: [] }, pims: [], side1: [1, 1], // out: that net is empty; six: a sixth man plays; nets: goals in yours while you were on the bench, theirNets: in theirs; chain: who had the puck since one team has it (assists); pims: every penalty; side1: which side a power play leans to
    puck: { x: 0, y: PUCK_R, z: MID, vx: 0, vy: 0, vz: 0, by: null, to: null, shot: null, show: true }, owner: null, last: null, side: null, zone: 0, at: { x: 0, z: MID }, so: null, winner: null, extra: false, time: 0, why: '',
    far: standsBy(), eye: null, lone: [null, null], refs: [], // eye: where you stand; lone: the one defender against two or three, and who he is between
    plays: 0, orders: null, crowd: null, bump: null, shoves: 0, entry: [null, null], asks: 1, review: null, undo: null, pen: null, // passes you gave; whom you pointed at; who comes into your crease, and when he hit you; a man over the line when the puck came in; the reviews you may ask for; the penalty shot
    talk: null, scrum: null, scrums: 0, stick: { on: true, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, t: 0, by: null }, lost: 0, bits: [], snapped: 0, grudge: null, fight: null, brawls: 0, dirties: 0, rough: [], lines: 0, slashes: 0, slashed: null, mad: null, mads: 0, you: null, // rough: every dirty hit, { team, no, name, you }: news.js looks at it after the game; slashed: whom you hit with your stick; mad: their goalie comes for you (mad.js), you: where your head and hands are then. bits: what lies on the ice: pieces of sticks, gloves; grudge: a dirty hit that somebody will not forget: { man, on, t }; fight: { a, d, t, on }
    // what you asked your team to do between two periods (talk.js); the pushing after a whistle; your stick: in your hand (on), or on the ice
    rests: [1, 1], rest: null, calm: null, /* time-outs left; the one they are in: { team, t, here }; who plays calmer because of it: { team, left } */ more: 0, fist: null, pokes: 0, covers: 0, party: null, cup: null, // pokes, covers: what you did to loose pucks; party: your men come to you after a win; cup: your captain brings it
  };
  const man = (team, slot) => ({ team, slot, no: rosters[team][0][slot] ?? SIXTH, role: ROLES[6][slot], s: [1, -1, 1, -1, 1, 1][slot] * (team ? -1 : 1), on: slot > 4 ? 'bench' : 'ice', x: 0, z: 0, vx: 0, vz: 0, ax: 0, az: 0, yaw: team ? Math.PI : 0, lean: 0, pitch: 0, stride: 0, phase: rnd(), h: { ...CARRY }, act: null, keys: null, go: null, think: 0, beat: rnd() * 9, touchedAt: -9, mark: null, off: false, tired: 0, ease: null });
  const men = M.men = [...Array.from({ length: 6 }, (_, i) => man(0, i)), ...Array.from({ length: 6 }, (_, i) => man(1, i))], P = M.puck;
  const mates = team => men.filter(m => m.team === team && m.on === 'ice' && !m.leave), foes = team => mates(1 - team), pu = team => up(team, P);
  for (const m of men) { const p = spot(m.team, -4 - m.slot * 2.2, (m.slot % 2 ? 1 : -1) * (2 + m.slot)); m.x = p.x; m.z = p.z; if (m.slot > 4) toBench(m); }
  M.refs = [0, 1, 2].map(i => ({ i, x: [6, -13, 13][i], z: MID + [6, 5, -5][i], vx: 0, vz: 0, yaw: 0, lean: 0, pitch: 0, stride: 0, phase: rnd(), arm: 0, drop: 0, x0: 0, s: 1 }));

  const seen = (team, m) => ({ u: up(team, m), l: left(team, m), vu: way(team) * (m.vz ?? 0), vl: way(team) * (m.vx ?? 0) }), those = team => foes(team).map(o => seen(team, o)); // for brain.js

  /* ---------- a time-out ---------- */
  const plain = { wits: [...wits], tops: [...tops], passes: [...passes] }, calmly = () => { for (const t of [0, 1]) { const k = M.calm?.team === t; wits[t] = k ? Math.min(1, plain.wits[t] + REST.wit) : plain.wits[t]; tops[t] = plain.tops[t] * (k ? REST.legs : 1); passes[t] = plain.passes[t] * (k ? REST.pass : 1); } };
  M.canRest = (team = 1) => M.rests[team] > 0 && !M.rest && !M.so && !M.pen && !M.review && !M.scrum && !M.fight && !M.mad && !M.delayed && !M.party && !M.out[team] && !shootout && M.period > 0 && /^(dead|pre)$/.test(M.phase) && (M.phase === 'dead' || M.t0 < 8);
  M.timeout = (team = 1) => { if (!M.canRest(team)) return false; M.rests[team]--; M.fist = null; M.good = null; M.rest = { team, t: 0, here: 0, you: { x: M.eye?.x ?? 0, z: Math.min(0.3, M.eye?.z ?? 0) } }; later.push({ k: 'timeout', team }); return true; };
  M.enough = () => { if (M.rest) M.rest.here = REST.long; }; // you have heard it all
  function resting(dt) {
    if (M.calm && M.phase === 'live' && (M.calm.left -= dt) <= 0) { const { team } = M.calm; M.calm = null; calmly(); tell('calm', { team }); } const R = M.rest; if (!R) return; if (!/^(dead|pre)$/.test(M.phase)) { M.rest = null; return; } if (R.team && M.eye) Object.assign(R.you, { x: M.eye.x, z: Math.min(0.3, M.eye.z) });
    R.t += dt; if (M.phase === 'dead') M.wait = Math.max(M.wait, 0.3); else M.t0 = Math.min(M.t0, 0.5); const all = mates(R.team); if (R.here || all.every(m => dist(m, restAt(m)) < 0.9) || R.t > 8) { if (!R.here) tell('huddle', { team: R.team }); R.here += dt; } if (R.here >= REST.long || R.t > REST.most) { M.rest = null; M.calm = { team: R.team, left: REST.calm }; calmly(); tell('rested', { team: R.team }); }
  }
  // Around their goalie in a half circle; each stays on his side, so that nobody crosses.
  function restAt(m) { const you = m.team === M.rest.team && m.team ? M.rest.you : { x: 0, z: 0 }, all = mates(m.team).sort((a, b) => (m.team ? a.x - b.x : b.x - a.x) || a.slot - b.slot), i = all.indexOf(m), a = all.length > 1 ? (i / (all.length - 1) - 0.5) * 2.55 : 0, p = { x: you.x + Math.sin(a) * REST.r, z: you.z - 0.25 - Math.cos(a) * REST.r }; return m.team ? p : flip(p); }
  function restTo(m) { const to = restAt(m), you = m.team && M.rest.team ? M.rest.you : m.team ? { x: 0, z: 0 } : flip({ x: 0, z: 0 }); m.face = you; m.slow = Math.max(0.8, Math.min(tops[m.team] * 0.72, dist(m, to) * 1.5)); return to; }
  // The others take theirs near the end, when they are a goal or two behind.
  function theirRest() { const by = M.score[1] - M.score[0]; if (M.rests[0] && M.period === periods && !M.extra && M.clock < REST.late && by > 0 && by <= REST.by && (M.shots[0] + M.shots[1]) % 2) M.timeout(0); }

  /* ---------- how many of them ---------- */
  function toBench(m) { m.on = 'bench'; m.bare = false; m.x = BENCH.x + 1; m.z = m.team ? BENCH.us : BENCH.them; m.vx = m.vz = 0; m.act = m.keys = m.go = m.leave = null; m.off = false; }
  // On his way out: to the 'box' or the 'bench'. He still skates, but he is no longer in the game.
  const exit = m => ({ x: m.leave === 'box' ? -RINK.x + 0.5 : RINK.x - 0.5, z: m.leave === 'box' ? (m.team ? BOX.us : BOX.them) : (m.team ? BENCH.us : BENCH.them) });
  function out(m) { if (m.leave !== 'box') return toBench(m); m.leave = null; m.on = 'box'; m.x = BOX.x; m.z = (m.team ? BOX.us : BOX.them) + ([0, 1.1, -1.1][[...new Set(M.calls.filter(c => c.team === m.team && c.left > 0).map(c => c.man))].indexOf(m)] ?? 0); m.fists = false; m.vx = m.vz = 0; m.yaw = Math.PI / 2; m.shown = m.th = null; }
  const boxed = team => M.calls.filter(c => c.team === team && c.left > 0 && !c.even).sort((a, b) => a.at - b.at).slice(0, 2);
  // Three against three: a penalty gives the others one man more. When it is over nobody has to leave while they play: four against four (M.more) until the next whistle.
  const allowed = team => { const a = boxed(team).length, b = boxed(1 - team).length; return M.extra || threes ? Math.min(5, 3 + Math.max(0, b - a) + M.more) : 5 - a + (M.six[team] ? 1 : 0); };
  function served(dt) { for (const c of M.calls) if (c.even && c.left > 0) c.left = Math.max(0, c.left - dt); /* both sides sit for a fight: nobody is short, and they come back at a whistle */ const had = [0, 1].map(allowed), done = M.calls.filter(c => c.left > 0 && boxed(c.team).includes(c)).filter(c => (c.left -= dt) <= 0); if (!done.length) return; for (const c of done) c.left = 0; M.more = 0; if (M.extra || threes) M.more = Math.max(0, ...[0, 1].map(t => had[t] - allowed(t))); for (const t of [0, 1]) fill(t); }
  M.allowed = allowed; const own = base[1];
  // What your team does from now on; null: as it always plays.
  M.tell = id => { M.talk = callOf(id)?.id ?? null; base[1] = played(own, M.talk); tac[1] = base[1]; };
  function fill(team) { // the right number of men, each with something to do
    const n = allowed(team), inBox = new Set([...M.calls.filter(c => c.team === team && c.left > 0 && !c.even).sort((a, b) => a.at - b.at).slice(0, 3), ...M.calls.filter(c => c.team === team && c.left > 0 && c.even)].map(c => c.man)); /* the third one waits there too, until his two minutes begin */ for (const m of men) if (m.team === team && m.on === 'box' && !inBox.has(m)) { m.on = 'ice'; m.bare = false; m.x = -RINK.x + 0.6; m.vx = 1; tell('back', { team, no: m.no }); }
    let on = mates(team); while (on.length > n) { const m = on.filter(m => m !== M.owner).sort((a, b) => (M.six[team] ? 0 : (b.slot > 4) - (a.slot > 4)) || dist(b, P) - dist(a, P))[0]; m.leave = 'bench'; m.act = m.keys = m.go = null; on = mates(team); }
    while (on.length < n) { const back = men.find(m => m.team === team && m.leave === 'bench' && (m.slot < 5 || M.six[team])); if (back) { back.leave = null; on = mates(team); continue; } const m = men.find(m => m.team === team && m.on === 'bench' && (m.slot < 5 || M.six[team])) ?? men.find(m => m.team === team && m.on === 'bench'); /* three in the box: the sixth man helps out */ if (!m) { const c = M.calls.find(c => c.team === team && c.even && c.left > 0); if (!c) break; c.left = 0; c.man.leave = null; toBench(c.man); c.man.no = SIXTH; continue; } /* nobody left: another man than the one who fought */ m.on = 'ice'; m.x = RINK.x - 0.6; m.z = team ? BENCH.us : BENCH.them; m.vx = -1; on = mates(team); }
    const roles = [...(ROLES[on.length] ?? ROLES[5])]; for (const m of on) { const i = roles.indexOf(ROLES[6][m.slot]); if (i >= 0) { m.role = roles[i]; roles.splice(i, 1); } else m.role = null; } for (const m of on) m.role ??= roles.shift() ?? 'C';
  }
  // Your own net: you may leave it when your team is behind and time runs out, or while a penalty against them is coming: then they cannot score, the whistle goes as soon as they have the puck.
  // Here it is only allowed; you or your coach (main.js) do it. early: which goalies are out only for a delayed penalty.
  M.canLeave = () => !M.out[1] && !shootout && !M.extra && !P.held && !P.shot?.near && (M.late() || M.free());
  M.free = () => M.phase === 'live' && M.delayed?.team === 0 && M.side === 1 && pu(1) > -12;
  M.late = () => M.period === periods && !M.extra && /^(live|dead|pre|face)$/.test(M.phase) && M.clock <= Math.min(PULL.late, minutes * 30) && M.score[0] > M.score[1] && M.score[0] - M.score[1] <= PULL.most;
  M.bench = (on, coach = false) => { if (on ? !M.canLeave() : !M.out[1] || M.swap?.on === false) return false; if (on) { M.out[1] = true; M.early[1] = !M.late(); M.late0 = M.late(); } M.six[1] = false; fill(1); M.swap = { on, t: PULL.walk }; later.push({ k: 'bench', on, early: on && M.early[1], coach }); return true; };
  function walk(dt) { const w = M.swap; if (!w || (w.t -= dt) > 0) return; M.swap = null; if (w.on) { M.six[1] = true; fill(1); tell('sixth', { team: 1 }); } else home(); }
  function home() { if (!M.out[1]) return; M.out[1] = M.six[1] = M.early[1] = false; M.swap = null; tell('home'); } // back in the net
  const theirs = on => { M.out[0] = M.six[0] = on; if (!on) M.early[0] = false; }, losing = () => { const less = M.score[1] - M.score[0]; return !M.extra && M.period === periods && M.clock < Math.min(PULL.them[less] ?? 0, minutes * 30); };
  function backIn() { if (M.early[0]) { M.early[0] = false; if (!losing()) theirs(false); } if (M.early[1]) { M.early[1] = false; if (!M.late() && M.swap?.on !== false) home(); } } // the penalty is called: the goalies who were only out for it come back
  // Fresh legs: he goes to the bench, and somebody else comes from there.
  const fresh = m => { m.bare = false; const line = m.team ? M.line[1] : M.line[0]; m.no = rosters[m.team][line][m.slot] ?? SIXTH; m.off = false; m.tired = 0; };
  function change(team) { const l = M.line[team]; M.line[team] = !stars?.[team] ? (l + 1) % 3 : l ? 0 : M.other[team] = 3 - M.other[team]; /* the line with the star is out every other time */ for (const m of mates(team)) if (m.slot < 5) m.off = true; }

  /* ---------- whistles and faceoffs ---------- */
  const cur = () => (M.pen?.now ? M.pen : M.so);
  function whistle(why, at, wait = 1.6) {
    if (M.phase !== 'live') return; M.phase = 'dead'; M.more = 0; M.why = why; M.wait = brisk ? Math.max(0.8, wait - 0.9) : wait; tell('whistle', { why }); M.rested = false; const p = P.shot; if (p) settle(false); let to = at; const G2 = M.grudge, D2 = M.delayed; M.grudge = null; let brawls = false;
    if (D2) { to = spot(1 - D2.team, DOTS.end, pick([-1, 1]) * DOTS.x); brawls = G2?.man === D2.man && fights && M.brawls < FIGHT.most * many && !M.calls.some(c => c.even && c.left > 0) && (M.sure || rnd() < (FIGHT.often + FIGHT.heat * heat) * many) && brawl(D2.man, G2.on, D2); if (brawls) M.delayed = null; else call(D2); }
    M.at = to; free(); for (const t of [0, 1]) { fill(t); if (mates(t).some(m => m.tired > 28)) change(t); } for (const o of men) if (o.bare && o.on === 'ice' && !o.leave) o.off = true; /* for a new stick */ if (brawls) { for (const F of boutsOf()) for (const o of [F.a, F.d]) o.off = o.bare = false; return; } const S2 = M.slashed, hot = S2 && M.t - S2.t < 25; M.slashed = null;
    if ((G2?.on === 'you' || hot) && rnd() < (GOALIE.you + GOALIE.heat * heat) * many && comes()) return; if (hot && M.eye && !M.out[1] && rnd() < SLASH.angry && pile(true)) return; // they do not like it
    if (!(/has it/.test(why) && P.z > -2.5 && !M.out[1] && pile())) nice(); // has it: yours, not that of the other goalie
  }
  /* ---------- a good save ---------- */
  // At the whistle one of your men, or two after a big one, skates up to you with his fist out. Touch it with a glove; if you do not, he taps your pads.
  function nice() {
    const G = M.good, you = M.eye; if (!fists || M.fist || !G || !you || M.out[1] || M.pen || M.t - G.t > FIST.recent || M.t - (M.fistAt ?? -99) < FIST.rest) return false; const big = G.n > 1 || /solo|once/.test(G.s.how ?? '');
    const men2 = mates(1).filter(m => !m.act && !m.off && dist(m, you) < FIST.near).sort((a, b) => dist(a, you) - dist(b, you)).slice(0, big ? 2 : 1); if (!men2.length) return false; M.good = null; M.fistAt = M.t; men2.sort((a, b) => a.x - b.x);
    M.fist = { t: 0, n: 0, you: { ...you }, who: men2.map((m, i) => ({ m, side: men2.length > 1 ? (i ? 1 : -1) : Math.sign(m.x - you.x) || 1, t: 0, done: false })) }; return true;
  }
  M.nice = () => { if (M.phase !== 'dead') return false; M.good ??= { t: M.t, n: 2, s: { how: 'solo' } }; M.good.t = M.t; M.fistAt = -99; return nice(); }; // for tests
  const fistOf = m => M.fist?.who.find(w => w.m === m && !w.done);
  // You touched his fist. m: whose; how: 'pads' when he did it himself.
  M.knock = (m, how = 'fist') => { const w = fistOf(m); if (!w || w.t < 0.1) return false; w.done = true; M.fist.n++; later.push({ k: 'fist', no: m.no, n: M.fist.n, how, at: { x: m.x, y: 1.1, z: m.z + 0.4 } }); return true; };
  const F2at = w => ({ x: clamp(M.fist.you.x + w.side * FIST.side, -1.2, 1.2), z: Math.min(-0.95, M.fist.you.z + FIST.off) });
  function fistTo(w, dt) { const F = M.fist, { m } = w, to = F2at(w), d = dist(m, to); m.face = F.you; m.slow = Math.max(1, Math.min(tops[1] * 0.85, d * 2)); if (d < 0.45) { w.t += dt; if (w.t > FIST.long) M.knock(m, 'pads'); } return to; }
  function fisting(dt) { const F = M.fist; if (!F) return; F.t += dt; if (M.phase !== 'dead' || F.t > FIST.most || F.who.every(w => w.done || w.m.on !== 'ice' || w.m.leave)) { M.fist = null; return; } M.wait = Math.max(M.wait, 0.5); if (M.eye) Object.assign(F.you, M.eye); } // the faceoff waits for them
  /* ---------- pushing after the whistle ---------- */
  // One or two of them, who were on you, and as many of yours. They stand chest to chest in front of you until the linesmen come between them; sometimes somebody sits down for it.
  function pile(sure = false) {
    if (!M.eye || !crowded && !sure || !sure && (M.t - (M.scrumAt ?? -99) < SCRUM.rest || rnd() > SCRUM.often + SCRUM.heat * heat)) return false; const theirs2 = mates(0).filter(m => !m.act && dist(m, M.eye) < (sure ? 99 : SCRUM.near + 1.5 * heat)).sort((a, b) => dist(a, M.eye) - dist(b, M.eye)).slice(0, 2); if (!theirs2.length) return false;
    const ours = mates(1).filter(m => !m.act), pairs = []; for (const a of theirs2) { const d = ours.sort((x, y) => dist(x, a) - dist(y, a) + (/D/.test(x.role) ? 0 : 2) - (/D/.test(y.role) ? 0 : 2)).shift(); if (d) { a.off = d.off = false; pairs.push([a, d]); } } if (!pairs.length) return false;
    const s = Math.sign(theirs2[0].x - M.eye.x) || 1; M.scrum = { t: 0, pairs, s, x: clamp(M.eye.x + s * 0.55, -1.4, 1.4), z: Math.min(-1.35, M.eye.z - 1.55), yours: 0, loud: 0 }; M.scrumAt = M.t; M.scrums++; M.wait = Math.max(M.wait, SCRUM.long + 1); tell('scrum', { no: pairs[0][0].no, by: pairs[0][1].no, at: { x: M.scrum.x, y: 1.2, z: M.scrum.z } }); return true;
  }
  M.pile = () => M.phase === 'dead' && pile(true); // for tests
  const trickFor = m => (stars?.[m.team]?.no === m.no ? stars[m.team].trick : null); // the star and his trick (snipers.js), or null
  const pairOf = m => M.scrum?.pairs.findIndex(p => p.includes(m)) ?? -1;
  function pileTo(m) { // where he stands: against his man, giving way and coming back
    const C = M.scrum, i = pairOf(m), pair = C.pairs[i], them = pair[0] === m, o = pair[them ? 1 : 0], late = smooth((C.t - SCRUM.long + 1.6) / 1.2), push = 0.16 * Math.sin(C.t * 4.6 + i * 2) + 0.07 * Math.sin(C.t * 9.7 + i), side = them ? 1 : -1, x = C.x + C.s * i * 1.9, z = C.z - i * 0.7; m.face = o; m.slow = C.t < 1.3 ? 4.5 : 2.2; return { x: x + C.s * (side * (SCRUM.wide + 1.5 * late) + push * (1 - late)), z: z + side * 0.1 };
  }
  function scrums(dt) {
    const C = M.scrum; if (!C) return; if (M.phase !== 'dead') { M.scrum = null; return; } C.t += dt; if ((C.loud -= dt) <= 0 && C.t < SCRUM.long - 1.4) { C.loud = 0.35 + rnd() * 0.5; tell('jostle', { at: { x: C.x, y: 1, z: C.z } }); }
    if (C.t < SCRUM.long) return; const [[a, d]] = C.pairs, us = SCRUM.us + 0.12 * Math.max(0, C.yours - 2), r = rnd(), them = r < SCRUM.them || r > 1 - SCRUM.both, mine = r > 1 - SCRUM.both - us, who = []; M.scrum = null; // who: more than two pushes of yours, and your team pays for it
    if (them && boxed(0).length < 2) who.push(a); if (mine && boxed(1).length < 2) who.push(d); for (const m of who) if (m.on === 'ice' && !m.leave) call({ team: m.team, man: m, name: 'Roughing', t: 0 }); if (who.length === 1) M.at = spot(1 - who[0].team, DOTS.end, pick([-1, 1]) * DOTS.x); tell('scrumend', { teams: who.map(m => m.team), nos: who.map(m => m.no), yours: C.yours }); M.wait = Math.max(0.6, Math.min(M.wait, 1.2));
  }
  /* ---------- your stick ---------- */
  // Knocked out of your hand it slides away. You take it up again, or one of your men brings you his; at the next faceoff somebody hands it to you.
  function lose(from, broken = false) {
    const K = M.stick, you = M.eye; if (!K.on || !you || M.out[1]) return false; const s = Math.sign(from ? you.x - from.x : rnd() - 0.5) || 1; Object.assign(K, { on: false, x: you.x + s * 0.5, z: Math.min(0.2, you.z - 0.45), vx: s * STICK.slide * between(0.7, 1), vz: -between(0.2, 1), yaw: rnd() * 6.28, t: 0, by: null, broken }); M.lost++; if (broken) { bit('gtop', K.x, K.z, K.yaw, K.vx, K.vz); bit('glow', K.x - s * 0.4, K.z - 0.2, K.yaw + 1.9, -K.vx * 0.3, K.vz * 1.4); } tell('nostick', { broken, no: from?.no ?? null, at: { x: K.x, y: 0.1, z: K.z } }); return true;
  }
  M.lose = (broken = false) => M.phase === 'live' && lose(null, broken); // for tests
  function back2(how, no = null) { const K = M.stick; if (K.on) return; if (K.by && how !== 'mate') K.by = null; K.on = true; K.broken = false; tell('stick', { how, no }); }
  // hand: where your blocker is. reach: how much further it may be (on a flat screen the hands cannot come closer).
  M.grab = (hand, reach = 0) => { const K = M.stick; if (K.on || K.broken || K.t < 0.7 || hand.y > STICK.low + reach) return false; const s = Math.sin(K.yaw), c = Math.cos(K.yaw), k = clamp((hand.x - K.x) * s + (hand.z - K.z) * c, 0, STICK.long); if (Math.hypot(K.x + s * k - hand.x, K.z + c * k - hand.z) > STICK.reach + reach) return false; back2('you'); return true; };
  function lying(dt) {
    const K = M.stick; if (K.on) return; if (M.out[1] || /solo|over|break|goal/.test(M.phase)) return back2('ref'); K.t += dt; const v = Math.hypot(K.vx, K.vz), k = v > 0 ? Math.max(0, v - STICK.stop * dt) / v : 0; K.vx *= k; K.vz *= k; K.x += K.vx * dt; K.z += K.vz * dt; K.yaw += v * 1.6 * dt; if (Math.abs(K.x) > 1.6) { K.x = 1.6 * Math.sign(K.x); K.vx *= -0.2; } K.z = clamp(K.z, -1.8, 0.35);
    if (K.t < STICK.help * (K.broken ? 0.4 : 1) || !M.eye) return; const safe2 = M.phase !== 'live' || M.side === 1 || pu(0) < 9; if (!K.by && safe2) K.by = mates(1).filter(m => m !== M.owner && !m.act && !m.off && !m.leave && m !== P.to).sort((a, b) => dist(a, M.eye) + (/D/.test(a.role) ? 0 : 4) - dist(b, M.eye) - (/D/.test(b.role) ? 0 : 4))[0] ?? null;
    const m = K.by; if (!m) return; if (m.on !== 'ice' || m.leave || m.off || m === M.owner) { K.by = null; return; } if (dist(m, M.eye) < STICK.give) { back2('mate', m.no); K.by = null; m.bare = true; m.off = true; m.tired = 99; } // without a stick he goes for another one
  }
  /* ---------- broken sticks, late hits, and what comes of them ---------- */
  // Something lies on the ice until the next faceoff: 'top' and 'low' (the two halves of a stick), 'stick' (a whole one), both with a 0 when they are theirs: red tape, 'glove', 'gtop' and 'glow' (your own stick).
  function bit(kind, x, z, yaw, vx = 0, vz = 0) { M.bits.push({ kind, x, z, yaw, vx, vz, k: 1, gone: false }); if (M.bits.length > 34) M.bits.shift(); }
  function bits(dt) {
    if (!M.bits.length) return; const sweep = M.phase === 'pre' && M.t0 > 0.8 || /solo|over/.test(M.phase); for (const b of M.bits) { if (sweep) b.gone = true; if (b.gone) b.k -= dt / 0.5; const v = Math.hypot(b.vx, b.vz), k = v > 0 ? Math.max(0, v - 2.3 * dt) / v : 0; b.vx *= k; b.vz *= k; b.x += b.vx * dt; b.z += b.vz * dt; b.yaw += v * 1.5 * dt; const w = within(b, 0.3); if (w) { b.x = w.x; b.z = w.z; b.vx *= -0.3; b.vz *= -0.3; } } M.bits = M.bits.filter(b => b.k > 0);
  }
  // His stick breaks. Nobody may play on with a broken one: he lets it go, helps without, and fetches a new one as soon as the puck is away from his net.
  function snap(m, how) {
    if (m.bare || M.phase !== 'live') return false; m.bare = true; m.snaps = M.t; M.snapped++; if (P.to === m) P.to = null; const s = Math.sin(m.yaw), c = Math.cos(m.yaw), x = m.x + s * 0.8, z = m.z + c * 0.8, v = between(2, 3.5), n = m.s * between(1, 2.2);
    bit('top', x, z, m.yaw + 1.2, -c * n + m.vx * 0.3, s * n + m.vz * 0.3); bit(m.team ? 'low' : 'low0', x + s * 0.5, z + c * 0.5, m.yaw + between(-0.6, 0.6), s * v + c * n * 0.5, c * v - s * n * 0.5); tell('snap', { team: m.team, no: m.no, how, at: { x, y: 0.5, z } }); return true;
  }
  M.snap = team => { const m = mates(team).find(m => !m.bare && !m.act && m !== M.owner); return !!m && snap(m, 'shot'); }; // for tests
  function stickless() { for (const m of men) if (m.bare && m.on === 'ice' && !m.off && !m.leave && (M.side === m.team || pu(m.team) > -4 || M.t - (m.snaps ?? 0) > 14)) m.off = true; }
  // o runs into somebody who has no puck any more; on: him, or 'you'. The whistle comes at once, and then his friends do.
  function lateHit(o, on) {
    M.dirtyAt = M.t; M.dirties++; if (on !== 'you') { const d = dist(on, o) || 1; on.vx += (on.x - o.x) / d * 3.4; on.vz += (on.z - o.z) / d * 3.4; on.reel = 1.3; if (on.act) { on.act = null; on.h.w = 0; } on.keys = on.go = null; } o.act = o.keys = o.go = null;
    const name = on === 'you' ? 'Charging' : pick(LATE), v = on === 'you' ? M.eye : on; foul(o, name); M.rough.push({ team: o.team, no: o.no, name, you: on === 'you' }); M.grudge = { man: o, on, t: 0 }; tell('dirty', { team: o.team, no: o.no, on: on === 'you' ? 'you' : on.no, name, at: { x: v.x, y: 1.1, z: v.z } }); return true;
  }
  const clean = () => M.delayed || M.grudge || M.extra || M.period < 1 || M.t - (M.dirtyAt ?? -99) < DIRTY.rest; // no dirty play now
  function dirty(dt) {
    const g = M.grudge; if (g) { g.t += dt; if (!M.delayed) M.grudge = null; else if (g.t > DIRTY.call && (!P.shot && !men.some(m => m.act && !m.act.gone) || g.t > 3)) whistle('Penalty', here()); return; }
    const v = P.by; if (clean() || !v || v === YOU || M.owner === v || v.on !== 'ice' || !(M.t - (v.gave ?? -9) > DIRTY.late[0] && M.t - v.gave < DIRTY.late[1])) return;
    for (const o of foes(v.team)) if (!o.off && !o.act && o !== P.to && dist(o, v) < DIRTY.near && rnd() < DIRTY.often * thin * tac[o.team].foul * dt) return lateHit(o, v);
  }
  M.dirty = (team, you = false) => { if (M.phase !== 'live' || M.delayed) return false; const o = nearest(mates(team), you ? M.eye : P), v = you ? 'you' : nearest(foes(team), o); return !!o && !!v && lateHit(o, v); }; // for tests
  // a: the one who did it; on: to whom; d: what he gets for it anyway. The nearest of the others comes, the gloves drop, and the linesmen let them go on for a while.
  function brawl(a, on, d) {
    if (a.on !== 'ice' || a.leave) return false; const b = mates(1 - a.team).filter(m => m !== on).sort((m, o) => dist(m, a) - dist(o, a))[0] ?? (on === 'you' ? null : on); if (!b || dist(a, b) > 17) return false; /* too far away to be angry */ for (const m of [a, b]) m.act = m.keys = m.go = null;
    const near = on === 'you' && M.eye; M.fight = { t: 0, on: 0, a, d: b, call: d, x: near ? clamp(M.eye.x + (Math.sign(a.x - M.eye.x) || 1) * 1.5, -3, 3) : clamp(a.x, -9, 9), z: near ? -3.4 : clamp(a.z, 2 * MID - GOAL_Z + 4.2, GOAL_Z - 4.2), turn: Math.atan2(a.z - b.z, a.x - b.x), next: 0, blow: null, hits: [0, 0], over: false, side: [] }; const all = !M.lines && (M.sure === 'line' || heat >= LINE.heat && rnd() < LINE.often * many); if (all) everybody(); M.fight.goalie = !!M.eye && rnd() < (all ? GOALIE.line : (GOALIE.fight + GOALIE.heat * heat) * many); M.brawls++; M.wait = Math.max(M.wait, 2); tell('grudge', { no: b.no, team: b.team, man: a.no, for: on === 'you' ? 'you' : on.no }); if (all) tell('line', { n: M.fight.side.length + 1, at: { x: M.fight.x, y: 1.2, z: M.fight.z } }); return true;
  }
  // The others do not want to watch: each takes one of them, all around the first two, and never between you and them.
  function everybody() {
    const F = M.fight, [l0, l1] = [0, 1].map(t => mates(t).filter(m => m !== F.a && m !== F.d && !m.act)), n = Math.min(l0.length, l1.length); if (!n) return; M.lines++; const far = F.z < GOAL_Z - 12, all = [], free = [];
    for (let x = -11; x <= 11; x += 1.1) for (let z = 2 * MID - GOAL_Z + 3.6; z <= GOAL_Z - 3.6; z += 1.1) { const d = dist({ x, z }, F); if (d < 9 && (far || z < F.z + 1)) free.push({ x: x + between(-0.3, 0.3), z: z + between(-0.3, 0.3) * (z < GOAL_Z - 5 ? 1 : 0), d: d + rnd() * 1.5 }); } free.sort((a, b) => a.d - b.d); for (const p of free) if (all.length < n && [F, ...all].every(o => dist(p, o) > LINE.apart)) all.push({ x: p.x, z: p.z });
    for (const p of all) { const a = [...l0].sort((m, o) => dist(m, p) - dist(o, p))[0], d = [...l1].sort((m, o) => dist(m, p) - dist(o, p))[0]; l0.splice(l0.indexOf(a), 1); l1.splice(l1.indexOf(d), 1); for (const m of [a, d]) { m.act = m.keys = m.go = null; m.off = false; } F.side.push({ t: 0, on: 0, a, d, ...p, turn: Math.atan2(a.z - d.z, a.x - d.x), next: between(0, 0.5), blow: null, hits: [0, 0], over: false }); }
  }
  const boutsOf = () => (M.fight ? [M.fight, ...M.fight.side] : []), boutOf = m => { const F = M.fight; return !F ? null : F.a === m || F.d === m ? F : F.side.find(G => G.a === m || G.d === m) ?? null; };
  M.line2 = () => { M.sure = 'line'; const ok = M.phase === 'live' && !M.fight && (M.grudge || M.dirty(0)); if (ok) whistle('Penalty', here()); M.sure = false; return !!M.fight?.side.length; }; // for tests
  M.brawl = (team = 0) => { if (M.phase !== 'live' || M.fight) return false; if (!M.grudge && !M.dirty(team)) return false; M.sure = true; whistle('Penalty', here()); M.sure = false; return !!M.fight; }; // for tests
  const foeOf = m => { const F = boutOf(m); return F ? (F.a === m ? F.d : F.a) : null; };
  function fightTo(m) { // round each other, at arm's length
    const F = boutOf(m), s = m === F.a ? 1 : -1, r = F.on > 0.9 ? FIGHT.near : 0.95; m.face = foeOf(m); m.slow = F.on ? 2.4 : m === F.a ? 2.2 : tops[m.team] * 0.85; return { x: F.x + Math.cos(F.turn) * r * s, z: F.z + Math.sin(F.turn) * r * s };
  }
  function watchTo(m) { const F = M.fight, l = mates(m.team).filter(o => !foeOf(o)), i = l.indexOf(m), k = i - (l.length - 1) / 2, you = m.team && M.eye && dist(M.eye, F) < 9 ? Math.atan2(M.eye.x - F.x, M.eye.z - F.z) : null, a = you == null ? (m.team ? 0 : Math.PI) + k * 0.55 : you + (i % 2 ? 1 : -1) * (1.15 + 0.5 * Math.floor(i / 2)) /* not between you and them */, p = { x: F.x + Math.sin(a) * 4.6, z: F.z + Math.cos(a) * 4.6 }; m.face = F; m.slow = 3.4; return within(p, 0.8) ?? p; } // the others keep out of it
  const long2 = () => FIGHT.long + (M.fight.side.length ? LINE.longer : 0);
  function strike(F, dt) { // one pair: they turn round each other, let go of their sticks and gloves, and swing
    const { a, d } = F, was = F.on, at = { x: F.x, y: 1.3, z: F.z }, main = F === M.fight; F.on += dt; F.turn += dt * 0.75;
    if (was < 0.5 && F.on >= 0.5) { for (const m of [a, d]) { const s = Math.sin(m.yaw), c = Math.cos(m.yaw); m.bare = m.fists = true; m.off = false; bit(m.team ? 'stick' : 'stick0', m.x - c * 0.6, m.z + s * 0.6, m.yaw + between(-0.5, 0.5), -c * 1.6 - s, s * 1.6 - c); for (const n of main ? [-1, 1] : [1]) bit('glove', m.x + c * 0.3 * n, m.z - s * 0.3 * n, rnd() * 6, c * n * between(0.8, 2) - s * 0.8, -s * n * between(0.8, 2) - c * 0.8); } if (main) tell('gloves', { nos: [a.no, d.no], teams: [a.team, d.team], at }); }
    if (F.blow && (F.blow.t += dt) > BLOW) F.blow = null; else if (F.blow && !F.blow.done && F.blow.t > BLOW * 0.55) { F.blow.done = true; const o = foeOf(F.blow.by); if (F.blow.hit) { o.rock = 1; F.hits[F.blow.by === a ? 0 : 1]++; } tell('punch', { hit: F.blow.hit, at, far: !main }); }
    if (!F.blow && F.on > 1.5 && M.fight.on < long2() - 0.7 && (F.next -= dt) <= 0) { F.blow = { by: F.hand = F.hand && rnd() < 0.62 ? foeOf(F.hand) : pick([a, d]), t: 0, hit: rnd() < 0.6, done: false }; F.next = between(0.08, 0.5) + (main ? 0 : 0.35); }
    if (M.fight.on > long2() && !F.over) { F.over = true; F.won = F.hits[0] === F.hits[1] ? pick([a, d]) : F.hits[0] > F.hits[1] ? a : d; }
  }
  function fighting(dt) {
    const F = M.fight; if (!F) return; const { a, d } = F, at = { x: F.x, y: 1.3, z: F.z }; if (M.phase !== 'dead' || a.on !== 'ice' || d.on !== 'ice' || a.leave || d.leave) { const all = boutsOf(); M.fight = null; for (const G of all) for (const m of [G.a, G.d]) m.fists = false; if (M.phase === 'dead' && a.on === 'ice' && !a.leave) call(F.call); return; }
    F.t += dt; M.wait = Math.max(M.wait, 1.4); if (!F.on) { if (dist(a, d) < 2.1 && dist(a, F) < 1.7 || F.t > FIGHT.wait && dist(a, d) < 4) F.on = 1e-3; else if (F.t > FIGHT.wait + 3) { M.fight = null; for (const G of F.side) for (const m of [G.a, G.d]) m.fists = false; call(F.call); } return; }
    const over = F.over; strike(F, dt); F.side = F.side.filter(G => { const ok = [G.a, G.d].every(m => m.on === 'ice' && !m.leave); if (!ok) for (const m of [G.a, G.d]) { m.fists = false; if (m.bare) m.off = true; } return ok; });
    for (const G of F.side) if (G.on || F.on > 0.6 && F.on < long2() - 2.5 && dist(G.a, G.d) < 2.1 && dist(G.a, G) < 1.7) strike(G, dt); if (F.goalie && F.on > 1.2) { F.goalie = false; comes(); }
    if (F.over && !over) tell('fightend', { team: F.won.team, no: F.won.no, teams: [a.team, d.team], nos: [a.no, d.no], minor: F.call.name, line: F.side.length > 0, at });
    if (F.on > long2() + 1.6) {
      M.fight = null; call({ ...F.call, quiet: true }); call({ team: a.team, man: a, name: 'Fighting', major: true, quiet: true }); call({ team: d.team, man: d, name: 'Fighting', major: true, quiet: true }); M.wait = Math.max(M.wait, 1.6);
      for (const G of F.side) for (const m of [G.a, G.d]) { m.fists = false; if (G.on > 0.5) { M.pims.push({ team: m.team, no: m.no }); M.fouls[m.team]++; } if (m.bare) m.off = true; } /* two minutes each, the same on both sides: nobody is missing, but other men come on */
    }
  }
  /* ---------- their goalie comes for you ---------- */
  function comes() {
    if (!fights || M.mad || M.mads >= GOALIE.most || !M.eye || M.phase !== 'dead' || M.out[0] || M.out[1] || M.far.off || M.pen) return false; const at = flip({ x: M.far.x, y: 0, z: M.far.z }), home2 = flip({ x: 0, y: 0, z: 0.3 }); M.mads++; M.scrum = M.fist = null;
    M.mad = makeMad({ from: at, home: home2, rnd }); M.mad.men = [0, 1].map(t => mates(t).filter(m => !foeOf(m)).sort((a, b) => dist(b, P) - dist(a, P))[0] ?? null); tell('mad', { at: { x: at.x, y: 1.4, z: at.z } }); return true;
  }
  M.comes = () => M.phase === 'dead' && comes(); // for tests
  function maddening(dt) {
    const G = M.mad; if (!G) return; if (!/^(dead|pre|face)$/.test(M.phase) || M.out[1] || M.phase !== 'dead' && G.state !== 'home') { M.mad = null; M.far.bare = false; return; } if (G.busy()) M.wait = Math.max(M.wait, 0.8); M.far.save = null;
    for (const e of G.step(dt, M.you ?? { head: { x: M.eye?.x ?? 0, y: 1.6, z: M.eye?.z ?? 0 }, hands: [], drop: false })) {
      if (e.k === 'maddrop') { const s = e.who === 'him' ? 1 : -1; for (const n of [-1, 1]) bit('glove', e.at.x + n * 0.35, e.at.z + s * 0.2, rnd() * 6, n * between(0.8, 1.8), -s * between(0.3, 1.2)); bit(e.who === 'him' ? 'stick0' : 'stick', e.at.x - 0.6, e.at.z, rnd() * 0.6, -1.5, -s * 0.5); }
      tell(e.k, e); if (e.k === 'madend') paid().forEach(d => { if (M.calls.some(c => c.even && c.left > 0 && c.team === d.team)) { M.fouls[d.team]++; M.pims.push({ team: d.team, no: d.man.no, min: 5 }); } else call({ ...d, quiet: true }); }); } if (G.state === 'done') { M.mad = null; M.far.bare = false; }
  }
  // Five minutes for each goalie. Goalies do not sit in the box: one of their men does.
  const paid = () => (M.mad?.men.every(Boolean) ? M.mad.men.filter(m => m.on === 'ice' && !m.leave).map(m => ({ team: m.team, man: m, name: 'Fighting', major: true })) : []);
  /* ---------- you can be dirty too ---------- */
  // at: the blade of your stick, v: how it moves (m/s). A hard swing at a man in your crease; not while the puck is there: that is a poke check. If the referee sees it, two minutes, and one of your men sits them out.
  M.slash = (at, v, sure = false) => {
    const you = M.eye, s = Math.hypot(v.x, v.y ?? 0, v.z); if (!you || !crowded || M.phase !== 'live' || !M.stick.on || M.out[1] || P.shot?.near || P.held || s < SLASH.fast || s > 30 || M.t - (M.slashAt ?? -99) < SLASH.rest || dist(P, at) < SLASH.clear) return false;
    const m = mates(0).filter(m => m !== M.owner && !m.act && dist(m, you) < SLASH.near && dist(m, at) < SLASH.reach && (sure || ((m.x - at.x) * v.x + (m.z - at.z) * v.z) > -0.1 * s)).sort((a, b) => dist(a, at) - dist(b, at))[0]; if (!m) return false;
    const d = dist(m, you) || 1, by = mates(1).filter(o => o !== M.owner && !o.act && !o.off).sort((a, b) => dist(a, you) - dist(b, you))[0]; M.slashAt = M.t; M.slashes++; m.reel = 1.6; m.shoved = M.t; m.vx = (m.x - you.x) / d * 2.2; m.vz = Math.min(-1.2, (m.z - you.z) / d * 2.2); m.go = m.keys = null; if (M.crowd?.m === m) M.crowd = null;
    const seen2 = !!by && !M.delayed && (sure || rnd() < SLASH.seen); M.slashed = { m, t: M.t }; later.push({ k: 'slash', no: m.no, seen: seen2, by: by?.no ?? null, at: { x: m.x, y: 0.6, z: m.z } }); if (seen2) { foul(by, 'Slashing'); M.delayed.you = true; } return true;
  };
  const slip = ({ man: m, name, team, major }) => ({ team, man: m, no: m.no, name, left: major ? MAJOR : MINOR, at: M.t, period: M.period, clock: M.clock, ...(major ? { even: true } : {}) });
  // What a fight that is still going on will cost them: whoever leaves the game now does not get away with it.
  const owed = () => { const F = M.fight; return [...(F ? [F.call, ...(F.on > 0.5 ? [F.a, F.d].map(m => ({ team: m.team, man: m, name: 'Fighting', major: true })) : [])] : []), ...(M.mad?.state === 'fight' && !F && !M.calls.some(c => c.even && c.left > 0) ? paid() : [])]; };
  function call(d) {
    const { man: m, name, team } = d; M.delayed = null; M.fouls[team]++; const c = slip(d); M.calls.push(c); M.pims.push({ team, no: m.no, ...(d.major ? { min: 5 } : {}) }); tell('penalty', { team, no: m.no, name, min: d.major ? 5 : 2, quiet: !!d.quiet, you: !!d.you }); m.off = false; m.act = m.keys = null; if (M.owner === m) free();
    m.leave = 'box'; backIn(); for (const t of [0, 1]) fill(t); return c;
  }
  const dotAt = (team, u, l) => spot(team, u, Math.sign(l || rnd() - 0.5) * DOTS.x), here = () => { const u = up(0, P), s = Math.sign(P.x) || 1; return Math.abs(u) > BLUE_U ? { x: s * DOTS.x, z: MID + Math.sign(u) * DOTS.end } : Math.abs(u) > 3.5 ? { x: s * DOTS.x, z: MID + Math.sign(u) * DOTS.blue } : { x: 0, z: MID }; };
  // where everybody stands for a faceoff
  function lineUp(m) {
    const u = up(m.team, M.at), l = left(m.team, M.at), low = u < -15, side = { C: [-1.02, 0], LW: [-1.3, 5.3], RW: [-1.3, -5.3], LD: [low ? -3.6 : -5.5, 2.6], RD: [low ? -3.6 : -5.5, -2.6], X: [-3.5, 0] }[m.role] ?? [-3, 0], p = { u: u + side[0], l: clamp(l + side[1], -13.4, 13.4) };
    if (low && Math.abs(p.l) < 2.2 && p.u < -23) p.l = 2.2 * Math.sign(p.l || 1); return spot(m.team, Math.max(-23.6, p.u), p.l);
  }
  function drop() {
    for (const m of men) if (m.leave) out(m); M.scrum = M.fight = M.mad = null; M.far.bare = false; if (!M.stick.on) back2('ref'); M.phase = 'live'; M.zone = 0; M.u0 = pu(0); M.u1 = pu(1); /* the puck did not come over a blue line, it was dropped here */ M.undo = M.bump = M.crowd = null; M.entry = [null, null]; const cs = [0, 1].map(t => mates(t).find(m => m.role === 'C') ?? mates(t)[0]), n = [0, 1].map(t => mates(t).length), win = rnd() < 0.5 + 0.06 * (n[0] - n[1]) ? 0 : 1, back = mates(win).filter(m => m !== cs[win]).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 4), to = back.find(m => /D/.test(m.role)) ?? back[0] ?? cs[win];
    M.faces[win]++; Object.assign(P, { x: M.at.x, z: M.at.z, y: PUCK_R, vy: 0 }); send(to, 6.5, cs[win]); M.last = cs[win]; tell('drop', { win }); for (const m of men) { m.think = between(0.2, 0.6); m.mark = null; }
  }

  /* ---------- the puck ---------- */
  function free() { if (M.owner) M.owner.think = 0.3; M.owner = null; P.by = null; P.to = null; }
  function take(m, quick) {
    if (P.shot) settle(false); if (M.delayed?.team === m.team) { M.owner = m; return whistle('Penalty', here()); }
    const was = M.side, C = M.chain; if (C.team !== m.team) M.chain = { team: m.team, list: [m.no] }; else if (C.list.at(-1) !== m.no) C.list = [...C.list.filter(n => n !== m.no), m.no].slice(-4); M.owner = m; P.by = m; P.to = null; P.iced = null; M.side = m.team; M.last = m; m.had = M.t; m.think = quick || trickFor(m)?.once > 1 ? 0.05 : between(0.15, 0.5) * lvs[m.team].hold / 0.7; const at = puckOf(m); m.ease = { x: P.x - at.x, y: P.y - at.y, z: P.z - at.z, k: 1 }; P.vx = P.vy = P.vz = 0; if (was !== m.team) { M.zone = 0; for (const o of men) o.mark = null; }
  }
  const puckOf = m => (m.pose ?? poseOf(m)).puck;
  // A pass, so that it meets him where he will be. He is told; the others may get a stick on it.
  function send(to, speed, from, once = null) {
    let T = 0.3, at = null; for (let i = 0; i < 5; i++) { const lead = once ? once.shot.from : { x: to.x + to.vx * T * 0.9 + Math.sin(to.yaw) * 0.7, z: to.z + to.vz * T * 0.9 + Math.cos(to.yaw) * 0.7 }; at = within(lead, 0.4) ?? lead; T = Math.max(0.12, dist(P, at) / speed); }
    { const w = (rnd() + rnd() - 1) * (0.03 + 0.17 * (1 - wits[from.team])) * (once ? 0.3 : from.sure ?? 1), dx = at.x - P.x, dz = at.z - P.z, q = { x: P.x + dx * Math.cos(w) - dz * Math.sin(w), z: P.z + dz * Math.cos(w) + dx * Math.sin(w) }; at = within(q, 0.4) ?? q; } // not every pass lands on the tape, least of all in U16
    if (once) T = once.left; Object.assign(P, { by: from, to, y: PUCK_R, vx: (at.x - P.x) / T, vz: (at.z - P.z) / T, vy: 0, tried: new Set(), gone: 0, long: T, goal: at }); from.gave = M.t; M.owner = null;
  }
  // You have the puck on your stick and give it away: to the man most in that direction, or just that way when nobody is there. dir: where to, blade: where your stick is.
  const YOU = { team: 1, no: 'you', x: 0, z: 0, vx: 0, vz: 0, sure: 0.5 };
  M.canPlay = (blade = P, reach = PLAY.reach) => M.phase === 'live' && M.stick.on && !M.owner && !P.held && !P.hold && !M.out[1] && !(P.shot?.near && !P.shot.touched) && P.y < 0.35 && P.z > -3 && P.z < GOAL_Z + 1.5 && Math.hypot(P.vx, P.vz) < PLAY.slow && P.by !== YOU && dist(P, blade) < reach;
  // Their net is empty and you have the puck: look at it and you shoot, high over everybody and the whole length of the ice.
  M.canShoot = (blade = P, reach = PLAY.reach) => M.canPlay(blade, reach) && M.out[0] && M.delayed?.team !== 1;
  function yourShot(a) {
    if (P.shot) settle(!!P.shot.touched); if (P.z > GOAL_Z - PUCK_R) P.z = GOAL_Z - PUCK_R; const net = netOf(1), x = clamp(a * 3, -0.5, 0.5) + (rnd() - rnd()) * OWN.miss, d = Math.hypot(x - P.x, net.z - P.z), from = { x: P.x, y: PUCK_R, z: P.z }; Object.assign(YOU, { x: P.x, z: P.z });
    Object.assign(P, { by: YOU, to: null, y: PUCK_R + 0.01, vx: (x - P.x) / d * OWN.speed, vz: (net.z - P.z) / d * OWN.speed, vy: OWN.up, tried: new Set(), iced: mates(1).length < foes(1).length ? null : 1 }); M.lastSave = null; M.last = YOU; M.side = 1; M.plays++; M.chain = { team: 1, list: [] };
    P.shot = { team: 1, no: 'you', near: false, mine: true, type: 'flip', kmh: OWN.speed * 3.6, zone: null, from, target: { x, y: PUCK_R, z: net.z }, on: Math.abs(x) < NET_W / 2, t: 0, how: 'you', touched: null, slide: false, tried: new Set(), again: null, in: true }; later.push({ k: 'myshot', shot: P.shot, at: from }); return true;
  }
  M.play = (dir, blade = P, reach = PLAY.reach) => {
    if (!M.canPlay(blade, reach)) return false; const a0 = Math.atan2(dir.x, dir.z); if (M.canShoot(blade, reach)) { const net = netOf(1), a = wrap(Math.atan2(net.x - P.x, net.z - P.z) - a0); if (Math.abs(a) < OWN.aim) return yourShot(a); } let to = null, least = 1e9; for (const o of mates(1)) { const n = dist(o, P), a = Math.abs(wrap(Math.atan2(o.x - P.x, o.z - P.z) - a0)); if (o.off || o.act || o.bare || n < 2.5 || n > 34 || a > 0.8) continue; const c = a + n * 0.006 + (open(P, o, 1, 0.8) ? 0 : 0.2); if (c < least) { least = c; to = o; } }
    if (P.shot) settle(!!P.shot.touched); Object.assign(YOU, { x: P.x, z: P.z }); P.iced = null; M.lastSave = null; M.side = 1; M.plays++; if (P.z > GOAL_Z - PUCK_R) P.z = GOAL_Z - PUCK_R; if (to) send(to, passes[1] / 3.6, YOU); else { const n = Math.hypot(dir.x, dir.z) || 1; Object.assign(P, { by: YOU, to: null, vx: dir.x / n * 12, vz: dir.z / n * 12, vy: 0, y: PUCK_R, tried: new Set() }); } later.push({ k: 'play', no: to?.no ?? null, at: { x: P.x, y: 0, z: P.z } }); return true;
  };
  // You point at one of them: your nearest defender goes with him and leaves the others.
  M.order = who => { if (M.phase !== 'live' || !who || who.team || who.on !== 'ice' || who.leave || M.out[1]) return false; const by = mates(1).filter(m => !m.off && m !== M.owner).sort((a, b) => dist(a, who) + (/D/.test(a.role) ? 0 : 3) - dist(b, who) - (/D/.test(b.role) ? 0 : 3))[0]; if (!by) return false; M.orders = { who, by, until: M.t + ORDER }; mark(1); later.push({ k: 'order', no: who.no, by: by.no }); return true; };
  const ordered = m => { const O = M.orders; return O && O.by === m && M.t < O.until && O.who.on === 'ice' && !O.who.leave && !m.off && !m.leave ? O.who : null; };
  // One of them comes into your crease and leans on you. Your blocker moves him away; a goal while he does it is no goal, if somebody sees it.
  function crowd(dt) {
    const C = M.crowd, you = M.eye; if (C) { C.t += dt; const { m } = C; if (m.on !== 'ice' || m.off || m.leave || m.act || M.owner === m || !you || M.out[1] || M.side === 1 || C.t > (C.hit ? C.hit + (M.talk === 'crease' ? 0.45 : 1.1) : 4.5)) { M.crowd = null; return; } const n = dist(m, you); if (!C.hit && n < CROWD.near) { C.hit = C.t; M.bump = { t: M.t, m }; if (rnd() < STICK.lost * (1 + 0.5 * heat)) lose(m); tell('bump', { no: m.no, at: { x: m.x, y: 1, z: m.z } }); if (!clean() && rnd() < DIRTY.you * (1 + heat)) lateHit(m, 'you'); } return; }
    if (!crowded || !you || you.z < -1.2 || M.out[1] || M.side !== 0 || pu(0) < 13 || M.t - (M.crowdAt ?? -9) < CROWD.rest || rnd() > CROWD.often * (tac[0].crash ? 2 : 1) * (1 + heat) * (M.talk === 'crease' ? 0.3 : 1) * dt) return; const m = mates(0).filter(m => !/D/.test(m.role) && m !== M.owner && m !== P.to && !m.act && !m.off && dist(m, you) < 10).sort((a, b) => dist(a, you) - dist(b, you))[0]; if (m) { M.crowd = { m, t: 0, hit: 0 }; M.crowdAt = M.t; }
  }
  // hand: your blocker, at: how hard it moves does not matter. Whoever stands right there goes back two metres.
  M.shove = hand => { const you = M.eye, C = M.scrum; if (!you || M.phase !== 'live' && !(C && C.t < SCRUM.long - 1.4) || hand.y < 0.5 || hand.y > 1.9) return false; const m = mates(0).find(m => M.t - (m.shoved ?? -9) > 1.2 && !m.act && dist(m, hand) < (C ? 0.8 : 0.48) && dist(m, you) < (C ? 2.2 : 1.7)); if (!m) return false; if (C) C.yours++; const d = dist(m, you) || 1; m.shoved = M.t; m.vx = (m.x - you.x) / d * 2.8; m.vz = Math.min(-1.5, (m.z - you.z) / d * 2.8); if (M.crowd?.m === m) M.crowd = null; if (!C && M.owner === m && !M.delayed) { free(); m.touchedAt = M.t; Object.assign(P, { vx: m.vx, vz: m.vz, vy: 0, y: PUCK_R }); } M.shoves++; later.push({ k: 'shove', no: m.no, at: { x: m.x, y: 1, z: m.z } }); return true; };
  // Over the boards or along them, away from trouble.
  function clearIt(m) {
    const u = up(m.team, m), short = mates(m.team).length < foes(m.team).length, far = u > 0 ? 25 : short ? 34 : between(16, 27.5), soft = m.team === 0 && u > 0 && !M.out[1] && rnd() < 0.35 /* on your net, so that you have to do something with it */, l = soft ? between(-0.6, 0.6) : Math.sign(left(m.team, m) || rnd() - 0.5) * between(9, 13.5), to = spot(m.team, soft ? NET_U - 0.5 : Math.min(NET_U + 2, u + far), l), v = Math.sqrt(2 * SLOW * dist(P, to)) + (soft ? 0.8 : 2.5), d = dist(P, to) || 1;
    Object.assign(P, { by: m, to: null, vx: (to.x - P.x) / d * v, vz: (to.z - P.z) / d * v, vy: 1.2, iced: u < 0 && !short ? m.team : null, tried: new Set() }); M.owner = null; tell('pass', { at: { x: P.x, y: 0, z: P.z } });
  }
  // The catcher comes down on a loose puck and closes: nobody gets it any more.
  const covers = ({ pocket, shut, reach }) => shut && onPuck(P, Math.hypot(P.vx, P.vz), pocket, reach);
  const SLOW = 1.1;
  const inNet = (team, p) => { const d = up(team, p) - NET_U; return d > 0 && d < 0.95 && Math.abs(p.x) < 0.97 && p.y < NET_H + 0.05; };

  function movePuck(dt, goalie) {
    if (M.owner) {
      const m = M.owner, at = puckOf(m), e = m.ease; if (e) { e.k = Math.max(0, e.k - dt / 0.14); const k = smooth(e.k); P.x = at.x + e.x * k; P.y = at.y + e.y * k; P.z = at.z + e.z * k; if (!e.k) m.ease = null; } else { P.x = at.x; P.y = at.y; P.z = at.z; } { const w = within(P, PUCK_R); if (w) { P.x = w.x; P.z = w.z; } }
      if (goalie && m.team === 0 && P.z > -2.4 && !(m.act && m.act.t > m.act.play.tR - 0.05)) { const s = goalie.now.find(s => s.name === 'stick' && touches(P, s)); if (s) { const a = rnd() * 2 - 1; free(); m.act = null; Object.assign(P, { by: null, vx: a * 4, vz: -2 - rnd() * 2, vy: 0, y: PUCK_R }); m.touchedAt = M.t; tell('touch', { part: 'stick', at: { ...P }, speed: 6 }); M.pokes++; tell('poke', { no: m.no }); } } // the goalie's own stick can poke it away
      return;
    }
    if (P.held) { // in the goalie's catcher
      if (goalie?.open) { P.held = 0; Object.assign(P, { vx: 0, vy: 0, vz: 0 }); return; } if (goalie) Object.assign(P, goalie.pocket); P.held += dt; if (P.held > FREEZE) { P.held = 0; whistle('The goalie has it', here(), 2.2); } return;
    }
    if (goalie && covers(goalie)) { const by = P.shot; P.held = 1e-3; P.to = null; P.iced = null; M.last = null; M.covers++; tell('cover', { at: { x: P.x, y: P.y, z: P.z } }); if (by) { by.touched ??= 'glove'; settle(true); } return; }
    const s = P.shot; if (s) s.t += dt; let rest = dt, before = goalie?.before;
    const ice = () => P.y <= PUCK_R + 1e-3 && Math.abs(P.vy) < 0.4; if (goalie && P.z > -3.5 && P.z < GOAL_Z && !s?.mine) for (let n = 0; n < 5; n++) {
      const mini = { from: { x: P.x, y: P.y, z: P.z }, v: { x: P.vx, y: ice() ? 0 : P.vy, z: P.vz }, slide: ice() }, hit = firstTouch(mini, 0, rest, before, goalie.now); if (!hit) break;
      Object.assign(P, { x: hit.point.x, y: hit.point.y, z: hit.point.z, to: null, iced: null }); if (hit.part === 'glove') { P.held = 1e-3; M.last = null; tell('caught', { at: hit.point }); if (s) { s.touched = 'glove'; settle(true); } return; }
      const hard = Math.hypot(P.vx, P.vy, P.vz); P.vx = hit.v.x; P.vy = hit.v.y; P.vz = hit.v.z; if (hit.part === 'stick' && !s && hard < PLAY.slow + 3) { P.vx *= 0.25; P.vz *= 0.25; P.vy = 0; } /* a slow puck stays on your stick */ if (hit.part === 'stick' && s && s.kmh > 75 && crowded && rnd() < STICK.hard) lose(null, rnd() < BREAK.yours); if (M.t - (P.hitAt ?? -9) > 0.12 || P.hitBy !== hit.part) tell('touch', { part: hit.part, at: hit.point, speed: hard }); P.hitAt = M.t; P.hitBy = hit.part; if (s) { if (hit.part !== 'post') s.touched ??= hit.part; else { s.post = true; s.on &&= !!s.touched; } } rest = Math.max(0, rest - hit.t); before = goalie.now; if ((P.knocks = (P.knocks ?? 0) + 1) > 40) { P.vx = P.vy = P.vz = 0; break; }
    } else P.knocks = 0;
    const a = { x: P.x, y: P.y, z: P.z }, low = ice(); P.x += P.vx * rest; P.z += P.vz * rest; if (low) { P.y = PUCK_R; P.vy = 0; } else { P.y += P.vy * rest - 0.5 * G * rest * rest; P.vy -= G * rest; if (P.y < PUCK_R) { P.y = PUCK_R; P.vy = Math.abs(P.vy) * 0.3; if (P.vy < 0.4) P.vy = 0; } }
    if (low && !P.to) { const v = Math.hypot(P.vx, P.vz), k = v > 0 ? Math.max(0, v - SLOW * rest) / v : 0; P.vx *= k; P.vz *= k; }
    for (const t of [0, 1]) { // over a goal line
      const g = up(t, a) - NET_U, h = up(t, P) - NET_U; if (g < 0 && h >= 0) { const k = -g / (h - g || 1), at = { x: a.x + (P.x - a.x) * k, y: a.y + (P.y - a.y) * k, z: P.z }; if (Math.abs(at.x) < NET_W / 2 && at.y < NET_H ) { if (t === 0 || (P.by === YOU ? M.out[0] : !s || s.in)) return goal(t, at); M.shots[1]++; P.shot = null; tell('stop', { shot: s, at: { ...a } }); P.x = a.x; P.z = a.z; P.vz *= -0.25; P.vx *= 0.4; return; } /* the other goalie has the last word */ if (s && t === s.team) settle(!!s.touched); if (P.iced === t) { P.iced = null; if (M.phase === 'live') { whistle('Icing', dotAt(t, -DOTS.end, left(t, P))); return; } } }
      if (inNet(t, P) && !inNet(t, a) && g >= 0) { if (Math.abs(a.x) >= 0.97) { P.vx *= -0.3; P.x = a.x; } else { P.vz *= -0.3; P.z = a.z; } } else if (inNet(t, P)) { P.vz *= -0.3; P.vx *= 0.3; P.z = a.z; P.x = a.x; if (inNet(t, P)) P.x = Math.sign(P.x || 1) * 1.02; }
    }
    const out = within(P, PUCK_R); if (out) { if (P.y > 2.95) { whistle('Out of play', here()); P.vx = P.vz = 0; Object.assign(P, { x: out.x, z: out.z }); return; } const v = P.vx * out.n.x + P.vz * out.n.z; P.x = out.x; P.z = out.z; if (v < 0) { if (v < -5) tell('boards', { at: { ...P }, speed: -v }); P.vx -= 1.5 * v * out.n.x; P.vz -= 1.5 * v * out.n.z; P.vx *= 0.9; P.vz *= 0.9; P.to = null; } }
    if (s && M.puck.shot === s) flight(s, a, goalie);
  }

  /* ---------- shots ---------- */
  function shoot(m) {
    const { play, flip: f, how } = m.act, o = play.shot, v = f ? { x: -o.v.x, y: o.v.y, z: -o.v.z } : o.v, from = f ? flip(o.from) : o.from, target = f ? flip(o.target) : o.target; m.act.gone = true; if (M.owner !== m && !(P.to === m && how === 'once' && dist(P, from) < 1.2)) return; m.gave = M.t;
    if (M.phase === 'live' && !M.pen && !M.out[1 - m.team] && rnd() < thin * (o.type === 'slap' ? BREAK.slap : how === 'once' ? BREAK.once : BREAK.other) && snap(m, 'shot')) { M.owner = null; M.last = m; Object.assign(P, { ...from, y: PUCK_R, vx: v.x * 0.17, vy: 0, vz: v.z * 0.17, by: null, to: null, iced: null }); return; } /* the puck dribbles on */
    M.owner = null; Object.assign(P, { ...from, vx: v.x, vy: o.slide ? 0 : v.y, vz: v.z, by: m, to: null, iced: null }); M.last = m; const near = m.team === 0, d = Math.hypot(o.from.x, GOAL_Z - o.from.z), a = Math.atan2(Math.abs(o.from.x), GOAL_Z - o.from.z), mouth = Math.abs(target.x) < NET_W / 2 && target.y < NET_H;
    P.shot = { team: m.team, no: m.no, near, type: o.type, kmh: o.kmh, zone: o.zone, from, target, on: mouth, t: 0, how, touched: null, slide: o.slide, tried: new Set([m]), again: m.act.again, star: !!trickFor(m), trick: m.act.trick }; tell('shot', { shot: P.shot });
    if (!near) { const s = P.shot, F = M.far, empty = M.out[0] || F.off; const late = gapSide({ x: o.from.x, z: o.from.z }, F, GOAL_Z).much; s.in = mouth && (empty ? true : rnd() < chance(d, a, how, lvs[m.team].tier) * (1 + 0.6 * late) * (1 + 0.09 * better(m.team)) * (s.star ? STAR.better : 1) * (M.six[m.team] ? PULL.crowd : 1)); if (!s.in && !empty && mouth) { s.stop = Math.max(0.05, (GOAL_Z - 0.85 - o.from.z) / o.v.z); F.save = { t: 0, at: s.stop, p: { x: o.from.x + o.v.x * s.stop, y: Math.max(0.1, o.slide ? PUCK_R : o.from.y + o.v.y * s.stop - 0.5 * G * s.stop ** 2) } }; } else if (!empty) F.save = { t: 0, at: o.time + 0.12, p: { x: o.target.x * 0.6, y: o.target.y } }; }
  }
  // While a shot is on its way: a man in the lane, the other goalie, or nothing.
  function flight(s, a, goalie) {
    if (!s.touched) for (const m of men) {
      if (m.on !== 'ice' || s.tried.has(m)) continue; const { d, k } = offWay(m, a, P); if (d > (s.near && m.team === 1 && M.talk === 'block' ? 0.45 : s.near && m.team === 1 && M.talk === 'back' ? 0.36 : 0.27)) continue; s.tried.add(m); const y = a.y + (P.y - a.y) * k; if (y > 1.55) continue;
      const mine = m.team === s.team && !s.mine && !m.bare, close = Math.abs(up(s.team, m) - NET_U) < 4.5; if (mine && close && rnd() < 0.6) { const to = { x: between(-0.8, 0.8), y: rnd() < 0.5 ? PUCK_R : between(0.2, 1), z: GOAL_Z }, from = s.near ? { x: P.x, y: Math.max(PUCK_R, P.y), z: P.z } : flip(P), o = launch(from, to, s.kmh * 0.7), g = s.near ? 1 : -1; Object.assign(P, { vx: g * o.v.x, vy: o.v.y, vz: g * o.v.z }); s.target = s.near ? to : flip(to); s.from = { x: P.x, y: P.y, z: P.z }; s.type = 'tip'; s.tipped = true; s.again = null; s.on = true; s.slide = o.slide; tell('tip', { at: { ...P } }); return; }
      const v = Math.hypot(P.vx, P.vz), b = Math.atan2(-P.vx, -P.vz) + between(-1.3, 1.3); Object.assign(P, { x: a.x + (P.x - a.x) * k, z: a.z + (P.z - a.z) * k, vx: Math.sin(b) * v * between(0.12, 0.3), vz: Math.cos(b) * v * between(0.12, 0.3), vy: rnd() * 1.5 }); s.on = false; P.shot = null; tell('block', { at: { ...P }, team: s.team, no: m.no }); return;
    }
    if (s.stop && s.t >= s.stop) { // the other goalie has it, or leaves a rebound
      M.shots[s.team]++; P.shot = null; tell('stop', { shot: s, at: { ...P } }); if (rnd() < 0.42 || s.how === 'solo') { P.vx = P.vy = P.vz = 0; P.hold = 0.7; } else { const b = between(-1.2, 1.2), v = between(3, 7); Object.assign(P, { vx: Math.sin(b) * v, vz: Math.cos(b) * v, vy: 0, y: PUCK_R, hold: 0 }); } return;
    }
    if (s.near && s.touched && (P.vz <= 0.2 || s.t > 1.6 || Math.hypot(P.vx, P.vz) < 0.8)) settle(true); else if (s.t > (s.mine ? 7 : 2.5) || s.post && P.vz < 0) settle(false);
  }
  // A shot is over without a goal. saved: the goalie touched it.
  function settle(saved) {
    const s = P.shot; if (!s) return; P.shot = null; if (!s.near) return; const stopped = saved && !!s.touched; if (stopped && s.on) { M.shots[0]++; M.saves++; M.lastSave = { s, t: M.t }; M.good = { s, t: M.t, n: M.good && M.t - M.good.t < 5 ? M.good.n + 1 : 1 }; tell('save', { shot: s, part: s.touched, at: { x: P.x, y: P.y, z: P.z } }); } else if (s.post) tell('post', { shot: s, at: { x: P.x, y: P.y, z: P.z } }); else if (!s.touched) tell('wide', { shot: s });
  }
  function goal(team, at) {
    const s = P.shot; P.shot = null; if (M.phase !== 'live' && M.phase !== 'solo') return; const hit = team === 0 && M.phase === 'live' && !M.out[1] && M.bump && M.t - M.bump.t < CROWD.call ? M.bump : null;
    if (hit && rnd() < CROWD.seen) { M.bump = null; P.vx *= 0.15; P.vz *= 0.1; P.vy = 0; tell('nogoal', { no: hit.m.no }); return whistle('No goal: you were hit', spot(0, DOTS.blue, pick([-1, 1]) * DOTS.x), 2.6); } let shot = s; if (team === 0 && !s && M.lastSave && M.t - M.lastSave.t < 2.5) { M.saves--; M.shots[0]--; shot = M.lastSave.s; tell('unsave'); } M.lastSave = null; if (!team) M.good = null; M.shots[team]++;
    P.vx *= 0.15; P.vz *= 0.1; P.vy = 0; P.inside = true; const by = shot?.team === team ? shot.no : M.last?.team === team ? M.last.no : mates(team)[0]?.no;
    if (M.phase === 'solo') { cur().now.in = true; if (M.pen) { M.score[team]++; M.byPeriod[M.period - 1][team]++; M.goals.push({ team, no: by, assists: [], period: M.period, clock: M.clock, how: 'penalty shot' }); } tell('goal', { team, at, shot, by, near: team === 0, solo: true, pen: !!M.pen }); return; }
    const bare = M.out[1 - team]; if (bare) M[team ? 'theirNets' : 'nets']++; const helped = M.chain.team === team ? M.chain.list.filter(n => n !== by).slice(-2).reverse() : []; M.score[team]++; M.byPeriod[M.period - 1][team]++; const less = boxed(1 - team), adv = allowed(team) > allowed(1 - team); M.goals.push({ team, no: by, assists: helped, period: M.period, clock: M.clock, how: bare ? 'empty net' : adv && less.length ? 'power play' : allowed(team) < allowed(1 - team) ? 'short-handed' : '' });
    M.undo = { bare, call: null, left: 0, why: hit ? 'interference' : M.entry[team] ? 'offside' : null, over: M.entry[team]?.over ?? 0, no: hit ? hit.m.no : M.entry[team]?.no }; if (less.length && allowed(1 - team) < allowed(team)) { M.undo.call = less[0]; M.undo.left = less[0].left; less[0].left = 0; } if (M.delayed?.team === 1 - team) M.delayed = null; tell('goal', { team, at, shot, by, near: team === 0 }); M.phase = 'goal'; M.more = 0; M.wait = 5; M.owner = null; M.hero = team; M.at = { x: 0, z: MID }; for (const t of [0, 1]) { fill(t); if (mates(t).some(m => m.tired > 15)) change(t); }
    if (M.extra) over(team);
  }

  // After a goal against you: ask them to look at it again. Right: no goal. Wrong: a penalty, and no more asking in this game.
  M.canAsk = () => M.phase === 'goal' && M.hero === 0 && !M.review && M.asks > 0 && !!M.undo;
  M.ask = () => { if (!M.canAsk()) return false; M.review = { t: 0 }; M.wait = Math.max(M.wait, REVIEW.look + 2.5); later.push({ k: 'ask' }); return true; };
  function verdict() {
    const U = M.undo; M.review = null; M.undo = null; M.wait = 2.5; if (!U.why) { M.asks = 0; tell('review', { ok: false, why: '' }); const m = pick(mates(1).filter(m => m.slot < 5)) ?? mates(1)[0]; if (m) call({ team: 1, man: m, name: 'Delay of game', t: 0 }); return; }
    M.score[0]--; M.byPeriod[M.period - 1][0]--; M.goals.pop(); M.shots[0]--; if (U.bare) M.nets--; const c = U.call; if (c && U.left > 0) { c.left = U.left; if (c.man.on !== 'box') c.man.leave = 'box'; for (const t of [0, 1]) fill(t); } M.at = spot(0, DOTS.blue, pick([-1, 1]) * DOTS.x); M.hero = null; tell('review', { ok: true, why: U.why, over: U.over, no: U.no });
  }

  /* ---------- what they do ---------- */
  const open = (a, b, team, wide = 0.75) => foes(team).every(o => { const { d, k } = offWay(o, a, b); return k < 0.04 || d > wide; }), nearest = (list, p) => list.reduce((b, m) => (!b || dist(m, p) < dist(b, p) ? m : b), null);
  const netOf = team => spot(team, NET_U, 0);
  function passKeys(m, at) { const yaw = m.yaw, d = clamp(wrap(Math.atan2(at.x - m.x, at.z - m.z) - yaw), -1.6, 1.6), l = Math.max(3, dist(at, m)), to = { x: m.x + Math.sin(yaw + d) * l, z: m.z + Math.cos(yaw + d) * l }, back = Math.sin(d) * -m.s > 0.35, aim = { ax: to.x, az: to.z, ay: 0, bh: back ? 1 : 0, c: back ? -0.045 : 0.045 }, sg = back ? -1 : 1; return { t: 0, list: [{ ...m.h, ...(m.h.w < 0.2 ? { ax: to.x, az: to.z } : {}), t: 0 }, { ...CARRY, ...aim, t: 0.1, a: back ? -0.24 : 0.44, b: 0.74, w: 0.7, tw: 0.35 * sg, cr: 0.55 }, { ...CARRY, ...aim, t: 0.22, a: back ? -0.2 : 0.34, b: 1, w: 1, tw: 0 }, { ...CARRY, ...aim, t: 0.36, a: back ? 0.08 : 0.1, b: 1.14, y: 0.07, w: 0.8, tw: -0.15 * sg }, { ...CARRY, ax: to.x, az: to.z, t: 0.66, a: 0.27, b: 1.01 }] }; }
  function passTo(m, to, once) { m.keys = passKeys(m, once ? (m.team ? flip(once.play.shot.from) : once.play.shot.from) : { x: to.x + to.vx * 0.5, z: to.z + to.vz * 0.5 }); m.go = { t: 0.22, to, once }; }
  function plan(m, type, how, o = {}) {
    const T = how !== 'far' && !M.pen && trickFor(m) && rnd() < STAR.often ? trickFor(m) : null; if (T) { if (T.types && !(how === 'once' && T.id !== 'once')) type = pick(T.types); if (T.moves && how !== 'once' && !o.tR) o = { ...o, moves: T.moves }; }
    const f = m.team === 1, at = { x: f ? -m.x : m.x, z: f ? 2 * MID - m.z : m.z, vx: f ? -m.vx : m.vx, vz: f ? -m.vz : m.vz, yaw: f ? m.yaw + Math.PI : m.yaw, lean: m.lean, pitch: m.pitch, stride: m.stride, phase: m.phase }, seed = Math.floor(rnd() * 2 ** 32), again = rng(seed), hard = (type === 'backhand' ? 0.65 : between(0.8, 1.2) * (type === 'slap' ? 1.12 : 1)) * (T?.hard ?? 1);
    again(); again(); again(); const see = f || !M.eye || M.out[1] ? null : gapSide(at, M.eye, GOAL_Z), room = see && rnd() < see.much * (0.25 + 0.6 * wits[0]) ? zones.filter(z => (see.side < 0) === (z[0] === (gloveLeft ? 'G' : 'B')) && /^[GB]/.test(z)) : []; /* you do not stand on the line: a good shooter sees where there is room */
    const how_ = { at, h: { ...m.h, w: 0, az: GOAL_Z }, s: m.s, level: Math.min(LEVELS.length - 1, levels[m.team] + (T?.sharp ?? 0)), kmh: kmhs[m.team] * hard, gloveLeft: f ? true : gloveLeft, type, zones: T?.zones ?? (m.team ? EVERY : room.length ? room : zones), off: how === 'solo' ? 0.05 : 0.16, ...o }; m.act = { t: 0, flip: f, how, trick: T?.id ?? null, play: planShot({ ...how_, rnd: again }), again: f ? null : { seed, o: how_, from: null } }; // the same seed gives the same shot (tofix.js)
    m.keys = m.go = null; return m.act;
  }
  // Nobody of theirs is nearer to the net than he is, or only far off to the side: a breakaway. He goes, and nobody gets the puck from him.
  const away = m => { const t = m.team, net = netOf(t), d = dist(m, net), u = up(t, m); return !M.out[1 - t] && u > -6 && u < NET_U - 1 && foes(t).every(o => dist(o, net) > d - 0.5 || up(t, o) < u + 3 && offWay(o, m, net).d > 6); };
  // The one with the puck: shoot, pass, or keep it. Each is worth something (brain.js), and the best league sees that clearest.
  function decide(m) {
    const t = m.team, S = trickFor(m), lv = lvs[t], pass = passes[t], wit = wits[t], me = seen(t, m), { u, l } = me, net = netOf(t), d = dist(m, net), W = tac[t], again = M.lastSave && M.t - M.lastSave.t < 2 && t === 0, them = those(t), foe = nearest(foes(t), m), tight = foe ? dist(foe, m) : 9, run = away(m), alone = run && u > 4 && tight > 1.6 && foes(t).every(o => dist(o, net) > d - 0.4), fuzz = () => 1 + (rnd() - 0.5) * (1.1 - 0.75 * wit), Q = { u: pu(t), l: left(t, P) };
    if (M.out[1 - t] && u > PULL.from && u < BLUE_U + 1 && open(P, net, t, 0.7) && rnd() < (u > 0 ? PULL.try : PULL.try / 4)) return plan(m, 'wrist', 'far', { off: PULL.off * (1 + (NET_U - u) / 20), moves: [] }); // at the empty net, from far away: it often goes wide
    if (S && u > BLUE_U + 0.5 && M.t - (M.starAt ?? -999) > STAR.rest) { M.starAt = M.t; tell('gold', { team: t, no: m.no }); }
    let shot = 0; if (u > BLUE_U + 1 && u < NET_U - 1.2 && d > 2.2) {
      const free = open(P, net, t, 0.42), beat = t ? gapSide(flip(m), M.far, GOAL_Z).much : M.eye ? gapSide(m, M.eye, GOAL_Z).much : 0;
      shot = chanceAt(u, l) * (free ? 1 : 0.2) * (again && d < 6 ? 2.4 : 1) * (alone ? 2 : 1) * (1 + (0.25 + 0.5 * wit) * beat) * (d > 12 ? W.far : 1) + (free ? (d < 10 ? 0.014 : 0.002 * W.far) + Math.min(0.03, M.zone / 350) : 0); if (!alone && d > 4) shot *= W.shoot * (M.six[t] ? PULL.rush : 1) * (t === 0 && M.talk === 'back' ? 0.62 : 1); if (S) shot = d > 11 ? shot * S.far + (free && S.far > 1 ? STAR.far : 0) : shot * S.want; shot *= fuzz();
    }
    if (S?.once > 1 && !m.act && M.t - m.had < 0.4 && u > BLUE_U + 1 && d < 15 && d > 3 && open(P, net, t, 0.3)) return plan(m, 'snap', 'once', { moves: [] }); // the star with the one-timer: on his stick and gone
    // to whom? Nobody may be offside, and the puck has to get there.
    const over = mates(t).some(o => o !== m && up(t, o) > BLUE_U - 0.1); let best = null, most = -1; if (!run) for (const o of mates(t)) {
      if (o === m || o.off || o.act || o.bare) continue; const far = dist(o, m), T = Math.min(0.9, far / (pass / 3.6)), at = { u: up(t, o) + way(t) * o.vz * T * 0.7, l: left(t, o) + way(t) * o.vx * T * 0.7 }; if (far < 3.2 || far > (W.long ? 30 : 23) || Q.u < BLUE_U && up(t, o) > BLUE_U - 0.2 || Q.u < BLUE_U && at.u > BLUE_U - 0.4 && over || u > BLUE_U + 0.2 && (at.u < BLUE_U + 0.5 || up(t, o) < BLUE_U + 0.5)) continue;
      const ok = safe(Q, at, pass / 3.6, them, wit); if (ok < 0.32 + 0.3 * wit) continue; const gap = gapAt(at, them, 0.3), n = Math.hypot(NET_U - at.u, at.l), across = at.u > BLUE_U + 2 && n < 12 && Math.abs(at.l - l) > 4 ? 0.35 : 0; // across: the goalie has to move
      const value = worth(at.u, at.l) * (0.6 + 0.4 * smooth(gap / 3.2)) * (1 + across * (0.4 + 0.6 * wit)) * (trickFor(o) && at.u > BLUE_U + 0.6 ? trickFor(o).find : 1) + (n < 13 && n > 3 && across ? chanceAt(at.u, at.l) * lv.once * W.once * 1.4 : 0), aim0 = purpose(me, at, tight, gap, u > BLUE_U && at.u < u && open(o, net, t, 0.5)), aim = aim0 < 0 && u > BLUE_U ? aim0 / W.pass ** 1.5 : aim0 /* in their end some teams pass it round until somebody is free */, lose = worth(-at.u * 0.5 - u * 0.5, 0) * (u < -10 && Math.abs(at.l) < 4 ? 1.6 : 1), w = (ok * (value + aim) - (1 - ok) * lose * 0.6 - (o === m.from && M.t - m.got < 2.5 ? 0.012 : 0)) * W.pass ** 0.35 * fuzz(); if (w > most) { most = w; best = o; }
    }
    // keep it: worth less with somebody on him, more with room ahead
    const way0 = carryWay(me, them, wit, m.way?.w ?? 0), hold = (worth(u, l) * (tight < 1.6 ? 0.42 : tight < 2.8 ? 0.72 : 0.98) + (u < BLUE_U ? 0.011 : 0.004) * clamp(way0.room, -1, 1) + (alone ? 0.1 : 0)) * (W.pass > 1 ? 0.94 : 1);
    if (shot > hold && shot >= most || run && shot && d < (tight < 1.5 ? 10 : 7)) { const many = lv.moves[0] + Math.floor(rnd() * (lv.moves[1] - lv.moves[0] + 1)), dekes = alone && d > 5 && tight > 1.6 ? Math.max(1, Math.min(2, many)) : tight > 2.2 && d > 6 && rnd() < 0.3 ? Math.min(1, many) : 0, moves = Array.from({ length: dekes }, (_, i) => (rnd() < lv.fake ? pick(['fakeshot', 'lookoff']) : ['dangle', 'toedrag'][(i + (rnd() < 0.5 ? 1 : 0)) % 2])); return plan(m, d > 13 ? pick(['slap', 'wrist', 'slap']) : tight < 1.4 ? 'snap' : d < 4.5 ? pick(['snap', 'snap', 'backhand']) : pick(['wrist', 'snap', 'snap']), alone ? 'solo' : '', { moves: moves.filter((x, i) => x !== moves[i - 1]) }); }
    if (run) return; const calm = tight < 2 ? 0 : 0.018 * Math.max(0, 1 - (M.t - (m.had ?? 0)) / 1.6); if (best && most > hold + calm) { // with time and room he keeps it for a moment
      const n = dist(best, net), one = trickFor(best)?.once > 1, once = u > BLUE_U && n < (one ? 16 : 13) && n > 3 && Math.abs(left(t, best) - l) > (one ? 1.2 : 2.5) && rnd() < Math.max(lv.once, trickFor(best)?.id === 'once' ? 0.25 : 0) * W.once * (trickFor(best)?.once ?? 1) && open(best, net, t, one ? 0.3 : 0.45) && !m.act; if (once) { const flight = Math.max(0.3, dist(m, best) / (pass / 3.6 * 1.1)), type = n > 10 ? 'slap' : 'snap', load = SHOTS_BY[type].load * lv.load + 0.12, act = plan(best, type, 'once', { tR: Math.max(load, 0.22 + flight) }); if (act.again) act.again.from = { x: P.x, z: P.z }; return passTo(m, best, act); } return passTo(m, best); }
    const wall = u > 0.5 && u < BLUE_U && them.filter(o => o.u > u - 0.3 && Math.abs(o.l - l) < 5).length > 1; if (tight < 1.5 && u < BLUE_U - 2 && rnd() < (u > 0.5 ? 0.5 : 0.3) * W.dump || wall && tight < 3.5 && rnd() < 0.4 * W.dump) clearIt(m);
  }
  // Where the one with the puck skates: he looks for room and for the net, and does not run into anybody.
  function carryTo(m) {
    const t = m.team, u = up(t, m), l = left(t, m); if (u < -NET_U + 1.5) return spot(t, u > -NET_U ? -20 : -NET_U - 1, Math.abs(l) < 2.6 ? 3 * (Math.sign(l) || 1) : l + Math.sign(l) * 0.5);
    if (m.run = away(m)) { const w = Math.atan2(-l * 0.8, Math.max(3, NET_U - 3 - u)); m.hold = false; m.way = { w, until: M.t }; return spot(t, u + Math.cos(w) * 5, clamp(l + Math.sin(w) * 5, -13, 13)); } // straight at the goalie
    if (!m.way || M.t > m.way.until) { const wait = u < BLUE_U && u > BLUE_U - 7 && mates(t).some(o => o !== m && up(t, o) > BLUE_U - 0.1); m.hold = wait; m.way = { ...carryWay(seen(t, m), those(t), wits[t], m.way && M.t - m.way.until < 0.5 ? m.way.w : 0, wait), until: M.t + 0.16 }; } // wait: one of his own is still over the line
    const w = m.way.w; return spot(t, Math.min(m.hold ? BLUE_U - 1.6 : 99, u + Math.cos(w) * 5), clamp(l + Math.sin(w) * 5, -13, 13));
  }
  function attack(m) { // without the puck, his team has it: round his place in the formation he looks for the spot where he can get it
    const t = m.team, at = formation(m), base = { u: up(t, at), l: left(t, at) }, u = pu(t), wit = wits[t], shot = P.shot?.team === t || M.owner?.act && M.owner.team === t; if (shot && u > BLUE_U && /C|W/.test(m.role) && dist(m, netOf(t)) < 9) return spot(t, 23.4, clamp(left(t, m), -2.2, 2.2) || 1); // a shot: to the net, for the rebound
    if (M.t - (m.shoved ?? -9) < 2.2) return spot(t, 21, (Math.sign(left(t, m)) || 1) * 3.5); if (crowded && t === 0 && M.eye && !M.out[1] && M.crowd?.m !== m && u > BLUE_U && base.u > 22.4 && m.beat % 1 < (tac[0].crash ? 0.9 : 0.5) * (M.talk === 'crease' ? 0.35 : 1) && dist(P, M.eye) > 8) { const n = dist(P, M.eye); return { x: M.eye.x + (P.x - M.eye.x) / n * 2.1, z: Math.min(-1.2, M.eye.z + (P.z - M.eye.z) / n * 2.1) }; } // in your eyes, on the line from the puck; he steps aside when it is shot
    let top = 99; if (u < BLUE_U + 0.4) { const c = M.owner ?? P, v = Math.max(0.5, way(t) * c.vz), T = Math.max(0, BLUE_U - u) / v; top = BLUE_U - 0.8 - Math.min(5, tops[t] * 0.75 * Math.min(T, 1.2)) * (/W/.test(m.role) ? 0.5 : 1); } // over the blue line after the puck, not before it
    if (!m.spot || M.t > m.spot.until || m.spot.side !== t) { const p = getOpen({ u: Math.min(base.u, top), l: base.l }, { u, l: left(t, P) }, those(t), mates(t).filter(o => o !== m && o !== M.owner).map(o => (o.spot?.side === t ? { u: up(t, o) * 0.5 + o.spot.u * 0.5, l: left(t, o) * 0.5 + o.spot.l * 0.5 } : seen(t, o))), passes[t] / 3.6, wit, m.spot, top); m.spot = { u: p.u, l: p.l, side: t, du: p.u - base.u, dl: p.l - base.l, until: M.t + (0.3 + rnd() * 0.15) / (0.35 + 0.65 * wit) }; }
    const line = base.u > BLUE_U + 0.9 ? BLUE_U + 1 : -99; return Object.assign(spot(t, Math.max(line, Math.min(top, base.u + m.spot.du)), base.l + m.spot.dl), { hot: up(t, m) > top + 0.4 || u < BLUE_U && u > -18 && /C|W/.test(m.role) && up(t, m) < Math.min(top - 1, u + (m.role === 'C' ? 1 : 5)) }); /* in front of the puck as fast as they can */
  }
  function formation(m) {
    const t = m.team, u = pu(t), l = left(t, P), side = Math.sign(l) || 1, mine = m.role === 'LW' ? 1 : m.role === 'RW' ? -1 : 0, strong = mine === side, w = Math.sin(M.t * 0.5 + m.beat), v = Math.cos(M.t * 0.37 + m.beat * 2), more = mates(t).length > foes(t).length, W = tac[t]; let a; if (Math.abs(l) > 4) M.side1[t] = side;
    if (u < -BLUE_U) a = { C: [-17 + w, side * 3 + 2 * v], LW: strong ? [-13 + 1.5 * w, 12] : [-4.5 + w, 5.5], RW: strong ? [-13 + 1.5 * w, -12] : [-4.5 + w, -5.5], /* the far one is off already */ LD: [Math.min(u + 1, -20), l > 3 ? 1.5 : 5], RD: [Math.min(u + 1, -20), l < -3 ? -1.5 : -5], X: [-8, 0] }[m.role];
    else if (u < BLUE_U) a = { C: [u + 2.5, clamp(-l * 0.4, -4, 4) + v], LW: [u + (strong ? 7 : 10) + w, 9 + v], RW: [u + (strong ? 7 : 10) + w, -9 + v], LD: [u - 8.5, 4 + v], RD: [u - 8.5, -4 + v], X: [u + 3, -side * 6] }[m.role];
    else if (more) a = POWER[W.pp][m.role]?.(M.side1[t], w, v) ?? [21, -side * 3]; // power play: each team has its own
    else a = { C: [17.5 + 2 * w, side * -1.2 + 2.4 * v], LW: strong ? [u > 20 ? 19.5 : 21.5 + w, 8 + 1.5 * v] : [23.1 - 0.8 * Math.abs(w), 0.7 + 1.2 * v], RW: strong ? [u > 20 ? 19.5 : 21.5 + w, -8 + 1.5 * v] : [23.1 - 0.8 * Math.abs(w), -0.7 + 1.2 * v], LD: [10.6 + w + (l > 6 ? 1.5 : 0), 5 + 1.4 * v], RD: [10.6 + w + (l < -6 ? 1.5 : 0), -5 + 1.4 * v], X: [20, -side * 5] }[m.role];
    if (!more && u > BLUE_U && W.crash && m.role === 'C') a = [22.7, side * 1.6 + 0.5 * v]; if (W.long && u < BLUE_U && !strong && mine) a = [Math.min(BLUE_U - 1.5, Math.max(a[0], u + 13)), a[1]]; // a second man in front; the long pass
    if (mates(t).length < 4 && u > BLUE_U) a = { C: [20 + 2 * w, -side * 4], LD: [14 + 2 * w, 5 * v], RD: [18 + 3 * v, side * 7] }[m.role] ?? a;
    if (u < BLUE_U + 0.4) a = [Math.min(a[0], BLUE_U - 0.9), a[1]]; const point = u > BLUE_U + 0.4 && /D/.test(m.role) && !(mates(t).length < 4) && (M.owner?.team === t || P.to?.team === t || P.shot?.team === t); if (/D/.test(m.role)) { let deep = 99; for (const o of foes(t)) deep = Math.min(deep, up(t, o)); a = [Math.max(Math.min(a[0], deep - 1), Math.min(a[0], u > BLUE_U ? BLUE_U - 5 : -20), point && (m.role === 'LD') === l > 0 ? BLUE_U + 1.4 : point && deep > BLUE_U - 5 ? BLUE_U + 1.1 : -99), a[1]]; } /* with the puck in their end the nearer one holds the blue line; the other one too, unless somebody waits behind him */ return spot(t, a[0], a[1]); // nobody gets behind the defenders
  }
  function mark(t) { // who looks after whom: the most dangerous first
    const mine = mates(t).filter(m => !m.off), them = foes(t).sort((a, b) => dist(a, netOf(1 - t)) - dist(b, netOf(1 - t))), used = new Set(), who = M.side === 1 - t ? M.owner ?? P.to ?? nearest(them, P) : null; for (const m of mine) m.was = m.mark, m.mark = null; const mineTo = t === 1 && mine.find(m => ordered(m)), his = mineTo && ordered(mineTo); if (mineTo) { mineTo.mark = his; used.add(mineTo); }
    const list = who ? [who, ...them.filter(o => o !== who)] : them; for (const o of list) { if (o === his) continue; let best = null, least = 1e9; for (const m of mine) { if (used.has(m)) continue; const v = up(t, o), c = dist(m, o) + (m.was === o ? -2.2 : 0) + (/D/.test(m.role) ? (v > -13 ? 4 : 0) : v < -20 ? 2.5 : 0) + (up(t, m) > v + 1 ? 3 : 0); if (c < least) { least = c; best = m; } } if (best) { best.mark = o; used.add(best); } }
    M.lone[t] = null; if (who && up(1 - t, who) > 2 && up(1 - t, who) < NET_U - 5) { const net = netOf(1 - t), d = dist(who, net), back = mine.filter(m => dist(m, net) < d - 0.2), rush = them.filter(o => o !== who && up(1 - t, o) > up(1 - t, who) - 4); if (back.length === 1 && rush.length && back[0] !== mineTo) M.lone[t] = { m: back[0], from: who, to: rush.sort((a, b) => dist(a, net) - dist(b, net))[0] }; }
  }
  function defend(m) {
    const t = m.team, u = pu(t), l = left(t, P), who = M.owner ?? P.to, net = netOf(1 - t); if (u > 3) { // up the ice: one chases, the others wait
      const W = tac[t], late = M.period === periods && M.clock < 150 && M.score[t] < M.score[1 - t], near0 = nearest(mates(t).filter(o => !/D/.test(o.role) && !o.off), P), go = late ? 2 : u > 14 ? (near0 && dist(near0, P) < 4.5 ? W.chase + 1 : W.chase) : Math.max(1, W.chase) /* the first one is on him: the next one comes for the puck */, hunt = mates(t).filter(o => !/D/.test(o.role) && !o.off).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, go); if (hunt.includes(m) && who) return m !== hunt[0] ? { x: P.x + P.vx * 0.5, z: P.z + (t ? -1 : 1) * -2.2, hot: true } : { x: P.x + P.vx * 0.2, z: P.z + P.vz * 0.2, hot: true }; const short = (mates(t).length < foes(t).length ? -7 : 0) - (late ? 0 : W.sit);
      const a = { C: [u - 8, l * 0.5], LW: [u - 9, l > 0 ? l * 0.8 : 4], RW: [u - 9, l < 0 ? l * 0.8 : -4], LD: [Math.min(BLUE_U - 1, u - 15), 4 + l * 0.25], RD: [Math.min(BLUE_U - 1, u - 15), -4 + l * 0.25], X: [u - 4, 0] }[m.role]; return spot(t, a[0] + short, a[1]); }
    const L = M.lone[t]; if (L?.m === m) { const q = cutOff(seen(1 - t, L.from), seen(1 - t, L.to)); return { ...spot(1 - t, q.u, q.l), hot: true }; } // alone against two: the pass is his, the shooter is the goalie's
    const told = t === 1 && ordered(m); if (told && told !== who) { const d = dist(told, net) || 1; return { x: told.x + told.vx * 0.3 + (net.x - told.x) / d * 0.9 + (P.x - told.x) * 0.06, z: told.z + told.vz * 0.3 + (net.z - told.z) / d * 0.9 + (P.z - told.z) * 0.06, hot: true }; } // you pointed at him
    const o = m.mark; if (!o) return spot(t, Math.max(-22, u - 5), l * 0.25); const has = o === who, d = dist(o, net), v = up(t, o), k = has ? clamp(1.5 / (d || 1), 0, 0.5) : clamp(0.12 + 1.1 / (d || 1), 0, 0.45), s = Math.sign(P.x - o.x) || 1;
    let p = { x: o.x + o.vx * (has ? 0.45 : 0.3) + (net.x - o.x) * k, z: o.z + o.vz * (has ? 0.45 : 0.3) + (net.z - o.z) * k }; if (has) { const n = { x: -(net.z - o.z) / d, z: (net.x - o.x) / d }, w = m.beat % 2 > 1 ? 0.75 : -0.75; p.x += n.x * w; p.z += n.z * w; p.hot = true; } else { const n = dist(o, P), k = clamp(0.13 * (n - 3), 0, 1.7) / (n || 1); p.x += (P.x - o.x) * k; p.z += (P.z - o.z) * k; } // in the way of the pass to him, more so the further away the puck is. The one with the puck: beside the line to the net: he turns him away, the goalie sees the shot
    const back = has ? Math.min(0, way(t) * o.vz) : 0; if (/D/.test(m.role) && v > -10 && up(t, p) > u - 3 + back * 0.5) p = { ...spot(t, Math.max(-20, u - 3.8 + back * 0.55), left(t, p) * 0.8), hot: has && (u < -8 || back < -3) }; else if (!has && v > -12) p = spot(t, Math.max(-14.5, up(t, p) - 2), left(t, p) * 0.8); return p;
  }
  // Seconds until he could reach the loose puck, and where.
  function reachIn(m) { let T = 0; for (let i = 0; i < 4; i++) { const k = Math.max(0.2, 1 - T * 0.12), q = { x: P.x + P.vx * T * k, z: P.z + P.vz * T * k }, w = within(q, 0.5) ?? q; T = Math.max(0.02, dist(m, w) - 0.8) / (tops[m.team] * 0.85); m.meet = w; } return T; }

  // A pass is for him: the first place on its way where he can be in time.
  function meet(m) { let least = 1e9; m.meet = P.goal; for (let i = 0; i <= 14; i++) { const T = i * 0.1, q = { x: P.x + P.vx * T, z: P.z + P.vz * T }; if (within(q, 0.45)) break; const late = Math.max(0, Math.hypot(q.x - m.x - m.vx * T * 0.55, q.z - m.z - m.vz * T * 0.55) - 0.5 - 2.6 * T * T) + T * 0.12; if (late < least) { least = late; m.meet = q; } } }

  /* ---------- skating ---------- */
  function steer(m, to, dt, hot = false) { // after a win the one whose turn it is may come into the crease, right up to you
    const top = tops[m.team] * (M.owner === m ? m.run ? 0.93 : 0.9 : 1), Y = M.party, C2 = M.scrum && pairOf(m) >= 0, F2 = !!fistOf(m), gives = M.stick.by === m && !M.stick.on, goalTo = M.cup?.man === m && !M.cup.given ? to : Y && Y.order[Y.i] === m && Math.abs(m.x - Y.you.x) < 1.6 && m.z < to.z + 0.3 ? to : M.crowd?.m === m || C2 || gives || F2 && m.z < to.z + 0.5 ? to : round(m, to), dx = goalTo.x - m.x, dz = goalTo.z - m.z, d = Math.hypot(dx, dz) || 1e-6, end = dist(goalTo, to) > 0.3 ? 9 : d, most = m.slow ?? top * (hot ? 1 : clamp(0.42 + end / 11, 0.42, 1)), v = Math.min(most, end * 1.9); let wx = dx / d * v, wz = dz / d * v;
    for (const o of men) { if (o === m || o.on !== 'ice') continue; const ex = m.x - o.x, ez = m.z - o.z, e = Math.hypot(ex, ez), room = foeOf(m) === o ? 0.6 : C2 && pairOf(o) >= 0 ? 0.55 : F2 && fistOf(o) ? 0.7 : o.team === m.team ? 1.5 : 1.05; if (e < room && e > 1e-4) { const k = (room - e) * 4.5 / e; wx += ex * k; wz += ez * k; } } if (!foeOf(m)) for (const r of M.refs) { const ex = m.x - r.x, ez = m.z - r.z, e = Math.hypot(ex, ez); if (e < 1.1 && e > 1e-4) { wx += ex / e * (1.1 - e) * 4; wz += ez / e * (1.1 - e) * 4; } }
    for (const o of men) if (o.act && !o.act.gone && o !== m && o.act.t > o.act.play.tR - 0.75 && !m.act) { const from = o.act.flip ? flip(o.act.play.shot.from) : o.act.play.shot.from, target = o.act.flip ? flip(o.act.play.shot.target) : o.act.play.shot.target, { d: e, k } = offWay(m, from, target); if (e < 0.85 && k > 0.05 && k < 0.98 && (o.team === m.team || m.beat % 1 > (M.talk === 'block' && m.team === 1 ? 0.75 : 0.22))) { const nx = -(target.z - from.z), nz = target.x - from.x, n = Math.hypot(nx, nz) || 1, s = Math.sign((m.x - from.x) * nx + (m.z - from.z) * nz) || 1; wx += s * nx / n * (0.95 - e) * 7; wz += s * nz / n * (0.95 - e) * 7; } } // out of the shooting lane; now and then one gets in front of it
    const ax = wx - m.vx, az = wz - m.vz, a = Math.hypot(ax, az), lim = (hot ? 9 : 6.5) * dt, k = a > lim ? lim / a : 1; const ox = m.vx, oz = m.vz; m.vx += ax * k; m.vz += az * k; const sp = Math.hypot(m.vx, m.vz); if (sp > top) { m.vx *= top / sp; m.vz *= top / sp; }
    m.x += m.vx * dt; m.z += m.vz * dt; if ((M.crowd?.m === m || F2) && M.eye) { const n = dist(m, M.eye); if (n < 0.6 && n > 1e-3) { const k = 0.6 / n; m.x = M.eye.x + (m.x - M.eye.x) * k; m.z = M.eye.z + (m.z - M.eye.z) * k; } } /* against you, not through you */ const e = 1 - Math.exp(-dt * 8); m.ax += ((m.vx - ox) / dt - m.ax) * e; m.az += ((m.vz - oz) / dt - m.az) * e; if (m.on !== 'ice') return; const w = within(m, 0.42); if (w) { m.x = w.x; m.z = w.z; const n = m.vx * w.n.x + m.vz * w.n.z; if (n < 0) { m.vx -= n * w.n.x; m.vz -= n * w.n.z; } }
  }
  function turnTo(m, want, dt, quick = 5.5) { const d = wrap(want - m.yaw), w = m.turning ?? 0, go = clamp(d * 7, -quick, quick); m.turning = w + clamp(go - w, -40 * dt, 40 * dt); m.yaw += m.turning * dt; }
  function body(m, dt) { // which way he looks, how he leans and how hard he pushes
    const top = tops[m.team], v = Math.hypot(m.vx, m.vz), face = m.face ?? P, puck = Math.atan2(face.x - m.x, face.z - m.z), run = Math.atan2(m.vx, m.vz), back = Math.abs(wrap(run - puck)), mine = M.owner === m, live = M.phase === 'live';
    const along = smooth((v - 1.2) / 2.2) * (mine ? 1 : back < 1.9 || v > top * 0.75 ? 1 : 0); let want = puck; if (mine && live) { const net = netOf(m.team), n = Math.atan2(net.x - m.x, net.z - m.z); want = up(m.team, m) > 6 ? n : up(m.team, m) > NET_U - 1 ? run : n; }
    turnTo(m, want + wrap(run - want) * along * (mine && up(m.team, m) > 12 ? 0.45 : 0.9), dt); const e = 1 - Math.exp(-dt * 7), c = Math.cos(m.yaw), s = Math.sin(m.yaw);
    m.lean += (clamp((m.ax * -c + m.az * s) / 9.8, -0.4, 0.4) - m.lean) * e; m.pitch += ((bows(m) ? 0.34 : clamp((m.ax * s + m.az * c) / 9.8, -0.25, 0.3)) - m.pitch) * e; const on = m.vx * s + m.vz * c, push = smooth((v - 0.6) / 2.4) * (on > 0 ? 1 : 0.45); m.stride += (push - m.stride) * e; m.phase += dt * (0.75 + 0.12 * Math.min(v, 9)) * (m.stride > 0.05 ? 1 : 0);
  }
  const bows = m => !!M.party && !M.party.done && M.party.t > 0 && M.party.order[M.party.i] === m; /* helmet to helmet: he leans in to you */
  function handsOf(m, dt) {
    if (m.keys) { m.keys.t += dt; const L = m.keys.list; m.h = readKeys(L, m.keys.t); delete m.h.t; if (m.keys.t >= L.at(-1).t) m.keys = null; return; }
    const w = M.t * 5.2 + m.beat, to = { ...CARRY, cr: 0.5 }; if (M.owner === m) { const q = Math.sin(w), side = clamp(q * 2.4, -1, 1); Object.assign(to, { a: 0.3 + 0.15 * q, b: 0.96, c: 0.045 * side, y: 0.04 * (1 - side * side), cr: 0.4 }); }
    else if (M.scrum && pairOf(m) >= 0 && M.scrum.t > 0.5) Object.assign(to, { a: 0.3, b: 0.62, y: 0.42, cr: 0.35, tw: 0.3 });
    else if (boutOf(m)?.over) Object.assign(to, { cr: boutOf(m).won === m ? 0 : 1 }); else if (M.phase === 'face' && m.role === 'C') Object.assign(to, { a: 0.1, b: 0.92, cr: 1, tw: 0 });
    else { const dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz); if (d < 2.4 && P.y < 0.5) { const s = Math.sin(m.yaw), c = Math.cos(m.yaw), b = dx * s + dz * c, a = (-dx * c + dz * s) * m.s, k = 1 - smooth((d - 1.3) / 1.1); to.a += (clamp(a, -0.45, 0.75) - to.a) * k; to.b += (clamp(b, 0.55, 1.35) - to.b) * k; to.cr += 0.2 * k; } }
    const e = 1 - Math.exp(-dt * 16); for (const f in to) if (!/^a[xyz]$/.test(f) || m.h.w < 0.02) m.h[f] = (m.h[f] ?? to[f]) + (to[f] - (m.h[f] ?? to[f])) * (M.owner === m && (f === 'c' || f === 'y') ? 1 - Math.exp(-dt * 40) : e);
  }
  // Without a stick: the wrists, in his own space. They swing as he skates; in a fight one hand holds the other man's jersey and the other one strikes.
  function armsOf(m, dt) {
    if (dt) m.ak = clamp((m.ak ?? 0) + (m.bare && M.cup?.man !== m ? 3.5 : -3.5) * dt, 0, 1); if (!m.ak) { m.wr = null; return null; } const F = boutOf(m), g = !!F && F.on > 0.5, sg = m.s, w = 0.13 * Math.sin(m.phase * 2 * Math.PI) * m.stride; let hold = { x: 0.33, y: 0.94, z: 0.14 + w }, free2 = { x: -0.33, y: 0.94, z: 0.14 - w };
    if (g && !F.over) { const b = F.blow?.by === m ? F.blow.t / BLOW : -1, near = F.on > 1.1; hold = near ? { x: 0.1, y: 1.4, z: 0.5 } : { x: 0.24, y: 1.38, z: 0.34 }; free2 = b < 0 ? { x: -0.24, y: 1.36 + 0.03 * Math.sin(M.t * 7), z: 0.26 } : b < 0.35 ? { x: -0.38, y: 1.36, z: 0.1 } : b < 0.75 ? { x: 0.02, y: 1.58, z: 0.66 } : { x: -0.2, y: 1.4, z: 0.3 }; } else if (g && F.won === m) hold = { x: 0.3, y: 1.0, z: 0.1 };
    const want = sg > 0 ? { L: hold, R: free2 } : { L: { ...free2, x: -free2.x }, R: { ...hold, x: -hold.x } }; if (!m.wr) m.wr = { L: { ...want.L }, R: { ...want.R } }; else if (dt) { const e = 1 - Math.exp(-dt * (g ? 13 : 8)); for (const n of ['L', 'R']) for (const c of ['x', 'y', 'z']) m.wr[n][c] += (want[n][c] - m.wr[n][c]) * e; } return { L: { ...m.wr.L }, R: { ...m.wr.R }, k: smooth(m.ak) };
  }
  const AWAY = { x: 0, z: 60 };
  // Nothing about him may jump when he starts something else: each part follows as fast as a body can. Per second:
  const QUICK = { yaw: 11, lean: 3, pitch: 3, stride: 6 }, HANDS = { a: 10, b: 10, c: 1.5, w: 14, tw: 8, cr: 5 };
  function calm(was, to, most, dt) { const o = { ...to }; if (was) for (const f in most) { const d = f === 'yaw' ? wrap(to[f] - was[f]) : to[f] - was[f]; o[f] = was[f] + clamp(d, -most[f] * dt, most[f] * dt); } return o; }
  // Near the boards, or behind a net, he holds the stick closer: it does not go through them.
  const shut = p => within(p, 0.12) || Math.abs(p.x) < 1.1 && (inNet(0, { ...p, y: 0 }) || inNet(1, { ...p, y: 0 }));
  function short(m, yaw, q, dt) { const s = Math.sin(yaw), c = Math.cos(yaw), at = b => ({ x: m.x - c * m.s * q.a + s * b, z: m.z + s * m.s * q.a + c * b }); let lo = 0.35, hi = q.b; if (!shut(at(hi))) lo = 1.5; else for (let i = 0; i < 5; i++) { const b = (lo + hi) / 2; if (shut(at(b))) hi = b; else lo = b; } m.reach = (m.reach ?? 1.5) + clamp(lo - (m.reach ?? 1.5), -7 * dt, 3 * dt); q.b = Math.min(q.b, m.reach); }
  function poseOf(m, dt = 0) { // what the body needs; the same as samplePlay gives
    if (m.on === 'bench') { m.shown = m.th = null; return idlePose({ s: m.s, home: AWAY }); } const act = m.act && m.act.t <= m.act.play.end ? m.act : null, f = act?.flip, h = act ? { ...m.h, ax: f ? -m.h.ax : m.h.ax, az: f ? 2 * MID - m.h.az : m.h.az } : m.h;
    const k = calm(m.shown?.k, { yaw: m.yaw, lean: m.lean, pitch: m.pitch, stride: m.stride, phase: m.phase }, QUICK, dt), q = calm(m.shown?.h, h, HANDS, dt); if (dt) m.shown = { k, h: { ...q } }; if (!act) short(m, k.yaw, q, dt);
    if (m.on === 'box') return { ...build(m.s, m, { yaw: m.yaw, lean: 0, pitch: 0, stride: 0, phase: 0 }, { ...m.h, cr: 0 }), tall: 1 };
    const o = build(m.s, m, k, q), net = netOf(m.team), B = o.blade, F = fistOf(m), A = armsOf(m, dt), B2 = boutOf(m); if (A) o.arms = A; if (dt) m.tk = clamp((m.tk ?? 0) + (B2?.on && !(B2.over && B2.won !== m) ? 2.5 : -2.5) * dt, 0, 1); if (m.tk > 0) o.tall = Math.max(o.tall ?? 0, 0.8 * smooth(m.tk)); /* he stands up to fight */ if (dt) m.fk = clamp((m.fk ?? 0) + (F && dist(m, F2at(F)) < 1.1 ? 3.2 : -4) * dt, 0, 1); if (m.fk > 0) { o.fist = { k: smooth(m.fk), x: -m.s * 0.24, y: 1.14, z: 0.62 }; o.tall = Math.max(o.tall ?? 0, 0.9 * smooth(m.fk)); } /* he stands up for it */ if (dt) m.rk = clamp((m.rk ?? 0) + (M.rest && m.face && Math.hypot(m.vx, m.vz) < 1.2 ? 1.6 : -2.5) * dt, 0, 1); if (m.rk > 0) o.tall = Math.max(o.tall ?? 0, 0.85 * smooth(m.rk)); if (dt) { const was = m.th == null ? B.th : m.th + clamp(wrap(B.th - m.th), -22 * dt, 22 * dt); m.th = was; if (was !== B.th) Object.assign(B, { th: was, a: q.a + Math.sin(was) * q.c + q.oa, b: q.b - Math.cos(was) * q.c + q.ob }); } if (act) { o.look = { x: f ? -h.lx : h.lx, y: 0.75, z: net.z }; return o; }
    if (M.cup?.man === m && !M.cup.given) { o.arms = { L: { x: 0.24, y: 1.32, z: 0.36 }, R: { x: -0.24, y: 1.32, z: 0.36 } }; o.look = { x: M.cup.you.x, y: 1.5, z: M.cup.you.z }; return o; }
    if (foeOf(m)) { const e = foeOf(m); o.look = { x: e.x, y: 1.55, z: e.z }; return o; } if (M.rest?.team && m.team && m.face === M.rest.you) { o.look = { x: m.face.x, y: 1.45, z: m.face.z }; return o; } if (F && m.fk > 0) { o.look = { x: M.fist.you.x, y: 1.45, z: M.fist.you.z }; return o; } if (M.party && m.face === M.party.you || M.cup && m.face === M.cup.you) { o.look = { x: m.face.x, y: 1.4, z: m.face.z }; return o; } const l = M.owner === m ? smooth((up(m.team, m) - 8) / 6) : 0; o.look = { x: P.x + (net.x - P.x) * l, y: 0.6 + (A ? 0.7 * A.k : 0), z: P.z + (net.z - P.z) * l }; return o;
  }
  function acting(m, dt) { // a planned shot, until the follow-through is over
    const { act } = m, play = act.play; act.t += dt; if (!act.gone && act.t >= play.tR) shoot(m); if (act.t < play.end) { const p = readPath(play, act.t), k = readSkate(play.skate, act.t), q = act.flip ? flip(p) : p, dtt = Math.max(dt, 1e-3); m.vx = (q.x - m.x) / dtt; m.vz = (q.z - m.z) / dtt; m.x = q.x; m.z = q.z; Object.assign(m, k); if (act.flip) m.yaw += Math.PI; m.turning = 0; { const w = within(m, 0.42); if (w) { m.x = w.x; m.z = w.z; } } m.h = readKeys(play.keys, act.t); delete m.h.t; return; }
    m.act = null; m.h.w = 0; const top = tops[m.team], v = Math.hypot(m.vx, m.vz); if (v > top) { m.vx *= top / v; m.vz *= top / v; }
  }

  /* ---------- one moment of play ---------- */
  function live(dt) {
    M.time += dt; if (M.owner) M.side = M.owner.team; const side = M.side; if (side != null && pu(side) > BLUE_U) M.zone += dt; else M.zone = 0; for (const m of men) if (m.on === 'ice') m.tired += dt;
    if (P.hold > 0 && !M.owner) { P.vx = P.vz = 0; if ((P.hold -= dt) <= 0) { P.hold = 0; return whistle('The goalie has it', here()); } }
    // offside: somebody was over the line before the puck
    for (const t of [0, 1]) { const u = pu(t), was = M['u' + t] ?? u; M['u' + t] = u; if (was < BLUE_U && u >= BLUE_U) { const far = M.side === t ? mates(t).filter(o => o !== M.owner && o !== P.by).sort((a, b) => up(t, b) - up(t, a))[0] : null, over = far ? up(t, far) - BLUE_U : 0; M.entry[t] = over > REVIEW.over ? { over, no: far.no } : null; } if (was < BLUE_U && u >= BLUE_U && (M.side === t || P.by?.team === t)) { const m = mates(t).find(o => o !== M.owner && up(t, o) > BLUE_U + 0.9); if (m) { if (P.by === null && !M.owner) continue; return whistle('Offside', spot(t, DOTS.blue, Math.sign(left(t, P) || 1) * DOTS.x)); } } }
    for (const m of men) if (m.act?.how === 'once' && !m.act.gone && P.to !== m && M.owner !== m && !men.some(o => o.go?.to === m)) m.act = null; // the pass never came
    if (!M.owner && !P.held && !P.hold) loose(dt); else if (M.owner) duel(dt);
    if (M.phase !== 'live') return; crowd(dt); stickless(); dirty(dt); if (M.phase !== 'live') return; M.think = (M.think ?? 0) - dt; if (M.think <= 0) { M.think = 0.35; for (const t of [0, 1]) tac[t] = M.period === periods && !M.extra ? mood(base[t], M.score[t] - M.score[1 - t], M.clock) : base[t]; if (M.side != null) mark(1 - M.side); else { mark(0); mark(1); } }
    // a change while the puck is far away
    for (const t of [0, 1]) if (M.side === t && pu(t) > 2 && !mates(t).some(m => m.off) && mates(t).filter(m => m.tired > 38).length >= 3 && !boxed(t).length) { M.line[t] = (M.line[t] + 1) % 3; const go = mates(t).filter(m => m.slot < 5 && m !== M.owner && m !== P.to && dist(m, P) > 7).sort((a, b) => b.tired - a.tired).slice(0, 2); for (const m of go) m.off = true; if (!go.length) M.line[t] = (M.line[t] + 2) % 3; }
    if (M.owner && !M.owner.act && !M.owner.go) { const m = M.owner; if ((m.think -= dt) <= 0) { m.think = between(0.28, 0.6) * (lvs[m.team].hold + 0.3); decide(m); } }
  }
  function loose() { // nobody has it: the first one there takes it
    const v = Math.hypot(P.vx, P.vz), s = P.shot; if (P.to) { const m = P.to, d = dist(m, P); P.gone += 0; const act = m.act?.how === 'once' && !m.act.gone; for (const o of foes(m.team)) if (!o.bare && !P.tried.has(o) && dist(o, P) < CUT.far && P.y < 0.4) { P.tried.add(o); if (rnd() < CUT.stick * (1 + 0.1 * better(o.team))) { M.last = o; if (rnd() < CUT.keep) { tell('cut', { team: o.team, no: o.no, yours: P.by === YOU, at: { x: P.x, y: 0, z: P.z } }); return take(o); } P.to = null; P.vx = P.vx * -0.2 + between(-3, 3); P.vz = P.vz * -0.2 + between(-3, 3); return; } }
      const past = (P.goal.x - P.x) * P.vx + (P.goal.z - P.z) * P.vz < 0; if (!act && (d < 0.75 || d < 1.55 && past)) { m.from = P.by; m.got = M.t; tell('pass', { at: { x: P.x, y: 0, z: P.z }, get: true }); return take(m); } if (past && (!act || dist(P, P.goal) > 1.5)) P.to = null; return; }
    if (s && !s.touched && !(s.mine && P.y < 0.5 && s.t > 0.3)) return; let best = null, least = 1e9; for (const m of men) { if (m.on !== 'ice' || m.off || m.act || M.t - m.touchedAt < 0.5) continue; if (m.bare) { if (!s && dist(m, P) < 0.7 && P.y < 0.3) kick(m); continue; } const d = dist(m, P), f = P.by === m && v > 4 && d < 2 ? 9 : 0; if (d + f < least) { least = d + f; best = m; } }
    if (s?.mine && best && least < 0.6 && P.y < 0.6) { if (!best.team && !s.tried.has(best) && (s.tried.add(best), rnd() < OWN.stop)) take(best); return; } if (s?.mine && Math.hypot(P.vx, P.vz) > 6) return; // your own men let it through
    if (best && least < (v > 12 ? 0.6 : v > 7 ? 0.85 : 1.15) && P.y < 0.6) { best.touchedAt = v > 9 && rnd() < 0.5 ? M.t : best.touchedAt; if (best.touchedAt !== M.t) { const quick = up(best.team, best) > NET_U - 6; take(best, quick); } else { P.vx *= 0.4; P.vz *= 0.4; } return; }
    if (!M.out[1] && P.z > -1.1 && P.z < GOAL_Z && Math.abs(P.x) < 1.3 && v < 0.6) { P.still = (P.still ?? 0) + 1 / 60; if (P.still > (foes(1).some(o => dist(o, P) < 5) ? 1.6 : 4)) { // nobody near: time to pass it on
         P.still = 0; whistle('The goalie has it', here()); } } else P.still = 0;
  }
  // Without a stick he may still use his skates: on to the nearest man who has one, or out of his end.
  function kick(m) { const to = nearest(mates(m.team).filter(o => o !== m && !o.bare && !o.off && dist(o, m) < 14), m) ?? spot(m.team, up(m.team, m) + 8, left(m.team, m) * 1.3), d = dist(to, P) || 1; m.touchedAt = M.t; Object.assign(P, { by: null, to: null, iced: null, vx: (to.x - P.x) / d * 6.5, vz: (to.z - P.z) / d * 6.5, vy: 0, y: PUCK_R }); M.last = m; tell('pass', { at: { x: P.x, y: 0, z: P.z } }); }
  function duel(dt) { // somebody is on him: the puck gets knocked away, or it is a foul
    const m = M.owner; if (m.act && m.act.t > m.act.play.tR - 0.2) return; for (const o of foes(m.team)) { if (o.off || dist(o, m) > 1.35) continue; const hard = (m.act ? 0.5 : 1) * (o.bare ? 0.3 : 1), r = rnd(), k = better(o.team), gone = goneBy(m); if (r < 0.72 * tac[o.team].hit * (1 + 0.12 * k) * dt * hard * (gone ? 0.5 : 1)) { m.act = m.keys = m.go = null; m.touchedAt = M.t; free(); const b = rnd() * 6.28, v = between(2, 5); Object.assign(P, { by: null, vx: Math.sin(b) * v + m.vx * 0.4, vz: Math.cos(b) * v + m.vz * 0.4, vy: 0, y: PUCK_R }); M.last = o; tell('check', { at: { x: m.x, y: 0, z: m.z } }); if (!o.bare && rnd() < BREAK.slash * thin && snap(m, 'slash') && !M.delayed) foul(o, 'Slashing'); return; } if (r > 1 - 0.026 * tac[o.team].foul * (1 - 0.1 * k) * dt * (gone ? FALL.more : 1) && !M.delayed) return gone && rnd() < FALL.shot ? penaltyShot(m, o) : foul(o); }
  }
  const goneBy = m => { const net = netOf(m.team), d = dist(m, net); return up(m.team, m) > 1 && d > 4 && !M.out[1 - m.team] && foes(m.team).every(o => dist(o, net) > d - 0.9); }; // nobody between him and the goalie
  function penaltyShot(m, o) { M.pen = { team: m.team, man: m, now: null }; M.delayed = null; tell('penshot', { team: m.team, no: m.no, by: o.no, name: pick(['Tripping', 'Hooking', 'Slashing', 'Holding']) }); whistle('', spot(m.team, DOTS.end, pick([-1, 1]) * DOTS.x), 2.6); }
  M.fall = team => { const m = mates(team)[0], o = foes(team)[0]; if (M.phase === 'live' && m && o) penaltyShot(m, o); }; // for tests
  function startPen() { const { team, man: m } = M.pen; theirs(false); home(); M.crowd = M.bump = null; M.phase = 'solo'; for (const o of men) if (o.on !== 'box') toBench(o); M.pen.now = { team, t: 0, in: false, wait: 2.4, done: 0, man: m }; alone(team, m); tell('solo', { team, no: m.no, round: 1, pen: true }); }
  function endPen() { const N = M.pen.now, { team } = N; M.pen = null; tell('tried', { team, in: N.in, pen: true }); P.inside = false; P.shot = null; free(); for (const m of men) if (m.on === 'ice') toBench(m); if (N.in && M.extra) return over(team); for (const t of [0, 1]) { fill(t); let i = 0; for (const m of mates(t)) { m.x = RINK.x - 0.8; m.z = (t ? BENCH.us : BENCH.them) + (i++ - 2) * 1.1; } } M.at = N.in ? { x: 0, z: MID } : spot(team, DOTS.end, pick([-1, 1]) * DOTS.x); M.phase = 'pre'; M.t0 = 0; Object.assign(P, { x: M.at.x, z: M.at.z, y: PUCK_R, vx: 0, vy: 0, vz: 0, held: 0, hold: 0 }); }
  function foul(o, name = pick(FOULS)) { M.delayed = { team: o.team, man: o, name, t: 0 }; tell('delayed', { team: o.team, no: o.no }); }
  M.foul = team => { const m = mates(team)[1]; if (m && M.phase === 'live' && !M.delayed) foul(m); };

  /* ---------- after a win ---------- */
  // One after the other they skate up to you, wait for a tap on the helmet or the gloves, and go on to the others. you: where you stand; off: how far in front of you they stop; long: how long each waits.
  // team: 1 your own men; 0 the others, once the series is over: the handshakes. Those of the other bench come from the middle, or you would wait long.
  M.celebrate = (you, off = TAP.off, long = TAP.long, team = 1) => {
    if (M.phase !== 'over' || !M.winner || M.out[1] || (team ? M.party : !M.party?.done || !M.party.team)) return false; const all = men.filter(m => m.team === team && m.on !== 'box'); for (const m of all) { m.act = m.keys = m.go = m.leave = null; m.off = false; if (m.on === 'bench') Object.assign(m, { on: 'ice', x: BENCH.x - 0.7, z: BENCH.us - 2 + m.slot * 0.8, vx: -1, vz: 0, yaw: -Math.PI / 2, no: m.slot > 4 ? SIXTH : m.no }); }
    all.sort((a, b) => dist(a, you) - dist(b, you)); M.party = { team, you, off, long, order: all, i: 0, t: 0, taps: 0, tapped: false, done: false, side: all[0].x > you.x ? 1 : -1 }; return true;
  };
  // You touched him, or helmet touched helmet (how: 'mask'). Returns true when it was his turn.
  M.tap = (how = 'glove') => { const Y = M.party; if (!Y || Y.done || Y.tapped || Y.t < 0.12) return false; Y.tapped = true; Y.taps++; Y.t = Math.max(Y.t, Y.long - 0.45); later.push({ k: 'tap', no: Y.order[Y.i].no, n: Y.taps, how, team: Y.team }); return true; };
  // The cup: your captain skates up to you with it over his head. When you have it he goes back to the others, who stand round you.
  M.present = you => { if (M.phase !== 'over' || !M.winner || M.cup || M.party && !M.party.done) return false; const man = mates(1).sort((a, b) => a.slot - b.slot)[0]; if (!man) return false; M.cup = { you, man, here: false, given: false }; man.bare = true; return true; };
  M.give = () => { const C = M.cup; if (!C || C.given) return false; C.given = true; later.push({ k: 'cup', no: C.man.no }); return true; };
  function cupTo(m) { const C = M.cup, { x, z } = C.you, ours = mates(1).filter(o => o !== C.man), k = ours.indexOf(m), n = ours.length; m.face = C.you; m.slow = 3.2; if (m === C.man && !C.given) { const to = { x, z: z - 1.02 }; m.slow = clamp(dist(m, to) * 1.5, 0.5, 2.4); if (dist(m, to) < 0.16) C.here = true; return to; } if (m === C.man) { m.slow = 1.6; return { x: x + 1.5, z: z - 2.6 }; } m.cheer = C.given; const a = (k + 0.5) / n * 2.2 - 1.1; return { x: x + Math.sin(a) * 3.6, z: z - Math.cos(a) * 3.6 }; }
  const AWAITS = m => { const Y = M.party, k = mates(1).indexOf(m); m.slow = 3.2; m.face = Y.you; return { x: Y.you.x - Y.side * (2.9 + 0.35 * (k % 2)), z: Y.you.z - 2.4 - 1.25 * k }; }; // your men, while the others shake your hand
  function partyTo(m, dt) {
    const Y = M.party, k = Y.order.indexOf(m), n = k - Y.i, z = Y.you.z + Y.off; m.face = Y.you; if (n < 0) { m.slow = 3.4; const j = k - Y.order.length / 2 + 0.5; m.face = null; return { x: Y.you.x - Y.side * (2.6 + 0.5 * Math.abs(j)) , z: z - 2.2 - 1.6 * k }; }
    if (n) { m.slow = 3.2; return { x: Y.you.x + Y.side * (TAP.gap * n + 0.35), z: z - 0.5 * n }; } m.slow = Math.max(1, Math.min(3.6, dist(m, { x: Y.you.x, z }) * 2.2));
    if (dist(m, { x: Y.you.x, z }) < 0.3) { if (!Y.t) later.push({ k: 'here', no: m.no }); Y.t += dt; if (Y.t > Y.long) { Y.t = 0; Y.tapped = false; if (++Y.i >= Y.order.length) { Y.done = true; later.push({ k: 'party', taps: Y.taps, team: Y.team }); } } } return { x: Y.you.x, z };
  }
  // The coach has taken you out: another goalie plays the rest, and it is worked out here. Goals in your net are not yours.
  M.sub = () => {
    const all = minutes * periods, left = M.extra ? 0 : (M.clock / 60 + (periods - M.period) * minutes) / all, base = 0.16 * all ** 0.75 * 1.9 * left, edge = 0.19 * (levels[0] - levels[1]); if (/over/.test(M.phase)) return; if (M.delayed) M.delayed = null; if (P.shot) P.shot = null;
    const add = (team, how) => { const no = rosters[team][Math.floor(rnd() * 3)][pick([0, 0, 1, 1, 2, 2, 3, 4])], period = Math.min(M.period + Math.floor(rnd() * (periods - M.period + 1)), periods), clock = rnd() * (period === M.period ? M.clock : minutes * 60); M.score[team]++; M.shots[team]++; if (!team) M.nets++; while (M.byPeriod.length < period) M.byPeriod.push([0, 0]); M.byPeriod[period - 1][team]++; M.goals.push({ team, no, assists: [], period, clock, how }); };
    for (const t of [0, 1]) for (let n = some(base * Math.exp(t ? -edge : edge), rnd); n > 0; n--) add(t, ''); while (M.byPeriod.length < periods) M.byPeriod.push([0, 0]); let extra = false; if (M.score[0] === M.score[1]) { extra = true; add(rnd() < 0.5 ? 0 : 1, ''); M.goals.at(-1).last = true; }
    M.goals.sort((a, b) => (a.last ? 1 : 0) - (b.last ? 1 : 0) || a.period - b.period || b.clock - a.clock); M.clock = 0; M.period = periods; free(); P.vx = P.vz = 0; M.out[1] = true; M.phase = 'over'; M.winner = M.score[0] > M.score[1] ? 0 : 1; M.how = extra ? 'overtime' : ''; M.wait = 4; later.push({ k: 'over', winner: M.winner, how: M.how, sub: true });
  };

  function targets(dt) { // everybody goes somewhere
    const run = M.phase === 'live', chase = [null, null]; if (run && !M.owner && !P.held && !P.hold) for (const t of [0, 1]) { if (P.to?.team === t) { chase[t] = P.to; meet(P.to); continue; } let least = 1e9; for (const m of mates(t)) { if (m.off || m.act || m.bare && mates(t).some(o => !o.bare && !o.off && !o.act)) continue; const T = reachIn(m); if (T < least) { least = T; chase[t] = m; } } }
    for (const m of men) {
      m.slow = undefined; m.face = null; if (m.on !== 'ice') continue; if (m.go && (m.go.t -= dt) <= 0) { const { to, once } = m.go; m.go = null; if (M.owner === m && run && !away(m)) { /* alone with the goalie by now: he keeps it */ const sp = passes[m.team] / 3.6 * between(0.95, 1.15); if (to.on === 'ice' && !to.off && !(up(m.team, m) > BLUE_U + 0.2 && !once && up(m.team, to) + Math.min(0, way(m.team) * to.vz * 0.5) < BLUE_U + 0.4) /* by now he is on his way out of their end */) { send(to, sp, m, once ? { left: Math.max(0.12, once.play.tR - once.t), shot: { from: once.flip ? flip(once.play.shot.from) : once.play.shot.from } } : null); tell('pass', { at: { x: P.x, y: 0, z: P.z } }); m.touchedAt = M.t; } } }
      if (m.leave) { const to = exit(m); m.slow = tops[m.team] * 0.7; m.go = null; steer(m, to, dt); body(m, dt); handsOf(m, dt); if (dist(m, to) < 0.8) out(m); continue; }
      if (m.act) { acting(m, dt); continue; } let to, hot = false;
      const bump = fistOf(m); if (foeOf(m)) { to = fightTo(m); hot = true; } else if (M.scrum && pairOf(m) >= 0) { to = pileTo(m); hot = true; }
      else if (bump) { to = fistTo(bump, dt); hot = true; }
      else if (M.rest && !m.off) { to = restTo(m); hot = true; }
      else if (M.stick.by === m && !M.stick.on && M.eye) { to = { x: M.eye.x + (Math.sign(m.x - M.eye.x) || 1) * 0.55, z: Math.min(-0.7, M.eye.z - 0.8) }; hot = true; m.slow = Math.max(1.6, Math.min(tops[1], dist(m, M.eye) * 1.8)); }
      else if (m.off) { const z = clamp(m.z, (m.team ? BENCH.us : BENCH.them) - 3, (m.team ? BENCH.us : BENCH.them) + 3); to = { x: RINK.x - 0.5, z }; hot = run; if (m.x > RINK.x - 1.1 && Math.abs(m.z - z) < 1) fresh(m); }
      else if (run) { if (m === M.owner) { to = carryTo(m); hot = up(m.team, m) < 14; } else if (chase[m.team] === m) { const q = m.meet; to = { x: q.x, z: q.z }; hot = true; } else if (M.crowd?.m === m) { const C = M.crowd, s = Math.sign(m.x - M.eye.x) || 1; to = { x: M.eye.x + s * 0.25, z: M.eye.z - (C.hit ? 0.9 : 0.6) }; m.slow = clamp(dist(m, M.eye) * 1.6, 1.1, 5); hot = true; } else if (M.side === m.team || M.side == null && m.team === 0) { to = attack(m); hot = !!to.hot; } else { to = defend(m); hot = !!to.hot || up(m.team, m) > pu(m.team) + 1; } }
      else if (M.cup && m.team === 1) to = cupTo(m); else if (M.party && m.team === M.party.team) to = partyTo(m, dt); else if (M.party && !M.party.team && !M.party.done) to = AWAITS(m); else if (M.party && !m.team && !M.party.team) { to = spot(0, -20 + m.slot * 1.4, -9 + m.slot); m.slow = 3; } else if (M.phase === 'goal') { const h = M.hero === m.team; m.cheer = h; to = h ? spot(m.team, 14 + m.slot % 3, 3 + (m.slot - 2) * 1.2) : spot(m.team, -8 + m.slot, (m.slot - 2) * 2.5); m.slow = 3; m.face = h ? spot(m.team, 15, 3) : null; }
      else if (M.fight) to = watchTo(m); else { to = lineUp(m); m.slow = brisk ? Math.max(3.2, Math.min(tops[m.team], dist(m, to) * 2.1)) : Math.max(3.2, Math.min(tops[m.team] * 0.8, dist(m, to) * 1.6)); hot = brisk; m.face = M.at; }
      if (m.reel > 0) { m.reel -= dt; m.slow = Math.min(m.slow ?? 9, 1.1); } steer(m, to, dt, hot); body(m, dt); if (m.reel > 0) { const k = Math.min(1, dt * 9); m.pitch += (0.6 - m.pitch) * k; m.lean += (0.3 * m.s * Math.sin(m.reel * 5) - m.lean) * k; } if (m.rock > 0) { m.rock = Math.max(0, m.rock - dt * 3); m.pitch += (-0.3 - m.pitch) * Math.min(1, dt * 14) * m.rock; } if (boutOf(m)?.over && boutOf(m).won !== m) m.pitch += (0.5 - m.pitch) * Math.min(1, dt * 7); if (M.scrum && pairOf(m) >= 0 && M.scrum.t > 0.7) m.pitch += (0.2 + 0.09 * Math.sin(M.scrum.t * 4.6 + m.slot) - m.pitch) * Math.min(1, dt * 6); handsOf(m, dt);
    }
  }
  function farGoalie(dt) {
    const G = M.mad; if (G) { const F = M.far, f = flip(G); Object.assign(F, { x: f.x, y: G.y, z: f.z, down: G.down, bare: G.bare, rock: G.hurt, off: false }); for (const n of ['glove', 'blocker']) Object.assign(F[n], flip(G.hands[n])); return; } M.far.rock = 0; keepNet(M.far, flip(P), dt, M.out[0], P.hold);
  }

  /* ---------- the officials ---------- */
  // One referee who follows the play, two linesmen at the blue lines; one of them drops the puck.
  function officials(dt) {
    const near = P.z > MID ? 1 : -1, dropper = 1 + (M.at.z < MID ? 1 : 0); for (const r of M.refs) {
      const sg = r.i === 1 ? 1 : -1; let to, face = P; if (M.phase === 'solo') to = r.i ? { x: r.i === 1 ? -12 : 12, z: MID } : { x: (cur().now?.team ? -1 : 1) * 5.5, z: (cur().now?.team ? 2 * MID - GOAL_Z : GOAL_Z) + (cur().now?.team ? 2 : -2) };
      else if (M.fight) { const F = M.fight, late = F.on > long2() - 0.9, side = F.turn + Math.PI / 2 + (r.i === 1 ? 0 : Math.PI), n = late ? 0.62 : 2.3; to = r.i ? { x: F.x + Math.cos(side) * n, z: F.z + Math.sin(side) * n } : { x: F.x + (F.x > 0 ? -3.6 : 3.6), z: F.z + 1 }; face = F; }
      else if (M.mad && M.mad.state !== 'home' && M.eye && M.mad.z > -14 && r.i !== 0) { const G = M.mad, late = G.state === 'over' && G.t > 0.8, s = r.i === 1 ? -1 : 1; to = { x: G.x + s * (late ? 0.75 : 2.2), z: G.z - (late ? 0.25 : 1.1) }; face = G; }
      else if (M.scrum && r.i !== 0 && M.scrum.t > SCRUM.long - 2.6) { const C = M.scrum, i = Math.min(r.i - 1, C.pairs.length - 1); to = { x: C.x + C.s * i * 1.9 + (C.pairs.length < 2 && r.i > 1 ? 1.3 : 0), z: C.z - i * 0.7 - (C.pairs.length < 2 && r.i > 1 ? 0.6 : 0.95) }; face = { x: C.x, z: C.z }; }
      else if ((/pre|face/.test(M.phase) || brisk && M.phase === 'dead' && !M.scrum) && r.i === dropper) { to = { x: M.at.x + (M.at.x > 0 ? -1 : 1) * 1.05, z: M.at.z }; face = M.at; }
      else if (r.i) to = { x: -sg * 13.7, z: MID + sg * (Math.abs(up(0, P)) > BLUE_U && Math.sign(up(0, P)) === sg ? BLUE_U : BLUE_U - 2) }; else { const u = Math.abs(up(0, P)); to = u > BLUE_U ? { x: (P.x > 0 ? -1 : 1) * 9.5, z: MID + near * (u > 15 ? 22.5 : 18) } : { x: (P.x > 0 ? -1 : 1) * 11, z: P.z + near * 3 }; }
      if (r.i && M.phase === 'live' && dist(r, P) < 2.2) to.z += sg * 2; const dx = to.x - r.x, dz = to.z - r.z, d = Math.hypot(dx, dz), v = brisk && M.phase !== 'live' ? Math.min(Math.max(...tops) * 1.25, d * 2.6) : Math.min(Math.max(...tops) * 0.9, d * 1.7), k = Math.min(1, (brisk ? 9 : 6) * dt / (Math.hypot((d ? dx / d * v : 0) - r.vx, (d ? dz / d * v : 0) - r.vz) || 1)), ox = r.vx, oz = r.vz; r.vx += ((d ? dx / d * v : 0) - r.vx) * k; r.vz += ((d ? dz / d * v : 0) - r.vz) * k; r.x += r.vx * dt; r.z += r.vz * dt; const w = within(r, 0.42); if (w) { r.x = w.x; r.z = w.z; }
      const sp = Math.hypot(r.vx, r.vz), e = 1 - Math.exp(-dt * 7); turnTo(r, Math.atan2(face.x - r.x, face.z - r.z) + wrap(Math.atan2(r.vx, r.vz) - Math.atan2(face.x - r.x, face.z - r.z)) * smooth((sp - 1.8) / 2), dt, 4.5); const c = Math.cos(r.yaw), s = Math.sin(r.yaw), ax = (r.vx - ox) / Math.max(dt, 1e-3), az = (r.vz - oz) / Math.max(dt, 1e-3);
      r.lean += (clamp((ax * -c + az * s) / 9.8, -0.3, 0.3) - r.lean) * e; r.pitch += (clamp((ax * s + az * c) / 9.8, -0.2, 0.2) - r.pitch) * e; r.stride += (smooth((sp - 0.6) / 2.4) - r.stride) * e; r.phase += dt * (0.75 + 0.12 * sp) * (r.stride > 0.05 ? 1 : 0);
      const arm = r.i === 0 && M.delayed || M.phase === 'dead' && (r.i === 0 || M.why === 'Offside' || M.why === 'Icing') || M.phase === 'goal' && r.i === 0 && M.wait > 3 ? 1 : 0, drop = M.phase === 'face' && r.i === dropper ? 1 : 0; r.arm += (arm - r.arm) * e; r.drop += (drop - r.drop) * e;
    }
  }

  /* ---------- the shootout ---------- */
  function startShootout() { M.phase = 'solo'; M.so = { list: from?.so?.map(l => [...l]) ?? [[], []], turn: 0, now: null }; for (const m of men) toBench(m); M.delayed = null; M.calls = []; theirs(false); home(); M.period = shootout ? 1 : M.period; tell('shootout'); nextSolo(); }
  function nextSolo() {
    const so = M.so, [a, b] = so.list, n = [a, b].map(x => x.filter(Boolean).length), left = t => Math.max(0, ROUNDS - so.list[t].length), done = a.length < ROUNDS || b.length < ROUNDS ? n[0] > n[1] + left(1) || n[1] > n[0] + left(0) : a.length === b.length && n[0] !== n[1];
    if (done) { const w = n[0] > n[1] ? 0 : 1; M.score[w]++; so.now = null; return over(w, true); } const team = a.length <= b.length ? 0 : 1, round = so.list[team].length; so.now = { team, t: 0, in: false, wait: 2.4, done: 0 };
    for (const m of men) if (m.on === 'ice') toBench(m); const m = men.find(m => m.team === team && m.slot === round % 5); so.now.man = m; m.no = rosters[team][Math.floor(round / 5) % 3][m.slot]; alone(team, m); tell('solo', { team, no: m.no, round: round + 1 });
  }
  function alone(team, m) { // he stands in the middle with the puck, nobody else is on the ice
    const p = spot(team, -3.4, 0); Object.assign(m, { on: 'ice', x: p.x, z: p.z, vx: 0, vz: 0, yaw: team ? Math.PI : 0, lean: 0, pitch: 0, stride: 0, h: { ...CARRY }, act: null, keys: null }); free(); Object.assign(P, { ...spot(team, -2.42, 0), y: PUCK_R, vx: 0, vy: 0, vz: 0, shot: null, held: 0, hold: 0, inside: false }); { const q = puckOf(Object.assign(m, { pose: null })); P.x = q.x; P.z = q.z; }
  }
  function solo(dt) {
    const so = cur(), N = so?.now; if (!N) return; const m = N.man; if (N.wait > 0) { if ((N.wait -= dt) <= 0) { tell('whistle', { why: '' }); M.owner = m; P.by = m; const lv = lvs[m.team], many = lv.tier + (rnd() < 0.5 ? 1 : 0), dekes = Array.from({ length: Math.max(1, many) }, (_, i) => ['dangle', 'toedrag', 'dangle'][(i + (rnd() < 0.5 ? 1 : 0)) % 2]).filter((x, i, l) => x !== l[i - 1]); plan(m, pick(['wrist', 'snap', 'snap', 'backhand']), 'solo', { moves: rnd() < lv.fake ? [...dekes.slice(0, 1), 'fakeshot'] : dekes, solo: { x: 0, z: m.team ? 2 * MID - m.z : m.z } }); } m.face = netOf(m.team); return; }
    N.t += dt; if (m.act) acting(m, dt); else { steer(m, spot(m.team, 16, 7), dt); body(m, dt); handsOf(m, dt); } const gone = m.act?.gone || !m.act, still = !P.shot; if (gone && (N.in || still || N.t > 12)) N.done += dt; if (N.done > (N.in ? 2.2 : 1.5)) { if (M.pen) return endPen(); so.list[N.team].push(N.in); P.inside = false; tell('tried', { team: N.team, in: N.in }); nextSolo(); }
  }

  /* ---------- the course of the game ---------- */
  function over(winner, so = false) { M.phase = 'over'; M.winner = winner; M.how = so ? 'shootout' : M.extra ? 'overtime' : ''; M.wait = 4; tell('over', { winner, how: M.how }); }
  function nextPeriod() {
    M.grudge = M.fight = M.mad = M.slashed = null; M.far.bare = false; M.bits = []; M.orders = M.crowd = M.bump = M.review = M.undo = M.pen = M.fist = M.rest = null; M.more = 0; M.entry = [null, null];
    for (const m of men) if (m.leave) out(m); theirs(false); home();
    M.period++; M.byPeriod.push([0, 0]); M.extra = M.period > periods; M.clock = M.extra ? EXTRA : minutes * 60; M.at = { x: 0, z: MID }; M.phase = 'pre'; M.wait = 0; M.t0 = 0; Object.assign(P, { x: 0, z: MID, y: PUCK_R, vx: 0, vy: 0, vz: 0, inside: false, shot: null, held: 0, hold: 0 }); free(); for (const t of [0, 1]) { fill(t); M.line[t] = (M.period - 1) % 3; for (const m of men) if (m.team === t && m.on !== 'box') fresh(m); } tell('period', { period: M.period, extra: M.extra });
  }
  // What is needed to go on later, as plain values; null while the puck is in play or when the game is over. A goal counts at once.
  M.save = () => {
    if (/live|over/.test(M.phase) || M.pen || M.review) return null; const N = M.so?.now, so = M.so && M.so.list.map((l, t) => (N?.team === t && N.in ? [...l, true] : [...l])), { minutes, periods, period, clock, t, score, shots, saves, byPeriod, goals, fouls, line, faces, nets, theirNets, pims, side1, at, extra, toSo, asks, talk, rests, calm, rough } = M, due = owed();
    return JSON.parse(JSON.stringify({ v: 1, phase: M.phase === 'solo' || M.phase === 'break' ? M.phase : 'pre', minutes, periods, period, clock, t, score, shots, saves, byPeriod, goals, fouls: fouls.map((n, t) => n + due.filter(d => d.team === t).length), line, faces, nets, theirNets, pims: [...pims, ...due.map(d => ({ team: d.team, no: d.man.no, ...(d.major ? { min: 5 } : {}) }))], side1, at, extra, asks, talk, rests, calm, rough, toSo: !!toSo, so, nos: men.map(m => m.no), calls: [...M.calls.filter(c => c.left > 0), ...due.map(slip)].map(({ man: m, ...c }) => ({ ...c, slot: m.slot })) }));
  };
  function goOn() {
    const { phase, nos, calls, so, v, ...o } = JSON.parse(JSON.stringify(from)); Object.assign(M, o); calmly(); M.tell(o.talk); men.forEach((m, i) => { m.no = nos[i]; }); M.calls = calls.map(({ slot, ...c }) => ({ ...c, man: men.find(m => m.team === c.team && m.slot === slot) })); for (const c of M.calls) if (c.even || boxed(c.team).includes(c)) { c.man.leave = 'box'; out(c.man); }
    for (const t of [0, 1]) fill(t); for (const m of men) if (m.leave) out(m); if (phase === 'pre') { M.phase = 'pre'; M.t0 = 0; Object.assign(P, { x: M.at.x, z: M.at.z }); } else { M.phase = 'break'; M.wait = 3; if (so) M.toSo = true; }
  }
  M.go = () => { if (M.phase === 'break') M.wait = 0; }; // no longer waiting for the next period
  M.step = (dt, goalie = null) => {
    const eye = goalie?.now.find(s => s.name === 'mask') ?? goalie?.now.find(s => s.name === 'body'); M.eye = eye ? { x: eye.c.x, z: eye.c.z } : null; events = later; later = []; M.t += dt; if (M.phase === 'break') { if (M.period && !M.toSo) for (const m of men) if (m.on === 'ice' && !m.leave) { m.leave = 'bench'; m.act = m.keys = m.go = null; } /* off to the dressing rooms */ if ((M.wait -= dt) <= 0) shootout || M.toSo ? startShootout() : nextPeriod(); }
    scrums(dt); fighting(dt); maddening(dt); bits(dt); fisting(dt); resting(dt); lying(dt); if (/live|dead|pre|face/.test(M.phase)) walk(dt); // also after a whistle: nobody waits on the bench for the next faceoff
    if (M.phase === 'live') {
      M.clock -= dt; served(dt);
      const soon = M.delayed?.team === 1 && M.delayed.t > 0.5 && !M.extra && pu(0) > -12, end = losing() && pu(0) > -6; if (!M.out[0] && M.side === 0 && (end || soon)) { theirs(true); M.early[0] = !end; fill(0); tell('sixth', { team: 0, early: !end }); } if (M.delayed && (M.delayed.t += dt) > (M.out[1 - M.delayed.team] ? 16 : 9)) whistle('Penalty', here());
      if (M.clock <= 0) { M.clock = 0; if (M.phase === 'live') { if (P.shot) settle(false); M.delayed = null; free(); P.vx = P.vz = 0; P.held = 0; tell('horn'); const tie = M.score[0] === M.score[1]; if (M.period < periods || tie && !M.extra) { M.phase = 'break'; M.wait = 15; } else if (tie) { M.phase = 'break'; M.wait = 6; M.toSo = true; } else over(M.score[0] > M.score[1] ? 0 : 1); } }
      else live(dt);
    }
    if (M.phase === 'break' && M.toSo && M.wait < 1) { M.toSo = false; M.pen = null; startShootout(); }
    if (M.phase === 'dead' && !M.rested && M.wait < 1.2) { M.rested = true; theirRest(); } if (M.phase === 'dead' && (M.wait -= dt) <= 0) { if (M.pen) startPen(); else { M.phase = 'pre'; M.t0 = 0; } } if (M.phase === 'goal' && M.review && (M.review.t += dt) > REVIEW.look) verdict(); if (M.phase === 'goal' && (M.wait -= dt) <= 0) { M.phase = 'pre'; M.t0 = 0; const less = M.score[1] - M.score[0]; if (less < 1 || less > PULL.most || M.early[0]) theirs(false); home(); for (const t of [0, 1]) fill(t); }
    if (M.phase === 'pre') { M.t0 += dt; const linesman = M.refs[1 + (M.at.z < MID ? 1 : 0)]; if (M.t0 > 0.3) { P.show = false; Object.assign(P, { x: M.at.x, z: M.at.z, y: PUCK_R, vx: 0, vy: 0, vz: 0, inside: false }); } if (M.t0 > (brisk ? 0.5 : 1) && dist(linesman, M.at) < 1.5 && (men.every(m => m.on !== 'ice' || !m.leave && !m.off && dist(m, lineUp(m)) < (brisk ? 0.8 : 0.45)) || M.t0 > (brisk ? 7 : 11))) { M.phase = 'face'; M.wait = brisk ? between(0.6, 0.9) : between(0.9, 1.6); tell('face', { at: M.at }); } }
    else if (M.phase === 'face') { P.show = true; const k = M.wait; P.x = M.at.x; P.z = M.at.z; P.y = k > 0.25 ? 0.95 : Math.max(PUCK_R, 0.95 - 0.5 * G * ((0.25 - k) * 1.6) ** 2); if ((M.wait -= dt) <= -0.05) drop(); }
    if (M.phase === 'solo') solo(dt); else targets(dt); if (later.length && M.phase === 'over') { events.push(...later); later = []; } for (const m of men) if (m.on === 'box') { m.face = P; m.vx = m.vz = 0; turnTo(m, Math.PI / 2, dt); handsOf(m, dt); m.stride = 0; }
    farGoalie(dt); officials(dt); for (const m of men) m.pose = poseOf(m, dt); if (!/pre|face|break/.test(M.phase) && !P.inside) movePuck(dt, M.out[1] ? BARE : goalie); return events;
  };
  if (shootout) M.wait = 1.5; fill(0); fill(1); if (from) goOn(); for (const m of men) m.pose = poseOf(m); return M;
}
