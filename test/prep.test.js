import test from 'node:test';
import assert from 'node:assert/strict';
import { PREPS, PREP_MINUTES, cleanPrep, prepFor, prepText } from '../src/prep.js';
import { DRILLS, ZONE_NAMES } from '../src/logic.js';

test('every warm-up fills its time, with drills that exist, from easy to game speed', () => {
  for (const { id } of PREPS) for (const minutes of PREP_MINUTES.filter(Boolean)) {
    const parts = prepFor({ minutes, kind: id }), all = parts.reduce((s, p) => s + p.seconds, 0); assert.ok(Math.abs(all - minutes * 60) < 1e-6, `${id} ${minutes}`); assert.ok(parts.length >= 4 && parts.length <= 6);
    for (const p of parts) { assert.ok(DRILLS.some(d => d.id === p.drill), p.drill); assert.ok(p.seconds > 45, `${id} ${minutes} ${p.title}: too short`); assert.ok(p.pace <= 1); for (const z of p.zones ?? []) assert.ok(ZONE_NAMES[z], z); }
    assert.ok(parts[0].pace < parts.at(-1).pace); assert.equal(new Set(parts.map(p => p.title)).size, parts.length);
  }
});
test('what was saved is checked, and without a time there is no warm-up', () => {
  assert.deepEqual(cleanPrep(null), { minutes: 0, kind: 'coach' }); assert.deepEqual(cleanPrep({ minutes: 6, kind: 'nope' }), { minutes: 0, kind: 'coach' }); assert.deepEqual(cleanPrep({ minutes: 7, kind: 'team' }), { minutes: 7, kind: 'team' });
  assert.equal(prepText({ minutes: 0, kind: 'team' }), 'none'); assert.equal(prepText({ minutes: 5, kind: 'coach' }), '5 min, goalie coach');
});
