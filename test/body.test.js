import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import { goalieBody, facing, ARM } from '../src/body.js';
const ready = [{ x: -0.42, y: 0.85, z: -0.4 }, { x: 0.42, y: 0.8, z: -0.4 }], tall = { x: 0, y: 1.62, z: 0 }, low = { x: 0, y: 1.35, z: 0 };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), stops = (b, x, y) => { const s = { from: { x, y, z: -3 }, v: { x: 0, y: 0, z: 25 }, time: 3.9 / 25, slide: true }; let h = null; for (let t = 0; t < s.time && !h; t += 1 / 72) h = L.firstTouch(s, t, Math.min(s.time, t + 1 / 72), b.shapes, b.shapes); return h?.part ?? null; };
test('no puck goes through the goalie: chest, belly, shoulders, arms', () => {
  for (const [name, head] of [['standing', tall], ['crouching', low], ['on the knees', { x: 0, y: 1.15, z: 0 }]]) {
    const b = goalieBody(head, 1.62, 0, ready), mid = { x: (b.neck.x + b.hips.x) / 2, y: (b.neck.y + b.hips.y) / 2 };
    for (const [x, y, what] of [[0, b.neck.y - 0.08, 'chest'], [0, mid.y, 'middle'], [0.18, mid.y, 'side'], [0, b.hips.y, 'hips']]) assert.ok(stops(b, x, y), `${name}: through the ${what}`);
    for (const l of b.limbs) for (const k of [0.1, 0.5, 0.9]) assert.ok(stops(b, l.a.x + (l.b.x - l.a.x) * k, l.a.y + (l.b.y - l.a.y) * k), `${name}: through a limb`);
  }
});
test('the real holes stay open: five-hole, beside the body, under a raised arm', () => {
  const b = goalieBody(tall, 1.62, 0, ready); assert.equal(stops(b, 0, L.PUCK_R), null); assert.equal(stops(goalieBody(low, 1.62, 0, ready), 0, 0.12), null);
  assert.equal(stops(b, 0.8, 1), null); const up = goalieBody(tall, 1.62, 0, [ready[0], { x: 0.65, y: 1.5, z: -0.2 }]); assert.equal(stops(up, 0.5, 1), null);
});
test('arms reach the hands, keep their length, and nothing jumps while the goalie moves', () => {
  let last = null;
  for (let i = 0; i <= 720; i++) { // ten seconds at 72 a second: up and down, hands all over
    const t = i / 72, head = { x: 0.3 * Math.sin(t), y: 1.38 + 0.24 * Math.cos(t * 1.7), z: 0.1 * Math.sin(t * 2) }, w = [-1, 1].map(s => ({ x: head.x + s * (0.38 + 0.18 * Math.sin(t * 2.3 + s)), y: head.y - 0.5 + 0.35 * Math.sin(t * 1.9 + s * 2), z: head.z - 0.3 + 0.12 * Math.sin(t * 2.9 + s) }));
    const b = goalieBody(head, 1.62, 0, w, facing(head, w)), arms = [b.limbs[1], b.limbs[2], b.limbs[4], b.limbs[5]];
    assert.ok(far(arms[1].b, w[0]) < 1e-9 && far(arms[3].b, w[1]) < 1e-9); for (const [u, f] of [[arms[0], arms[1]], [arms[2], arms[3]]]) { const long = Math.max(1, far(u.a, f.b) / 0.567); assert.ok(Math.abs(far(u.a, u.b) - ARM.upper * long) < 0.002 && Math.abs(far(f.a, f.b) - ARM.fore * long) < 0.002, 'an arm changes length'); }
    const now = [b.neck, b.hips, ...b.limbs.flatMap(l => [l.a, l.b])]; assert.ok(now.every(p => Number.isFinite(p.x + p.y + p.z)));
    if (last) now.forEach((p, j) => assert.ok(far(p, last[j]) < 0.06, `point ${j} jumps ${far(p, last[j]).toFixed(3)} m at ${t.toFixed(2)} s`)); last = now;
  }
});
test('a puck that hits the chest of a crouching goalie drops there, it does not slide on into the net', () => {
  for (const y of [1.5, 1.35, 1.2]) for (const x of [-0.12, 0, 0.12]) { const b = goalieBody({ x: 0, y, z: 0 }, 1.62, 0, ready).shapes, s = { from: { x, y: y - 0.45, z: -3 }, v: { x: 0, y: 0, z: 25 }, time: 3.9 / 25, slide: true }; let h = null; for (let t = 0; t < s.time && !h; t += 1 / 72) h = L.firstTouch(s, t, t + 1 / 72, b, b); assert.equal(h.part, 'body'); assert.equal(L.outcome(L.freePath(h.point, h.v), b), 'clear', `head at ${y}, puck at ${x}`); }
});
