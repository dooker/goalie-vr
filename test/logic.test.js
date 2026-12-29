import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';

test('every shot is on net and passes through its target', () => {
  for (const d of L.DRILLS) for (let kmh = 40; kmh <= 140; kmh += 20) for (let i = 0; i < 300; i++) {
    const s = L.makeShot(d, kmh, i % 2 === 0), p = L.puckAt(s, s.time);
    assert.ok(Math.abs(p.x - s.target.x) < 1e-9 && Math.abs(p.y - s.target.y) < 1e-9 && Math.abs(p.z - L.GOAL_Z) < 1e-9);
    assert.ok(Math.abs(p.x) < L.NET_W / 2 - L.PUCK_R && p.y < L.NET_H - L.PUCK_R);
    for (let t = 0; t <= s.time; t += 0.02) assert.ok(L.puckAt(s, t).y > 0);
  }
});
test('glove shots follow the glove hand', () => {
  const g = L.DRILLS.find(d => d.id === 'glove');
  for (let i = 0; i < 50; i++) { assert.ok(L.makeShot(g, 60, true).target.x < 0); assert.ok(L.makeShot(g, 60, false).target.x > 0); }
});
test('fastest puck cannot tunnel through a glove at a low frame rate', () => {
  const s = { from: { x: 0, y: 1, z: -9 }, ...L.launch({ x: 0, y: 1, z: -9 }, { x: 0, y: 1, z: L.GOAL_Z }, 140) };
  const tHalf = s.time * 0.8, c = L.puckAt(s, tHalf), glove = [{ name: 'glove', c, r: 0.05 }];
  let hit = null; for (let t = 0; t < s.time && !hit; t += 0.05) hit = L.firstTouch(s, t, t + 0.05, glove, glove);
  assert.equal(hit?.part, 'glove');
});
test('rotated box collision', () => {
  const q = { x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 }, box = { c: { x: 0, y: 0, z: 0 }, h: { x: 0.5, y: 0.05, z: 0.05 }, q };
  assert.ok(L.touches({ x: 0, y: 0.45, z: 0 }, box)); assert.ok(!L.touches({ x: 0.45, y: 0, z: 0 }, box));
});
test('butterfly closes the five-hole, standing leaves it open', () => {
  const p = { x: 0, y: L.PUCK_R, z: 0 };
  const hit = y => L.bodyShapes({ x: 0, y, z: 0 }, 1.7).some(s => L.touches(p, s));
  assert.equal(hit(1.7), false); assert.equal(hit(1.1), true);
});
