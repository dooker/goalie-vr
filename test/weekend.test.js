// The morning paper and All-Star weekend.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makePaper, storyOf, goodNight } from '../src/paper.js';
import * as AS from '../src/allstar.js';
import { newSeason, cleanSetup, cleanSeason, report, next } from '../src/season.js';
import { CLUBS } from '../src/clubs.js';
import { trophiesOf } from '../src/trophies.js';
import { MASKS } from '../src/masks.js';
import { cleanCoach, howToGet, owns } from '../src/tasks.js';
const start = (level = 2, games = 10) => newSeason(cleanSetup({ teams: 6, games, minutes: 5, periods: 1, level }, level), CLUBS.slice(0, 6).map(c => ({ ...c, level })), 7), WIN = { us: 4, them: 1, how: '', shots: 28, saves: 27, scorers: [], star: true, task: false }, after = (S, n, o = WIN) => { for (let i = 0; i < n; i++) S = report(S, o); return S; };
const G = { us: 3, them: 2, how: '', shots: 24, saves: 22, pulled: false, behind: 0, star: false };

test('the paper tells the night as it was', () => {
  const s = o => storyOf({ ...G, ...o }); assert.equal(s({ champion: true }), 'champion'); assert.equal(s({ them: 0 }), 'zero'); assert.equal(s({ behind: 2 }), 'comeback'); assert.equal(s({ how: 'shootout' }), 'shootout'); assert.equal(s({}), 'wall'); assert.equal(s({ shots: 10, saves: 8 }), 'close'); assert.equal(s({ us: 1, them: 2 }), 'alone'); assert.equal(s({ us: 1, them: 8, saves: 16 }), 'rout'); assert.equal(s({ us: 1, them: 2, saves: 14, shots: 24 }), 'holes'); assert.equal(s({ pulled: true, us: 0 }), 'pulled'); assert.ok(goodNight('zero') && !goodNight('rout'));
});
test('every headline is whole, no he or she, and the other games are in it', () => {
  let S = start(); const kinds = new Set(); for (const o of [{}, { them: 0 }, { behind: 3 }, { how: 'overtime' }, { how: 'shootout' }, { us: 9 }, { us: 1 }, { us: 0, them: 6 }, { us: 1, shots: 9, saves: 3 }, { pulled: true, us: 0 }, { us: 5, shots: 6, saves: 4 }, { us: 1, them: 3, shots: 20, saves: 16 }, { us: 1, how: 'overtime', shots: 20, saves: 15 }]) for (let day = 0; day < 3; day++) { const before = after(S, day), g = { ...G, ...o }, P = makePaper(report(before, { ...WIN, ...g }), before, g); kinds.add(P.story); const all = [P.head, P.score, ...P.body, P.next, P.small, P.table].join(' '); assert.ok(!/undefined|NaN|\{|\}/.test(all), all); assert.ok(!/\b(his|her|she|he)\b/i.test(P.body.join(' ').replace(/our man/g, '')), P.body.join(' ')); assert.equal(P.others.length, 2); assert.ok(P.head.length < 44, P.head); assert.equal(P.won, g.us > g.them); } assert.ok(kinds.size >= 11, [...kinds].join());
});
test('All-Star weekend: only a good goalie is asked, from the middle of the season', () => {
  let S = after(start(), 4); assert.ok(!AS.invited(S), 'too early'); S = after(S, 1); assert.ok(AS.invited(S)); assert.ok(!AS.invited(after(start(), 5, { ...WIN, us: 0, them: 9, saves: 12, star: false })), 'not with those numbers'); assert.equal(AS.sayNo(S).star.stage, 'no'); assert.ok(!AS.invited(AS.sayNo(S)) && !AS.open(AS.sayNo(S))); assert.ok(!AS.invited(after(start(), 10)), 'not once the season is over');
});
test('All-Star weekend: three contests, a semifinal, a final, and nothing of it touches the season', () => {
  for (const win of [true, false]) {
    let S = AS.goTo(after(start(), 5)); const day = S.day, rounds = JSON.stringify(S.rounds); assert.equal(new Set(S.star.rivals).size, 3); assert.deepEqual([...S.star.teams].sort(), [1, 2, 3]);
    for (const id of AS.ORDER) { assert.equal(AS.contestNow(S), id); assert.equal(AS.gameNow(S), null); assert.deepEqual(AS.theirs(S, id), AS.theirs(S, id)); for (const v of AS.theirs(S, id)) assert.ok(v >= 0 && (id !== 'alone' || v <= 8)); S = AS.afterContest(S, win ? 999 : 0); assert.deepEqual(AS.cleanStar(JSON.parse(JSON.stringify(S.star)), 6), S.star); }
    assert.equal(S.star.stage, 'semi'); assert.equal(AS.skillsPlace(S.star), win ? 1 : 4); const g = AS.gameNow(S), nos = AS.rostersFor(S, g.them)[0]; assert.equal(nos.length, 3); assert.ok(nos.every(l => l.length === 5)); assert.equal(new Set(nos.flat()).size, 15); assert.equal(AS.clubsFor(g.them)[1].name, 'TEAM NORTH'); for (const o of AS.starsOf(S, g.them)) assert.ok(nos.flat().includes(o.no) && o.points > 0);
    assert.equal(AS.afterGame(S, { us: 2, them: 2 }), S); S = AS.afterGame(S, { us: 5, them: 3 }); assert.equal(S.star.stage, 'final'); assert.notEqual(AS.gameNow(S).them, g.them); S = AS.afterGame(S, win ? { us: 2, them: 1, how: 'overtime' } : { us: 1, them: 2 }); assert.equal(S.star.stage, 'done'); assert.equal(AS.wonIt(S.star), win); assert.ok(!AS.open(S)); assert.equal(S.day, day); assert.equal(JSON.stringify(S.rounds), rounds); assert.ok(next(S)); assert.deepEqual(cleanSeason(JSON.parse(JSON.stringify(S))).star, S.star);
    const line = AS.lineOf(S, 6e9), coach = cleanCoach({ stars: [line, [1], 'x'] }); assert.equal(coach.stars.length, 1); assert.equal(owns(coach, 'mask', 'stars'), win); assert.ok(howToGet(cleanCoach(null), 'mask', 'stars')); assert.equal(trophiesOf({ stars: coach.stars }).length, win ? 2 : 0); assert.ok(MASKS.some(m => m.id === 'stars'));
  }
  assert.equal(AS.cleanStar({ v: 1, stage: 'semi', rivals: [1, 2, 3], results: [], games: [], teams: [1, 2, 3] }, 6), undefined);
});
