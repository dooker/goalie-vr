import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';

test('targets are inside the net and follow the glove hand', () => {
  for (const zone of Object.keys(L.ZONE_NAMES)) for (let i = 0; i < 200; i++) {
    const p = L.pickTarget(zone, i % 2 === 0);
    assert.ok(Math.abs(p.x) < L.NET_W / 2 - L.PUCK_R && p.y < L.NET_H - L.PUCK_R);
    if (zone[0] === 'G') assert.ok(i % 2 === 0 ? p.x < 0 : p.x > 0);
  }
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

test('round length stays on the slider, and each length keeps its own best result', () => {
  assert.deepEqual([undefined, 'x', 1, 12, 13, 50, 999].map(L.clampShots), [10, 10, 5, 10, 15, 50, 100]);
  assert.equal(L.bestKey({ drill: 'mixed', level: 1, shots: 10 }), 'mixed1'); // as saved by older versions
  assert.notEqual(L.bestKey({ drill: 'mixed', level: 1, shots: 50 }), L.bestKey({ drill: 'mixed', level: 1, shots: 10 }));
});

test('the stick is fixed in the blocker hand, and only the ice moves it', () => {
  const mul = (a, b) => ({ w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z, x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w });
  const about = (x, y, z, a) => ({ x: x * Math.sin(a / 2), y: y * Math.sin(a / 2), z: z * Math.sin(a / 2), w: Math.cos(a / 2) }), face = about(0, 1, 0, Math.PI / 2); // board to the shooter, fingers down
  const from = (p, a) => ({ x: p.x - a.x, y: p.y - a.y, z: p.z - a.z }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const a = L.stickPose({ x: 0.4, y: 1.3, z: -0.4 }, face), b = L.stickPose({ x: 0.9, y: 1.5, z: -0.7 }, face);
  assert.ok(a.heel.x < 0.4 && a.heel.z < -0.4 && a.toe.x < -0.99, 'blade in front, towards the middle');
  assert.ok(gap(from(b.blade, a.blade), { x: 0.5, y: 0.2, z: -0.3 }) < 1e-9, 'follows every centimetre of the hand');
  const t = L.stickPose({ x: 0.4, y: 1.3, z: -0.4 }, mul(about(0, 0, 1, 0.5), face)); assert.ok(gap(t.blade, a.blade) > 0.3, 'a turned blocker swings the blade');
  // every way to hold it, also low over the ice: same length, never through the ice, no jumps
  for (let i = 0; i < 300; i++) {
    const axis = [Math.sin(i), Math.cos(i * 1.7), Math.sin(i * 2.3 + 1)], l = Math.hypot(...axis), q0 = about(axis[0] / l, axis[1] / l, axis[2] / l, i * 0.37); let last = null;
    for (let y = 1.5; y > 0.12; y -= 0.004) {
      const hand = { x: 0.3, y, z: -0.4 }, s = L.stickPose(hand, q0, i % 2 ? 1 : -1);
      assert.ok(Math.abs(gap(s.heel, hand) - L.STICK.length) < 1e-6); assert.ok(s.heel.y > 0.049 && s.heel.y + s.toe.y * 0.3 > 0.049, `through the ice at ${y}`);
      if (last) assert.ok(gap(s.blade, last) < 0.09, `jumps ${gap(s.blade, last).toFixed(2)} m at ${y.toFixed(2)}`); last = s.blade;
    }
  }
});
