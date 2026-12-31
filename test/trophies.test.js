import test from 'node:test';
import assert from 'node:assert/strict';
import { trophiesOf } from '../src/trophies.js';
import { SKILLS } from '../src/arcade.js';

test('an empty shelf stays empty, and what you win stands on it, the best first', () => {
  assert.deepEqual(trophiesOf(), []); assert.deepEqual(trophiesOf({ past: [], career: { past: [], medals: [] }, arcade: { skills: {} } }), []);
  const list = trophiesOf({ past: [[29000000, 0, 1, 6, 1, 10], [29000000, 0, 4, 6, 0, 10]], career: { past: [{ champion: true, name: 'GOOLI', level: 1, year: 2 }, { champion: false, name: 'GOOLI', level: 1, year: 1 }], medals: [{ year: 1, kind: 'U18', place: 1, name: 'FINLAND' }, { year: 2, kind: 'U18', place: 3, name: 'FINLAND' }, { year: 3, kind: 'U18', place: 6, name: 'FINLAND' }] }, arcade: { skills: { [SKILLS[0].id + ':0']: [7, 3], [SKILLS[1].id + ':2']: [50, 0] } } });
  assert.deepEqual(list.map(t => [t.kind, t.metal]), [['cup', 3], ['cup', 3], ['cup', 3], ['medal', 3], ['medal', 1]]);
  for (const t of list) assert.ok(t.name && t.when && !/undefined|null|NaN/.test(t.name + t.when), t.name);
});
