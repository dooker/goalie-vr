// What came with version 0.36: the cup, your own goal, your eyes, the shots in the air, four weeks, draft day, trades and injuries, fans and the ice machine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLift, gloryOf, SIZE } from '../src/lift.js';
import { makeMatch } from '../src/match.js';
import { cleanEyes, makeGaze, makeEyes, roundOfEyes, SHOTS } from '../src/gaze.js';
import * as AR from '../src/arcs.js';
import * as CO from '../src/course.js';
import * as Y from '../src/season.js';
import * as N from '../src/news.js';
import * as CR from '../src/career.js';
import * as DR from '../src/draft.js';
import * as KD from '../src/kids.js';
import * as PO from '../src/polish.js';
import { trophiesOf } from '../src/trophies.js';
import { CLUBS } from '../src/clubs.js';
import { PAINTS } from '../src/paint.js';
import { GOAL_Z, RINK } from '../src/logic.js';
const copy = o => JSON.parse(JSON.stringify(o)), dt = 1 / 72, day = 864e5;

test('the cup: two hands take it, and it is lifted only over your head', () => {
  const C = makeLift(true), eye = { x: 0, y: 1.6, z: 0 }, from = { x: 0, y: 1, z: -0.5 }, at = y => [-1, 1].map(s => ({ x: s * SIZE.grip, y, z: -0.5 })), seen = []; const go = (s, o) => { for (let t = 0; t < s; t += dt) seen.push(...C.step(dt, { eye, ...o })); };
  go(1, { from, here: false, hands: at(1.36) }); assert.equal(C.state, 'come', 'not before he is here'); go(0.5, { from, here: true, hands: [{ x: 2, y: 1, z: 0 }, { x: 2, y: 1, z: 0 }] }); assert.equal(C.state, 'come'); go(0.2, { from, here: true, hands: at(1.36) }); assert.equal(C.state, 'yours'); go(0.8, { hands: at(1.3) }); assert.ok(!C.up); go(1, { hands: at(2) }); assert.ok(C.up); go(20, { hands: at(2) }); assert.equal(C.state, 'done'); assert.deepEqual(seen, ['take', 'up', 'done']);
  const F = makeLift(false), l = []; for (let t = 0; t < 30 && F.state !== 'done'; t += dt) l.push(...F.step(dt, { from, here: true, eye })); assert.deepEqual(l, ['take', 'up', 'done'], 'by itself on a screen'); assert.ok(gloryOf({ champion: true }).cup); assert.ok(!gloryOf({}).cup && !gloryOf({}).hands);
});
test('your own goal counts for your team, and only with their net empty may you shoot', () => {
  let goals = 0, shots = 0; for (let g = 0; g < 40; g++) {
    const M = makeMatch({ minutes: 5, periods: 1 }); for (let i = 0; i < 3600 && M.phase !== 'live'; i++) M.step(1 / 60, null); assert.ok(!M.canShoot?.({ x: 0, z: -1 }, 2), 'their goalie is in'); M.clock = 60; M.score = [1, 2]; let out = false; for (let i = 0; i < 3000 && !out; i++) { M.step(1 / 60, null); out = M.phase === 'live' && !!M.out[0] && M.puck.z > -12 && M.side === 0; } if (!out) continue;
    M.owner = null; for (const m of M.men) m.act = m.go = null; Object.assign(M.puck, { x: 0.3, y: 0.03, z: -0.5, vx: 0, vz: 0, vy: 0, by: null, to: null, shot: null, hold: 0, held: 0 }); if (!M.play({ x: 0, z: -1 })) continue; shots++; const was = M.score[1]; for (let i = 0; i < 540; i++) if (M.step(1 / 60, null).some(e => e.k === 'goal' && e.by === 'you')) { goals++; assert.equal(M.score[1], was + 1); break; } }
  assert.ok(shots > 15, `${shots} shots`); assert.ok(goals > shots * 0.2 && goals < shots * 0.95, `${goals} of ${shots} go in`);
});
test('eyes: looking at the puck gives all points, looking away none', () => {
  const run = f => { const g = makeGaze(), eye = { x: 0, y: 1.6, z: 0 }; g.start({ x: 0, z: -10 }, eye); for (let k = 0; k < 40; k++) { const p = { x: 0, y: 0.6, z: -10 + k * 0.24 }; g.look(dt, eye, f(p, eye), p); } return g.end(); }, at = run((p, e) => ({ x: p.x - e.x, y: p.y - e.y, z: p.z - e.z }));
  assert.equal(at.score, 100); assert.equal(run(() => ({ x: 1, y: 0, z: 0 })).score, 0); assert.equal(makeGaze().end(), null); const S = makeEyes({ level: 2 }); for (let i = 0; i < SHOTS; i++) { assert.ok(!S.over()); S.shot({ saved: i % 2 === 0, eyes: 50 + i, late: 40 }); } assert.ok(S.over()); const r = roundOfEyes(S.list, 2); assert.deepEqual(cleanEyes([r, 'x', [1]]), [r]); assert.equal(roundOfEyes([{ eyes: null }], 2), null);
});
test('shots in the air run from the blade to where they came in', () => {
  const e = { fx: 4, fz: -8, x: 0.6, y: 1, kmh: 110, saved: true, post: false }, a = AR.arcOf(e); assert.ok(Math.abs(a[0].x - 4) < 1e-9 && Math.abs(a.at(-1).y - 1) < 1e-6 && Math.abs(a.at(-1).z - GOAL_Z) < 1e-9); assert.ok(a.every(p => Number.isFinite(p.x + p.y + p.z) && p.y > 0)); const o = { x: 0, y: 1.6, z: 0 }, p = a[4], l = Math.hypot(p.x, p.y - 1.6, p.z); assert.equal(AR.nearest([a], o, { x: p.x / l, y: (p.y - 1.6) / l, z: p.z / l }), 0); assert.equal(AR.nearest([a], o, { x: 0, y: 1, z: 0 }), -1); assert.equal(AR.fits([e, { x: 1 }]).length, 1); assert.ok(!AR.filtersFor([e]).some(f => f[0] === 'goals'));
});
test('four weeks: fourteen steps in order, a test at both ends, and rubbish is thrown out', () => {
  for (const vr of [true, false]) { const S = CO.stepsOf(vr); assert.equal(S.length, CO.STEPS); let now = new Date(2027, 0, 4, 12).getTime(), C = CO.begin({ now, vr, weak: [['GH', 71]] }); assert.equal(CO.nextOf(C, now).due, 0); assert.equal(CO.tick(C, 'react', null, now), C, 'another one than the next does not count'); let n = 0; while (CO.running(C) && n++ < 60) { const N2 = CO.nextOf(C, now); C = CO.tick(C, N2.step.go[N2.part], N2.step.test ? 20 + n : null, now); assert.deepEqual(CO.cleanCourse(copy(C)), C); now += day; } assert.ok(!CO.running(C)); assert.equal(CO.countOf(C)[0], CO.STEPS); assert.ok(C.to > C.from); assert.equal(C.old.length, 1); }
  assert.equal(CO.cleanCourse(null).at, null);
});
const season = (seed, teams = 8) => { const s = Y.cleanSetup({ teams, games: 10 }); return Y.newSeason(s, Y.leagueFor(null, s), seed); };
test('injuries and trades: every team always has fifteen men with fifteen numbers', () => {
  let hurt = 0, deals = 0; for (let seed = 1; seed < 16; seed++) { let S = season(seed); while (Y.next(S)) { S = Y.report(S); for (let t = 0; t < 8; t++) { assert.equal(new Set(N.numbersNow(S, t)).size, 15); const r = N.rosterOf(S, t).flat(); assert.equal(new Set(r).size, 15); for (const e of N.hurtOf(S, t)) assert.ok(!r.includes(N.numbersNow(S, t)[e.i])); } } hurt += S.news.filter(e => e.k === 'hurt').length; deals += S.news.filter(e => e.k === 'trade').length; assert.deepEqual(Y.cleanSeason(copy(S)), S); for (const e of S.news) assert.ok(N.wordsOf(S, e).length > 8); } assert.ok(hurt > 15 && deals > 5, `${hurt} hurt, ${deals} trades`);
});
test('your own trade: the table stays, you play on for the other team, once a season', () => {
  let S = season(7); assert.equal(N.takersOf(S, Y.table(S), 80).length, 0, 'not before anybody knows you'); for (let i = 0; i < 4; i++) S = Y.report(S); const l = N.takersOf(S, Y.table(S), 85); assert.ok(l.length > 0); const Z = N.tradeYou(S, l[0].t), of = T => Y.table(T).map(r => `${r.name} ${r.points}`); assert.deepEqual(of(Z), of(S)); assert.equal(Z.clubs[0].name, S.clubs[l[0].t].name); assert.equal(N.takersOf(Z, Y.table(Z), 85).length, 0); assert.equal(Z.me.shots, S.me.shots); let q = Z; while (Y.next(q)) q = Y.report(q); assert.ok(q.champion != null && Y.cleanSeason(copy(q)));
});
const grown = (pct, seed = 4) => { let C = CR.newCareer(CR.cleanPlan?.({}) ?? {}, CLUBS[0], seed, 0); C = { ...C, year: 2 }; let S = C.now; while (Y.next(S)) S = Y.report(S); S = { ...S, me: { ...S.me, games: 10, shots: 250, saves: Math.round(2.5 * pct), stars: pct > 88 ? 6 : 0 } }; return { ...C, now: S }; };
test('draft day: better seasons are picked earlier, once, and it is kept', () => {
  const p = [95, 88, 80].map(v => DR.pickOf(grown(v)) ?? 999); assert.ok(p[0] < p[1] && p[1] < p[2], p.join(' ')); assert.equal(DR.pickOf(grown(60)), null); for (let s = 1; s < 60; s++) for (const v of [97, 90, 84, 78]) { const n = DR.pickOf(grown(v, s)); assert.ok(n == null || n >= 1 && n <= DR.PICKS); if (s > 12) break; }
  const C = grown(90); assert.ok(DR.canBe(C)); assert.ok(!DR.canBe({ ...C, year: 1 }), 'sixteen is too young'); assert.ok(!DR.canBe({ ...C, year: 9 })); const E = DR.eveningOf(C); assert.deepEqual(E, DR.eveningOf(C), 'the same evening'); assert.ok(E.calls.every((c, i) => c.no === E.no - E.calls.length + i)); const K = DR.keep(C, E); assert.ok(!DR.canBe(K)); assert.deepEqual(CR.cleanCareer(copy(K)).draft, K.draft); assert.equal(CR.cleanCareer({ ...copy(K), draft: { year: 'x' } }).draft, null); assert.ok(!DR.canBe(DR.later(C))); assert.ok(trophiesOf({ career: K }).some(t => /Drafted/.test(t.name))); assert.ok(DR.bonusOf(1) > DR.bonusOf(50) && DR.bonusOf(112) >= 100);
  for (const t of DR.BIG) { assert.ok(t.name.length < 11); assert.ok(t.paint.every(c => PAINTS[c] != null)); } assert.equal(new Set(DR.BIG.map(t => t.name)).size, 16); const seen = []; for (let t = 0; t < 60; t += 0.1) { const q = DR.partAt(t, E.calls.length).part; if (seen.at(-1) !== q) seen.push(q); } assert.equal(seen[0], 'dark'); assert.deepEqual(seen.slice(-2), ['yours', 'you']);
});
test('the jersey is taken by hand and goes over your head', () => {
  const s = DR.makeShirt(), here = { x: 0, y: 1.3, z: -0.5 }, eye = { x: 0, y: 1.6, z: 0 }, low = [{ x: 0.4, y: 0.9, z: 0 }, { x: -0.4, y: 0.9, z: 0 }]; assert.equal(s.step(dt, { here, hands: low, eye }), null); assert.equal(s.step(dt, { here, hands: [here, low[1]], eye }), 'take'); assert.equal(s.step(dt, { here, hands: low, eye }), null); assert.equal(s.step(dt, { here, hands: [{ x: 0.1, y: 1.8, z: -0.1 }, low[1]], eye }), 'on');
});
test('fans: a puck over the glass is caught, one that is too low comes back', () => {
  const fly = (K, s = 5) => { const l = []; for (let t = 0; t < s; t += dt) l.push(...K.step(dt)); return l.map(e => e.k); }; KD.ROW.forEach((_, i) => { const K = KD.makeKids(); assert.ok(K.take(1, KD.BUCKET)); assert.ok(!K.take(1, KD.BUCKET), 'one for each hand'); const p = { x: 12.7, y: 1.6, z: -6.4 }; K.move(1, p); K.toss(1, KD.throwTo(p, i), 1); assert.deepEqual(fly(K), ['over', 'catch']); assert.equal(K.row[i].has, 1); });
  const K = KD.makeKids(); K.take(0, KD.BUCKET); assert.equal(K.left, 2); K.toss(0, { x: 5, y: 0.2, z: 0 }); assert.ok(fly(K).includes('glass')); assert.equal(K.left, 3); assert.equal(K.given, 0); assert.ok(!K.take(0, { x: 0, y: 1, z: 0 })); for (let n = 0; n < 3; n++) { K.take(0, KD.BUCKET); K.toss(0, { x: 9, y: 6, z: 0.4 }); fly(K, 5); } assert.equal(K.given, 3, 'one that flies too far is picked up'); assert.ok(K.over);
  const v = KD.helped({ x: 13, y: 2.2, z: -6 }, { x: 2.8, y: 4.4, z: 0 }), t = (KD.GLASS.x - 13) / v.x; assert.ok(2.2 + v.y * t - 4.905 * t * t > KD.GLASS.top); assert.deepEqual(KD.helped({ x: 13, y: 1, z: -6 }, { x: 0.2, y: 0, z: 0 }), { x: 0.2, y: 0, z: 0 }); assert.ok(KD.signsFor({ club: 'A' }).length < KD.signsFor({ club: 'A', given: 30 }).length); assert.deepEqual(KD.cleanFans({ given: -1, nights: 2 }), { given: 0, nights: 2 });
});
test('the ice machine: it cleans what it passes, stays inside the boards and never turns fast', () => {
  const J = PO.makeJob(); let fast = 0; for (let i = 0; i < 72 * (PO.JOB.long + 10); i++) { J.step(dt, { wheel: Math.sin(i / 200), go: 1 }); fast = Math.max(fast, Math.abs(J.w)); const x = J.x - Math.sin(J.yaw) * PO.JOB.ahead, z = J.z - Math.cos(J.yaw) * PO.JOB.ahead; assert.ok(!PO.wall(x, z, PO.JOB.round - 0.05), 'inside the boards'); } assert.ok(J.over && J.left === 0); assert.ok(fast <= PO.JOB.turn + 0.01 && PO.JOB.turn < 1); assert.ok(PO.JOB.turn <= 0.5 && J.pct > 20 && J.pct <= 100); const K = PO.makeJob(); for (let i = 0; i < 500; i++) K.step(dt, {}); assert.equal(K.clean, 0, 'nothing is cleaned while you stand');
  assert.ok(PO.wheelOf({ x: -0.2, y: 1.2 }, { x: 0.2, y: 1 }) > 0.3, 'the right hand down turns right'); assert.equal(PO.wheelOf({ x: 0, y: 1 }, null), null); assert.deepEqual([0, 60, 78, 92].map(PO.medalOf), [0, 1, 2, 3]); const k = PO.keepJob(PO.cleanJob(null), 81); assert.ok(k.first); assert.deepEqual(PO.cleanJob(copy(k.k)), { best: 81, done: 1 }); assert.ok(PO.wall(RINK.x, RINK.near)); assert.ok(!PO.wall(0, 0));
});
test('a right turn of the wheel turns the machine to its right', () => { const J = PO.makeJob(), yaw = J.yaw; for (let i = 0; i < 144; i++) J.step(dt, { wheel: 1, go: 1 }); assert.ok(J.yaw < yaw); });
