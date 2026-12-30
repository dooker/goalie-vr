import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import * as S from '../src/stats.js';
const shot = (aim, saved, o) => ({ aim, saved, post: false, place: saved ? null : aim, kmh: 80, stood: null, ...o }), round = (log, o) => S.roundOf({ drill: 'mixed', level: 5, kmh: 80, log, ...o });
test('ten shots high glove and one goal is 90 percent there, over all rounds', () => {
  const log = [...Array(9).fill(shot('HG', true)), shot('HG', false), shot('LB', false), shot('LB', true)], one = S.byPlace(S.aimsOf(log)); assert.deepEqual(one.places.HG, { shots: 10, saves: 9, percent: 90 }); assert.equal(one.percent, 83);
  const all = S.sum(S.clean(JSON.parse(JSON.stringify([round(log), round(log)])))); assert.deepEqual(all.aims, { HG: [20, 18], LB: [4, 2] }); assert.equal(S.byPlace(all.aims).places.HG.percent, 90);
});
test('off the post is no shot on goal, and a goal off the goalie counts where the shot was going', () => {
  assert.deepEqual(S.aimsOf([shot('HG', true, { post: true }), shot('LG', false, { place: 'OFF' })]), { LG: [1, 0] });
  const at = { x: -0.7, y: 0.05 }, o = { at, from: { x: 0, z: -6 }, gloveLeft: true }; assert.equal(L.goalPlace({ ...o, off: true, head: { x: 0, y: 1.4, z: 0 }, aim: true }), 'LG'); assert.equal(L.goalPlace({ ...o, off: false, head: { x: 0.6, y: 1.4, z: 0 }, aim: true }), 'LG', 'open net has a place too');
});
test('the weakest place needs enough shots, and a perfect one is never the weakest', () => {
  assert.equal(S.byPlace({ HG: [4, 0], LB: [10, 7], LG: [10, 9] }).weakest, 'LB'); assert.equal(S.byPlace({ HG: [10, 10] }).weakest, null); assert.deepEqual(S.byPlace({}), { places: {}, shots: 0, saves: 0, percent: null, weakest: null });
});
test('rounds of older versions, and broken ones, count for what they have', () => {
  const old = [1, 'mixed', 5, 80, 10, 8, 0, { HG: 2 }, 0], odd = [...old, 80, { HG: 'x', LB: [1] }, null]; const o = S.sum(S.clean([old, odd])); assert.equal(o.shots, 20); assert.deepEqual([o.aims, o.stood, o.seen], [{}, {}, []]);
});
test('standing on the line from the puck to the middle of the net is on the angle, wherever the shot comes from', () => {
  for (const x of [-4, -1.5, 0, 2, 5]) for (const z of [-3, -8]) {
    const from = { x, z }, k = 0.85, on = { x: x * (1 - k), z: z + (L.GOAL_Z - z) * k }, l = Math.hypot(x, L.GOAL_Z - z), right = { x: (L.GOAL_Z - z) / l, z: x / l };
    assert.ok(Math.abs(L.standing(from, on).off) < 1e-9); assert.ok(Math.abs(L.standing(from, { x: on.x + right.x * 0.3, z: on.z + right.z * 0.3 }).off - 0.3) < 1e-9, 'a step to the right');
  }
  assert.equal(L.standing({ x: -3, z: -5 }, { x: 0, z: 0 }).lane, 'L'); assert.ok(L.standing({ x: -3, z: -5 }, { x: 0, z: 0 }).off > L.ON_ANGLE, 'in the middle is too far right for a shot from the left'); assert.equal(L.standing({ x: 1, z: 0.3 }, { x: 0, z: 0 }), null);
  assert.equal(L.angleNote({ off: 0.1 }), 'On your angle'); assert.equal(L.angleNote({ off: -0.25 }), '25 cm too far left'); assert.equal(L.angleNote(null), '');
});
test('what the angle did for the saves', () => {
  const s = (lane, off, saved) => shot('HG', saved, { stood: { lane, off } }), o = S.byAngle(S.stoodOf([s('L', 0, true), s('L', 0.1, true), s('L', 0.3, false), s('R', -0.4, true), shot('HG', true)]));
  assert.deepEqual([o.shots, o.on, o.percent, o.saved, o.savedOff], [4, 2, 50, 100, 50]); assert.deepEqual(o.lanes.L, { shots: 3, on: 2, percent: 67, off: 13 }); assert.equal(o.lanes.R.off, -40); assert.equal(S.byAngle({}).percent, null);
});
test('the hidden puck vanishes sooner after a save and later after a goal, and settles where two of three are saved', () => {
  assert.equal(L.nextSeen(0.5, true), 0.45); assert.equal(L.nextSeen(0.5, false), 0.6); assert.equal(L.nextSeen(0, true), 0); assert.equal(L.nextSeen(0.9, false), 0.9); assert.equal(L.cleanSeen('x'), L.SEEN.start); let v = 0.4; for (const s of [true, true, false]) v = L.nextSeen(v, s); assert.equal(v, 0.4);
  assert.deepEqual(S.sum([round([shot('HG', true)], { drill: 'hidden', seen: 0.35 })]).seen, [35]); assert.equal(round([shot('HG', true)]).length, 12);
});
