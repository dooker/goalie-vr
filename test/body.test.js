import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import { goalieBody, facing, shiftTo, SHIFT, ARM } from '../src/body.js';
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
    const s = shiftTo(head, w), b = goalieBody(head, 1.62, 0, w, facing({ ...head, x: head.x + s }, w), s), arms = [b.limbs[1], b.limbs[2], b.limbs[4], b.limbs[5]];
    assert.ok(far(arms[1].b, w[0]) < 1e-9 && far(arms[3].b, w[1]) < 1e-9); for (const [u, f] of [[arms[0], arms[1]], [arms[2], arms[3]]]) { const long = Math.max(1, far(u.a, f.b) / 0.567); assert.ok(Math.abs(far(u.a, u.b) - ARM.upper * long) < 0.002 && Math.abs(far(f.a, f.b) - ARM.fore * long) < 0.002, 'an arm changes length'); }
    const now = [b.neck, b.hips, ...b.limbs.flatMap(l => [l.a, l.b])]; assert.ok(now.every(p => Number.isFinite(p.x + p.y + p.z)));
    if (last) now.forEach((p, j) => assert.ok(far(p, last[j]) < 0.06, `point ${j} jumps ${far(p, last[j]).toFixed(3)} m at ${t.toFixed(2)} s`)); last = now;
  }
});
test('a puck that hits the chest of a crouching goalie drops there, it does not slide on into the net', () => {
  for (const y of [1.5, 1.35, 1.2]) for (const x of [-0.12, 0, 0.12]) { const b = goalieBody({ x: 0, y, z: 0 }, 1.62, 0, ready).shapes, s = { from: { x, y: y - 0.45, z: -3 }, v: { x: 0, y: 0, z: 25 }, time: 3.9 / 25, slide: true }; let h = null; for (let t = 0; t < s.time && !h; t += 1 / 72) h = L.firstTouch(s, t, t + 1 / 72, b, b); assert.equal(h.part, 'body'); assert.equal(L.outcome(L.freePath(h.point, h.v), b), 'clear', `head at ${y}, puck at ${x}`); }
});
const aside = (l, r) => [{ ...ready[0], x: ready[0].x + l }, { ...ready[1], x: ready[1].x + r }];
test('hands to the side take the body along: hips and pads most, the chest less, the head not at all', () => {
  assert.equal(shiftTo(tall, ready), 0); assert.equal(shiftTo(tall, aside(0.03, 0.03)), 0, 'standing ready is not a move');
  for (const way of [-1, 1]) for (const close of [0, 1]) {
    const w = aside(0.5 * way, 0.5 * way), s = shiftTo(tall, w), at = goalieBody(tall, 1.62, close, ready), b = goalieBody(tall, 1.62, close, w, 0, s); assert.ok(s * way > 0.25 && s * way < SHIFT.most, `both hands: ${s}`);
    const moved = (p, q) => (p.x - q.x) * way, pad = (o, n) => o.shapes.find(q => q.name === n).c;
    for (const n of ['left pad', 'right pad']) assert.ok(Math.abs(moved(pad(b, n), pad(at, n)) - Math.abs(s)) < 1e-9 && pad(b, n).y === pad(at, n).y, n); assert.equal(pad(b, 'mask').x, tall.x);
    assert.ok(Math.abs(moved(b.hips, at.hips) - Math.abs(s)) < 1e-9); assert.ok(moved(b.neck, at.neck) > 0.05 && moved(b.neck, at.neck) < moved(b.hips, at.hips) / 2);
    const one = shiftTo(tall, way < 0 ? aside(-0.5, 0) : aside(0, 0.5)) * way; assert.ok(one > 0.1 && one < s * way * 0.75, `one hand: ${one}`); assert.ok(way * shiftTo(tall, aside(9 * way, 9 * way)) <= SHIFT.most);
    const mid = { x: (b.neck.x + b.hips.x) / 2, y: (b.neck.y + b.hips.y) / 2 }; assert.ok(stops(b, mid.x, mid.y), 'a puck goes through the leaning belly'); const { x, y, z, w: k } = b.q; assert.ok(Math.abs(Math.hypot(x, y, z, k) - 1) < 1e-6);
  }
});
test('the catcher: closing on the puck is a catch, one that was shut before lets it bounce, letting go opens it', () => {
  const g = { k: 0, held: 0, shut: false }, run = (pressed, s) => { for (let t = 0; t < s; t += 1 / 72) L.squeeze(g, pressed, 1 / 72); return g; };
  run(true, 0.12); assert.equal(g.k, 1); assert.equal(g.shut, false, 'just closed: still a catch'); run(true, 0.2); assert.equal(g.shut, true); run(false, 0.02); assert.equal(g.shut, false); run(false, 0.12); assert.equal(g.k, 0);
  const s = { from: { x: 0, y: 1, z: -3 }, v: { x: 0, y: 0, z: 25 }, time: 3.9 / 25, slide: true }, at = name => { const b = [{ name, c: { x: 0, y: 1, z: -0.4 }, r: 0.12 }]; return L.firstTouch(s, 0, s.time, b, b); };
  assert.equal(at('glove').v, undefined); const off = at('closed glove'); assert.ok(off.v.z < 0, 'bounces back'); assert.equal(L.outcome(L.freePath(off.point, off.v), []), 'clear');
});
