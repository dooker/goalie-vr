import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBenches, benchOf, tunnelOf, SEATS, MORE, COACHES, BENCHED, NAMES } from '../src/sitters.js';
import { BENCH, TUNNEL, makeMatch } from '../src/match.js';
import { SPONSORS, hallOf } from '../src/halls.js';
import { MARKS } from '../src/ads.js';
import { CLUBS } from '../src/clubs.js';
import { rng } from '../src/dice.js';
const live = { phase: 'live', period: 1, puck: { x: 0, z: -25 } }, run = (B, s, S = live, f) => { for (let i = 0; i < s * 60; i++) { B.step(1 / 60, [], S); f?.(); } }, of = (B, t, coach = false) => B.men.filter(m => m.t === t && m.coach === coach && !m.more);

test('a goal: one bench jumps up, the other hangs its heads', () => {
  for (const team of [0, 1]) { const B = makeBenches({ rnd: rng(3) }); run(B, 3); B.step(1 / 60, [{ k: 'goal', team }], live); run(B, 1); assert.ok(of(B, team).every(m => m.clip === 'cheer')); assert.ok(of(B, 1 - team).every(m => m.clip === 'low')); assert.ok(of(B, team, true).some(m => /fists|clap/.test(m.clip))); run(B, 25); assert.ok(B.men.every(m => !/cheer|low/.test(m.clip)), 'and it is over again'); }
});
test('a hard save: your bench bangs its sticks', () => { const B = makeBenches({ rnd: rng(3) }); run(B, 3); B.step(1 / 60, [{ k: 'save', shot: { kmh: 95 } }], live); run(B, 0.7); assert.ok(of(B, 1).filter(m => m.clip === 'bang').length >= 4); assert.equal(of(B, 0).filter(m => m.clip === 'bang').length, 0); });
test('they look at the puck, and nobody turns his head round', () => { const B = makeBenches({ rnd: rng(5) }); run(B, 20, live, () => B.men.forEach(m => assert.ok(Math.abs(m.turn) <= 1.16))); });
test('between two periods they walk to their own tunnel, and are back in time', () => {
  const B = makeBenches({ rnd: rng(7), front: 1.7 }); run(B, 4); let wait = 15; const was = new Map(), rest = () => ({ phase: 'break', period: 1, puck: live.puck, wait, came: [5, 5] }), far = () => B.men.forEach(m => { const a = was.get(m); if (a && m.on && a.on) assert.ok(Math.hypot(m.x - a.x, m.z - a.z) < 0.09, 'no jumps'); was.set(m, { x: m.x, z: m.z, on: m.on }); assert.ok(m.x > BENCH.x + 0.3, 'behind the boards'); });
  let least = 99, seen = 0; for (let i = 0; i < 15 * 60; i++) { wait -= 1 / 60; B.step(1 / 60, [], rest()); far(); const on = B.men.filter(m => m.on && !m.more); least = Math.min(least, on.length); if (B.men.some(m => m.on && Math.abs(m.z - tunnelOf(m.t)) < 0.8 && m.x > BENCH.x + 2.2)) seen++; } assert.ok(seen > 60, 'they are in the tunnel'); assert.ok(least < 14, 'most are gone: ' + least);
  run(B, 14, live, far); assert.ok(B.men.every(m => (m.more ? !m.on : m.on && !m.way))); for (const m of B.men) if (!m.more && !m.coach) assert.ok(Math.hypot(m.x - m.seat.x, m.z - m.seat.z) < 0.1);
});
test('before a shootout nobody leaves; in a warm-up only the coaches are there', () => { const B = makeBenches({ rnd: rng(7) }); run(B, 5, { ...live, phase: 'break', wait: 14, so: true }); assert.equal(B.men.filter(m => m.on).length, 2 * (SEATS + COACHES)); run(B, 1, { ...live, bare: true }); assert.equal(B.men.filter(m => m.on).length, 2 * COACHES); });
test('every way to stand is whole, and the tunnels are beside the benches', () => {
  assert.equal(BENCHED.length, NAMES.length); for (const s of BENCHED) for (const v of [...Object.values(s.arms.L), ...Object.values(s.arms.R), ...s.stick.flat(), s.drop, s.tall]) assert.ok(Number.isFinite(v)); assert.equal(MORE >= 5, true);
  for (const t of [0, 1]) assert.ok(Math.abs(tunnelOf(t) - benchOf(t)) - BENCH.long / 2 - TUNNEL.wide / 2 > 0.5);
});
test('at the horn the men on the ice skate off, and the next period begins with a full team', () => {
  const M = makeMatch({ minutes: 1, periods: 2, level: 2, rnd: rng(11) }); let i = 0; while (M.phase !== 'break' && i++ < 60 * 900) M.step(1 / 60, null); if (M.toSo || !M.period) for (; M.phase === 'break' && i++ < 60 * 900;) M.step(1 / 60, null); while (M.period < 1 || M.phase !== 'break') { M.step(1 / 60, null); if (i++ > 60 * 1800) break; }
  assert.equal(M.phase, 'break'); const n = () => M.men.filter(m => m.on === 'ice').length; for (let k = 0; k < 60 * 13; k++) M.step(1 / 60, null); assert.ok(n() <= 2, 'left on the ice: ' + n()); while (M.phase !== 'live' && i++ < 60 * 2400) M.step(1 / 60, null); for (const t of [0, 1]) assert.ok(M.men.filter(m => m.team === t && m.on === 'ice').length >= 3);
});
test('sponsors: many, all different, each with a picture that exists', () => {
  assert.ok(SPONSORS.length >= 36); assert.equal(new Set(SPONSORS.map(s => s[0])).size, SPONSORS.length); for (const s of SPONSORS) assert.ok(!s[3] || MARKS[s[3]], s[0] + ': ' + s[3]);
  for (const c of CLUBS) { const h = hallOf(c); assert.ok(h.more.length >= 8, c.name); }
});
