import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSetup, leagueFor, newSeason, next, report, table, cleanSeason, gamesOf } from '../src/season.js';
import { leaders, SORTS, placeOf, noOf } from '../src/leaders.js';
import { ROSTER } from '../src/match.js';
import { numbersOf } from '../src/clubs.js';
const start = (o, seed = 3) => { const s = cleanSetup(o, 2); return newSeason(s, leagueFor(null, s), seed, 0); };
const goalsOf = (S, p) => S.stats[p].men.map(m => m.reduce((n, r) => n + r[0], 0));
test('the goals of the players are the goals of the table', () => {
  for (let seed = 1; seed < 6; seed++) { let S = start({ teams: 6, games: 10, series: 3 }, seed); while (next(S)) S = report(S); const won = S.clubs.map((_, t) => S.rounds.flat().filter(m => m.how === 'shootout' && (m.a === t && m.score[0] > m.score[1] || m.b === t && m.score[1] > m.score[0])).length); const t = table(S), sum = l => l.reduce((a, b) => a + b, 0); assert.equal(sum(goalsOf(S, 0)), sum(t.map(r => r.for)) - sum(won)); if (!S.news.some(e => e.k === 'trade')) goalsOf(S, 0).forEach((n, i) => assert.equal(n, t.find(r => r.i === i).for - won[i])); /* who is traded takes his goals along */
    assert.ok(goalsOf(S, 1).some(n => n > 0), 'the playoffs have their own'); assert.ok(gamesOf(S, false).every(n => n === 10)); assert.equal(S.stats[0].goalies[0][0], 0, 'games you skipped are not yours in goal'); for (const [n, shots, against, so] of S.stats[0].goalies.slice(1)) { assert.equal(n, 10); assert.ok(shots >= against && so <= n); }
    const old = JSON.parse(JSON.stringify(S)); delete old.stats; delete old.news; delete old.nos; goalsOf(cleanSeason(old), 0).forEach((n, i) => assert.equal(n, t.find(r => r.i === i).for - won[i], 'an old season gets statistics that fit its table')); assert.deepEqual(cleanSeason(JSON.parse(JSON.stringify(S))).stats, S.stats); }
});
test('your own game is counted as it was, at home and away', () => {
  let S = start({ teams: 4, games: 5, series: 0 }); const sheet = { goals: [{ side: 1, i: 1, assists: [0, 3] }, { side: 1, i: 1, assists: [] }, { side: 0, i: 2, assists: [7] }], fouls: [{ side: 0, i: 4 }, { side: 1, i: 3 }], shots: [20, 15], against: [2, 1] }; const met = [];
  for (let i = 0; i < 5; i++) { met.push(next(S).them); S = report(S, { us: 2, them: 1, how: '', shots: 15, saves: 14, scorers: ['19', '19'], sheet }); } const T = S.stats[0]; assert.deepEqual(T.men[0][1], [10, 0, 0]); assert.deepEqual(T.men[0][0], [0, 5, 0]); assert.deepEqual(T.men[0][3], [0, 5, 10]); assert.deepEqual(T.goalies[0], [5, 75, 5, 0]); assert.ok(met.every(t => T.men[t][4][2] >= 2 && T.men[t][2][0] >= 1));
  const top = leaders(S, 'goals', { games: gamesOf(S, false), team: 0 })[0]; assert.equal(top.no, '19'); assert.equal(top.points, 10); const me = leaders(S, 'saves', { games: gamesOf(S, false) }).find(r => r.you); assert.ok(Math.abs(me.pct - 14 / 15) < 1e-9 && me.enough);
});
test('lists are in order, and players keep their numbers', () => {
  let S = start({ teams: 8, games: 20 }); while (S.day < 20) S = report(S); for (const by in SORTS) { const l = leaders(S, by, { games: gamesOf(S, false) }), v = r => ({ points: r.points, goals: r.goals, assists: r.assists, pims: r.pims, saves: r.pct })[by]; assert.ok(l.length > 5); l.forEach((r, i) => assert.ok(!i || v(l[i - 1]) >= v(r) || !r.enough && l[i - 1].enough)); }
  const R = [numbersOf('KAIRA'), ROSTER[1]]; assert.equal(placeOf(R, 1, '62'), 0); assert.equal(placeOf(R, 0, R[0][2][4]), 14); assert.equal(placeOf(R, 1, '88'), 15); assert.equal(noOf(S, 0, 1), '19'); assert.equal(noOf(S, 0, 15), '88'); assert.deepEqual(leaders(start({}), 'points'), []);
});
test('broken statistics are worked out again', () => { let S = report(start({})); for (const bad of [null, 5, [], [{}, {}], [{ men: [], goalies: [] }, S.stats[1]]]) assert.deepEqual(cleanSeason({ ...S, stats: bad }).stats, S.stats); });
