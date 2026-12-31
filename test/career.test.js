import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/career.js';
import { CLUBS, MEN, TOP, selfOf, CLUB_MAX, alike } from '../src/clubs.js';
import { hallOf } from '../src/halls.js';
import { LOGO_IDS } from '../src/crests.js';
import { next, report, table } from '../src/season.js';
import { heatOf, RIVAL } from '../src/rivals.js';
// a whole season in which you save so many of a hundred shots
const year = (c, pct, { play = true, star = false, win = false } = {}) => { let S = c.now, n = 0; while (next(S) && n++ < 80) S = report(S, play ? { us: win ? 4 : 2, them: win ? 1 : 3, how: '', shots: 100, saves: pct, scorers: [], star } : null); return { ...c, now: S }; };

test('you start at sixteen in U18, in a league of eight', () => {
  for (let seed = 1; seed < 20; seed++) { const c = C.newCareer({ games: 5 }, CLUBS[0], seed, 0); assert.equal(c.level, C.FIRST); assert.equal(C.ageOf(c), 16); assert.equal(c.now.clubs.length, 8); assert.equal(c.now.clubs[0].name, CLUBS[0].name); assert.equal(new Set(c.now.clubs.map(o => o.name)).size, 8); assert.ok(c.now.clubs.every(o => Math.abs(o.level - C.FIRST) < 2)); assert.equal(c.now.rounds.length, 5); assert.ok(next(c.now)); }
});
test('good seasons lead to SM-liiga, and poor ones do not', () => {
  for (let seed = 1; seed < 12; seed++) {
    let c = C.newCareer({ games: 5 }, CLUBS[0], seed, 0), years = 0; while (c.level < C.LAST && years++ < 9) { c = year(c, 84, { star: true, win: true }); const l = C.offersOf(c); assert.ok(l.length > 1 && l.length <= 4); assert.ok(l[0].stay); assert.equal(new Set(l.map(o => o.club.name)).size, l.length); const i = l.findIndex(o => o.level > c.level); assert.ok(i > 0, 'a better league calls'); const o = l[i], was = c; c = C.sign(c, i, 0); assert.equal(c.level, o.level); assert.equal(c.year, was.year + 1); assert.equal(c.now.clubs[0].name, o.club.name); assert.equal(c.now.day, 0); assert.ok(c.now.former.includes(was.club.name)); }
    assert.equal(c.level, C.LAST); assert.ok(years >= 2 && years <= 4, `${years} years`); const top = C.offersOf(year(c, 88, { win: true })); assert.ok(top.length > 1 && top.every(o => o.level === C.LAST));
    let p = C.newCareer({ games: 5 }, CLUBS[0], seed, 0); p = year(p, 60); const l = C.offersOf(p); assert.ok(l.every(o => o.level === p.level)); assert.ok(l[0].stay, 'your own team keeps you');
  }
});
test('scouts only believe what they have seen', () => {
  let c = C.newCareer({ games: 10 }, CLUBS[0], 4, 0); assert.equal(C.ratingOf(c.now).stars, 0); assert.ok(C.saysOf(C.ratingOf(c.now), 1)); const lazy = year(c, 0, { play: false }); assert.equal(C.offersOf(lazy).length, 1); assert.equal(C.lineOf(lazy).percent, null); c = { ...c, now: report(c.now, { us: 3, them: 1, how: '', shots: 20, saves: 19, scorers: [], star: true }) }; const R = C.ratingOf(c.now); assert.ok(R.seen && R.stars >= 3 && R.stars <= 5);
  let last = -99; for (const pct of [50, 65, 75, 85, 95]) { const { score, stars } = C.ratingOf(year(C.newCareer({ games: 5 }, CLUBS[0], 2, 0), pct).now); assert.ok(score > last || score < -10); assert.ok(stars >= 0.5 && stars <= 5 && Number.isInteger(stars * 2)); last = score; }
});
test('nobody signs in the middle of a season, and your old team is a rival', () => {
  const c = C.newCareer({ games: 5 }, CLUBS[0], 3, 0); assert.equal(C.sign(c, 0), c); let met = 0; for (let seed = 1; seed < 40; seed++) { let k = year(C.newCareer({ games: 5 }, CLUBS[0], seed, 0), 84, { win: true }); const i = C.offersOf(k).findIndex(o => o.level === 2); if (i < 0) continue; k = C.sign(k, i, 0); const t = k.now.clubs.findIndex(o => o.name === CLUBS[0].name); if (t > 0) { met++; assert.ok(heatOf(k.now, t) >= RIVAL); } } assert.ok(met > 3, 'the junior leagues have the same clubs');
});
test('a career is read back as it was, and rubbish is not', () => {
  let c = year(C.newCareer({ games: 5, minutes: 10, periods: 1 }, CLUBS[0], 9, 0), 84, { win: true }); assert.deepEqual(C.cleanCareer(JSON.parse(JSON.stringify(c))), c); c = C.sign(c, 1, 0); assert.deepEqual(C.cleanCareer(JSON.parse(JSON.stringify(c))), c); assert.equal(c.past.length, 1); assert.equal(c.now.setup.minutes, 10);
  for (const bad of [null, {}, { v: 1 }, { ...c, now: null }, { ...c, level: 9 }, { ...c, strong: 4 }, { ...c, club: null }]) assert.equal(C.cleanCareer(bad), null); assert.deepEqual(C.cleanPlan('x'), { games: 10, minutes: 5, periods: 3 }); assert.ok(table(c.now));
});
test('thirty teams: a name that fits, a logo, a hall and a way to play', () => {
  const all = [...CLUBS, ...MEN, ...TOP]; assert.equal(new Set(all.map(c => c.name)).size, 30); for (const c of all) { assert.ok(c.name.length <= CLUB_MAX, c.name); assert.equal(c.paint.length, 4); assert.ok(LOGO_IDS.includes(selfOf(c).logo)); assert.ok(hallOf(c).ads.length > 2); } for (const l of [MEN, TOP]) assert.ok(l.filter((c, i) => l.some((d, k) => k < i && alike(c, d))).length < 6);
});
