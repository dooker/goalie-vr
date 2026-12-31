// Goals to fix: the goals you let in are kept, and come back exactly as they were until you have stopped each one twice. Pure; main.js saves the list.
// Only how a shot was planned is kept, with the seed of its chance: planned again it is the same shot. One out of a game (match.js) comes back with the
// shooter and, for a one-timer, the man who passed; the others on the ice are left out.
import { LEVELS, SHOTS_BY, clamp, idlePose, planShot, samplePlay, skate } from './play.js';
import { DRILLS, PLACES, RINK, ZONE_NAMES, launch } from './logic.js';
import { planScene } from './team.js';
import { rng } from './dice.js';
export const TOFIX = 'goalie-trainer-tofix', MOST = 30, STOPS = 2, ROUND = 10, LAPS = 3, LEAD = 1.2; // goals kept, stops for each, goals in a round and how often each comes; seconds he skates in before a shot out of a game begins
export const dice = seed => { const r = rng(seed >>> 0); r(); r(); r(); return r; }, newSeed = (rnd = Math.random) => Math.floor(rnd() * 2 ** 32);
const zonesOk = l => Array.isArray(l) && l.length > 0 && l.every(z => ZONE_NAMES[z]), num = Number.isFinite, idx = l => Array.isArray(l) && l.length > 0 && l.every(i => Number.isInteger(i) && i >= 0 && i < 20);
function good(e) {
  if (!e || !num(e.seed) || !num(e.id) || !num(e.stops) || !num(e.kmh) || typeof e.type !== 'string') return false; const o = e.o;
  if (e.kind === 'drill') return DRILLS.some(d => d.id === e.drill) && idx(o?.group) && !!LEVELS[o.level] && [o.kmh, o.pass, o.rate].every(num) && zonesOk(e.zones);
  return e.kind === 'game' && !!SHOTS_BY[o?.type] && !!LEVELS[o.level] && zonesOk(o.zones) && (o.moves === undefined || Array.isArray(o.moves)) && !!o.at && ['x', 'z', 'vx', 'vz', 'yaw'].every(k => num(o.at[k])) && !!o.h && num(o.kmh);
}
export const cleanFix = o => ({ list: (Array.isArray(o?.list) ? o.list : []).filter(good).slice(0, MOST), done: Number.isInteger(o?.done) && o.done > 0 ? o.done : 0 });
// The newest first. The same goal is never there twice.
export const addFix = (F, e) => (good(e) && !F.list.some(o => o.id === e.id) ? { ...F, list: [e, ...F.list].slice(0, MOST) } : F);
// Two decimals would move the puck; three decimals of a metre do not.
export const plain = o => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v)));

// A shot out of a game begins with the wind-up: he gets a run-in, or it would come out of nowhere.
function runIn(play, L) {
  const [a] = play.path, x = a.x - a.vx * L, z = a.z - a.vz * L, far = Math.abs(x) > RINK.x - 1 || z < RINK.far + 1, vx = far ? 0 : a.vx, vz = far ? 0 : a.vz, [k] = play.keys;
  const p = { ...play, tR: play.tR + L, busy: play.busy + L, end: play.end + L, path: [{ t: 0, x: a.x - vx * L, z: a.z - vz * L, vx, vz }, ...play.path.map(q => ({ ...q, t: q.t + L }))], jinks: play.jinks.map(j => ({ ...j, t: j.t + L })), keys: [{ ...k, t: 0 }, ...play.keys.map(q => ({ ...q, t: q.t + L }))] };
  p.skate = skate(p); const { shot: s } = play, from = samplePlay(p, p.tR).puck; p.shot = { ...s, from, ...launch(from, s.target, s.kmh) }; return p;
}
// The whole play of a goal: { P: as planScene gives it, men: who stands on the ice (null: the drill's own), group }.
export function sceneOf(e) {
  const o = e.o; if (e.kind === 'drill') { const drill = { ...DRILLS.find(d => d.id === e.drill), zones: e.zones }; return { P: planScene({ ...o, drill, rnd: dice(e.seed) }), men: null, drill, group: o.group }; }
  const one = planShot({ ...o, rnd: dice(e.seed) }), lead = o.solo ? 0 : LEAD, play = lead ? runIn(one, lead) : one, home = { x: play.path[0].x, z: play.path[0].z }, men = [{ s: o.s, defend: false, front: false, home }], from = e.from, passes = []; let puck = t => samplePlay(play, t).puck;
  if (from) { // a one-timer: the puck comes from the other one's blade
    const s = from.x > play.shot.from.x ? 1 : -1, p = { x: from.x, z: Math.min(from.z, -1.9) }; for (let i = 0; i < 3; i++) { const q = idlePose({ s, home: p }).puck; p.x += from.x - q.x; p.z += from.z - q.z; } men.push({ s, defend: false, front: false, home: p });
    const t1 = play.tR, t0 = Math.max(0.3, t1 - Math.max(0.3, Math.hypot(from.x - play.shot.from.x, from.z - play.shot.from.z) / 17)), a = { x: from.x, y: play.shot.from.y, z: from.z }, b = play.shot.from; passes.push({ t0, t1, from: a, to: b });
    puck = t => { const k = clamp((t - t0) / (t1 - t0), 0, 1); return { x: a.x + (b.x - a.x) * k, y: a.y, z: a.z + (b.z - a.z) * k }; };
  }
  return { P: { rate: 1, men: { 0: play }, shooter: 0, tR: play.tR, end: play.end, shot: play.shot, passes, puck }, men, drill: null, group: [0] };
}
export const placeName = e => { const s = PLACES.find(p => p[0] === e.place)?.[1] ?? ZONE_NAMES[e.zone] ?? 'Goal'; const t = s.replace(/^(glove|blocker) (low|high)$/i, '$2 $1').toLowerCase(); return t[0].toUpperCase() + t.slice(1); };
export const fixText = e => `${e.type} ${Math.round(e.kmh)} km/h, ${e.kind === 'game' ? (e.vs ? `game against ${e.vs}` : 'a game') : DRILLS.find(d => d.id === e.drill).name}`;
// One round: the goals one after the other, those you have not stopped often enough again and again. next() gives the goal, or null when it is over.
export function makeFix(list) {
  const queue = list.slice(0, ROUND).map(e => ({ e, stops: e.stops, shots: 0, saved: 0 })), left = () => queue.filter(q => q.stops < STOPS && q.shots < LAPS); let now = null;
  return {
    id: 'fix', title: 'Goals to fix', queue, get now() { return now; }, over: () => !left().length, line() { return `${this.fixed()} of ${queue.length} fixed`; }, hint: () => { const n = left().length; return n ? `${n} ${n === 1 ? 'goal' : 'goals'} to go, stop each one twice` : 'That was the last one'; }, skip() { now.shots = LAPS; }, fixed: () => queue.filter(q => q.stops >= STOPS).length,
    next() { const l = left(); if (!l.length) return null; const least = Math.min(...l.map(q => q.shots)); now = l.find(q => q.shots === least); return now.e; },
    shot({ saved }) { now.shots++; if (saved) { now.stops++; now.saved++; } const n = STOPS - now.stops; return !saved ? 'Not yet. It comes back' : n > 0 ? 'Stopped. Once more later' : 'Fixed!'; },
    // the list with what was stopped in this round
    after(F) { const by = new Map(queue.map(q => [q.e.id, q.stops])), list = F.list.map(e => (by.has(e.id) ? { ...e, stops: by.get(e.id) } : e)), rest = list.filter(e => e.stops < STOPS); return { list: rest, done: F.done + list.length - rest.length }; },
  };
}
