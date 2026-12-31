import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, MID } from '../src/match.js';
import { rng } from '../src/dice.js';

test('when you are taken out the game ends with a real result, and those goals are not yours', () => {
  for (let seed = 1; seed < 9; seed++) { // from half a minute to eight minutes into the game
    const M = makeMatch({ minutes: 5, periods: 3, level: [seed % 6, 2], rnd: rng(seed) }); for (let i = 0; i < 60 * (60 * seed - 30); i++) M.step(1 / 60, null); const mine = M.shots[0] - M.nets, before = [...M.score]; if (M.phase === 'over') continue; M.sub(); const e = M.step(1 / 60, null); assert.ok(e.some(x => x.k === 'over' && x.sub)); assert.ok(M.score[0] !== M.score[1]); assert.ok(M.score.every((s, t) => s >= before[t])); assert.equal(M.shots[0] - M.nets, mine); assert.deepEqual([0, 1].map(t => M.goals.filter(g => g.team === t).length), M.score); assert.ok(M.goals.every(g => g.period >= 1 && g.period <= 4 && g.clock >= 0 && g.no)); for (let i = 0; i < 300; i++) M.step(1 / 60, null); assert.equal(M.phase, 'over');
  }
});
test('after a win each of your men comes to you, one after the other, and leaves again', () => {
  let games = 0; for (let seed = 1; seed < 24 && games < 6; seed++) {
    const M = makeMatch({ minutes: 5, periods: 1, level: [0, 4], shootout: seed % 3 === 0, rnd: rng(seed) }); for (let i = 0; i < 60 * 60 * 20 && M.phase !== 'over'; i++) M.step(1 / 60, null); if (!M.winner) { assert.ok(!M.celebrate({ x: 0, z: 0 })); continue; } games++;
    assert.ok(M.celebrate({ x: 0.1, z: 0 })); assert.ok(!M.celebrate({ x: 0, z: 0 })); const met = [], n = M.party.order.length; let done = -1, tapped = 0, was = new Map(); assert.ok(n >= 4, `${n} men`);
    for (let i = 0; i < 60 * 45 && done < 0; i++) { for (const e of M.step(1 / 60, null)) { if (e.k === 'here') met.push(e.no); if (e.k === 'party') done = i / 60; } if (met.length % 2 && M.tap()) tapped++; for (const m of M.men) if (m.team === 1 && m.on === 'ice') { assert.ok(Math.hypot(m.x, m.z) > 0.55, `on top of you: ${m.x} ${m.z}`); const w = was.get(m); if (w) assert.ok(Math.hypot(w.x - m.x, w.z - m.z) < 0.25); was.set(m, { x: m.x, z: m.z }); } }
    assert.ok(done > 0 && done < 32, `done after ${done} s`); assert.equal(met.length, n); assert.equal(new Set(met).size, n); assert.ok(tapped >= 2); assert.equal(M.party.taps, tapped);
  } assert.ok(games >= 4);
});
test('wherever you stand in the crease, he comes within reach and stays there', () => {
  for (const you of [{ x: 0, z: 0 }, { x: 0.4, z: 0.45 }, { x: -0.6, z: 0.2 }, { x: 0, z: -0.8 }]) {
    const M = makeMatch({ minutes: 5, periods: 1, level: [0, 4], rnd: rng(2) }); for (let i = 0; i < 600; i++) M.step(1 / 60, null); M.score[0] = 0; M.score[1] = 9; for (let i = 0; i < 60 * 60 * 20 && M.phase !== 'over'; i++) M.step(1 / 60, null); assert.equal(M.winner, 1); assert.ok(M.celebrate({ ...you }, undefined, 4)); let close = 0; const Y = M.party;
    for (let i = 0; i < 60 * 70 && !Y.done; i++) { M.step(1 / 60, null); const m = Y.order[Y.i]; if (!m || Y.t < 1) continue; const d = Math.hypot(m.x - you.x, m.z - you.z); assert.ok(d > 0.6 && d < 0.95, `${d.toFixed(2)} m away, you at ${you.x} ${you.z}`); close = Math.max(close, Y.i + 1); } assert.ok(Y.done); assert.equal(close, Y.order.length);
  }
});
test('the catcher covers a loose puck, and only a loose one', () => {
  const M = makeMatch({ minutes: 5, periods: 1, level: 2, rnd: rng(3) }), far = { name: 'x', c: { x: 0, y: -9, z: 0 }, r: 0.01 }, hands = (p, shut) => ({ before: [far], now: [far], pocket: p, open: false, shut }); for (let i = 0; i < 9e4 && M.phase !== 'live'; i++) M.step(1 / 60, null); const P = M.puck;
  const put = () => { M.owner = null; Object.assign(P, { x: 0.5, z: -0.5, y: 0.045, vx: 1, vy: 0, vz: 0, to: null, by: null, shot: null, held: 0, hold: 0 }); for (const m of M.men) if (m.on === 'ice') { m.x = 9 - m.slot; m.z = MID - m.team * 3; } }; put();
  M.step(1 / 60, hands({ x: 0.55, y: 0.1, z: -0.5 }, false)); assert.ok(!P.held, 'an open catcher'); put(); M.step(1 / 60, hands({ x: 0.55, y: 0.7, z: -0.5 }, true)); assert.ok(!P.held, 'too high'); put(); const e = M.step(1 / 60, hands({ x: 0.55, y: 0.1, z: -0.5 }, true)); assert.ok(e.some(x => x.k === 'cover')); assert.equal(M.covers, 1);
  let why = ''; for (let i = 0; i < 90 && !why; i++) for (const x of M.step(1 / 60, hands({ x: 0.55, y: 0.1, z: -0.5 }, true))) if (x.k === 'whistle') why = x.why; assert.equal(why, 'The goalie has it');
});
