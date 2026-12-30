import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import { ICE, hitSound } from '../src/ice.js';
const head = { x: 0, y: 1.4, z: 0 }, place = (x, y, from = { x: 0, z: -6 }, o) => L.goalPlace({ at: { x, y }, from, off: false, head, gloveLeft: true, ...o });
test('goals land in the right box of the goal sheet', () => {
  assert.equal(place(-0.7, 1), 'HG'); assert.equal(place(0.7, 1), 'HB'); assert.equal(place(0.1, 1.1), 'TC'); assert.equal(place(0.05, 0.05), '5H'); assert.equal(place(-0.7, 0.05), 'LG'); assert.equal(place(0.7, 0.05), 'LB');
  assert.equal(place(-0.7, 0.05, { x: 3, z: -5 }, { head: { ...head, x: 0.3 } }), 'FG'); assert.equal(place(0.7, 0.05, { x: -3, z: -5 }, { head: { ...head, x: -0.3 } }), 'FB'); assert.equal(place(-0.7, 0.05, { x: -3, z: -5 }, { head: { ...head, x: -0.3 } }), 'LG', 'the near side');
  assert.equal(place(-0.7, 0.05, undefined, { off: true }), 'OFF'); assert.equal(place(0.7, 0.05, undefined, { head: { ...head, x: -0.6 } }), 'OUT'); assert.equal(place(-0.7, 1, undefined, { gloveLeft: false }), 'HB');
  const ids = new Set(L.PLACES.map(p => p[0])); assert.equal(ids.size, 9);
});
test('the posts ring: some shots go in off the iron, some fly out, none slip through it', () => {
  let i = 0, o = 0; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647; let n = 3;
  for (let k = 0; k < 400; k++) {
    const t = L.atPost(L.pickTarget(['GH', 'BH', 'GL', 'BL', 'TC'][k % 5], true, rnd), rnd), from = { x: (rnd() - 0.5) * 8, y: L.PUCK_R, z: -7 }, s = { from, ...L.launch(from, t, 90) }; let hit = null; for (let q = 0; q < s.time && !hit; q += 1 / 72) hit = L.firstTouch(s, q, Math.min(s.time, q + 1 / 72), L.POSTS, L.POSTS);
    if (!hit) { assert.ok(Math.abs(t.x) < 0.915 && t.y < 1.22, 'straight through the pipe'); continue; } assert.equal(hit.part, 'post'); L.outcome(L.freePath(hit.point, hit.v), L.POSTS) === 'goal' ? i++ : o++;
  }
  assert.ok(i > 40 && o > 80, `${i} in, ${o} out`);
});
test('about one shot in ten goes to top center, and it lands in that box', () => {
  for (const d of L.DRILLS.filter(d => d.zones.length > 8)) { const k = d.zones.filter(z => z === 'TC').length / d.zones.length; assert.ok(k > 0.08 && k < 0.12, d.id); }
  assert.ok(L.DRILLS.filter(d => d.zones.includes('TC')).length > 10); for (let k = 0; k < 300; k++) { const t = L.pickTarget('TC', true); assert.equal(place(t.x, t.y), 'TC'); const p = L.atPost(t, Math.random); assert.ok(p.y > t.y && p.x === t.x, 'off the bar'); }
});
test('normal shots never touch the posts', () => { for (const z of Object.keys(L.ZONE_NAMES)) for (let k = 0; k < 200; k++) { const p = L.pickTarget(z, true); assert.ok(!L.POSTS.some(s => L.touches(p, s))); } });
test('every sound of the ice is short and clean', () => {
  for (const k in ICE) { const x = ICE[k](24000); assert.ok(x.length < 24000 && x.every(v => Number.isFinite(v) && Math.abs(v) <= 1) && Math.abs(x[x.length - 1]) < 0.02, k); } for (const p of ['left pad', 'right pad', 'body', 'arm', 'mask', 'stick', 'blocker', 'post']) assert.ok(ICE[hitSound(p)], p);
});
