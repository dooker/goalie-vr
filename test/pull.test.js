import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, PULL, MID } from '../src/match.js';
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }, DT = 1 / 60;
const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.72 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }], G = { before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open: false };
const game = (seed, o = {}) => makeMatch({ minutes: 5, periods: 1, level: 2, rnd: rng(seed), ...o }), on = (M, t) => M.men.filter(m => m.team === t && m.on === 'ice' && !m.leave).length;
function until(M, f, s = 60) { const all = []; for (let i = 0; i < s * 60; i++) { all.push(...M.step(DT, G)); if (f(all)) return all; } return assert.fail('never happened'); }
const late = (seed, score, o) => { const M = game(seed, o); until(M, () => M.phase === 'live'); M.score = score; M.clock = 100; return M; };
test('you may only leave the net when you are a little behind, late in the last period', () => {
  const M = late(1, [1, 0]); until(M, () => M.canLeave(), 20); for (const s of [[0, 0], [0, 1], [5, 1]]) { M.score = s; assert.ok(!M.canLeave(), s.join()); assert.equal(M.bench(true), false); } M.score = [3, 0]; assert.ok(M.canLeave()); M.clock = PULL.late + 5; assert.ok(!M.canLeave()); M.clock = 100; M.extra = true; assert.ok(!M.canLeave()); const three = late(1, [1, 0], { periods: 3 }); assert.ok(!three.canLeave(), 'not in the first of three');
});
test('out: a sixth man three seconds later; back: five again, and you are in the net', () => {
  const M = late(2, [1, 0]); until(M, () => M.canLeave(), 20); assert.ok(M.bench(true)); assert.ok(M.out[1]); assert.equal(M.bench(true), false, 'not twice'); const a = until(M, l => l.some(e => e.k === 'sixth')); assert.equal(a[0].k, 'bench'); assert.ok(a.some(e => e.k === 'sixth' && e.team === 1));
  if (M.phase === 'live') assert.equal(on(M, 1), M.allowed(1)); assert.equal(M.allowed(1) - (5 - M.calls.filter(c => c.team === 1 && c.left > 0).length), 1); assert.ok(M.bench(false)); assert.equal(M.bench(false), false); assert.ok(M.out[1], 'still on the way'); until(M, l => l.some(e => e.k === 'home')); assert.ok(!M.out[1] && !M.six[1]); assert.equal(on(M, 1), M.allowed(1));
});
test('a goal in your empty net is not your fault, and brings you back', () => {
  const M = late(3, [1, 0]); until(M, () => M.canLeave(), 20); M.bench(true); until(M, () => M.six[1] && M.phase === 'live'); const saves = M.saves; M.owner = null; Object.assign(M.puck, { x: 0, y: 0.02, z: 0, vx: 0, vz: 14, vy: 0, to: null, shot: null, held: 0, hold: 0 }); until(M, l => l.some(e => e.k === 'goal'), 2);
  assert.equal(M.nets, 1); assert.equal(M.goals.at(-1).how, 'empty net'); assert.equal(M.saves, saves); until(M, l => l.some(e => e.k === 'home'), 10); assert.ok(!M.out[1]);
});
test('the others take out their goalie too when they are behind', () => { let seen = 0; for (let seed = 1; seed < 7; seed++) { const M = late(seed, [0, 1]); M.clock = 80; for (let i = 0; i < 60 * 60 && M.phase !== 'over' && !seen; i++) if (M.step(DT, G).some(e => e.k === 'sixth' && e.team === 0)) { seen++; assert.ok(M.out[0]); assert.ok(!M.out[1]); } if (seen) break; } assert.ok(seen); });
test('whole last minutes with empty nets: the right number of men, nobody jumps, the puck never gets stuck', () => {
  for (let seed = 1; seed < 5; seed++) for (const score of [[1, 0], [0, 1]]) { const M = late(seed + 20, score); let still = 0; const was = new Map(); for (let i = 0; i < 60 * 150 && M.phase !== 'over'; i++) { if (M.canLeave()) M.bench(true); M.step(DT, M.out[1] ? null : G); const P = M.puck; assert.ok([P.x, P.y, P.z].every(Number.isFinite)); if (M.phase === 'live') { for (const t of [0, 1]) assert.equal(on(M, t), M.allowed(t), `seed ${seed}`); still = !M.owner && Math.hypot(P.vx, P.vz) < 0.3 ? still + DT : 0; assert.ok(still < 6, 'stuck'); } for (const m of M.men) { const w = was.get(m); if (w && w.on === 'ice' && m.on === 'ice' && w.phase === 'live' && M.phase === 'live') assert.ok(Math.hypot(m.x - w.x, m.z - w.z) < 0.6, `seed ${seed}: jumped`); was.set(m, { x: m.x, z: m.z, on: m.on, phase: M.phase }); } } }
});
// The one with the puck gets it, and a foul by the other team is coming.
const coming = (seed, bad) => { const M = game(seed); until(M, () => M.phase === 'live' && M.owner?.team === 1 - bad && !M.owner.act && Math.abs(M.owner.z - MID) < 9, 200); M.foul(bad); return M; };
test('a delayed penalty: the others take out their goalie at once, and he comes back when it is called', () => {
  let seen = 0; for (let seed = 1; seed < 9; seed++) { const M = coming(seed, 1), d = M.delayed, all = []; assert.ok(d); let i = 0; for (; i < 60 * 20 && M.delayed === d; i++) { all.push(...M.step(DT, G)); if (M.out[0]) assert.equal(M.score[1], 0); } assert.ok(i < 60 * 17, 'it ends'); if (!all.some(e => e.k === 'sixth' && e.team === 0 && e.early)) continue; seen++; until(M, () => M.phase === 'live' || M.phase === 'face', 25); assert.ok(!M.out[0] && !M.six[0] && !M.early[0], `seed ${seed}`); assert.equal(on(M, 0), M.allowed(0)); } assert.ok(seen >= 4, `${seen} times`);
});
test('a delayed penalty on them: you may go out, also early in the game, and are back after the whistle', () => {
  let seen = 0; for (let seed = 1; seed < 9; seed++) { const M = coming(seed, 0); assert.ok(!M.late()); if (!M.canLeave()) continue; const all = []; assert.ok(M.bench(true, true)); for (let i = 0; i < 60 * 40 && !all.some(e => e.k === 'home'); i++) all.push(...M.step(DT, M.out[1] ? null : G)); assert.ok(all.some(e => e.k === 'bench' && e.early && e.coach)); assert.ok(all.some(e => e.k === 'home')); assert.ok(!M.out[1] && !M.six[1]); assert.equal(M.nets, 0, 'they cannot score'); seen++; } assert.ok(seen >= 4, `${seen} times`);
});
test('a whistle while you skate back does not keep you on the bench', () => {
  let seen = 0; for (let seed = 1; seed < 7; seed++) { const M = game(seed); M.score[0] = 1; until(M, () => M.phase === 'live', 60); M.clock = 90; if (!M.bench(true)) continue; for (let i = 0; i < 300 && M.out[1]; i++) M.step(DT, null); if (!M.out[1] || !M.bench(false)) continue; seen++; for (let i = 0; i < 60 * 3.2; i++) { if (i === 30 && M.phase === 'live') M.foul(0); M.step(DT, null); } assert.ok(!M.out[1] || M.phase === 'goal' /* into the empty net */, `seed ${seed}: ${M.phase}`); } assert.ok(seen >= 3, `${seen} times`);
});
