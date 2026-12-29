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
test('the pads keep their size and tilt: skates out along the ice, same gap at the knees, room under them', () => {
  const pads = (y, close = 0) => L.bodyShapes({ x: 0, y, z: 0 }, 1.7, close).filter(s => s.name.endsWith('pad'));
  const corners = s => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const t = 2 * Math.atan2(s.q.z, s.q.w), x = a * s.h.x, y = b * s.h.y; return { x: s.c.x + x * Math.cos(t) - y * Math.sin(t), y: s.c.y + x * Math.sin(t) + y * Math.cos(t), knee: b > 0 }; });
  const hits = (x, y, close, py = L.PUCK_R) => L.bodyShapes({ x: 0, y, z: 0 }, 1.7, close).some(s => L.touches({ x, y: py, z: 0 }, s));
  let last = 0; for (const [y, close] of [[1.7, 0], [1.55, 0], [1.4, 0], [1.3, 0], [1.2, 0], [1.1, 0], [1.19, 0.3], [1.19, 0.7], [1.19, 1]]) {
    const [l, r] = pads(y, close), k = corners(r), m = corners(l);
    assert.ok(Math.abs(r.h.x * 2 - L.PAD.w) + Math.abs(r.h.y * 2 - L.PAD.h) < 1e-9, 'same size'); assert.ok(Math.abs(Math.min(...k.map(c => c.y))) < 1e-9, 'stands on the ice');
    assert.ok(Math.abs(Math.min(...k.map(c => c.x)) - Math.max(...m.map(c => c.x)) - L.PAD.gap * (1 - close)) < 1e-9, 'gap at the knees');
    const skate = Math.max(...k.filter(c => !c.knee).map(c => c.x)); if (!close) { assert.ok(skate >= last, 'skates go out'); last = skate; }
  }
  const mid = pads(1.2)[1].c.x; assert.equal(hits(0, 1.2, 0), false); assert.equal(hits(mid, 1.2, 0), false, 'a puck fits under the middle of the pad'); assert.equal(hits(mid, 1.2, 0, 0.3), true);
  for (const x of [0, 0.2, 0.4, 0.8]) assert.equal(hits(x, 1.19, 1), true, 'the button leaves no way through'); assert.equal(hits(0, 1.7, 0), false);
});

test('round length stays on the slider, and each length keeps its own best result', () => {
  assert.deepEqual([undefined, 'x', 1, 12, 13, 50, 999].map(L.clampShots), [10, 10, 5, 10, 15, 50, 100]);
  assert.equal(L.bestKey({ drill: 'mixed', level: 1, shots: 10 }), 'mixed1'); // as saved by older versions
  assert.notEqual(L.bestKey({ drill: 'mixed', level: 1, shots: 50 }), L.bestKey({ drill: 'mixed', level: 1, shots: 10 }));
});

const mul = (a, b) => ({ w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z, x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w });
const about = (x, y, z, a) => ({ x: x * Math.sin(a / 2), y: y * Math.sin(a / 2), z: z * Math.sin(a / 2), w: Math.cos(a / 2) }), FACE = about(0, 1, 0, Math.PI / 2); // board to the shooter, fingers down
const from = (p, a) => ({ x: p.x - a.x, y: p.y - a.y, z: p.z - a.z }), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;

test('the stick is one stiff piece of real size, fixed in the blocker hand; only the ice turns it', () => {
  const a = L.stickPose({ x: 0.4, y: 1.3, z: -0.4 }, FACE), b = L.stickPose({ x: 0.9, y: 1.5, z: -0.7 }, FACE);
  assert.ok(a.heel.x < 0.4 && a.heel.z < -0.4 && a.toe.x < -0.99, 'blade in front, towards the middle');
  assert.ok(gap(from(b.heel, a.heel), { x: 0.5, y: 0.2, z: -0.3 }) < 1e-9, 'follows every centimetre of the hand');
  const t = L.stickPose({ x: 0.4, y: 1.3, z: -0.4 }, mul(about(0, 0, 1, 0.5), FACE)); assert.ok(gap(t.tip, a.tip) > 0.3, 'a turned blocker swings the blade');
  const stance = L.stickPose({ x: 0.4, y: 0.6, z: -0.4 }, FACE); assert.ok(Math.abs(stance.heel.y - stance.tip.y) < 0.01 && stance.heel.y < 0.01, 'flat on the ice in a stance');
  // every way to hold it, also low over the ice: same shape, never through the ice, no jumps
  for (let i = 0; i < 300; i++) {
    const axis = [Math.sin(i), Math.cos(i * 1.7), Math.sin(i * 2.3 + 1)], l = Math.hypot(...axis), q0 = about(axis[0] / l, axis[1] / l, axis[2] / l, i * 0.37); let last = null;
    for (let y = 1.5; y > 0.12; y -= 0.004) {
      const hand = { x: 0.3, y, z: -0.4 }, s = L.stickPose(hand, q0, i % 2 ? 1 : -1);
      assert.ok(Math.abs(gap(s.heel, s.tip) - 0.39) < 1e-6 && Math.abs(Math.acos(dot(s.dir, s.toe)) * 180 / Math.PI - 63) < 0.01, 'shape kept');
      assert.ok(Math.abs(gap(s.heel, hand) - gap(a.heel, { x: 0.4, y: 1.3, z: -0.4 })) < 0.01, `hand off the stick at ${y}`);
      assert.ok(Math.min(s.heel.y, s.tip.y) > 0.0035, `through the ice at ${y}`);
      if (last) assert.ok(gap(s.tip, last) < 0.1, `jumps ${gap(s.tip, last).toFixed(2)} m at ${y.toFixed(2)}`); last = s.tip;
    }
  }
});

