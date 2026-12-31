import test from 'node:test';
import assert from 'node:assert/strict';
import { copyOf, thin, reach, wordsOf, lost, putBack, same, otherHome, HOMES, FILM, NEWEST, DAYS } from '../src/vault.js';
import { cleanSetup, leagueFor, newSeason, report } from '../src/season.js';
const shelf = (o = {}, room = 1e9) => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k), setItem: (k, v) => { if ([...m].reduce((s, [a, b]) => s + (a === k ? 0 : b.length), v.length) > room) throw new Error('full'); m.set(k, String(v)); }, all: () => Object.fromEntries(m) }; };
const season = n => { const setup = cleanSetup({ teams: 4, games: 10 }, 0); let S = newSeason(setup, leagueFor(null, setup), 7, 0); for (let i = 0; i < n; i++) S = report(S); return S; };
const box = (n, more = {}) => ({ 'goalie-trainer-season': JSON.stringify({ now: n == null ? null : season(n) }), 'goalie-trainer-rounds': '[[1],[2],[3]]', ...more });
test('a copy has your season, not the films, and comes back as it was', () => {
  const s = shelf({ ...box(4), [FILM + 'a']: '{"big":1}', other: 'x', 'goalie-trace': '[]' }), c = copyOf(s, 'v1', 5); assert.ok(!Object.keys(c.data).some(k => k.startsWith(FILM) || k === 'other')); s.setItem('goalie-trainer-season', '{}'); s.setItem('goalie-trainer-new', '1'); assert.ok(!same(c, copyOf(s, 'v1', 9)));
  putBack(s, c); assert.ok(same(c, copyOf(s, 'v2', 9))); assert.equal(s.getItem(FILM + 'a'), '{"big":1}'); assert.equal(s.getItem('other'), 'x'); assert.equal(s.getItem('goalie-trainer-new'), null);
  const t = shelf({ 'goalie-trainer-v1': '{}' }, 50); assert.throws(() => putBack(t, c), /no room/); assert.deepEqual(t.all(), { 'goalie-trainer-v1': '{}' });
});
test('how far you got, in words', () => {
  const r = reach(box(4)); assert.equal(r.season, 4); assert.equal(r.of, 10); assert.equal(wordsOf(r), 'season: 4 of 10 games  ·  0 games, 3 rounds'); assert.equal(wordsOf(reach({})), '0 games, 0 rounds'); assert.equal(reach({ 'goalie-trainer-season': '{broken' }).season, 0); assert.match(wordsOf(reach({ 'goalie-trainer-career': JSON.stringify({ career: { year: 2, now: season(3) } }) })), /career: year 2, 3 games/);
});
test('it notices when progress is gone, and is quiet when nothing is wrong', () => {
  const c = n => ({ at: 100, data: box(n) }); assert.ok(lost({}, c(4))); assert.ok(lost(box(null), c(4))); assert.ok(lost(box(1), c(6)), 'an old window wrote over it'); assert.ok(!lost(box(6), c(6))); assert.ok(!lost(box(7), c(6))); assert.ok(!lost(box(null), c(4), 200), 'you gave it up yourself'); const end = box(4), S = JSON.parse(end['goalie-trainer-season']).now; S.seed = 99; assert.ok(!lost({ ...end, 'goalie-trainer-season': JSON.stringify({ now: S }) }, c(6)), 'another season is not a lost one'); assert.ok(!lost(box(4), null)); assert.ok(!lost({}, { at: 1, data: {} }));
});
test('which copies stay: the newest, and one of each day', () => {
  const H = 3600e3, start = new Date(2027, 0, 1, 12).getTime(), list = Array.from({ length: 200 }, (_, i) => ({ at: start + i * 2 * H, data: {} })), gone = thin(list), kept = list.filter(c => !gone.includes(c)); assert.ok(kept.length <= NEWEST + DAYS); assert.ok(kept.length >= DAYS); assert.ok(list.slice(-NEWEST).every(c => kept.includes(c))); assert.deepEqual(thin(kept), []); assert.equal(new Set(kept.map(c => new Date(c.at).getDate())).size, DAYS);
  const far = { at: start, data: box(8) }, after = Array.from({ length: 30 }, (_, i) => ({ at: start + (i + 1) * 60e3, data: box(i % 2) })); assert.ok(!thin([far, ...after]).includes(far), 'the one that got furthest stays, also when the same day has many newer ones');
});
test('progress goes only between the two homes of the game', () => { assert.equal(otherHome(HOMES.web).from, HOMES.mac); assert.equal(otherHome(HOMES.mac).from, HOMES.web); assert.equal(otherHome('https://example.com'), null); });
