import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../src/keeps.js';
import { buildTape, SLOTS } from '../src/tape.js';
import { DRILLS } from '../src/logic.js';
import { samplePlay, idlePose } from '../src/play.js';
import { castOf, planScene } from '../src/team.js';

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
// a round's film as main.js makes it: 90 moments a second, the puck flies past on its own
function film(id = 'kill', seed = 4) {
  const drill = DRILLS.find(d => d.id === id), C = castOf(drill), S = planScene({ drill, group: C.groups[0], level: 3, kmh: 80, gloveLeft: true, rnd: rng(seed) }), T = buildTape(), end = S.tR + 0.5;
  for (let t = S.tR - 3; t < end + 1; t += 1 / 90) { const n = Array(29).fill(0); n[SLOTS.puck] = Math.sin(t * 9); n[SLOTS.head + 1] = 1.6; for (const q of [SLOTS.gloveQ, SLOTS.blockerQ, SLOTS.headQ]) n[q + 3] = 1; T.add(t, { n, men: C.men.map((_, i) => ({ play: S.men[i] ?? null, t })) }); }
  return { C, S, f: { saved: true, released: S.tR, end, from: S.shot.from, stood: null, tape: T.cut(), men: C.men, left: true, standY: 1.7, vr: true } };
}
const poseOf = f => (m, i) => (m.play ? samplePlay(m.play, m.t) : idlePose(f.men[i])), about = { drill: 'kill', level: 1, kmh: 81.6, part: 'glove', place: 'HG' };
const box = (o = {}) => ({ get length() { return Object.keys(o).length; }, key: i => Object.keys(o)[i], getItem: k => o[k] });

test('a save you keep looks the same when it is read again', () => {
  for (const id of ['kill', 'break', 'three']) {
    const { f, S } = film(id), o = JSON.parse(JSON.stringify(K.pack(f, poseOf(f), about))), g = K.unpack(o); assert.ok(K.isKeep(o)); assert.equal(g.men.length, f.men.length);
    for (let t = -0.55; t < 0.9; t += 0.013) {
      const a = f.tape.at(S.tR + t), b = g.tape.at(t); assert.ok(Math.abs(a.n[SLOTS.puck] - b.n[SLOTS.puck]) < 1e-3, `puck at ${t.toFixed(2)}`);
      a.men.forEach((m, i) => { const p = poseOf(f)(m, i), q = b.men[i].pose; assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.01, `${id}: ${i} is somewhere else`); assert.ok(Math.hypot(p.blade.a - q.blade.a, p.blade.b - q.blade.b) < 0.05, `${id}: blade of ${i}, ${Math.hypot(p.blade.a - q.blade.a, p.blade.b - q.blade.b).toFixed(3)} m off at ${t.toFixed(2)}`); assert.equal(p.s, q.s); });
    }
  }
});
test('it is small enough to keep all of them in the browser', () => {
  const { f } = film(), size = JSON.stringify(K.pack(f, poseOf(f), about)).length; assert.ok(size * K.MOST < 2.5e6, `${Math.round(size / 1000)} kB each`);
});
test('only whole saves are read, the newest first, and nothing else in the browser is touched', () => {
  const { f } = film('break'), o = at => K.pack(f, poseOf(f), about, at), a = o(1e12), b = o(2e12), all = { other: '1', [K.KEEPS + a.id]: JSON.stringify(a), [K.KEEPS + b.id]: JSON.stringify(b), [K.KEEPS + 'x']: '{half', [K.KEEPS + 'y']: '{"v":1}', [K.KEEPS + 'z']: 'null' };
  assert.deepEqual(K.readKeeps(box(all)).map(o => o.id), [b.id, a.id]); assert.deepEqual(K.readKeeps(box()), []); assert.throws(() => K.unpack({ ...a, n: a.n.slice(0, 400) }));
});
test('the best of a round: hard, close and far from the body come first', () => {
  const easy = K.worth({ kmh: 50, time: 0.9, reach: 0.1 }); assert.ok(K.worth({ kmh: 90, time: 0.9, reach: 0.1 }) > easy && K.worth({ kmh: 50, time: 0.3, reach: 0.1 }) > easy && K.worth({ kmh: 50, time: 0.9, reach: -0.7 }) > easy);
  let list = []; for (const w of [3, 9, 1, 7, 5, 8, 2, 6]) list = K.best(list, { worth: w }); assert.deepEqual(list.map(f => f.worth), [9, 8, 7, 6, 5, 3]);
  assert.equal(K.titleOf(about), 'High glove, 82 km/h');
});
