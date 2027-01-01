// 0.37: overtime penalties, breakaways, fist bumps, short stops, and what stays when a career is over.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeMatch, up, spot, NET_U, FIST } from '../src/match.js';
import { rng } from '../src/dice.js';
import { cleanFame, lifeOf } from '../src/fame.js';
import { trophiesOf } from '../src/trophies.js';
import { newCareer, cleanPlan } from '../src/career.js';
import { rivalOf } from '../src/rivals.js';
import { takersOf } from '../src/news.js';
import { table } from '../src/season.js';
import { FRESH, isFresh } from '../src/fresh.js';
import { smoothWord } from '../src/picture.js';

const DT = 1 / 60, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), on = (M, t) => M.men.filter(m => m.team === t && m.on === 'ice' && !m.leave).length, q = { x: 0, y: 0, z: 0, w: 1 };
const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.3 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q }], goalie = { before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open: false };
const until = (M, f, s = 60) => { for (let i = 0; i < s * 60; i++) { M.step(DT, goalie); if (f()) return true; } return false; };

test('three against three: a penalty is a man more, and when it is over it is four against four until the whistle', () => {
  let calm = 0; for (const team of [0, 1]) for (const seed of [3, 8]) {
    const M = makeMatch({ minutes: 5, threes: true, periods: 1, rnd: rng(seed) }); assert.ok(until(M, () => M.phase === 'live' && M.time > 1)); M.foul(team); assert.ok(until(M, () => M.calls.length && M.phase === 'live')); assert.deepEqual([on(M, team), on(M, 1 - team)], [3, 4]);
    M.calls[0].left = DT / 2; M.step(DT, goalie); assert.equal(M.phase, 'live'); assert.deepEqual([M.allowed(0), M.allowed(1)], [4, 4]); assert.deepEqual([on(M, 0), on(M, 1)], [4, 4], 'nobody has a man more');
    assert.ok(until(M, () => M.phase !== 'live', 240)); if (M.calls.some(c => c.left > 0)) continue; /* the next penalty */ calm++; assert.deepEqual([M.allowed(0), M.allowed(1)], [3, 3]); assert.deepEqual([on(M, 0), on(M, 1)], [3, 3]);
  } assert.ok(calm > 1);
});
test('a third man in the penalty box stays there', () => {
  const M = makeMatch({ minutes: 20, periods: 1, rnd: rng(4) }); for (let k = 0; k < 3; k++) { assert.ok(until(M, () => M.phase === 'live' && !M.delayed)); M.foul(1); assert.ok(until(M, () => M.calls.length > k, 30)); } assert.ok(until(M, () => M.phase === 'live')); assert.equal(M.calls.filter(c => c.left > 0).length, 3); for (const c of M.calls) assert.equal(c.man.on, 'box'); assert.equal(on(M, 1), 3);
});
test('whoever is alone with the goalie does not give the puck away', () => {
  let runs = 0; for (const seed of [1, 2, 3, 4]) { const M = makeMatch({ minutes: 5, periods: 1, level: 1 + seed, rnd: rng(seed * 7) }); let m = null, n = 0;
    for (let i = 0; i < 60 * 60 * 9 && M.phase !== 'over' && !M.so; i++) { const o = M.owner, net = o && spot(o.team, NET_U, 0), free = o && M.phase === 'live' && !M.out[1 - o.team] && up(o.team, o) > 1 && up(o.team, o) < NET_U - 2 && M.men.every(f => f.team === o.team || f.on !== 'ice' || f.leave || dist(f, net) > dist(o, net) - 0.4); if (free && m === o) n++; else { n = free ? 1 : 0; m = free ? o : null; } if (n === 30) runs++;
      const ev = M.step(DT, goalie); if (n > 30) assert.ok(!ev.some(e => e.k === 'pass' && !e.get), `a pass on a breakaway, seed ${seed}`); } }
  assert.ok(runs > 5, `${runs} breakaways`);
});
test('after a save your men come with a fist out, wait for you, and nobody is in the way of the faceoff', () => {
  const M = makeMatch({ minutes: 5, periods: 1, rnd: rng(5) }); assert.ok(until(M, () => M.phase === 'live' && M.time > 3)); M.phase = 'dead'; M.wait = 1; assert.ok(M.nice()); const [a, b] = M.fist.who; assert.ok(a && b); assert.ok(!M.knock(a.m), 'he is not there yet');
  assert.ok(until(M, () => a.t > 0.6, 6)); assert.ok(a.m.pose.fist.k > 0.9); assert.ok(dist(a.m, M.fist.you) > 0.6 && dist(a.m, M.fist.you) < 1.7); assert.ok(M.knock(a.m)); assert.ok(!M.knock(a.m), 'once'); const ev = []; for (let i = 0; i < 60 * FIST.most && M.fist; i++) ev.push(...M.step(DT, goalie)); assert.ok(ev.some(e => e.k === 'fist' && e.how === 'fist' && e.no === a.m.no)); assert.ok(!M.fist); assert.ok(until(M, () => M.phase === 'live', 20));
  const N = makeMatch({ fists: false, rnd: rng(5) }); until(N, () => N.phase === 'live'); N.phase = 'dead'; N.wait = 1; assert.ok(!N.nice(), 'switched off');
});
test('the fists come by themselves after a whistle, and never while they play', () => {
  const box = (name, x, w) => ({ name, c: { x, y: 0.6, z: 0.3 }, h: { x: w, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }), plain = [box('body', 0, 0.95)], hand = [box('glove', -0.5, 0.45), box('body', 0.45, 0.5)], g = { pocket: { x: -0.5, y: 0.6, z: 0.2 }, open: false }; let n = 0; // he catches every second shot
  for (const seed of [41, 42, 43]) { const M = makeMatch({ minutes: 5, level: 3, rnd: rng(seed) }); for (let i = 0; i < 60 * 60 * 25 && M.phase !== 'over' && !M.so; i++) { g.before = g.now = M.puck.shot ? hand : plain; n += M.step(DT, g).filter(e => e.k === 'fist').length; if (M.fist) assert.equal(M.phase, 'dead'); } } assert.ok(n >= 4 && n < 50, `${n} in three games`);
});
test('short stops are shorter', () => { const stop = brisk => { let s = 0, n = 0; for (const seed of [3, 4]) { const M = makeMatch({ minutes: 5, periods: 1, level: 2, brisk, rnd: rng(seed) }); for (let i = 0; i < 60 * 60 * 9 && !/over|break/.test(M.phase) | M.period < 1; i++) { n += M.step(DT, null).filter(e => e.k === 'drop').length; if (/dead|pre|face/.test(M.phase)) s += DT; } } return s / n; }; const a = stop(false), b = stop(true); assert.ok(b < a * 0.75, `${b.toFixed(1)} s and ${a.toFixed(1)} s`); });
test('what you won in a career stays on the shelf when it is over', () => {
  const C = newCareer(cleanPlan({}), undefined, 5); C.past = [{ year: 1, age: 16, level: 1, name: 'GOOLI', place: 1, teams: 8, games: 10, percent: 88, stars: 2, champion: true }]; C.medals = [{ year: 1, kind: 'U18', place: 2, name: 'FINLAND' }]; C.draft = { no: 12, team: 'Somewhere', year: 2 };
  const was = trophiesOf({ career: C }); assert.equal(was.length, 3); const F = cleanFame(JSON.parse(JSON.stringify([lifeOf(C, { no: 30 })]))); const now = trophiesOf({ fame: F }); assert.deepEqual(now.map(o => o.name), was.map(o => o.name)); assert.ok(now.every(o => o.when.includes('number 30')));
  const old = { ...F[0] }; delete old.shelf; assert.equal(trophiesOf({ fame: cleanFame([old]) }).length, 1, 'an evening from before knows how many titles'); assert.deepEqual(trophiesOf({ fame: cleanFame([{ ...F[0], shelf: { past: 'x', medals: [null, {}], draft: 3 } }]) }), []);
});
test('your old enemy does not ask for you', () => { let some = 0; for (let seed = 1; seed < 60; seed++) { const C = newCareer(cleanPlan({}), undefined, seed), S = C.now; S.day = 3; const l = takersOf(S, table(S), 90); some += l.length; assert.ok(!l.some(o => o.t === rivalOf(S))); } assert.ok(some > 20); });
test('what is new belongs to this version, and is shown once', () => { assert.equal(FRESH.v, JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url))).version); assert.ok(FRESH.news.length <= 5 && FRESH.news.every(l => l.length === 2 && l[1].length < 72)); assert.ok(isFresh(null, true) && isFresh('0.36.0', true) && !isFresh(FRESH.v, true) && !isFresh(null, false)); assert.equal(smoothWord(0), 'smooth'); assert.equal(smoothWord(0.3), 'it stutters'); });
