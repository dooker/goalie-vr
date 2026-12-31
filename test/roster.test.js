import test from 'node:test';
import assert from 'node:assert/strict';
import { EARN, LOW, cleanDuel, coachSays, earned, hePlayed, newDuel, played, pullNow, sits } from '../src/duel.js';
import { DAYS, NATIONS, cleanCup, cupMedal, endText, group, kindOf, newCup, nextCup, overCup, placeOf, reportCup, today } from '../src/cup.js';
import * as CR from '../src/career.js';
import { report, next } from '../src/season.js';
import { CLUB_MAX } from '../src/clubs.js';
import { rng } from '../src/dice.js';

test('bad nights cost you the net, and it comes back', () => {
  let D = newDuel(5); assert.ok(!sits(D)); let n = 0; while (!sits(D) && n < 20) { D = played(D, { shots: 20, saves: 12, won: false }); n++; } assert.ok(n >= 2 && n <= 4, `after ${n} bad games`); assert.match(coachSays(D), /starts/);
  const back = earned(D, EARN.saves); assert.ok(!sits(back)); assert.ok(back.tried); assert.ok(sits(earned(D, EARN.saves - 1))); let m = 0; while (sits(D)) { D = hePlayed(D, { shots: 20 }, 9 + m); m++; } assert.ok(m >= 1 && m <= 2); assert.ok(D.trust >= LOW); assert.equal(D.his[0], m);
  let G = newDuel(8); for (let i = 0; i < 10; i++) { G = played(G, { shots: 20, saves: 17, won: true }); assert.ok(!sits(G)); } assert.equal(G.trust, 100); G = hePlayed(G, { shots: 20 }, 1); assert.equal(G.trust, 100, 'skipping a game costs nothing'); assert.deepEqual(cleanDuel(JSON.parse(JSON.stringify(G))), G); assert.equal(cleanDuel({ name: 4 }), null);
  const known = hePlayed(newDuel(2), { shots: 12, goals: 3 }, 5).last; assert.equal(known[0] - known[1], 3); const off = { ...newDuel(3), on: false }; assert.equal(played(off, { shots: 9, saves: 0, won: false }), off); assert.ok(!sits({ ...off, turn: 'him' }));
});
test('an ordinary goalie keeps the net most of the time', () => {
  let out = 0, all = 0; const r = rng(4); for (let c = 0; c < 60; c++) { let D = newDuel(c); for (let g = 0; g < 20; g++) { all++; if (sits(D)) { out++; D = hePlayed(D, { shots: 18 }, c * 99 + g); continue; } let saves = 0; for (let i = 0; i < 18; i++) if (r() < 0.77) saves++; D = played(D, { shots: 18, saves, won: r() < 0.5 }); } } assert.ok(out / all < 0.12, `${(100 * out / all).toFixed(1)}% on the bench`);
});
test('taken out only after a really bad start', () => { assert.ok(pullNow({ shots: 10, goals: 5, left: 0.5 })); assert.ok(!pullNow({ shots: 20, goals: 5, left: 0.5 })); assert.ok(!pullNow({ shots: 8, goals: 4, left: 0.9 })); assert.ok(!pullNow({ shots: 10, goals: 6, left: 0.2 })); assert.ok(!pullNow({ shots: 10, goals: 6, left: 0.6, behind: false }), 'not while you lead'); assert.ok(pullNow({ shots: 5, goals: 4, left: 0.5 }) && pullNow({ shots: 4, goals: 3, left: 0.5 }) && !pullNow({ shots: 5, goals: 2, left: 0.9 })); });
test('a tournament: three games in the group, then for a medal', () => {
  const places = {}; for (let seed = 1; seed <= 200; seed++) {
    let T = newCup({ nation: NATIONS[seed % 8].name, kind: kindOf(16 + seed % 8), level: seed % 6, seed }); assert.equal(new Set(T.clubs.map(c => c.name)).size, 8); let n = 0; while (nextCup(T)) { const N = nextCup(T); assert.ok(N.them > 0 && N.what); T = reportCup(T, seed % 2 ? null : { us: seed % 4 ? 4 : 1, them: 2, how: '', shots: 10, saves: 8 }); n++; assert.deepEqual(cleanCup(JSON.parse(JSON.stringify(T))), T); }
    assert.ok(overCup(T)); assert.equal(T.day, DAYS); assert.equal(T.games.length, 12 + 2 + 2); const p = placeOf(T); places[p] = (places[p] ?? 0) + 1; assert.equal(n, p === 5 ? 3 : 5); assert.ok(endText(T)); assert.equal(!!cupMedal(p), p <= 3); if (seed % 4 === 2) assert.equal(p, 1); for (const g of [0, 1]) assert.equal(group(T, g).reduce((s, r) => s + r.points, 0), 18); assert.deepEqual(today(T), []);
  } for (const p of [1, 2, 3, 4, 5]) assert.ok(places[p] > 3, `place ${p}`); assert.ok(NATIONS.every(n => n.name.length <= CLUB_MAX));
});
test('a career: asked after a good season, once, and the medal stays', () => {
  let C = CR.newCareer({ games: 5, minutes: 5, periods: 1 }, undefined, 7), asked = 0, not = 0; assert.ok(!CR.invited(C));
  for (let y = 0; y < 6; y++) {
    const good = y % 2 === 0; while (next(C.now)) C = { ...C, now: report(C.now, { us: good ? 4 : 1, them: good ? 1 : 5, how: '', shots: 20, saves: good ? 19 : 12, scorers: [], star: good }) }; if (CR.invited(C)) { asked++; C = CR.goToCup(C); assert.ok(!CR.invited(C)); while (nextCup(C.cup)) C = CR.afterCup(C, reportCup(C.cup, { us: 3, them: 1, how: '' })); assert.equal(C.medals.at(-1).place, 1); } else { not++; C = CR.sayNo(C); }
    const back = CR.cleanCareer(JSON.parse(JSON.stringify(C))); assert.deepEqual([back.cup, back.medals, back.duel, back.nation], [C.cup, C.medals, C.duel, C.nation]); const was = C.duel; C = CR.sign(C, 0); assert.equal(C.cup, null); assert.notDeepEqual(C.duel, was);
  } assert.ok(asked >= 2 && not >= 2, `${asked} ${not}`); assert.equal(C.medals.length, asked); const { duel, cup, medals, nation, ...old } = C, o = CR.cleanCareer(old); assert.ok(o.duel.on && o.cup === null && o.medals.length === 0 && o.nation === 'FINLAND', 'a career from before');
});
