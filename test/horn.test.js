import test from 'node:test';
import assert from 'node:assert/strict';
import { horn, BLAST, LENGTH } from '../src/horn.js';
import { flourish, isNice, LENGTH as FLOURISH } from '../src/flourish.js';
test('the goal horn is short, loud, in tune and ends in silence', () => {
  const r = 24000, x = horn(r), part = (a, b) => x.subarray(Math.round(a * r), Math.round(b * r)), loud = p => Math.sqrt(p.reduce((s, v) => s + v * v, 0) / p.length);
  assert.ok(BLAST <= 1 && LENGTH <= 2); assert.equal(x.length, Math.round(LENGTH * r)); assert.ok(x.every(v => Number.isFinite(v) && Math.abs(v) <= 1));
  assert.ok(loud(part(0.3, 0.9)) > 0.3); assert.ok(loud(part(LENGTH - 0.05, LENGTH)) < 0.01, 'a click at the end');
  const tone = f => { let a = 0, b = 0; part(0.3, 0.9).forEach((v, i, p) => { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / p.length); a += v * w * Math.cos(2 * Math.PI * f * i / r); b += v * w * Math.sin(2 * Math.PI * f * i / r); }); return Math.hypot(a, b); };
  for (const f of [185, 233.1, 277.2]) assert.ok(tone(f) > 4 * tone(f + 18), `no clear tone at ${f} Hz`);
});
test('the sound of a nice glove save is short and clean, and only for the hard ones', () => {
  const x = flourish(24000); assert.ok(FLOURISH <= 1); assert.ok(x.every(v => Number.isFinite(v) && Math.abs(v) <= 1)); assert.ok(Math.abs(x[x.length - 1]) < 0.001);
  const head = { x: 0, y: 1.5, z: 0 }; assert.ok(isNice(100, { x: -0.7, y: 1, z: -0.3 }, head, 110)); assert.ok(isNice(100, { x: -0.4, y: 1.1, z: -0.3 }, head, 110)); assert.ok(!isNice(60, { x: -0.7, y: 1, z: -0.3 }, head, 110), 'too slow'); assert.ok(!isNice(100, { x: -0.2, y: 0.8, z: -0.3 }, head, 110), 'straight into the glove');
});