test('the puck leaves a surface by its angle, its speed and how it moves', () => {
  const v = { x: 0, y: 0, z: 20 }, face = a => ({ x: Math.sin(a), y: 0, z: -Math.cos(a) }), deg = r => Math.atan2(r.x, -r.z) * 180 / Math.PI;
  const flat = L.bounce(v, face(0), 'stick'); assert.ok(Math.abs(flat.x) < 1e-9 && flat.z < 0 && flat.z > -20, 'straight back, slower');
  let was = 0; for (const a of [10, 20, 30, 40, 50, 60]) { const r = L.bounce(v, face(a * Math.PI / 180), 'stick'); assert.ok(r.x > 0 && deg(r) > was && deg(r) > a, `turned ${a}`); was = deg(r); assert.ok(Math.hypot(r.x, r.z) < 20); }
  assert.ok(Math.hypot(...Object.values(L.bounce(v, face(70 * Math.PI / 180), 'stick'))) > 15, 'a glancing touch keeps its speed');
  assert.ok(L.bounce(v, face(0), 'stick', { x: 0, y: 0, z: 5 }).z > flat.z, 'a stick that gives way kills the puck'); assert.ok(L.bounce(v, face(0), 'stick', { x: 0, y: 0, z: -5 }).z < flat.z, 'a poke sends it out');
  assert.equal(L.bounce({ x: 0, y: 0, z: -5 }, face(0), 'stick'), null);
});
test('a shot along the ice is steered by the blade, out or into the net', () => {
  const shoot = (yaw, x = 0.05) => {
    const f = { x, y: L.PUCK_R, z: -8 }, s = { from: f, ...L.launch(f, { x, y: L.PUCK_R, z: L.GOAL_Z }, 80) }, q = mul(about(0, 1, 0, yaw), FACE), one = L.stickPose({ x: 0.3, y: 0.6, z: 0 }, q), mid = one.shapes[0].c;
    const gear = L.stickPose({ x: 0.3 + x - mid.x, y: 0.6, z: -0.6 - mid.z }, q).shapes; let hit = null; for (let t = 0; t < s.time && !hit; t += 1 / 72) hit = L.firstTouch(s, t, t + 1 / 72, gear, gear);
    assert.ok(hit, 'hits the blade'); return { hit, path: L.freePath(hit.point, hit.v), gear };
  };
  const straight = shoot(0), left = shoot(0.5), right = shoot(-0.5);
  assert.ok(straight.hit.v.z < 0 && L.outcome(straight.path, straight.gear) === 'clear'); assert.ok(left.hit.v.x * right.hit.v.x < 0, 'to the side it faces');
  assert.ok(straight.hit.v.y > 0, 'a blade that leans back lifts it');
  const f = { x: 0.3, y: L.PUCK_R, z: -0.5 }; assert.equal(L.outcome(L.freePath(f, { x: 0.5, y: 0, z: 12 }), []), 'goal'); assert.equal(L.outcome(L.freePath(f, { x: 12, y: 0, z: 8 }), []), 'clear');
  for (const p of L.freePath({ x: 0, y: 0.6, z: -1 }, { x: 1, y: 2, z: -6 }).path) assert.ok(p.y >= L.PUCK_R - 1e-9);
});
test('the go-down button: held or tapped, and never by the press that started the round', () => {
  const run = (tap, presses) => { const b = { ready: false, was: false, on: false }; return [...presses].map(p => (L.goDownButton(b, p === '1', tap) ? 'd' : '.')).join(''); };
  assert.equal(run(false, '110011100110'), '....ddd..dd.');
  assert.equal(run(true, '110011100110010'), '....ddddd....dd');
});
