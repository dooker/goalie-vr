import test from 'node:test';
import assert from 'node:assert/strict';
import { TRICKS, KNOWN, cleanBook, faced, knows, reportOf, starOf, starsOf, trickOf } from '../src/snipers.js';
import { CLUBS, MEN, TOP, numbersOf } from '../src/clubs.js';
import { ROSTER, makeMatch, STAR } from '../src/match.js';
import { MOVES, SHOTS_BY } from '../src/play.js';
import { ZONE_NAMES } from '../src/logic.js';
import { rng } from '../src/dice.js';

test('every team has one star, always the same, and all tricks are around', () => {
  const all = [...CLUBS, ...MEN, ...TOP].map(c => c.name), seen = new Set();
  for (const n of all) { const s = starOf(n); assert.deepEqual(starOf(n), s); assert.equal(s.no, numbersOf(n)[0][s.i]); assert.ok(trickOf(s.trick)); seen.add(s.trick); } assert.equal(seen.size, TRICKS.length);
  const mine = starOf(CLUBS[0].name, true); assert.equal(mine.no, ROSTER[1][0][mine.i]);
  for (const t of TRICKS) { assert.ok((t.types ?? []).every(k => SHOTS_BY[k])); assert.ok((t.zones ?? []).every(z => ZONE_NAMES[z])); assert.ok((t.moves ?? []).every(k => MOVES[k])); }
});
test('you know a trick after a few of his shots, not before', () => {
  let b = cleanBook(null); const n = TOP[0].name; for (let i = 0; i < KNOWN; i++) { assert.equal(knows(b, n), false); assert.match(reportOf(b, n).tip, /Face \d shots? of his/); b = faced(b, n, i > 0); }
  assert.equal(knows(b, n), true); const r = reportOf(b, n); assert.equal(r.title, trickOf(starOf(n).trick).name); assert.equal(r.line, `Against you: ${KNOWN} shots, 1 in`);
  assert.deepEqual(cleanBook({ a: [3, 4], b: [2, 1], c: 'x', d: [1.5, 1] }), { b: [2, 1] });
});
// Whole games without a goalie's gear: how the star shoots against how the others do.
function games(id, n = 30) {
  const T = trickOf(id), shots = []; let named = 0; for (let g = 0; g < n; g++) { const M = makeMatch({ minutes: 5, periods: 1, level: 3, rnd: rng(g * 977 + 5), stars: [{ no: ROSTER[0][0][T.slot], trick: T }, null] }); for (let t = 0; t < 420 && M.phase !== 'over'; t += 1 / 24) for (const e of M.step(1 / 24, null)) { if (e.k === 'shot' && e.shot.near) shots.push(e.shot); if (e.k === 'gold') named++; } }
  return { star: shots.filter(s => s.star), rest: shots.filter(s => !s.star), named, games: n };
}
const share = (l, f) => l.filter(f).length / Math.max(1, l.length);
test('the star does his trick, and shoots more than the others', () => {
  const R = Object.fromEntries(['once', 'roof', 'bomb', 'legs'].map(id => [id, games(id)])), high = s => /^[GB]H|TC/.test(s.zone);
  for (const [id, r] of Object.entries(R)) { assert.ok(r.star.length >= r.games * 0.3, `${id}: ${r.star.length} shots in ${r.games} games`); assert.ok(r.star.length > r.rest.length / 15, `${id}: more than one of the others`); assert.ok(r.named >= r.games * 0.5 && r.named < r.games * 9, `${id} is named ${r.named} times`); assert.ok(share(r.star, s => s.trick === id) > 0.4, id); }
  assert.ok(share(R.roof.star, high) > 0.7, 'top shelf'); assert.ok(share(R.legs.star, s => s.zone === '5H') > 0.55, 'between the legs'); assert.ok(share(R.bomb.star, s => s.type === 'slap') > 0.5, 'slap shots'); assert.ok(share(R.once.star, s => s.how === 'once') > share(R.once.rest, s => s.how === 'once') + 0.1, 'one-timers');
  const mean = l => l.reduce((a, s) => a + s.kmh, 0) / l.length; assert.ok(mean(R.bomb.star) > mean(R.bomb.rest) * 1.1, 'hard'); assert.ok(STAR.often < 1, 'never only that');
});
