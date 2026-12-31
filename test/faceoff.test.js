import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, MID, DOTS } from '../src/match.js';
import { rng } from '../src/dice.js';
// The puck was outside when the whistle went, and the face-off is inside: nobody brought it over the line, so it cannot be offside.
test('a face-off in the zone is never offside by itself', () => {
  let drops = 0; for (let seed = 1; seed <= 12; seed++) for (const end of [1, -1]) {
    const M = makeMatch({ minutes: 5, periods: 1, level: seed % 6, rnd: rng(seed) }); let i = 0; while (M.phase !== 'live' && i++ < 6000) M.step(1 / 60, null); for (let k = 0; k < 60 && M.phase === 'live'; k++) M.step(1 / 60, null);
    M.phase = 'pre'; M.t0 = 0; M.owner = null; M.puck.shot = null; M.at = { x: (seed % 2 ? 1 : -1) * DOTS.x, z: MID + end * DOTS.end }; i = 0; while (M.phase !== 'live' && i++ < 6000) M.step(1 / 60, null); assert.equal(M.phase, 'live'); drops++;
    for (let k = 0; k < 30; k++) for (const e of M.step(1 / 60, null)) assert.ok(!(e.k === 'whistle' && /Offside/.test(e.why ?? e.say ?? JSON.stringify(e))), `seed ${seed}, end ${end}, ${k} pictures after the drop`);
  } assert.equal(drops, 24);
});
