import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch } from '../src/match.js';
import { cleanPaused, begun, textOf, keyOf } from '../src/resume.js';
import { rng } from '../src/dice.js';
const run = (M, stop, most = 60 * 60 * 40) => { for (let i = 0; i < most; i++) { const e = M.step(1 / 60, null); if (stop(M, e)) return i; } return -1; };

test('a game can be left at any whistle, and goes on as it was', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 6; seed++) {
    const o = { minutes: 5, periods: 3, level: [3, 2], heat: 1 }; let M = makeMatch({ ...o, rnd: rng(seed) }), was = '', left = 0;
    for (let i = 0; i < 60 * 60 * 60 && M.phase !== 'over'; i++) {
      M.step(1 / 60, null); if (M.phase === was) continue; was = M.phase; const s = M.save(); if (/live|over/.test(M.phase)) { assert.equal(s, null); continue; } if (!M.period || M.pen) { if (M.pen) assert.equal(s, null, 'not before a penalty shot'); continue; } seen.add(M.phase + (M.calls.some(c => c.left > 0) ? '+box' : ''));
      if (++left % 3) continue; // every third stop: leave the game and come back
      const K = makeMatch({ ...o, from: JSON.parse(JSON.stringify(s)), rnd: rng(seed * 100 + left) }); assert.deepEqual([K.score, K.shots, K.saves, K.period, K.clock, K.byPeriod, K.goals, K.fouls, K.extra], [M.score, M.shots, M.saves, M.period, M.clock, M.byPeriod, M.goals, M.fouls, M.extra]);
      if (s.phase === 'pre') { assert.deepEqual([K.allowed(0), K.allowed(1)], [M.allowed(0), M.allowed(1)], 'as many men'); assert.ok(run(K, k => k.phase === 'live', 60 * 20) > 0, 'a faceoff within 20 seconds'); assert.equal(K.clock > s.clock - 0.1, true); for (const t of [0, 1]) assert.equal(K.men.filter(m => m.team === t && m.on === 'ice').length, K.allowed(t)); }
      M = K; was = M.phase;
    }
    assert.equal(M.phase, 'over'); const n = t => M.goals.filter(g => g.team === t).length; assert.deepEqual([0, 1].map(t => M.score[t] - (M.how === 'shootout' && M.winner === t ? 1 : 0)), [n(0), n(1)]);
  }
  for (const k of ['dead', 'goal', 'pre', 'break', 'dead+box']) assert.ok(seen.has(k), k);
});
test('leaving right after a goal does not take it back', () => {
  const M = makeMatch({ minutes: 5, periods: 1, level: 5, rnd: rng(5) }); assert.ok(run(M, m => m.phase === 'goal') > 0); const s = M.save(); assert.equal(s.score[0] + s.score[1], 1); assert.deepEqual(makeMatch({ minutes: 5, periods: 1, level: 5, from: s, rnd: rng(1) }).score, M.score);
});
test('a shootout goes on where it was, with the goal that was just scored', () => {
  for (let seed = 1; seed < 12; seed++) {
    let M = makeMatch({ shootout: true, level: 2, rnd: rng(seed) }), i = 0; while (M.phase !== 'over' && i++ < 40) { const at = run(M, (m, e) => m.phase === 'over' || e.some(x => x.k === 'goal' || x.k === 'tried')); assert.ok(at >= 0); if (M.phase === 'over') break; const s = M.save(), sum = s.so.map(l => l.length), K = makeMatch({ shootout: true, level: 2, from: s, rnd: rng(seed * 50 + i) }); run(K, m => m.phase === 'solo' || m.phase === 'over', 600); assert.deepEqual(K.phase === 'over' ? sum : K.so.list.map(l => l.length), sum); M = K; }
    assert.equal(M.phase, 'over'); assert.ok(M.score[0] !== M.score[1]);
  }
});
test('the words for it, and what is not worth keeping', () => {
  const M = makeMatch({ minutes: 5, periods: 3, rnd: rng(3) }); assert.ok(!begun(M.save())); run(M, m => m.phase === 'pre'); assert.ok(!begun(M.save()), 'before the first faceoff'); run(M, m => m.phase === 'dead' || m.phase === 'goal'); const s = M.save(); assert.ok(begun(s)); assert.match(textOf({ match: s }), /^\d–\d, period 1, \d:\d\d left$/); run(M, m => m.phase === 'break'); assert.match(textOf({ match: M.save() }), /after period 1$/);
  const p = { v: 1, key: '', bout: { clubs: [{}, {}] }, match: s, log: [] }; assert.deepEqual(cleanPaused({ single: p, season: { v: 1 }, career: 4 }), { single: p, season: null, career: null, cup: null }); assert.deepEqual(cleanPaused(null), { single: null, season: null, career: null, cup: null }); assert.notEqual(keyOf({ seed: 1, day: 2 }), keyOf({ seed: 1, day: 3 })); assert.notEqual(keyOf({ seed: 1, day: 9 }), keyOf({ seed: 1, day: 9, playoff: { day: 0 } }));
});
