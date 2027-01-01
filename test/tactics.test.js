import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch } from '../src/match.js';
import { TACTICS } from '../src/tactics.js';
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }, DT = 1 / 30;
const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.72 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }], G = { before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open: false }, game = (seed, o = {}) => makeMatch({ minutes: 5, periods: 1, level: 2, rnd: rng(seed), ...o });
test('every playstyle plays a whole game, and they are not alike', () => {
  const shots = {}, passes = {}; for (const { id } of TACTICS) { shots[id] = passes[id] = 0; for (let seed = 1; seed < (/shoot|pass/.test(id) ? 13 : 4); seed++) { const M = game(seed, { tactics: [id, 'round'] }); let t = 0; for (; t < 1500 && M.phase !== 'over' && M.period < 2; t += DT) for (const e of M.step(DT, G)) { if (e.k === 'shot' && e.shot.team === 0) shots[id]++; if (e.k === 'pass' && !e.get && M.side === 0) passes[id]++; if (e.k === 'goal' && !e.solo) { const g = M.goals.at(-1); assert.ok(g.assists.length < 3 && !g.assists.includes(g.no) && new Set(g.assists).size === g.assists.length); } } assert.ok(t < 1500, id); } }
  assert.ok(shots.shoot > shots.pass * 1.4, JSON.stringify(shots)); assert.ok(passes.pass > passes.shoot, JSON.stringify(passes));
});
