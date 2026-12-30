import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import * as P from '../src/play.js';
import { castOf, planScene } from '../src/team.js';
import { sum } from '../src/stats.js';

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
const by = id => L.DRILLS.find(d => d.id === id), plans = (id, level, n = 60) => { const drill = by(id), C = castOf(drill); return Array.from({ length: n }, (_, i) => planScene({ drill, group: C.groups[i % C.groups.length], level, kmh: 80, gloveLeft: true, rnd: rng(i * 97 + level) })); };

test('every drill is in one folder, and each folder has room for its drills in the menu', () => {
  assert.equal(new Set(L.DRILLS.map(d => d.id)).size, L.DRILLS.length); assert.equal(L.FOLDERS.length, 5);
  for (const d of L.DRILLS) assert.ok(L.FOLDERS.some(f => f.id === d.in), d.id); for (const f of L.FOLDERS) { const n = L.inFolder(f.id).length; assert.ok(n >= 3 && n <= 6, `${f.name}: ${n}`); }
});
test('a folder counts all its drills together', () => {
  const r = (drill, shots, saves) => [1, drill, 0, 60, shots, saves, 0, {}, 0, 90, {}, {}, null], o = sum([r('glove', 10, 9), r('low', 10, 5), r('two', 10, 0)], L.inFolder('basics').map(d => d.id), null, { glove0: 95, two0: 100 });
  assert.equal(o.rounds, 2); assert.equal(o.percent, 70); assert.equal(o.best, 95);
});
test('the new drills are what they say', () => {
  assert.ok(by('top').zones.every(z => /H$|TC/.test(z) && z !== '5H')); assert.ok(by('updown').turns[0].every(z => ['GL', 'BL', '5H'].includes(z)) && by('updown').turns[1].every(z => ['GH', 'BH', 'TC'].includes(z)));
  for (const s of plans('angle', 3)) assert.ok(Math.abs(s.shot.from.x) / Math.hypot(s.shot.from.x, s.shot.from.z - L.GOAL_Z) > 0.62, `from ${s.shot.from.x.toFixed(1)}, ${s.shot.from.z.toFixed(1)}`);
  const slaps = plans('slap', 3, 200); assert.ok(slaps.every(s => s.shot.type === 'slap' && s.shot.from.z < -11)); assert.ok(Math.abs(slaps.reduce((a, s) => a + s.shot.kmh, 0) / 200 / 80 - 1.2) < 0.06);
  for (const level of [0, 5]) for (const s of plans('cross', level)) assert.ok(s.once && s.passes.length);
  for (const [id, n, own] of [['one', 2, 1], ['over', 4, 1], ['five', 8, 3]]) for (const s of plans(id, 3, 20)) { const men = castOf(by(id)).men; assert.equal(Object.keys(s.men).length, n, id); assert.equal(Object.keys(s.men).filter(i => men[i].defend).length, own, id); }
});
test('quick release shows the corner for a shorter time at every level', () => {
  const tell = (id, level) => { const rnd = rng(5); let t = 0; for (let i = 0; i < 40; i++) t += P.makePlay({ player: i % 3, drill: by(id), level, kmh: 80, gloveLeft: true, rnd }).tell; return t; };
  P.LEVELS.forEach((_, i) => assert.ok(tell('late', i) < 0.7 * tell('hidden', i)));
});
test('nobody skates through the round corners of the boards', () => {
  const { x: X, near, far, r } = L.RINK, room = p => { const x = Math.max(0, Math.abs(p.x) - (X - r)), z = Math.max(0, p.z - (near - r), far + r - p.z); return r - Math.hypot(x, z); };
  for (const d of L.DRILLS.filter(d => d.cast)) for (const s of plans(d.id, 5, 24)) for (const i in s.men) for (let t = 0; t < s.end; t += 0.1) { const o = P.samplePlay(s.men[i], t); assert.ok(room(o) > 0.45, `${d.id}: ${room(o).toFixed(2)} m at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`); }
});
