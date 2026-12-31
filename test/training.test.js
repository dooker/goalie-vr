import test from 'node:test';
import assert from 'node:assert/strict';
import { DRILLS, ZONE_NAMES } from '../src/logic.js';
import { VOLUMES, cleanVolume, gainOf } from '../src/volume.js';
import { MINUTES, sessionFor, sumUp, dayOf } from '../src/session.js';
import { reportOf } from '../src/report.js';
import { weeksOf, streakOf, recordsOf, change, WEEKS } from '../src/progress.js';
import { makeReact, placesFor, sumOf, roundOf, cleanReact, SPOTS, SLOW, LIGHTS } from '../src/react.js';
import { volumeAt } from '../src/extrapages.js';
import { rng } from '../src/dice.js';
const drill = id => DRILLS.find(d => d.id === id);

test('volumes: always a whole step between 0 and 100, and full when nothing was saved', () => {
  assert.deepEqual(cleanVolume(null), { crowd: 100, music: 100, play: 100, voice: 100 }); assert.deepEqual(cleanVolume({ crowd: 0, music: -4, play: 233, voice: 'x' }), { crowd: 0, music: 0, play: 100, voice: 100 }); assert.equal(cleanVolume({ crowd: 43 }).crowd, 45);
  assert.equal(gainOf(0), 0); assert.equal(gainOf(100), 1); assert.ok(gainOf(50) < 0.4 && gainOf(50) > 0.2); assert.equal(volumeAt(0), 0); assert.equal(volumeAt(1024), 100); assert.equal(volumeAt(610), 50); assert.equal(VOLUMES.length, 4);
});
test('a training is as long as you asked, starts easy and ends hard', () => {
  for (const m of MINUTES) for (let day = 0; day < 12; day++) for (const weak of [[], ['5H'], ['BH', 'GL']]) {
    const l = sessionFor(m, { weak, day }); assert.equal(l.reduce((s, p) => s + p.seconds, 0), m * 60); assert.equal(l[0].drill, 'warmup'); assert.ok(l[0].pace < 1 && l.at(-1).pace > 1); for (const p of l) { assert.ok(drill(p.drill), p.drill); assert.ok(p.title && p.note && p.seconds >= 60); }
    const mid = l[1]; if (weak.length) { assert.equal(mid.zone, weak[0]); assert.ok(mid.title.includes(ZONE_NAMES[weak[0]])); assert.ok(mid.zones.filter(z => z === weak[0]).length / mid.zones.length > 0.45, 'about half of the shots go there'); } else assert.equal(mid.drill, 'mixed');
  }
  assert.notDeepEqual(sessionFor(15, { day: 1 }), sessionFor(15, { day: 2 })); assert.equal(dayOf(new Date(2026, 11, 31, 23, 59).getTime()) + 1, dayOf(new Date(2027, 0, 1, 0, 1).getTime()));
});
test('what came of a training', () => {
  const e = (saved, zone, post = false) => ({ saved, zone, post }), [a, b, c] = sumUp([{ title: 'x', zone: null, log: [e(true, 'GH'), e(false, 'BL')] }, { title: 'y', zone: '5H', log: [e(true, '5H'), e(true, '5H'), e(false, 'GH'), e(true, '5H', true)] }, { title: 'z', zone: 'GH', log: [] }], { '5H': 50 });
  assert.deepEqual([a.shots, a.saves, a.percent, a.there], [2, 1, 50, null]); assert.deepEqual([b.shots, b.percent, b.there], [3, 67, { shots: 2, percent: 100, was: 50 }]); assert.deepEqual([c.percent, c.there], [null, { shots: 0, percent: null, was: null }]);
});
const shot = (saved, o = {}) => ({ saved, post: false, zone: 'GH', aim: 'HG', place: saved ? null : 'HG', part: saved ? 'blocker' : '', type: 'wrist', stood: null, ...o });
test('the coach: one good thing, one to work on, and a drill that exists', () => {
  assert.equal(reportOf([]), null); assert.equal(reportOf([shot(true), shot(false), shot(true)]), null);
  const low = reportOf([shot(true), shot(true), shot(true), shot(false, { zone: '5H', aim: '5H', place: '5H' }), shot(false, { zone: '5H', aim: '5H', place: '5H' })]); assert.equal(low.fix.drill, 'low'); assert.match(low.fix.title, /^Five-hole: 2 goals/); assert.match(low.good.title, /glove high/);
  const none = reportOf(Array(6).fill(shot(true)), 80); assert.equal(none.good.title, 'A shutout'); assert.ok(drill(none.fix.drill));
  const all = reportOf(Array(5).fill(shot(false))); assert.equal(all.good.title, '0 saves'); assert.equal(all.fix.drill, 'glove'); const tips = reportOf([shot(true), ...['GL', 'BH', '5H'].map(z => shot(false, { type: 'tip', zone: z, place: null }))]); assert.equal(tips.fix.drill, 'tips');
  const r = rng(4), any = l => l[Math.floor(r() * l.length)]; for (let i = 0; i < 2000; i++) { const log = Array.from({ length: Math.floor(r() * 30) }, () => { const s = r() < 0.7; return shot(s, { post: r() < 0.05, zone: any([...Object.keys(ZONE_NAMES), undefined]), aim: any(['HG', 'HB', 'TC', 'FG', 'LG', 'FB', 'LB', '5H', 'OFF', null]), place: s ? null : any(['HG', 'TC', 'OUT', 'OFF', '5H']), part: any(['glove', 'open glove', 'pad', '']), type: any(['wrist', 'slap', 'tip']), stood: r() < 0.5 ? null : { off: r() - 0.5 } }); }), R = reportOf(log, any([null, 70])); if (log.filter(e => !e.post).length < 4) assert.equal(R, null); else { assert.ok(drill(R.fix.drill)); assert.ok(R.good.title && R.good.text && R.fix.title && R.fix.text); assert.ok(!/undefined|NaN/.test(JSON.stringify(R))); } }
});
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime(), round = (ms, shots, saves, places = {}, left = 0, id = 'mixed') => [Math.round(ms / 60000), id, 1, 60, shots, saves, 0, {}, left, 60, places];
test('week by week, for all shots and for each place', () => {
  const now = at(2027, 1, 6), l = [round(at(2027, 1, 4), 10, 9, { HG: [4, 4] }), round(at(2027, 1, 3), 10, 5, { HG: [2, 0], TC: [1, 1] }), round(at(2026, 5, 1), 50, 0), round(at(2026, 12, 30), 20, 13)], w = weeksOf(l, null, now); // the 4th is a Monday
  assert.equal(w.length, WEEKS); assert.deepEqual([w.at(-1).shots, w.at(-1).percent], [10, 90]); assert.deepEqual([w.at(-2).shots, w.at(-2).percent], [30, 60]); assert.equal(w[0].percent, null); assert.deepEqual([weeksOf(l, 'HG', now).at(-1).percent, weeksOf(l, 'HG', now).at(-2).percent, weeksOf(l, 'LB', now).at(-1).percent], [100, 0, null]); assert.deepEqual(change(w), { was: 60, now: 90 }); assert.equal(change(weeksOf([], null, now)), null);
  assert.equal(weeksOf([[1, 'x', 1, 60, 5, 5]], 'HG', now).at(-1).shots, 0, 'old rounds know no places');
});
test('days in a row, over New Year too, and records', () => {
  const l = [28, 29, 30, 31].map(d => round(at(2026, 12, d, 23), 10, 6)), on = (m, d) => streakOf(l, at(m === 1 ? 2027 : 2026, m, d)); assert.deepEqual(on(12, 31), { days: 4, best: 4, today: true }); assert.deepEqual(on(1, 1), { days: 4, best: 4, today: false }); assert.deepEqual(on(1, 2), { days: 0, best: 4, today: false }); assert.equal(streakOf(l, at(2027, 1, 1), [Math.round(at(2027, 1, 1, 9) / 60000)]).days, 5, 'the lights count too'); assert.deepEqual(streakOf([]), { days: 0, best: 0, today: false });
  const r = recordsOf([round(at(2026, 12, 1), 10, 9), round(at(2026, 12, 1), 5, 5), round(at(2026, 12, 2), 30, 28), round(at(2026, 12, 3), 12, 12, {}, 1)]); assert.equal(r.best.percent, 93); assert.equal(r.best.shots, 30); assert.equal(r.saves.n, 28); assert.equal(r.week.percent, 95); assert.deepEqual(recordsOf([]), { best: null, saves: null, week: null });
});
test('the lights: never the same twice, never where a hand waits, and a touch is timed to the moment', () => {
  const places = placesFor({ x: 0, y: 1.6, z: 0 }, 1.7, false), r = rng(8), R = makeReact({ places, rnd: r }); let hand = { name: 'glove', x: 0, y: 1, z: 0 }, other = { name: 'blocker', ...places[3] }, last = -1, lit = 0, n = 0;
  for (let i = 0; i < 72 * 200 && !R.over; i++) { for (const e of R.step(1 / 72, [hand, other])) { if (e.k === 'on') { assert.notEqual(e.i, last); assert.notEqual(e.i, 3, 'the blocker is there'); last = e.i; lit = i; n++; } if (e.k === 'hit') { assert.equal(e.hand, 'glove'); assert.ok(e.ms > 250 && e.ms < 330, String(e.ms)); hand = { name: 'glove', x: 0, y: 1, z: 0 }; } if (e.k === 'miss') hand = { name: 'glove', x: 0, y: 1, z: 0 }; } if (R.now != null && i - lit === 21 && n % 5) hand = { name: 'glove', ...places[R.now] }; else if (R.now == null) hand = { name: 'glove', x: 0, y: 1, z: 0 }; }
  assert.ok(R.over); assert.equal(R.list.length, LIGHTS); const s = sumOf(R.list); assert.equal(s.missed, 4); assert.equal(s.hits, 16); assert.equal(s.blocker, null); assert.ok(s.best <= s.mean); const k = roundOf(R.list, true); assert.deepEqual(cleanReact([k, null, [1], 'x', [1, null, 2, 3]]), [k]); assert.deepEqual(cleanReact({}), []);
  const none = makeReact({ places, n: 2, rnd: r }); let t = 0; while (!none.over && t < 30) { none.step(1 / 30, []); t += 1 / 30; } assert.ok(none.over); assert.deepEqual([sumOf(none.list).mean, sumOf(none.list).missed], [null, 2]); assert.ok(t > 2 * SLOW); assert.equal(SPOTS.length, places.length);
});
