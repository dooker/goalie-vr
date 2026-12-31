import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCaller } from '../src/caller.js';
import { makeMatch } from '../src/match.js';
import { rng } from '../src/dice.js';
const S = { score: [1, 2], period: 1, periods: 3, t: 100, big: true };

test('names are spoken, not spelled out, and the score is said from the leader', () => {
  const c = makeCaller({ names: ['TUNTURI', 'REVONTULI'] }), g = c({ k: 'goal', team: 1, by: '19', how: 'power play' }, S); assert.match(g.text, /^Goal! Revontuli, number 19\. On the power play\. Revontuli leads 2 to 1\.$/); assert.match(c({ k: 'goal', team: 0, by: '9' }, { ...S, score: [2, 2] }).text, /It is 2 all\.$/); assert.match(c({ k: 'over', winner: 0, how: 'shootout' }, { ...S, score: [3, 0] }).text, /Tunturi wins 3 to nothing in the shootout/);
  assert.equal(c({ k: 'star', i: 0, you: true, team: 1 }, S).wait, true); assert.equal(c({ k: 'boards' }, S), null); assert.equal(c({ k: 'horn' }, { ...S, period: 3 }), null);
});
test('only hard saves, and not one after the other', () => { const c = makeCaller({ names: ['A', 'B'] }); assert.equal(c({ k: 'save', part: 'pad' }, { ...S, big: false }), null); assert.ok(c({ k: 'save', part: 'pad' }, S)); assert.equal(c({ k: 'save', part: 'pad' }, { ...S, t: 104 }), null); assert.match(c({ k: 'save', part: 'glove' }, { ...S, t: 120 }).text, /save|caught|snatched/i); });
test('whole games: every line is a sentence, and he is not always talking', () => {
  for (let seed = 1; seed <= 4; seed++) { const M = makeMatch({ minutes: 5, periods: 1, level: seed % 3, heat: 1, rnd: rng(seed) }), c = makeCaller({ names: ['TUNTURI', 'POLAR BEARS'] }); let said = 0, i = 0; for (; i < 60 * 60 * 30 && M.phase !== 'over'; i++) for (const e of M.step(1 / 60, null)) { const l = c(e.k === 'goal' && !e.solo ? { ...e, how: M.goals.at(-1).how } : e, { score: M.score, period: M.period, periods: 1, t: M.t, big: true }); if (!l) continue; said++; assert.ok(l.text.length > 5 && l.text.length < 130 && !/undefined|NaN|null|\[object/.test(l.text), l.text); assert.ok(l.rank > 0); } assert.ok(said > 3 && said < i / 60 / 5, `${said} lines in ${Math.round(i / 60)} s`); }
});
test('a big save is one that beats most of the others in that game, in every league', async () => { const { isBig } = await import('../src/keeps.js'); assert.ok(!isBig(1, [])); assert.ok(isBig(1.4, [])); assert.ok(isBig(0.9, [0.5, 0.6, 0.7, 1])); assert.ok(!isBig(0.55, [0.5, 0.6, 0.7, 1])); });
