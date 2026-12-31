import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeCaller, BITS } from '../src/caller.js';
import { makeMatch } from '../src/match.js';
import { rng } from '../src/dice.js';
const S = { score: [1, 2], period: 1, periods: 3, t: 100, big: true }, NAMES = ['TUNTURI', 'REVONTULI'], bank = () => { const b = fs.readFileSync(new URL('../assets/voice.bin', import.meta.url)), n = b.readUInt32LE(0); return { list: JSON.parse(b.subarray(4, 4 + n)), size: b.length - 4 - n }; };

test('every piece he can say was recorded, and nothing else: after a change run tools/bake-voice.mjs', () => {
  const { list, size } = bank(); assert.deepEqual(Object.keys(list).sort(), BITS.map(b => b[0]).sort()); let end = 0; for (const t in list) { const [at, n] = list[t]; assert.equal(at, end); assert.ok(n > 1200 && n < 40000, `${t}: ${n} bytes`); end += n; } assert.equal(end, size);
});
test('a goal: who, which number, how, and the score from the leader', () => {
  const c = makeCaller({ names: NAMES }); assert.match(c({ k: 'goal', team: 1, by: '19', how: 'power play' }, S).text, /! On the power play! Revontuli! number 19 It is now 2 to 1, Revontuli!$/); assert.match(c({ k: 'goal', team: 0, by: '7' }, { ...S, score: [2, 2] }).text, /Tunturi! number 7 All tied up at 2!$/);
  assert.match(c({ k: 'goal', team: 0, by: '7' }, { ...S, high: true }).text, /^Top shelf!/); assert.match(c({ k: 'goal', team: 1, by: '7' }, { ...S, extra: true }).text, /^Mayday! Mayday! Mayday!/); assert.match(c({ k: 'goal', team: 1, by: '7' }, { ...S, score: [2, 14] }).text, /number 7$/, 'more goals than were recorded: the score is left out');
  assert.equal(c({ k: 'star', i: 0, you: true, team: 1 }, S).wait, true); assert.equal(c({ k: 'boards' }, S), null); assert.equal(c({ k: 'horn' }, { ...S, period: 3 }), null);
});
test('a team with a name of your own is the home team or the visitors', () => {
  const c = makeCaller({ names: ['POLAR BEARS', 'TUNTURI'], home: 0 }); assert.equal(c({ k: 'period', period: 1 }, S).text, 'What a night for hockey! the home team against Tunturi! Here we go!'); assert.match(makeCaller({ names: ['POLAR BEARS', 'TUNTURI'], home: 1 })({ k: 'penalty', team: 0, no: '44', name: 'Hooking' }, S).text, /^Two minutes for the visitors number 44 Hooking!$/);
});
test('the winner is named, also when only the shootout decides', () => {
  const c = makeCaller({ names: NAMES }); assert.equal(c({ k: 'over', winner: 1, how: 'overtime' }, { ...S, score: [2, 3] }).text, 'It is over! It is all over! Revontuli! in overtime! The final score: 3 to 2!'); assert.equal(c({ k: 'over', winner: 0, how: 'shootout' }, { ...S, score: [2, 2] }).text, 'It is over! It is all over! Tunturi! in the shootout!');
});
test('only hard saves, not one after the other, but a second one at once is worth a shout', () => {
  const c = makeCaller({ names: NAMES }), at = (t, big = true) => c({ k: 'save', part: 'pad' }, { ...S, t, big }); assert.equal(at(100, false), null); assert.ok(at(110)); assert.match(at(112).text, /^(And another one!|Save after save!|Still not in!)$/); assert.equal(at(118), null); assert.ok(at(130)); assert.match(makeCaller({ names: NAMES })({ k: 'save', part: 'glove' }, S).text, /glove|Glove|air|catch/);
});
test('whole games: he always has something to say that was recorded, and he is not always talking', () => {
  const { list } = bank(); for (let seed = 1; seed <= 4; seed++) {
    const M = makeMatch({ minutes: 5, periods: 1, level: seed % 3, heat: 1, rnd: rng(seed) }), c = makeCaller({ names: ['TUNTURI', 'POLAR BEARS'] }); let said = 0, i = 0;
    for (; i < 60 * 60 * 30 && M.phase !== 'over'; i++) for (const e of M.step(1 / 60, null)) { const l = c(e.k === 'goal' && !e.solo ? { ...e, how: M.goals.at(-1)?.how } : e, { score: M.score, period: M.period, periods: M.periods, t: M.t, extra: M.extra, big: true }); if (l) { said++; assert.ok(l.bits.length, e.k); for (const b of l.bits) assert.ok(list[b], b); assert.doesNotMatch(l.text, /undefined|NaN/); } }
    assert.equal(M.phase, 'over'); assert.ok(said > 3 && said < i / 60 / 5, `${said} lines in ${Math.round(i / 60)} s`);
  }
});
test('a big save is one that beats most of the others in that game, in every league', async () => { const { isBig } = await import('../src/keeps.js'); assert.ok(!isBig(1, [])); assert.ok(isBig(1.4, [])); assert.ok(isBig(0.9, [0.5, 0.6, 0.7, 1])); assert.ok(!isBig(0.7, [0.5, 0.6, 0.7, 1])); });
