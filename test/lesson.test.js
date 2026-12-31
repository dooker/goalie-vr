import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EACH, FAULTS, PARTS, cleanLessons, faultOf, lastWords, lessonBits, makeLesson, roundOfLesson, stance, sumLesson } from '../src/lesson.js';
import { PAIRS, PAUSE, bestOf, cleanJuggles, cleanPause, makeJuggle, roundOfJuggle, sumJuggle } from '../src/juggle.js';
import { markFor } from '../src/routes.js';
const FROM = { x: -3, z: -6 }, RING = markFor(FROM), at = (dx = 0, dz = 0, o = {}) => stance({ from: FROM, head: { x: RING.x + dx, z: RING.z + dz, y: 1.55, speed: 0.1, ...o }, tall: 1.65, hands: { glove: 0.9, blocker: 0.85 } }), SAVE = { saved: true, zone: 'GH', part: 'glove' }, GOAL = { saved: false, zone: 'BH', part: '' };

test('on the ring and still there is nothing to say; beside it there is', () => {
  assert.equal(faultOf(at(), SAVE, 'place'), null); assert.equal(faultOf(at(0.45), SAVE, 'place'), 'right'); assert.equal(faultOf(at(-0.45), SAVE, 'place'), 'left');
  const l = Math.hypot(FROM.x - RING.x, FROM.z - RING.z), way = k => [(FROM.x - RING.x) / l * k, (FROM.z - RING.z) / l * k]; assert.equal(faultOf(at(...way(-0.5)), SAVE, 'place'), 'deep'); assert.equal(faultOf(at(...way(0.9)), SAVE, 'place'), 'out');
  assert.equal(faultOf(at(0, 0, { speed: 1.2 }), SAVE, 'still'), 'moving'); assert.equal(faultOf(at(0, 0, { y: 1 }), GOAL, 'hands'), 'early');
});
test('after a goal he always says something, and it fits', () => {
  for (const zone of ['GH', 'BH', 'GL', 'BL', '5H', 'TC']) for (const st of [null, at()]) for (const p of PARTS) assert.ok(FAULTS[faultOf(st, { saved: false, zone, part: '' }, p.id)]);
  assert.equal(faultOf(null, { saved: false, zone: '5H', part: '' }, 'low'), 'legs'); assert.equal(faultOf(null, { saved: false, zone: 'GL', part: '' }, 'low'), 'late'); assert.equal(faultOf(null, { saved: false, zone: 'GH', part: 'closed glove' }, 'hands'), 'close'); assert.equal(faultOf(null, { saved: false, zone: 'GH', part: '' }, 'hands'), 'eyes');
});
test('a whole lesson: the ring first, then the shot, and he waits until he has finished talking', () => {
  for (const vr of [true, false]) {
    const S = makeLesson({ level: 1, vr }); assert.equal(S.total, PARTS.filter(p => vr || !p.vr).length * EACH); let opened = 0;
    while (!S.over()) {
      if (S.opens().length) opened++; const [m] = S.begin(FROM); assert.equal(!!m, vr); let t = 0, went = false; while (!went && t < 20) { went = S.walk(1 / 72, m ?? { x: 0, z: 0 }, t < 2).some(e => e.k === 'go'); t += 1 / 72; } assert.ok(went && t > 2 && t < 3, `goes after ${t}`);
      S.release(); S.shot({ saved: S.shots % 2 === 0, zone: 'GL', st: vr ? at() : null }); assert.ok(S.word.bits.length); for (const b of S.word.bits) assert.ok(lessonBits().some(o => o[0] === b));
    }
    assert.equal(opened, S.total / EACH); const o = sumLesson(S.list); assert.equal(o.shots, S.total); assert.equal(o.worst, 'late'); assert.ok(lastWords(S.list).length); assert.deepEqual(cleanLessons([roundOfLesson(S.list, 1, vr), [1, 2], null]).length, 1);
  }
  const S = makeLesson({ level: 0, vr: true }); S.begin(FROM); let t = 0; while (!S.walk(0.1, { x: 5, z: 5 }).length) t += 0.1; assert.ok(t > 4 && t < 6, 'he does not wait for ever');
});
test('all of the coach is recorded', () => {
  const b = readFileSync(new URL('../assets/voices/coach.bin', import.meta.url)), list = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))); assert.deepEqual(Object.keys(list).sort(), lessonBits().map(p => p[0]).sort());
});
test('two pucks: points, the time between them, and the side you are weaker on', () => {
  const S = makeJuggle({ level: 2, pause: 0.4 }); assert.ok(Math.abs(S.wait(0.6) - 1) < 1e-9, 'the pause counts from the moment the first puck is there'); assert.equal(cleanPause(undefined), PAUSE.usual); assert.equal(cleanPause(9), PAUSE.max); assert.equal(cleanPause(0), PAUSE.min); assert.equal(cleanPause(0.73), 0.7); for (let i = 0; !S.over(); i++) { S.begin(i % 2 ? 1 : -1); S.shot({ saved: true }); assert.equal(S.half, 2); S.shot({ saved: i % 2 === 0 }); }
  const o = sumJuggle(S.list, S.pause); assert.equal(o.pairs, PAIRS); assert.equal(o.points, 5 * 3 + 5); assert.equal(S.points, o.points); assert.equal(o.right, 100); assert.equal(o.left, 0); assert.equal(o.first, 100); assert.equal(S.pause, 0.4, 'it stays as you chose it');
  const r = roundOfJuggle(S.list, S.gap, 2, 0.4); assert.deepEqual(cleanJuggles([r, [0]]), [r]); assert.equal(bestOf([r], 2, 0.4), r); assert.equal(bestOf([r], 2, 0.6), r); assert.ok(!bestOf([r], 2, 0.2), 'an easier round does not count'); assert.ok(!bestOf([r], 1, 0.4)); assert.ok(!bestOf([r.slice(0, 8)], 2, 0.4), 'nor one from before the slider');
});
