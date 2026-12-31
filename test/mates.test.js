import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SEATS, makeMates } from '../src/mates.js';
import { makeRig, solve } from '../src/pose.js';
import { rng as dice } from '../src/dice.js';
const { joints } = JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))), you = { x: 0, y: 1.6, z: 0, dx: 0, dz: -1 };
test('they sit on their bench, feet on the floor, and nothing jumps', () => {
  for (const won of [0, 1, -1]) {
    const M = makeMates({ rnd: dice(7 + won) }), rigs = SEATS.map(() => makeRig(joints)); let was = null; M.mood(won);
    for (let f = 0; f < 72 * 40; f++) {
      const now = M.step(1 / 72, { ...you, dx: Math.sin(f / 300), dz: -Math.cos(f / 300) }).map((p, i) => { const r = solve(rigs[i], p, f / 72); return ['hips', 'head', 'handL', 'handR', 'shinL', 'footL', 'footR'].map(n => r.pos[n].clone()); });
      now.forEach((P, i) => { assert.ok(P[0].y > 0.55 && P[0].y < 0.68, 'on the seat'); assert.ok(P[1].y > 0.9 && P[1].y < 1.45, 'his head ' + P[1].y); for (const k of [5, 6]) assert.ok(P[k].y > 0.1 && P[k].y < 0.22, 'his feet ' + P[k].y); for (const v of P) assert.ok([v.x, v.y, v.z].every(Number.isFinite)); if (was) P.forEach((v, k) => assert.ok(v.distanceTo(was[i][k]) < 0.06, `${k} jumps ${v.distanceTo(was[i][k])}`)); }); was = now;
    }
  }
});
test('they look up when you turn to them, and away again when you turn away', () => {
  const M = makeMates({ rnd: dice(3) }), s = SEATS[0], d = Math.hypot(s.x, s.z), at = { ...you, dx: s.x / d, dz: s.z / d }, off = { ...you, dx: -s.x / d, dz: -s.z / d }, run = y => { let p; for (let i = 0; i < 300; i++) p = M.step(1 / 60, y); return Math.hypot(p[0].look.x - you.x, p[0].look.y - you.y, p[0].look.z - you.z); };
  assert.ok(run(off) > 0.5, 'he minds his own business'); assert.ok(run(at) < 0.05, 'he looks at you'); assert.ok(run(off) > 0.5, 'and away again');
});
