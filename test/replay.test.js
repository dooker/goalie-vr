import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTape, buildDeck, clip, KEEP, SHOW, SLOTS } from '../src/tape.js';
import * as L from '../src/logic.js';
import * as S from '../src/stats.js';
const moment = (x, q = [0, 0, 0, 1], men = []) => { const n = Array(29).fill(0); n[SLOTS.puck] = x; for (const k of ['gloveQ', 'blockerQ', 'headQ']) q.forEach((v, i) => { n[SLOTS[k] + i] = v; }); return { n, men }; };
test('the tape gives back every moment, also in between, and forgets the old ones', () => {
  const T = buildTape(); assert.equal(T.at(1), null); const play = {}; for (let i = 0; i <= 900; i++) T.add(i / 90, moment(i, undefined, [{ play, t: i / 90 }, { play: null, t: 0 }]));
  assert.ok(T.from >= 10 - KEEP - 0.02 && T.size < KEEP * 90 + 3); const m = T.at(8 + 0.5 / 90); assert.ok(Math.abs(m.n[SLOTS.puck] - 720.5) < 1e-6); assert.ok(Math.abs(m.men[0].t - 8 - 0.5 / 90) < 1e-9); assert.equal(m.men[1].play, null);
  assert.equal(T.at(99).n[SLOTS.puck], 900); assert.equal(T.at(0).n[SLOTS.puck], T.at(T.from).n[SLOTS.puck]);
});
test('between two moments the gear turns the short way, and a player who starts anew does not mix', () => {
  const T = buildTape(), h = Math.SQRT1_2, a = {}, b = {}; T.add(0, moment(0, [0, h, 0, h], [{ play: a, t: 7 }])); T.add(1, moment(1, [0, -h, 0, -h], [{ play: b, t: 0 }])); // the same direction, written the other way
  const m = T.at(0.5); assert.ok(Math.abs(Math.abs(m.n[SLOTS.gloveQ + 1]) - h) < 1e-9); assert.ok(Math.abs(Math.hypot(...m.n.slice(3, 7)) - 1) < 1e-9); assert.deepEqual([m.men[0].play === a, m.men[0].t], [true, 7]);
});
test('a replay runs forwards from the run-up to the goal, slowly, and never takes long', () => {
  for (const fly of [0.15, 0.4, 0.9, 1.6]) {
    const c = clip(10, 10 + fly); assert.equal(c.time(0), 10 - SHOW.before); assert.equal(c.time(c.long), 10 + fly + SHOW.after); assert.ok(c.long < 6.3 && c.long > 2.5, c.long);
    let was = -1; for (let s = 0; s <= c.long; s += 1 / 90) { const t = c.time(s); assert.ok(t >= was && t - Math.max(was, c.from) <= SHOW.run / 90 + 1e-9, 'a jump'); was = t; }
  }
  assert.equal(clip(10, 10.4, 9.9).time(0), 9.9, 'never before the tape begins');
});
test('a save is cut out of the tape and stays while the next rush is recorded; it is shown a little past the save, but not past the tape', () => {
  const T = buildTape(); for (let i = 0; i <= 180; i++) T.add(i / 90, moment(i)); const film = T.cut(); assert.deepEqual([film.from, film.until, T.size, T.at(1)], [0, 2, 0, null]); for (let i = 0; i < 900; i++) T.add(3 + i / 90, moment(-1)); assert.ok(Math.abs(film.at(1).n[SLOTS.puck] - 90) < 1e-9);
  assert.equal(clip(1, 1.4, film.from, film.until, SHOW.saved).to, 1.4 + SHOW.saved); assert.equal(clip(1, 1.8, film.from, film.until, SHOW.saved).to, 2);
});
test('each replay comes from another side: all of them in turn, never twice in a row, and none that is blocked', () => {
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, names = ['a', 'b', 'c', 'd', 'e'], next = buildDeck(names, rnd), all = Array.from({ length: 200 }, () => next(() => true));
  assert.ok(all.every((n, i) => n !== all[i - 1])); for (let i = 0; i < 200; i += 5) assert.ok(new Set(all.slice(i, i + 5)).size >= 4); const few = Array.from({ length: 60 }, () => next(n => n < 'c')); assert.ok(few.every((n, i) => n < 'c' && n !== few[i - 1]));
  assert.ok(names.includes(next(() => false)), 'all blocked: still a picture');
});
test('weak spots: more shots where goals went in, but every corner gets some', () => {
  const r = (drill, places) => [1, drill, 0, 80, 20, 10, 0, places, 0], part = (w, c) => w.zones.filter(z => z === c).length / w.zones.length;
  assert.deepEqual(S.weakSpots([]).top, []); assert.deepEqual(S.weakSpots([r('mixed', { LG: 3 })]), { zones: S.CORNERS, top: [], goals: 3 });
  const w = S.weakSpots([r('mixed', { LG: 6, FG: 3, '5H': 2, HB: 1, OFF: 9, OUT: 4 })]); assert.equal(w.zones.length, 20); assert.equal(w.top[0], 'GL'); assert.ok(part(w, 'GL') > 0.4); for (const c of S.CORNERS) assert.ok(part(w, c) >= (c === 'TC' ? 0.05 : 0.1), c); assert.equal(w.goals, 12);
  assert.deepEqual(S.weakSpots([r('glove', { HG: 50 }), r('weak', { HG: 50 })]).top, [], 'one-sided drills say nothing about the rest');
  assert.equal(S.weakSpots([r('mixed', { HG: 40 }), r('mixed', { LB: S.LATELY })]).top[0], 'BL', 'the last goals count'); assert.deepEqual(S.weakSpots([r('mixed', { TC: 10 })]).top, ['TC']);
  assert.ok(L.DRILLS.find(d => d.id === 'weak').zones.every(z => S.CORNERS.includes(z)));
});
test('the scoreboard says how far off the catcher was', () => {
  assert.equal(L.tooEarly(L.SHUT + 0.1), 'Closed 0.10 s too early'); assert.equal(L.tooEarly(L.SHUT), 'Closed 0.01 s too early'); assert.equal(L.tooLate(L.LATE + 0.25), 'Closed 0.25 s too late'); assert.match(L.tooLate(0.2), /puck was out/); assert.match(L.tooLate(null), /open/);
});
