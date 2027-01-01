// 0.38: the shooter's eyes, the ghost, signature saves, the time-out, goal songs, playoff beards and awards night.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import { goalieBody } from '../src/body.js';
import { meets, openings, wordsOf, GRID } from '../src/gap.js';
import * as SG from '../src/signature.js';
import { SLOTS as AT } from '../src/tape.js';
import { makeMatch, REST } from '../src/match.js';
import { rng } from '../src/dice.js';
import * as SO from '../src/songs.js';
import { INSTRUMENTS } from '../src/anthem.js';
import { growthOf, beardWord } from '../src/beards.js';
import * as AW from '../src/awards.js';
import * as Y from '../src/season.js';
import { CLUBS } from '../src/clubs.js';
import { trophiesOf } from '../src/trophies.js';

const DT = 1 / 60, q = { x: 0, y: 0, z: 0, w: 1 }, WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.3 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q }], goalie = { before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open: false }, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const until = (M, f, s = 60) => { for (let i = 0; i < s * 60; i++) { M.step(DT, goalie); if (f()) return true; } return false; };

test('a line meets a shape exactly when a puck on it would touch it', () => {
  const r = rng(5), b = (a, c) => a + (c - a) * r(); let hit = 0, n = 0; for (let i = 0; i < 1500; i++) {
    const c = { x: b(-0.9, 0.9), y: b(0, 1.2), z: b(-0.6, 0.7) }, a = b(-1, 1), s = [{ c, r: b(0.05, 0.25) }, { c, h: { x: b(0.05, 0.3), y: b(0.05, 0.4), z: b(0.02, 0.1) }, q: { x: 0, y: Math.sin(a), z: 0, w: Math.cos(a) } }, { c, v: { x: b(-0.3, 0.3), y: b(-0.3, 0.3), z: b(-0.1, 0.1) }, r: 0.08 }][i % 3], from = { x: b(-4, 4), y: 0.05, z: -6 }, to = { x: b(-0.9, 0.9), y: b(0, 1.2), z: L.GOAL_Z };
    let touch = false; for (let k = 0; k <= 1600 && !touch; k++) { const t = k / 1600; touch = L.touches({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t }, s); } const m = meets(from, to, s); n += m !== touch; hit += m;
  } assert.ok(hit > 60, `${hit} hits`); assert.ok(n <= 15, `${n} differ: only a graze may`);
});
test('the open net: all of it without a goalie, less the further you come out, and the words say where', () => {
  const from = { x: 0, y: 0.05, z: -7 }, at = (x, z) => openings(from, goalieBody({ x, y: 1.5, z }, 1.62).shapes, { head: { x, y: 1.5, z } }); assert.equal(openings(from, []).open, 1); assert.equal(openings(from, [{ name: 'post', c: { x: 0, y: 0.5, z: 0.9 }, r: 2 }]).open, 1);
  const deep = at(0, 0.6), out = at(0, -0.6), left = at(-0.5, 0.2); assert.ok(out.open < deep.open && deep.open < 0.9, `${out.open} < ${deep.open}`); const half = (o, s) => o.cells.reduce((n, v, i) => n + (v && (i % GRID.x < GRID.x / 2) === (s < 0) ? 1 : 0), 0); assert.ok(half(left, 1) > 2 * half(left, -1), 'he stands left: right is open'); assert.match(wordsOf(left), /^\d+% open, most: .*blocker/); assert.ok(Math.abs(Object.values(left.places).reduce((a, b) => a + b, 0) - left.open) < 1e-9);
  const t = performance.now(); for (let i = 0; i < 20; i++) at(0.1, 0); assert.ok((performance.now() - t) / 20 < 12, 'fits in a frame');
});
// A tape of a save: f(t) gives { head, glove, blocker, puck, yaw, down } t seconds from the shot; the save is at 0.4.
const film = f => t => { const o = { head: [0, 1.5, 0], glove: [-0.4, 1, -0.3], blocker: [0.4, 0.9, -0.3], puck: [0, 0.05, -6 + 14 * Math.max(0, t)], yaw: 0, down: 0, ...f(t) }, n = Array(29).fill(0); o.head.forEach((v, i) => { n[AT.head + i] = v; }); o.glove.forEach((v, i) => { n[AT.glove + i] = v; }); o.blocker.forEach((v, i) => { n[AT.blocker + i] = v; }); o.puck.forEach((v, i) => { n[AT.puck + i] = v; }); n[AT.headQ + 1] = Math.sin(o.yaw / 2); n[AT.headQ + 3] = Math.cos(o.yaw / 2); n[AT.down] = o.down; return n; };
const ids = (f, e = {}, o = {}) => SG.judge({ look: film(f), shot: 0, saved: 0.4, e: { saved: true, part: 'glove', x: -0.5, y: 0.5, aim: 'LG', kmh: 70, ...e }, ...o });
test('each signature save is seen for what it is, and an ordinary one has no name', () => {
  assert.deepEqual(ids(() => ({})), []); assert.deepEqual(ids(() => ({}), { saved: false }), []); assert.deepEqual(ids(() => ({}), { post: true, part: 'post' }), []);
  assert.deepEqual(ids(t => { const a = Math.max(0, t - 0.15) * 9; return { glove: [-0.4 - 0.35 * Math.sin(a), 1 + 0.35 * (1 - Math.cos(a)), -0.3] }; }), ['windmill']); assert.deepEqual(ids(t => ({ glove: [-0.4, 0.6 + Math.min(0.8, Math.max(0, t) * 2), -0.3] })), [], 'straight up is not round');
  assert.deepEqual(ids(() => ({ yaw: 1.4 })), ['nolook']); assert.deepEqual(ids(() => ({}), {}, { since: 1.2 }), ['robbery']); assert.deepEqual(ids(t => (t > 0.3 ? { puck: [0.4, 0.8, -0.3] } : {})), ['cross']); assert.deepEqual(ids(t => (t > 0.3 ? { puck: [-0.4, 0.8, -0.3] } : {}), {}, { left: false }), ['cross']);
  assert.deepEqual(ids(t => (t > 0.3 ? { puck: [-0.9, 0.3, 0] } : {}), { part: 'left pad' }), ['dive']); assert.deepEqual(ids(() => ({ blocker: [0.3, 0.2, -0.3] }), { part: 'stick' }), ['paddle']); assert.deepEqual(ids(t => ({ head: [Math.min(0, -0.6 - t), 1.1, 0], puck: [-0.4, 0.1, -1], down: 1 }), { part: 'left pad' }), ['slide']);
  assert.deepEqual(ids(() => ({}), { part: 'mask' }), ['mask']); assert.deepEqual(ids(() => ({}), { part: 'right pad', x: 0.8, y: 0.1 }), ['toe']); assert.deepEqual(ids(() => ({}), { part: 'left pad', aim: '5H' }), ['five']); assert.deepEqual(ids(() => ({}), { part: 'body' }, { tip: true }), ['tip']);
  assert.deepEqual(SG.judge({ look: film(t => (t > 0.1 ? { puck: [-0.5, 1, -0.3] } : {})), shot: 0, saved: 0.3, e: { saved: true, part: 'glove', x: -0.5, y: 0.9, aim: 'HG', kmh: 90 } }), ['flash']); assert.deepEqual(ids(() => ({ yaw: 1.4 }), {}, { vr: false }), [], 'a screen has no head'); assert.deepEqual(SG.judge({ look: () => null, shot: 0, saved: 0.4, e: { saved: true, part: 'mask' } }), ['mask'], 'without a tape');
});
test('the album counts, keeps the hardest, and survives rubbish', () => {
  let { album, fresh } = SG.put({}, ['windmill', 'dive'], 71.6, 5); assert.deepEqual(fresh, ['windmill', 'dive']); ({ album, fresh } = SG.put(album, ['windmill'], 60, 9)); assert.deepEqual([album.windmill, fresh], [[2, 72, 5], []]); assert.deepEqual(SG.cleanAlbum(JSON.parse(JSON.stringify(album))), album); assert.deepEqual(SG.cleanAlbum({ windmill: 'x', nobody: [1, 2, 3], toe: [0, 1, 1], tip: [1, null, 2] }), {}); assert.deepEqual(SG.cleanAlbum(null), {});
  assert.equal(SG.SAVES.length, 12); assert.match(SG.sayOf(['windmill'], ['windmill']).text, /New card: Windmill/); assert.equal(SG.sayOf([], []), null);
});
test('a time-out: once, only at a whistle; your five come to you, the faceoff waits, and then they play calmer for a minute', () => {
  const M = makeMatch({ minutes: 5, periods: 1, level: 2, rnd: rng(11) }); assert.ok(!M.timeout(), 'not before the game'); assert.ok(until(M, () => M.phase === 'live' && M.time > 2)); assert.ok(!M.timeout(), 'not while they play'); assert.ok(until(M, () => M.canRest(), 200)); assert.ok(M.timeout()); assert.ok(!M.timeout(), 'once');
  const ev = [], run = (f, s) => { for (let i = 0; i < s * 60; i++) { ev.push(...M.step(DT, goalie)); assert.ok(!/live|face/.test(M.phase) || !M.rest); if (f()) return true; } return false; }; assert.ok(run(() => M.rest?.here > 2, 12)); const five = M.men.filter(m => m.team && m.on === 'ice' && !m.leave), you = M.rest.you;
  for (const m of five) { assert.ok(dist(m, you) < 3.2 && dist(m, you) > 1.4, `${dist(m, you)}`); assert.ok(m.z < 0.5); for (const o of five) assert.ok(o === m || dist(o, m) > 0.8); } assert.ok(run(() => !M.rest, 15)); assert.deepEqual(ev.filter(e => /timeout|huddle|rested/.test(e.k)).map(e => e.k), ['timeout', 'huddle', 'rested']); assert.equal(M.calm.team, 1);
  const s = M.save(); assert.deepEqual(s.rests, [1, 0]); const N = makeMatch({ minutes: 5, periods: 1, level: 2, from: s, rnd: rng(3) }); assert.deepEqual([N.rests, N.calm.team], [[1, 0], 1]); const { rests, calm, ...old } = s; assert.deepEqual(makeMatch({ minutes: 5, periods: 1, level: 2, from: old, rnd: rng(3) }).rests, [1, 1], 'a game from before 0.38');
  assert.ok(until(M, () => M.phase === 'live')); const left = M.calm?.left; assert.ok(left <= REST.calm); assert.ok(until(M, () => !M.calm, 400)); assert.ok(!M.canRest());
});
test('you can send them back early, and the others take theirs when they are behind near the end', () => {
  const M = makeMatch({ minutes: 5, periods: 1, rnd: rng(2) }); assert.ok(until(M, () => M.canRest(), 200)); M.timeout(); assert.ok(until(M, () => M.rest.here > 1.6, 12)); M.enough(); M.step(DT, goalie); assert.ok(!M.rest);
  let took = 0; for (let s = 0; s < 8; s++) { const N = makeMatch({ minutes: 5, periods: 1, rnd: rng(40 + s) }); until(N, () => N.phase === 'live'); N.clock = 140; N.score[1] = N.score[0] + 1; const t = N.rests[1]; until(N, () => !N.rests[0] || N.phase === 'over', 60); took += !N.rests[0]; assert.equal(N.rests[1], t, 'never yours'); } assert.ok(took > 0);
});
test('goal songs: known instruments, short, loud enough, and the lights never flash', () => {
  for (const { id } of SO.SONGS) { const { notes, long } = SO.notesOf(id); if (id === 'none') { assert.equal(notes.length, 0); continue; } assert.ok(long > 6 && long < 12, `${id}: ${long} s`); assert.ok(notes.length > 40 && notes.every((n, i) => INSTRUMENTS.includes(n.what) && Number.isFinite(n.step) && n.at >= 0 && n.at < long && (!i || n.at >= notes[i - 1].at)), id); let busy = 0; for (const n of notes) busy = Math.max(busy, notes.filter(o => o.at >= n.at && o.at < n.at + 0.1).length); assert.ok(busy <= 14, `${id}: ${busy} at once`); }
  for (const id of ['rock', 'organ']) { const w = SO.mixOf(id, 8000); let sum = 0; for (const v of w) { assert.ok(Number.isFinite(v)); sum += v * v; } assert.ok(Math.sqrt(sum / w.length) > 0.05); }
  for (const [show] of SO.SHOWS) for (const beat of [0.45, 0.47, 0.58]) { let turns = 0, was = 1, way = 0; for (let t = 0; t < 10; t += 1 / 72) { const { k, club } = SO.lightAt(show, t, 8, beat); assert.ok(k >= 0.05 && k <= 1 && club >= 0 && club <= 1); assert.ok(Math.abs(k - was) < 0.06, `${show} jumps`); const w = Math.sign(k - was); if (w && way && w !== way) turns++; if (w) way = w; was = k; } assert.equal(was, 1); assert.ok(turns / 2 / 8 < 2, `${show}: ${turns / 16} a second`); }
  assert.equal(SO.cleanSong('x'), 'rock'); assert.equal(SO.cleanShow(null), 'club');
});
const season = (series = 3, seed = 3) => Y.newSeason(Y.cleanSetup({ teams: 4, games: 5, series }), CLUBS, seed), won = { us: 3, them: 1, how: '', shots: 20, saves: 19 };
test('the beards: nothing in the season, and longer with every round of the playoffs', () => {
  for (const series of [1, 3, 5]) { let S = season(series); const seen = []; for (let i = 0; i < 40 && S.champion == null; i++) { const g = growthOf(S); if (!S.playoff) assert.equal(g, 0); else { seen.push(g); assert.ok(beardWord(g)); } S = Y.report(S, won); } assert.ok(seen.length >= 2 && seen.every((g, i) => g >= 1 && g <= 4 && (!i || g >= seen[i - 1])), `${seen}`); assert.equal(seen.at(-1), 4); } assert.equal(growthOf(null), 0);
});
test('awards night: three names, the best one wins, yours go on the shelf, and it comes once', () => {
  let S = season(); assert.ok(!AW.canGo(S)); for (let i = 0; i < 40 && S.champion == null; i++) S = Y.report(S, { ...won, top: [1 + i / 50, 80 + i, 'HG', i % 2 ? 'windmill' : ''] }); assert.ok(AW.canGo(S)); assert.ok(S.me.top[0] > 1.05); assert.deepEqual(Y.cleanSeason(JSON.parse(JSON.stringify(S))).me.top, S.me.top); assert.equal(Y.cleanSeason({ ...S, me: { ...S.me, top: ['x'] } }).me.top, undefined);
  const E = AW.eveningOf(S); assert.deepEqual(E, AW.eveningOf(S), 'the same every time'); assert.deepEqual(E.map(o => o.kind), ['save', 'player', 'goalie']); for (const o of E) { assert.equal(o.three.length, 3); assert.ok(o.three[o.won]); assert.ok(o.three.every(p => S.clubs[p.team] && p.name && p.line)); } assert.ok(E[2].three[E[2].won].you, '95 percent is the best'); assert.ok(E[0].three.some(p => p.you));
  const great = structuredClone(S); great.me.top = [2.4, 99, 'HG', 'windmill']; const G = AW.eveningOf(great); assert.ok(G[0].three[G[0].won].you); assert.match(G[0].three[G[0].won].line, /Windmill, 99/); const mine = AW.mineOf(G, 2, 6e7); assert.deepEqual(mine, [[1000, 0, 2], [1000, 2, 2]]); assert.equal(AW.payOf(G), 700); assert.deepEqual(AW.cleanPrizes([...mine, [1, 9, 1], 'x', [1, 2]]), mine); assert.equal(trophiesOf({ awards: mine }).length, 2); assert.ok(!AW.canGo({ ...S, gala: 1 })); assert.equal(Y.cleanSeason(JSON.parse(JSON.stringify({ ...S, gala: 1 }))).gala, 1);
  const P = []; for (let t = 0; t < 30; t += 0.1) { const p = AW.partAt(t, 3).part; if (p !== P.at(-1)) P.push(p); } assert.deepEqual(P, ['title', 'name', 'drum', 'won', 'over']); let lazy = season(); for (let i = 0; i < 40 && lazy.champion == null; i++) lazy = Y.report(lazy); assert.ok(AW.eveningOf(lazy).every(o => o.three.length && o.three.every(p => !p.you)), 'who never played wins nothing');
});
