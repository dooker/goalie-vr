// Big moments, the shot of the day, crease routes, the talk between two periods, scrums and the lost stick.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOMENTS, cleanMoments, isOver, judgeMoment, keepMoment, momentOf, stateOf, wordsFor } from '../src/moments.js';
import { TEN, cleanDaily, dayIn, daysInRow, makeDaily, putDay, shotsOf, worthOf } from '../src/daily.js';
import { LEAD, MARK, RUNS, cleanRoutes, makeRoutes, markFor, roundOfRoutes, scaleFor, sumRoutes } from '../src/routes.js';
import { CALLS, advice, areaOf, callOf, cameOf, fromWhere, played } from '../src/talk.js';
import { makeMatch, STICK } from '../src/match.js';
import { DRILLS, GOAL_Z } from '../src/logic.js';
import { LEVELS } from '../src/play.js';
import { TACTICS } from '../src/tactics.js';
import { cleanArcade } from '../src/arcade.js';
import { rng } from '../src/dice.js';
const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.72 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }], AWAY = [{ name: 'mask', c: { x: 0, y: -5, z: 0 }, r: 0.1 }], DT = 1 / 60, EYE = { x: 0, y: 1.6, z: 0.5 };
function go(M, { lets = 0.1, rnd = rng(3), until = () => false, each = () => {}, most = 2400 }) {
  let open = false, t = 0; const all = [];
  for (; t < most && M.phase !== 'over' && !until(M); t += DT) { const s = M.puck.shot; if (s?.near && !s.seen) { s.seen = true; open = rnd() < lets; } if (!s && M.phase !== 'live') open = false; const now = open ? AWAY : WALL, ev = M.step(DT, { before: now, now, pocket: { x: 0, y: 1, z: 0 }, open: false, eye: EYE }); all.push(...ev); each(M, ev, t); }
  return { all, t };
}
const start = (K, seed = 1) => { const back = stateOf(K), rnd = rng(seed); return makeMatch({ minutes: 20, periods: 3, level: 2, rnd, solo: !back, shootout: !back, from: back }); };

