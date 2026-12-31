import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch } from '../src/match.js';
import { makeFans } from '../src/fans.js';
import { rough } from '../src/rivals.js';
import { rng } from '../src/dice.js';

// Penalties are rare, so this takes many games: in a file of its own it runs beside the others.
test('against a rival there are more hits and more penalties, and the hall is louder', () => {
  const play = heat => { let hits = 0, fouls = 0; for (let g = 0; g < 14; g++) { const M = makeMatch({ minutes: 5, periods: 1, level: 3, heat, rnd: rng(100 + g) }); M.go?.(); for (let i = 0; i < 30 * 420 && M.phase !== 'over' && M.period < 2; i++) for (const e of M.step(1 / 30, null)) if (e.k === 'check') hits++; fouls += M.fouls[0] + M.fouls[1]; } return [hits, fouls]; };
  const [a, b] = play(0), [c, d] = play(1); assert.ok(c > a * 1.1, `hits ${a} and ${c}`); assert.ok(d > b, `penalties ${b} and ${d}`); assert.deepEqual(rough(0), { hit: 1, foul: 1 });
  const loud = heat => { const F = makeFans({ home: 1, names: ['VANTAA', 'GOOLI'], heat, rnd: rng(4) }); let s = 0, songs = 0; for (let i = 0; i < 60 * 60; i++) { songs += F.step(1 / 60, [], { phase: 'live', clock: null, lead: 0, u: 0 }).length; s += F.loud; } return [s, songs]; }; const [x, m] = loud(0), [y, n] = loud(1); assert.ok(y > x * 1.4 && n > m, `${x} ${y}, ${m} ${n}`);
});
