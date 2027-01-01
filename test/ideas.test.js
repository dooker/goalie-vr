import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/rituals.js';
import * as P from '../src/press.js';
import * as F from '../src/fame.js';
import * as W from '../src/week.js';
import * as A from '../src/antics.js';
import * as N from '../src/paper.js';
import { newDuel, hisWords, sits, talkedOf } from '../src/duel.js';
import { CLUBS } from '../src/clubs.js';
import { KEEPS, readKeeps } from '../src/keeps.js';

const said = l => l.map(e => e.k);
/* ---------- rituals ---------- */
test('the bottle: only a closed catcher takes it, it comes along, and it goes back when you let go', () => {
  const r = R.makeRituals(), h = { x: r.home.x, y: r.home.y + 0.1, z: r.home.z }, mouth = { x: 0, y: 1.6, z: 0 }; r.step(0.1, true, { palm: h, shut: false, mouth }); assert.equal(r.bottle.at, 'net');
  assert.ok(said(r.step(0.1, true, { palm: h, shut: true, mouth })).includes('take')); const out = []; for (let i = 0; i < 40; i++) out.push(...r.step(0.05, true, { palm: { x: 0, y: 1.5, z: -0.2 }, shut: true, mouth }));
  assert.ok(said(out).includes('squirt') && r.done.includes('water') && r.bottle.tilt > 0.9); r.step(0.05, true, { palm: h, shut: false, mouth }); for (let i = 0; i < 60; i++) r.step(0.05, true, {}); assert.equal(r.bottle.at, 'net'); assert.equal(r.bottle.y, r.home.y);
});
test('the crease: only a blade that rubs on the ice counts, and nothing does while the puck is in play', () => {
  const rub = (r, y, free) => { for (let i = 0; i < 300; i++) r.step(1 / 72, free, { blade: { x: Math.sin(i / 8) * 0.4, y, z: -0.6 } }); return r.done.includes('crease'); };
  assert.equal(rub(R.makeRituals(), 0.05, true), true); assert.equal(rub(R.makeRituals(), 0.4, true), false); assert.equal(rub(R.makeRituals(), 0.05, false), false);
});
test('on a screen one key does all three, and after a high goal the bottle flies off and comes back', () => {
  const r = R.makeRituals(); for (let n = 0; n < 3; n++) { r.next(); for (let i = 0; i < 300; i++) r.step(1 / 60, true, {}); } assert.deepEqual([...r.done].sort(), [...R.KINDS].sort());
  r.pop(); let low = 9; for (let i = 0; i < 1200; i++) { r.step(1 / 60, true, {}); low = Math.min(low, r.bottle.y); for (const k of ['x', 'y', 'z']) assert.ok(Number.isFinite(r.bottle[k])); } assert.ok(low < 0.1); assert.equal(r.bottle.at, 'net');
});
test('what you did before a win is your lucky ritual, and a loss ends it', () => {
  let l = R.cleanRituals(null); assert.equal(R.remind(l), ''); l = R.afterGame(l, ['posts', 'water'], true); l = R.afterGame(l, ['posts', 'water'], true); assert.equal(l.run, 2); assert.match(R.remind(l), /^Before your last win you /); assert.deepEqual(R.afterGame(l, [], false), l); assert.deepEqual(R.afterGame(l, ['posts', 'water'], false).lucky, []); assert.deepEqual(R.cleanRituals({ lucky: ['posts', 'posts', 'no'], run: -3 }), { lucky: ['posts'], run: 0 });
});
/* ---------- the interview ---------- */
test('the reporter: two different questions that fit the game, three answers, and never a gap in the words', () => {
  for (const won of [true, false]) for (const how of ['', 'overtime', 'shootout']) for (const zero of [true, false]) for (let seed = 0; seed < 60; seed++) {
    const Q = P.makePress({ won, by: 1 + seed % 4, zero: zero && won, pct: 80 + seed % 20, saves: 21, shots: 23, rival: seed % 2 === 0, how, ritual: seed % 3 === 0 }, seed); assert.equal(Q.qs.length, 2); assert.notEqual(Q.qs[0].ask, Q.qs[1].ask); for (const q of Q.qs) { assert.equal(q.answers.length, 3); assert.doesNotMatch(q.ask, /[{}]|undefined/); }
    const S = P.sumPress(P.answer(P.answer(Q, seed % 3), (seed + 1) % 3)); assert.ok(S.quote && S.words.length >= 2); assert.ok(P.cleanPress(S)); }
});
test('a big mouth: the crowd loves it after a win and not after a loss, and the coach never likes it', () => {
  const say = (won, n) => P.sumPress(P.answer(P.answer(P.makePress({ won, by: 1, pct: 90, saves: 9, shots: 10, how: '' }, 3), n), n)); assert.ok(say(true, 1).mood > say(true, 0).mood); assert.ok(say(false, 1).mood < 0); assert.ok(say(true, 1).trust < 0 && say(false, 1).trust < 0 && say(true, 0).trust > 0); assert.ok(say(true, 1).heat > 0); assert.equal(P.cleanPress({ mood: 'x' }), null); assert.equal(P.cleanPress({ mood: 9, heat: 9 }).heat, 0.3);
});
test('words alone never cost you the net', () => { let D = { ...newDuel(5), trust: 37 }; for (let i = 0; i < 9; i++) D = talkedOf(D, -8); assert.ok(!sits(D) && D.trust > 0); assert.equal(typeof hisWords(D), 'string'); assert.ok(talkedOf(D, 6).trust > D.trust); });
/* ---------- the Hall of Fame ---------- */
const career = { past: [{ year: 1, age: 15, level: 0, name: 'KIEKKO', games: 10, percent: 80, champion: true, stars: 4 }, { year: 2, age: 16, level: 2, name: 'GOOLI', games: 30, percent: 90, champion: false, stars: 1 }], now: { me: { games: 0 }, champion: null }, medals: [{ year: 1, kind: 'U18', place: 1, name: 'FINLAND' }, { year: 2, kind: '', place: 5, name: 'FINLAND' }], club: CLUBS[0], year: 3, level: 2 };
test('a life in hockey: everything is added up, it reads back the same, and a broken one is left out', () => {
  const L = F.lifeOf(career, { no: 31, name: 'A very long name' }); assert.equal(L.games, 40); assert.equal(L.percent, 88); assert.equal(L.titles, 1); assert.equal(L.golds, 1); assert.equal(L.medals, 1); assert.equal(L.top, 2); assert.equal(L.clubs, 2); assert.ok(L.name.length <= F.NAME_MAX);
  assert.deepEqual(F.cleanFame(JSON.parse(JSON.stringify([L]))), [L]); assert.deepEqual(F.cleanFame([null, {}, { ...L, no: 0 }, { ...L, games: -1 }]), []); assert.deepEqual(F.cleanFame('x'), []); assert.equal(F.cleanFame(Array(20).fill(L)).length, F.MOST); assert.equal(F.worthy({ past: [], now: { champion: null } }), false); assert.equal(F.worthy(career), true); assert.equal(F.worthy(null), false);
});
test('the evening: the banner only goes up, every line is shown, and the lights come back', () => {
  const n = F.linesOf(F.lifeOf(career, { no: 31 })).length, seen = new Set(); let was = 0; for (let t = 0; t <= F.NIGHT.end + 0.1; t += 1 / 60) { const o = F.nightAt(t, n); assert.ok(o.rise >= was - 1e-9 && o.k > 0 && o.k <= 1); was = o.rise; seen.add(o.line); } assert.equal(was, 1); for (let i = 0; i < n; i++) assert.ok(seen.has(i)); assert.ok(F.nightAt(F.NIGHT.end, n).done && F.nightAt(F.NIGHT.end, n).k === 1);
  const spots = Array.from({ length: F.MOST }, (_, i) => F.hangAt(i)); spots.forEach((a, i) => spots.slice(i + 1).forEach(b => assert.ok(Math.abs(a.x - b.x) > 2)));
});
/* ---------- plays of the week ---------- */
test('the five best of seven days: better ones push others out, old ones go, ordinary saves never come in', () => {
  const now = 1.8e12, old = (worth, days, id) => ({ id, worth, at: now - days * 864e5 }), list = [old(3, 1, 'a'), old(2, 2, 'b'), old(1.5, 3, 'c'), old(1.2, 1, 'd'), old(9, 8, 'late')], c = W.choose(list, [{ worth: 2.5 }, { worth: 1.3 }, { worth: 0.2 }], now);
  assert.deepEqual(c.take.map(f => f.worth), [2.5, 1.3]); assert.deepEqual(c.stay.map(o => o.id), ['a', 'b', 'c']); assert.deepEqual(c.drop.map(o => o.id).sort(), ['d', 'late']); assert.ok(W.LEAST > 0.2); assert.equal(W.whenOf({ at: now }, now), 'today');
});
test('the week does not get into the saves you keep', () => { const all = { [W.WEEK + 'x1']: JSON.stringify({ id: 'x1' }) }, box = { get length() { return 1; }, key: i => Object.keys(all)[i], getItem: k => all[k] }; assert.ok(W.WEEK.startsWith(KEEPS)); assert.deepEqual(readKeeps(box), []); assert.deepEqual(W.readWeek(box), []); });
/* ---------- mascots ---------- */
test('every club has a mascot with a name, and it stays behind the glass while it dances, bangs and teases', () => {
  for (const c of CLUBS) assert.ok(A.mascotOf(c).name && A.mascotOf(c).kind); for (const home of [0, 1]) {
    let s = 7; const m = A.makeMascot({ home, rnd: () => (s = (s * 16807) % 2147483647) / 2147483647 }), ways = new Set(); let bangs = 0, x = { ...m }; for (let i = 0; i < 72 * 240; i++) { const o = m.step(1 / 72, i % 900 === 0 ? [{ k: i % 1800 ? 'goal' : 'scrum', team: i % 3600 ? 0 : 1 }] : [], { phase: i % 2000 < 1500 ? 'live' : 'dead', lead: 0 }); bangs += o.bangs; ways.add(m.way); assert.equal(m.x, A.WALK.x); assert.ok(m.z <= A.WALK.from + 0.01 && m.z >= A.WALK.to - 0.01); assert.ok(Math.hypot(m.z - x.z) < 0.05, 'it jumps'); for (const k in m.pose) assert.ok(Number.isFinite(m.pose[k])); x = { ...m }; }
    assert.ok(bangs > 5 && ways.has('dance') && ways.has(home ? 'sad' : 'tease')); m.step(1 / 72, [{ k: 'over', winner: home }]); for (let i = 0; i < 72 * 12; i++) m.step(1 / 72, []); assert.equal(m.on, 'ice'); assert.ok(m.z < -4 && Math.hypot(m.x, m.z) > 4, 'it stands in your way');
  }
});
/* ---------- the front page ---------- */
test('a game outside a season gets a paper as well, without gaps, and the wall keeps it', () => {
  for (let seed = 0; seed < 40; seed++) for (const [us, them] of [[4, 1], [1, 4], [2, 1], [1, 0], [0, 6]]) { const p = N.makeNote(['VANTAA', 'GOOLI'], seed, { us, them, how: '', shots: 20, saves: 20 - them, behind: 0 }); assert.equal(p.won, us > them); assert.doesNotMatch([p.head, ...p.body, p.score, p.small].join(' '), /[{}]|undefined|NaN/); const f = N.frontOf(p, CLUBS[1], 'data:image/jpeg;base64,AAAA'); assert.deepEqual(N.cleanFront(JSON.parse(JSON.stringify(f))), f); assert.equal(N.cleanFront({ ...f, photo: 'javascript:x' }).photo, ''); }
  assert.equal(N.cleanFront(null), null); assert.equal(N.cleanFront({ v: 1 }), null);
});