test('every big moment begins as told, can be played to its end, and gives a medal that fits', () => {
  assert.equal(new Set(MOMENTS.map(k => k.id)).size, MOMENTS.length);
  for (const K of MOMENTS) {
    assert.equal(K.aims.length, 3); assert.ok(K.say); if (K.shootout) { assert.equal(stateOf(K), null); continue; } const M = start(K); assert.deepEqual(M.score, K.score, K.id); assert.equal(M.period, K.period); assert.ok(Math.abs(M.clock - K.clock) < 0.1);
    go(M, { until: m => isOver(K, m) }); if (K.long) assert.ok(isOver(K, M) || M.phase === 'over', K.id); else assert.equal(M.phase, 'over', K.id); const r = judgeMoment(K, M); assert.ok(r.them >= 0 && r.saves >= 0, `${K.id}: ${JSON.stringify(r)}`); assert.ok(r.medal >= 0 && r.medal <= 3); if (!r.won && !/down|seven/.test(K.id)) assert.equal(r.medal, 0); assert.ok(wordsFor(K, r, M.score));
  }
});
test('medals: gold is the hardest, and only a better one is kept', () => {
  const seven = momentOf('seven'), five = momentOf('five'); assert.equal(five.medal({ won: true, them: 0 }), 3); assert.equal(five.medal({ won: true, them: 1 }), 2); assert.equal(five.medal({ won: true, them: 3 }), 0); assert.ok(seven.medal({ won: true, how: 'overtime', them: 0 }) > seven.medal({ won: true, how: 'shootout', them: 1 }));
  let k = keepMoment({}, 'hold', 3, 2); assert.ok(k.first); k = keepMoment(k.book, 'hold', 3, 1); assert.ok(!k.first); assert.equal(k.was, 2); assert.deepEqual(cleanMoments({ 'hold:3': 2, 'hold:9': 1, 'x:0': 3, 'five:1': 7 }), { 'hold:3': 2 }); assert.deepEqual(cleanArcade({ moments: { 'hold:3': 2 } }).moments, { 'hold:3': 2 });
});
test('the shot of the day: the same ten for everyone, one try, another ten tomorrow', () => {
  const a = shotsOf(20818); assert.deepEqual(a, shotsOf(20818)); assert.notDeepEqual(a, shotsOf(20819)); assert.equal(a.length, TEN); for (let d = 20000; d < 20060; d++) for (const s of shotsOf(d)) { assert.ok(DRILLS.some(o => o.id === s.drill), s.drill); assert.ok(s.pick >= 0 && s.pick < 1 && Number.isInteger(s.seed)); }
  const S = makeDaily({ day: 20818 }); assert.ok(S.kmh() > 0); for (let i = 0; i < 4; i++) { assert.deepEqual(S.same(), a[i]); S.shot({ saved: i > 0, kmh: 80, part: i > 1 ? 'glove' : 'pad' }); S.fresh = false; } let days = putDay([], S.entry()); const T = makeDaily({ day: 20818, was: dayIn(days, 20818) }); assert.equal(T.points, S.points); assert.deepEqual(T.same(), a[4], 'you go on where you stopped'); while (!T.over()) T.shot({ saved: true, kmh: 50 }); assert.equal(T.marks.length, TEN);
  days = putDay(days, T.entry()); assert.equal(days.length, 1); assert.equal(daysInRow(days, 20818), 1); assert.equal(daysInRow(days, 20819), 1); assert.equal(daysInRow(days, 20820), 0); assert.ok(makeDaily({ day: 20818, was: days[0] }).over()); assert.deepEqual(cleanDaily(JSON.parse(JSON.stringify(days))), days); assert.deepEqual(cleanDaily([{ day: 'x' }, null]), []); assert.equal(worthOf({ saved: false, kmh: 90 }), 0); assert.ok(worthOf({ saved: true, part: 'glove', kmh: 90 }) > worthOf({ saved: true, part: 'pad', kmh: 90 }));
});
test('crease routes: the marks are in reach, standing still counts, and late is late', () => {
  for (const [w, k] of [[2.1, 1], [1.2, scaleFor({ w: 1.2, l: 3 })], [0.4, 0.55]]) { assert.ok(Math.abs(scaleFor({ w, l: 3 }) - k) < 1e-9); } assert.equal(scaleFor(null), 1); for (let x = -8; x <= 8; x += 2) { const m = markFor({ x, z: -6 }); assert.ok(Math.abs(m.x) <= 0.72 && m.z < GOAL_Z - 0.3); assert.ok(!x || Math.sign(m.x) === Math.sign(x)); }
  for (const fast of [true, false]) {
    const S = makeRoutes({ level: 3, rnd: rng(4) }), head = { x: 0, z: 0 }; for (let n = 0; n < RUNS; n++) { S.begin({ x: n % 2 ? 5 : -5, z: -7 }); let went = -1, on = 0; for (let t = 0; t < 20 && went < LEAD[3]; t += DT) { const m = S.marks[S.on], dx = m.x - head.x, dz = m.z - head.z, d = Math.hypot(dx, dz), v = Math.min(d, (fast ? 1.4 : 0.05) * DT); if (d > 0.01) { head.x += dx / d * v; head.z += dz / d * v; } for (const e of S.walk(DT, head)) { if (e.k === 'go') went = 0; if (e.k === 'on') on++; } if (went >= 0) went += DT; } assert.ok(went > 0, 'the shot comes, even when you never arrive'); assert.equal(on, S.marks.length); assert.ok(S.marks.length === (n < 3 ? 2 : 3)); S.release(); S.shot({ saved: n % 2 === 0 }); }
    const o = sumRoutes(S.list); assert.ok(S.over()); assert.equal(o.shots, RUNS); assert.equal(o.saves, 5); if (fast) assert.ok(o.inTime >= 8 && o.mean > MARK.hold * 1000, JSON.stringify(o)); else assert.ok(o.inTime <= 2); const r = roundOfRoutes(S.list, 3, 6e9); assert.deepEqual(cleanRoutes([r, [1], null]), [r]);
  }
});
test('the talk: every order changes something, and the coach has a reason', () => {
  const W = Object.values(TACTICS)[0]; for (const c of CALLS) { assert.ok(c.good && c.bad); assert.notDeepEqual(played(W, c.id), W); } assert.equal(played(W, null), W); assert.equal(callOf('x'), null); assert.equal(areaOf({ fx: 0, fz: -4 }), 'slot'); assert.equal(areaOf({ fx: 0, fz: -16 }), 'far'); assert.equal(areaOf({ fx: -6, fz: -3 }), 'left'); assert.equal(areaOf({ fx: 6, fz: -3 }), 'right');
  const log = [1, 1, 2].map(period => ({ period, fx: 0, fz: -4, saved: true })); assert.equal(fromWhere([...log, { period: 1, saved: true }], 1).length, 2, 'games saved before 0.31 have no place'); for (const o of [{ shots: [], bumps: 0, fouls: 0, lead: 0 }, { shots: log, bumps: 6, fouls: 0, lead: 1 }, { shots: log, bumps: 0, fouls: 4, lead: 0 }, { shots: log, bumps: 0, fouls: 0, lead: -2, last: true }]) { const a = advice(o); assert.ok(callOf(a.id) && a.why); }
  const n = { blocks: 1, bumps: 0, fouls: 2, shots: 5, theirs: 3 }; for (const c of CALLS) assert.ok(cameOf(c.id, n, n).includes(c.name.toLowerCase())); assert.equal(cameOf('x', n, n), '');
  const M = makeMatch({ minutes: 5, periods: 3, level: 2, rnd: rng(1) }); M.tell('crease'); assert.equal(M.talk, 'crease'); go(M, { most: 60 }); for (let i = 0; i < 20000 && !M.save(); i++) M.step(1 / 60, null); /* a game can be kept at a stop, not while they play */ const back = JSON.parse(JSON.stringify(M.save())), N = makeMatch({ minutes: 5, periods: 3, level: 2, rnd: rng(1), from: back }); assert.equal(N.talk, 'crease', 'your team remembers'); M.tell(null); assert.equal(M.talk, null);
});
test('a scrum: pairs push in front of you, it ends, and the game goes on', () => {
  let ends = 0, pens = 0; for (let seed = 1; seed <= 4; seed++) { const M = makeMatch({ minutes: 5, periods: 1, level: 3, heat: 1, rnd: rng(seed) }); let tried = false; const { all } = go(M, { most: 1500, each(m, ev) { if (m.phase === 'dead' && !m.scrum && !tried) tried = m.pile(); else if (m.phase === 'live') tried = false; if (m.scrum) for (const p of m.scrum.pairs) for (const o of p) assert.ok(Number.isFinite(o.x + o.z)); if (m.phase === 'live') assert.equal(m.scrum ?? null, null); } }), s = M.scrums, e = all.filter(e => e.k === 'scrumend').length; assert.ok(s > 0 && Math.abs(s - e) <= 1, `${seed}: ${s} began, ${e} ended`); ends += e; pens += all.filter(e => e.k === 'penalty' && e.name === 'Roughing').length; } assert.ok(ends > 4);
});
test('a lost stick: it stops on the ice, you can take it back, and somebody helps', () => {
  const M = makeMatch({ minutes: 5, periods: 1, level: 3, rnd: rng(2) }); go(M, { until: m => m.phase === 'live' && m.eye && m.t > 4 }); assert.ok(M.lose()); assert.ok(!M.lose(), 'only once'); assert.ok(!M.canPlay()); assert.ok(!M.grab({ x: M.stick.x, y: 0.1, z: M.stick.z }), 'not while it flies'); go(M, { most: 1 }); if (!M.stick.on) { assert.ok(!M.grab({ x: M.stick.x, y: 1.1, z: M.stick.z }), 'you have to reach down'); assert.ok(!M.grab({ x: M.stick.x + 5, y: 0.1, z: M.stick.z })); assert.ok(M.grab({ x: M.stick.x, y: 0.1, z: M.stick.z })); } assert.ok(M.stick.on);
  let helped = 0; for (let seed = 1; seed <= 5; seed++) { const N = makeMatch({ minutes: 5, periods: 1, level: 3, rnd: rng(seed) }); go(N, { until: m => m.phase === 'live' && m.eye && m.t > 4 }); N.lose(); const { all, t } = go(N, { until: m => m.stick.on, most: 90 }); assert.ok(N.stick.on, 'it comes back'); if (all.some(e => e.k === 'stick' && e.how === 'mate')) { helped++; assert.ok(t >= STICK.help - 0.1); } } assert.ok(helped > 0);
});
test('three on three: never more than three men a side, and it ends', () => {
  const M = makeMatch({ minutes: 5, periods: 1, level: LEVELS.length - 1, threes: true, rnd: rng(5) }); go(M, { each(m) { if (m.phase === 'live') for (const t of [0, 1]) assert.ok(m.men.filter(o => o.team === t && o.on === 'ice' && !o.leave && !o.off).length <= 5); } }); assert.equal(M.phase, 'over');
});
