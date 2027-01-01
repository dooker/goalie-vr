import test from 'node:test';
import assert from 'node:assert/strict';
import { addFix, cleanFix, dice, fixText, makeFix, newSeed, plain, sceneOf, LAPS, MOST, STOPS } from '../src/tofix.js';
import { ALONE, SKILLS, STORM, WAVES, aimsFor, cleanArcade, drillsExist, keepResult, makeSkill, makeStorm, medalFor, medalsOf } from '../src/arcade.js';
import { DRILLS, GOAL_Z, NET_W, puckAt } from '../src/logic.js';
import { LEVELS, rateOf, samplePlay } from '../src/play.js';
import { castOf, planScene } from '../src/team.js';
import { makeMatch } from '../src/match.js';
import { rng } from '../src/dice.js';

const near = (a, b, d, say) => { for (const k of ['x', 'y', 'z']) assert.ok(Math.abs(a[k] - b[k]) < d, `${say}: ${k} ${a[k]} and ${b[k]}`); };
test('a goal of a drill comes back as the very same shot', () => {
  const rnd = rng(77);
  for (const d of DRILLS) for (let n = 0; n < 3; n++) {
    const level = Math.floor(rnd() * LEVELS.length), seed = newSeed(rnd), form = undefined, C = d.cast ? castOf(d, form) : castOf(d), group = C.groups[Math.floor(rnd() * C.groups.length)], o = { group, level, kmh: 70, pass: LEVELS[level].pass, rate: rateOf(LEVELS[level].skate), gloveLeft: n % 2 === 0, form, iron: 0.07, styles: {} };
    const was = planScene({ ...o, drill: d, rnd: dice(seed) }), e = plain({ id: n, kind: 'drill', drill: d.id, zones: d.zones, seed, stops: 0, kmh: was.shot.kmh, type: was.shot.type, zone: was.shot.zone, place: 'LG', o }), { P } = sceneOf(e);
    near(P.shot.from, was.shot.from, 0.002, d.id); near(P.shot.target, was.shot.target, 0.002, d.id); assert.equal(cleanFix({ list: [e] }).list.length, 1, d.id); assert.match(fixText(e), /km\/h, /);
  }
});
test('a goal out of a game comes back with the same shot, a run-in and nothing that jumps', () => {
  let seen = 0, passed = 0;
  for (let seed = 14; seed < 24; seed++) { // one shot in twenty is a one-timer: enough games to see some
    const M = makeMatch({ minutes: 5, periods: 1, level: seed % 6, rnd: rng(seed) }); for (let i = 0; i < 60 * 60 * 14 && M.phase !== 'over'; i++) for (const e of M.step(1 / 60, null)) {
      if (e.k !== 'shot' || !e.shot.near || e.shot.type === 'tip') continue; /* tipped at once: not one shot any more */ assert.ok(e.shot.again, 'kept'); const s = e.shot, entry = plain({ id: ++seen, kind: 'game', stops: 0, kmh: s.kmh, type: s.type, zone: s.zone, place: 'HG', seed: s.again.seed, o: s.again.o, from: s.again.from }); assert.equal(cleanFix({ list: [entry] }).list.length, 1);
      const { P, men } = sceneOf(entry); near(P.shot.target, s.target, 0.01, 'target'); assert.ok(Math.abs(P.shot.kmh - s.kmh) < 0.1); assert.ok(Math.hypot(P.shot.from.x - s.from.x, P.shot.from.z - s.from.z) < 0.5, `from ${JSON.stringify(P.shot.from)} ${JSON.stringify(s.from)}`); assert.ok(P.tR > 1, 'time to see him'); if (men.length > 1) passed++;
      const at = puckAt(P.shot, P.shot.time); near(at, P.shot.target, 0.03, 'arrives'); let was = null; for (let t = 0; t < P.tR; t += 1 / 60) { const p = samplePlay(P.men[0], t), q = P.puck(t); if (was) { assert.ok(Math.hypot(p.x - was.p.x, p.z - was.p.z) < 0.35, `he jumps at ${t}`); assert.ok(Math.hypot(q.x - was.q.x, q.z - was.q.z) < 0.9, `the puck jumps at ${t}`); } was = { p, q }; } near({ ...was.q, y: 0 }, { ...P.shot.from, y: 0 }, 0.7, 'on the blade');
    }
  }
  assert.ok(seen > 25, `${seen} shots`); assert.ok(passed > 0, 'one-timers too');
});
test('a round goes on until each is stopped twice, or came three times', () => {
  const list = [1, 2, 3].map(id => ({ id, stops: id === 3 ? 1 : 0 })), R = makeFix(list), order = []; for (let e; (e = R.next());) { order.push(e.id); R.shot({ saved: e.id !== 2 }); } assert.deepEqual(order, [1, 2, 3, 1, 2, 2]); assert.equal(R.fixed(), 2);
  assert.deepEqual(R.after({ list, done: 4 }), { list: [{ id: 2, stops: 0 }], done: 6 }); assert.equal(order.filter(i => i === 2).length, LAPS); assert.equal(STOPS, 2);
});
test('the list keeps the newest, and nothing broken', () => {
  const e = id => ({ id, kind: 'drill', drill: 'warmup', zones: ['GH'], seed: 5, stops: 0, kmh: 60, type: 'wrist', o: { group: [0], level: 0, kmh: 60, pass: 40, rate: 1 } }); let F = cleanFix(null); for (let i = 0; i < MOST + 5; i++) F = addFix(F, e(i)); assert.equal(F.list.length, MOST); assert.equal(F.list[0].id, MOST + 4); assert.equal(addFix(F, e(MOST + 4)), F);
  assert.deepEqual(cleanFix({ list: [null, {}, e(1), { ...e(2), drill: 'gone' }, { ...e(3), seed: 'x' }, { ...e(4), kind: 'game' }], done: -2 }), { list: [e(1)], done: 0 });
});
test('puck storm gets faster, pays for saves in a row, and ends with the third goal', () => {
  assert.ok(drillsExist()); const S = makeStorm({ level: 2 }), was = S.kmh(); for (let i = 0; i < 5; i++) S.shot({ saved: true }); assert.equal(S.points, 100 * 4 + 200); assert.equal(S.times(), 2); S.shot({ saved: true, part: 'glove' }); assert.equal(S.points, 600 + 300); S.shot({ saved: true, post: true }); assert.equal(S.points, 900);
  S.fresh = false; S.shot({ saved: true }); S.shot({ saved: true }); assert.equal(S.wave, 1); assert.ok(S.fresh); assert.equal(S.now(), WAVES[1]); assert.ok(S.kmh() > was); S.shot({ saved: false }); assert.equal(S.times(), 1); assert.ok(!S.over()); S.shot({ saved: false }); S.shot({ saved: false }); assert.ok(S.over()); for (let i = 0; i < 400; i++) S.shot({ saved: true }); assert.ok(S.kmh() <= LEVELS[2].kmh * STORM.most);
});
test('the three contests end when they should, and give medals', () => {
  for (const { id } of SKILLS) for (let l = 0; l < LEVELS.length; l++) { const a = aimsFor(id, l); assert.ok(a[0] > 0 && a[0] < a[1] && a[1] < a[2]); assert.deepEqual([a[0] - 1, ...a].map(v => medalFor(id, l, v)), [0, 1, 2, 3]); }
  const A = makeSkill('alone', { level: 0 }); for (let i = 0; i < ALONE; i++) { assert.ok(!A.over()); A.shot({ saved: i % 2 === 0 }); } assert.ok(A.over()); assert.equal(A.result().value, 4); assert.equal(A.result().medal, 1);
  const H = makeSkill('hard', { level: 0 }), k0 = H.kmh(); H.shot({ saved: true, kmh: 70.4 }); assert.ok(H.kmh() > k0); H.shot({ saved: false, kmh: 90 }); H.shot({ saved: true, kmh: 60 }); assert.equal(H.result().value, 70); assert.ok(!H.over()); H.shot({ saved: false }); assert.ok(H.over());
  const M = makeSkill('minute', { level: 0 }); M.step(59); assert.ok(!M.over()); M.shot({ saved: true }); M.step(1.1); assert.ok(M.over()); for (const S of [A, H, M, makeStorm({ level: 0 })]) for (const s of [S.line(), S.hint()]) assert.ok(s && !/undefined|NaN/.test(s), s);
});
test('records: only the better one, for each league', () => {
  let A = cleanArcade(null), r = keepResult(A, { skill: 'hard', value: 90, medal: 2, level: 1 }); assert.ok(r.first); A = r.book; r = keepResult(A, { skill: 'hard', value: 80, medal: 1, level: 1 }); assert.ok(!r.first); assert.equal(r.was, 90); assert.equal(r.book, A); assert.deepEqual(medalsOf(A), [0, 1, 0]);
  for (const points of [300, 900, 100, 500, 700, 200]) A = keepResult(A, { points, saves: 3, wave: 1, row: 2, level: 0 }, 6e7).book; assert.deepEqual(A.storm.map(s => s[0]), [900, 700, 500, 300, 200]); assert.deepEqual(cleanArcade(JSON.parse(JSON.stringify(A))), A); assert.deepEqual(cleanArcade({ storm: [[1]], skills: { 'x:1': [1, 1], 'hard:0': ['a', 9] } }), { storm: [], skills: {}, moments: {} });
});
