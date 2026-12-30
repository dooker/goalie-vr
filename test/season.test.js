import test from 'node:test';
import assert from 'node:assert/strict';
import { TEAMS, GAMES, SERIES, cleanSetup, leagueFor, fixtures, newSeason, next, report, table, ending, cleanSeason, cleanPast, pastOf, guess, rng } from '../src/season.js';
import { CLUBS, KITS, KIT, cleanClub, cleanClubs, alike, away, ink, numbersOf, bright } from '../src/clubs.js';
import { LEVELS } from '../src/play.js';

const start = (o, seed = 3) => { const setup = cleanSetup(o, 2); return newSeason(setup, leagueFor(null, setup), seed, 0); };
test('every round each team plays once, and nobody is met much more often than another', () => {
  for (const n of TEAMS) for (const g of GAMES) {
    const rounds = fixtures(n, g), met = {}; let home = 0; assert.equal(rounds.length, g);
    for (const r of rounds) { assert.equal(new Set(r.flat()).size, n); const m = r.find(m => m.includes(0)), o = m[0] || m[1]; if (m[0] === 0) home++; met[o] = (met[o] ?? 0) + 1; }
    const v = Object.values(met); assert.ok(Math.max(...v) - (v.length === n - 1 ? Math.min(...v) : 0) <= 1, `${n} teams, ${g} games: ${v}`); assert.ok(home >= g * 0.25 && home <= g * 0.75, `${n} teams, ${g} games: ${home} at home`);
  }
});
test('a whole season ends with a champion, whatever is set', () => {
  for (const teams of TEAMS) for (const series of SERIES) for (let seed = 1; seed < 9; seed++) {
    let S = start({ teams, series, games: 10 }, seed), n = 0, finals = 0; for (let N; (N = next(S)); n++) { assert.ok(N.them > 0 && N.them < teams); assert.ok(n < 40); if (N.stage === 'final') finals++; const was = JSON.stringify(S); const R = report(S, seed % 2 ? { us: 3, them: 2, how: '', shots: 12, saves: 10, scorers: ['19', '19', '44'] } : null); assert.equal(JSON.stringify(S), was, 'the old one stays as it was'); S = R; }
    const e = ending(S), t = table(S); assert.ok(e && S.champion != null); assert.ok(t.every(r => r.games === 10)); assert.equal(t.reduce((a, r) => a + r.for - r.against, 0), 0); assert.equal(t.reduce((a, r) => a + r.points, 0), 3 * 10 * teams / 2, 'three points in every game');
    if (seed % 2) { assert.ok(e.champion); assert.equal(e.place, 1); assert.equal(S.me.games, n); assert.equal(S.me.scorers['19'], 2 * n); if (series) assert.equal(finals, Math.ceil(series / 2)); } else assert.equal(S.me.games, 0);
    assert.deepEqual(cleanSeason(JSON.parse(JSON.stringify(S))), S, 'saved and read back'); assert.equal(cleanPast([pastOf(S, 0), [1], null]).length, 1);
  }
});
test('the table: points first, then goals', () => {
  let S = start({ teams: 4, games: 5, series: 0 }); S = report(S, { us: 2, them: 1, how: 'overtime' }); const me = () => table(S).find(r => r.i === 0); assert.equal(me().points, 2); assert.equal(me().extra, 1); S = report(S, { us: 1, them: 2, how: 'shootout' }); assert.equal(me().points, 3); S = report(S, { us: 0, them: 9 }); assert.equal(me().points, 3); assert.deepEqual(me().last, ['W', 'L', 'L']);
});
test('losing the playoffs ends it, and so does missing them', () => {
  let S = start({ teams: 4, games: 5, series: 3 }); while (S.day < 5) S = report(S, { us: 5, them: 0 }); assert.equal(next(S).stage, 'semi'); S = report(S, { us: 0, them: 1 }); assert.deepEqual(next(S).won, [0, 1]); S = report(S, { us: 0, them: 1 }); assert.equal(next(S), null); assert.equal(ending(S).text, 'Out in the semifinal.'); assert.notEqual(S.champion, 0);
  let L = start({ teams: 10, games: 10, series: 3 }); while (next(L)) L = report(L, { us: 0, them: 9 }); assert.equal(ending(L).text, 'You missed the playoffs.'); assert.equal(ending(L).place, 10);
});
test('better teams win more, and the scores look like hockey', () => {
  const rnd = rng(5), setup = { minutes: 5, periods: 3 }, n = 3000; let wins = 0, goals = 0, even = 0; for (let i = 0; i < n; i++) { const g = guess({ level: 3 }, { level: 1 }, setup, rnd); if (g.score[0] > g.score[1]) wins++; goals += g.score[0] + g.score[1]; const e = guess({ level: 2 }, { level: 2 }, setup, rnd); if (e.score[0] > e.score[1]) even++; assert.notEqual(g.score[0], g.score[1]); }
  assert.ok(wins / n > 0.62 && wins / n < 0.85, `two leagues better wins ${wins / n}`); assert.ok(Math.abs(even / n - 0.5) < 0.04); assert.ok(goals / n > 3 && goals / n < 9, `${goals / n} goals`);
});
test('broken seasons are left out, not shown', () => {
  const S = start({ teams: 4, games: 5 }); for (const bad of [null, 5, {}, { ...S, clubs: [] }, { ...S, rounds: [[{ a: 1, b: 9 }]] }, { ...S, day: 3 }, { ...S, day: 99 }, { ...S, playoff: { semis: [{}] } }, { ...S, champion: 12 }]) assert.equal(cleanSeason(bad), null); assert.ok(cleanSeason(S));
});
test('teams: whatever was saved becomes a team, and two on the ice never look alike', () => {
  assert.deepEqual(cleanClub({ name: '  ', paint: [1, 2], level: 99 }, CLUBS[1]), { ...CLUBS[1], level: null }); assert.equal(cleanClub({ name: 'ABCDEFGHIJKLMN' }, CLUBS[0]).name.length, 10); assert.equal(cleanClubs(null).length, 2); assert.equal(CLUBS.length, 10); assert.equal(new Set(CLUBS.map(c => c.name)).size, 10); assert.ok([...CLUBS, ...KITS].every(c => c.paint.length === KIT.length));
  for (const us of [...CLUBS, ...KITS]) for (const them of [...CLUBS, ...KITS]) { const w = away(them, us); assert.ok(!alike(w, us), `${them.name} against ${us.name}: ${w.paint}`); const { fill, rim } = ink(w.paint); assert.match(fill + rim, /^(#[0-9a-f]{6}){2}$/); assert.match(bright(w.paint), /^#[0-9a-f]{6}$/); }
  const n = numbersOf('KAIRA'); assert.equal(new Set(n.flat()).size, 15); assert.deepEqual(n, numbersOf('KAIRA')); assert.notDeepEqual(n, numbersOf('KELOT')); assert.ok(LEVELS.length === 6);
});
