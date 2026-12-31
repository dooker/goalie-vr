import test from 'node:test';
import assert from 'node:assert/strict';
import { hallOf, hallKey, outsideOf, OUTSIDE } from '../src/halls.js';
import { newSeason, skyOf, next, leagueFor, cleanSetup, report } from '../src/season.js';
import { wind, GUSTS } from '../src/crowd.js';
import { CLUBS } from '../src/clubs.js';

test('a game outside is on the ice of the same team: its name, logo and sponsors stay', () => {
  for (const c of CLUBS) for (const { id } of OUTSIDE) { const h = hallOf(c), o = hallOf(c, id); assert.equal(o.kind, id); assert.equal(o.logo, h.logo); assert.deepEqual(o.ads, h.ads); assert.notEqual(hallKey(c), hallKey(c, id)); assert.ok(o.name.startsWith(c.name) && !/undefined/.test(o.name)); }
  assert.equal(outsideOf('home'), null); assert.equal(outsideOf(undefined), null); assert.equal(hallOf(CLUBS[0], 'nowhere').kind, hallOf(CLUBS[0]).kind);
});

test('one home game of a season is played outside, near the middle, and never in a short one', () => {
  for (const games of [5, 10, 20, 44]) for (const teams of [4, 6, 10]) for (const seed of [1, 2, 7]) {
    const setup = cleanSetup({ teams, games }), S = newSeason(setup, leagueFor(null, setup), seed), days = S.rounds.map((_, i) => i).filter(i => skyOf(S, i));
    assert.equal(days.length, games < 10 ? 0 : 1); if (!days.length) continue; const [d] = days; assert.ok(S.rounds[d].some(m => m.a === 0), 'at home'); assert.ok(Math.abs(d - games / 2) <= 3); assert.equal(skyOf(S, d), seed % 2 ? 'lake' : 'stadium');
    let seen = 0, T = S; for (let i = 0; i < games; i++) { const N = next(T); if (N?.sky) { seen++; assert.ok(N.home); } T = report(T, { us: 1, them: 0, how: '' }); } assert.equal(seen, 1);
  }
});

test('the wind goes round without a click and is never silent for long', () => {
  const w = wind(8000); assert.equal(w.length, GUSTS * 8000); assert.ok(w.every(v => Math.abs(v) <= 1)); assert.ok(Math.abs(w[0] - w.at(-1)) < 0.12);
});
