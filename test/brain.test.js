import test from 'node:test';
import assert from 'node:assert/strict';
import { WIT, carryWay, chanceAt, gapSide, getOpen, mood, safe, worth, between } from '../src/brain.js';
import { BLUE_U, CUT, NET_U, makeMatch } from '../src/match.js';
import { LEVELS } from '../src/play.js';
import { tacticOf } from '../src/tactics.js';
const man = (u, l, vu = 0, vl = 0) => ({ u, l, vu, vl }), rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
test('the places are those of the game, and the front of the net is worth most', () => {
  assert.equal(WIT.length, LEVELS.length); assert.ok(WIT.every((w, i) => !i || w > WIT[i - 1])); assert.equal(NET_U, 26); assert.equal(BLUE_U, 8.5); // brain.js counts with these
  assert.ok(chanceAt(22, 0) > chanceAt(18, 0) && chanceAt(18, 0) > chanceAt(11, 0) && chanceAt(20, 1) > chanceAt(24, 9)); let was = -1; for (let u = -25; u < 23; u += 1) { const w = worth(u, 0); assert.ok(w > was, `at ${u}`); was = w; }
});
test('a pass past somebody is not safe, and a clever player sees who will be there', () => {
  const a = { u: 0, l: 0 }, b = { u: 14, l: 0 }; assert.equal(safe(a, b, 15, [], 1), 1); assert.ok(safe(a, b, 15, [man(7, 0.3)], 0.5) < 0.2); assert.ok(safe(a, b, 15, [man(7, 5)], 0.5) > 0.95); assert.ok(safe(a, b, 15, [man(-4, 0)], 1) > 0.95, 'behind him');
  const comes = [man(8, 3.4, 0, -6)]; assert.ok(safe(a, b, 14, comes, 1) < safe(a, b, 14, comes, 0.1) - 0.2);
});
test('he skates round the one in front of him, off the boards, and gets open where the pass can come', () => {
  assert.equal(carryWay(man(-5, 0), [], 1).w, 0); assert.ok(Math.abs(carryWay(man(-5, 0), [man(-1.5, 0)], 1).w) > 0.3); assert.ok(carryWay(man(0, 12.6), [], 1).l <= 13); assert.ok(carryWay(man(0, 0), [man(3, 1.2)], 1).l < 0, 'to the free side');
  const base = { u: 18, l: 6 }, puck = { u: 12, l: -6 }, foes = [man(15, 0)], p = getOpen(base, puck, foes, [], 16, 1); assert.ok(safe(puck, p, 16, foes, 1) > safe(puck, base, 16, foes, 1) + 0.3); assert.deepEqual(getOpen({ u: 18, l: 6 }, { u: 18, l: -6 }, [], [], 16, 1, null, 7).u <= 7, true, 'not over the blue line');
});
test('one against two: between them, nearer to the net; and room beside a goalie who stands wrong', () => {
  const q = between({ u: 14, l: -4 }, { u: 15, l: 4 }); assert.ok(Math.abs(q.l) < 2 && q.u > 15 && q.u < NET_U - 2); const from = { x: 5, z: -6 }, line = { x: 5 * 0.2, z: 0.9 - 6.9 * 0.2 }; assert.ok(gapSide(from, line, 0.9).much < 0.05); const off = gapSide(from, { x: 1.8, z: -0.3 }, 0.9); assert.ok(off.much > 0.5); assert.equal(off.side, -1); assert.equal(gapSide(from, { x: -0.6, z: -0.3 }, 0.9).side, 1);
  const W = tacticOf('round'); assert.equal(mood(W, 0, 60), W); assert.equal(mood(W, -1, 900), W); assert.ok(mood(W, -1, 60).chase > W.chase && mood(W, -1, 60).shoot > W.shoot); assert.ok(mood(W, 2, 60).sit > W.sit);
});
// The reason for all this: before, more than a third of the passes in SM-liiga missed, there were thirty offsides in an hour, and somebody came alone every minute.
test('whole periods look like hockey: most passes arrive, some are cut off, few offsides and few alone', () => {
  const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.72 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }], G = { before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open: false };
  for (const level of [0, 5]) { const n = { pass: 0, got: 0, cut: 0, offside: 0, shot: 0, solo: 0 }; let play = 0; for (const seed of [77, 154, 231, 308]) { const M = makeMatch({ minutes: 15, periods: 1, level, rnd: rng(seed) }); while (M.phase !== 'over' && M.period < 2 && !(M.phase === 'break' && M.period)) { if (M.phase === 'live') play += 1 / 60; for (const e of M.step(1 / 60, G)) { if (e.k === 'pass') { if (e.get) n.got++; else if (M.puck.to) n.pass++; } if (e.k === 'cut') n.cut++; if (e.k === 'whistle' && e.why === 'Offside') n.offside++; if (e.k === 'shot') { n.shot++; if (e.shot.how === 'solo') n.solo++; } } } }
    const h = 3600 / play, say = `${LEVELS[level].name}: ${JSON.stringify(n)}`; assert.ok(n.got / n.pass > 0.72 && n.got / n.pass < 0.9, say); assert.ok(n.cut * h > 60, say); assert.ok(n.offside * h < 22, say); assert.ok(n.solo < n.shot * 0.2, say); assert.ok(n.shot * h > 100 && n.shot * h < 300, say); } assert.ok(CUT.stick > 0.34);
});
