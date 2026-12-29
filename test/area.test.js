import test from 'node:test';
import assert from 'node:assert/strict';
import { areaSize, tooSmall } from '../src/area.js';
const box = (w, l, turn = 0) => [[-w, -l], [w, -l], [w, l], [-w, l]].map(([x, z]) => ({ x: (x * Math.cos(turn) - z * Math.sin(turn)) / 2, z: (x * Math.sin(turn) + z * Math.cos(turn)) / 2 }));
test('the play area is measured at any angle, and a small or unknown one is reported', () => {
  for (const turn of [0, 0.4, 1.2]) { const s = areaSize(box(1, 3, turn)); assert.ok(Math.abs(s.w - 1) < 1e-6 && Math.abs(s.l - 3) < 1e-6); }
  assert.ok(tooSmall(areaSize(box(1, 1)))); assert.ok(tooSmall(areaSize(box(1, 3)))); assert.ok(tooSmall(areaSize([]))); assert.ok(!tooSmall(areaSize(box(2, 2.5, 0.7))));
});
