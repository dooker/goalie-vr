import test from 'node:test';
import assert from 'node:assert/strict';
import { FEEL, feel, handOf } from '../src/feel.js';
import { BOUNCE } from '../src/logic.js';
const total = b => b.reduce((s, x) => s + x.strength * x.ms, 0);
test('every save can be felt, and the beats come one after the other', () => {
  for (const part of ['glove', ...Object.keys(BOUNCE).filter(p => p !== 'post')]) {
    const b = feel(part); assert.ok(b.length && b[0].at === 0, part); assert.ok(total(b) > 50, `${part} is too weak`);
    b.forEach((x, i) => { assert.ok(x.strength > 0 && x.strength <= 1 && x.ms >= 50, part); if (i) assert.ok(x.at > b[i - 1].at + b[i - 1].ms, `${part}: a beat cuts off the one before`); });
    assert.ok(b.at(-1).at + b.at(-1).ms < 400, `${part} goes on for too long`);
  }
});
test('a catch is the strongest feeling in the hands, and no two pieces of the hands feel the same', () => {
  for (const p of ['open glove', 'closed glove', 'blocker', 'stick']) assert.ok(total(feel('glove')) > total(feel(p)), p);
  const of = ['glove', 'open glove', 'closed glove', 'blocker', 'stick'].map(p => JSON.stringify(FEEL[p])); assert.equal(new Set(of).size, of.length);
});
test('a slow puck is felt less, but it is felt; a catch always counts in full', () => {
  assert.ok(feel('blocker', 2)[0].strength < feel('blocker', 30)[0].strength); assert.ok(feel('left pad', 0)[0].strength > 0.2); assert.deepEqual(feel('glove', 1), feel('glove', 40));
});
test('the hand that made the save feels it, the body is felt in both', () => {
  for (const p of ['glove', 'open glove', 'closed glove']) assert.equal(handOf(p), 'glove'); for (const p of ['blocker', 'stick']) assert.equal(handOf(p), 'stick'); for (const p of ['left pad', 'mask', 'body', 'arm']) assert.equal(handOf(p), 'both');
});
