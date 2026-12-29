import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import * as S from '../src/stats.js';
import * as T from '../src/team.js';
import * as P from '../src/paint.js';
import * as M from '../src/makes.js';
import { samplePlay, idlePose } from '../src/play.js';
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }, gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const goal = place => ({ saved: false, place }), save = { saved: true }, post = { saved: true, post: true }, round = (drill, level, log, o) => S.roundOf({ drill, level, kmh: 80, log, now: 6e4, ...o });

test('stats: the post is not a shot on goal, a round left early is no best round, and drills and levels stay apart', () => {
  const list = [round('kill', 5, [save, save, save, goal('HG'), post]), round('kill', 0, [save, goal('5H')]), round('glove', 5, [save], { left: true })], all = S.sum(list), kill = S.sum(list, 'kill', 5);
  assert.deepEqual([kill.rounds, kill.shots, kill.saves, kill.posts, kill.percent, kill.best], [1, 4, 3, 1, 75, 75]); assert.deepEqual(kill.places, { HG: 1 });
  assert.deepEqual([all.rounds, all.shots, all.percent, all.best], [3, 7, 71, 75]); assert.equal(S.sum(list, 'glove').best, null); assert.equal(S.sum(list, 'glove').percent, 100); assert.equal(S.sum([], 'mixed').percent, null);
  assert.equal(S.sum([round('mixed', 0, [post, post])]).percent, null, 'only posts: nothing to divide by');
});
test('stats: the best rounds of older versions still count, and broken storage does no harm', () => {
  const old = { mixed1: 80, mixed1x50: 90, mixed5: 60, kill1: 99 }; assert.equal(S.sum([], 'mixed', 1, old).best, 90); assert.equal(S.sum([], 'mixed', 5, old).best, 60); assert.equal(S.sum([], 'mixed', null, old).best, 90); assert.equal(S.sum([], null, null, old).best, 99);
  const good = round('kill', 5, [save]); assert.deepEqual(S.clean([good, null, 7, [1, 'kill'], [1, 'kill', 0, 80, 2, 5]]), [good]); assert.deepEqual(S.clean('x'), []); assert.equal(S.clean(Array(S.KEEP + 9).fill(good)).length, S.KEEP);
  const up = [...Array(10).fill(round('low', 0, [save, goal('LG')])), ...Array(10).fill(round('low', 0, [save]))]; assert.deepEqual(S.trend(up, 'low'), { n: 10, now: 100, was: 50 }); assert.equal(S.trend(up.slice(0, 4), 'low'), null);
});
test('your own formations: players keep out of each other\'s way, whatever you do with them', () => {
  let faults = 0, plays = 0;
  for (const drill of L.DRILLS.filter(d => d.cast)) for (let f = 0; f < 12; f++) {
    const r = rng(f * 977 + 5), ready = T.formsOf(drill).filter(b => !b.from), o = { id: 'own1', name: 'x', from: ready[f % ready.length].id, men: {} }; T.setOwn({ [drill.cast]: [o] });
    T.CASTS[drill.cast].men.forEach((m, i) => { const p = T.placeFor(drill, o.id, i, { x: (r() - 0.5) * 30, z: -r() * 25 }); if (m.front || m.behind) return assert.equal(p, null); if (p) { o.men[i] = [p.x, p.z]; T.setOwn({ [drill.cast]: [o] }); } });
    const C = T.castOf(drill, o.id); C.men.forEach((a, i) => C.men.forEach((b, j) => { if (j < i && (o.men[i] || o.men[j])) assert.ok(gap(a.home, b.home) > 1.4, `${drill.id}: ${i} stands on ${j}`); })); assert.ok(C.groups.length, `${drill.id}: nobody can shoot`);
    for (let n = 0; n < 4; n++) {
      const X = T.planScene({ drill, group: C.groups[n % C.groups.length], level: n + 1, kmh: 90, gloveLeft: true, form: o.id, rnd: r }), bad = new Set(); plays++;
      for (let t = 0; t < X.tR + X.shot.time; t += 1 / 30) { const at = C.men.map((m, i) => (X.men[i] ? samplePlay(X.men[i], t) : idlePose(m))), a = X.passes.find(p => t > p.t0 && t < p.t1), puck = a ? X.puck(t) : t > X.tR ? L.puckAt(X.shot, t - X.tR) : null;
        at.forEach((p, i) => { assert.ok(Number.isFinite(p.x + p.z) && (C.men[i].behind || p.z < -1.8)); if (puck && i !== X.shooter && i !== a?.by && i !== a?.for && i !== X.tip?.by && gap(p, puck) < 0.33) bad.add(1); at.forEach((q, j) => { if (j < i && gap(p, q) < 0.45) bad.add(2); }); }); }
      faults += bad.size ? 1 : 0;
    }
  }
  T.setOwn({}); assert.ok(faults <= plays * 0.01, `${faults} of ${plays} plays`);
});
test('a formation of your own survives being saved, and nonsense does not', () => {
  const kill = L.DRILLS.find(d => d.id === 'kill'), f = { id: 'own2', name: 'Karhu', from: 'umbrella', men: { 1: [-4, -10] } }; assert.deepEqual(T.cleanOwn({ kill: [f] }, L.DRILLS), { kill: [f] });
  assert.deepEqual(T.cleanOwn({ kill: [{ id: 'own1', name: 'A name that is far too long', from: 'gone', men: { 1: [900, NaN], 2: [99, -99], 4: [1, -5], x: 3 } }, { id: 'evil' }, null], nope: [f] }, L.DRILLS), { kill: [{ id: 'own1', name: 'A name that ', from: '131', men: { 2: [7, -16] } }] }); assert.deepEqual(T.cleanOwn(null, L.DRILLS), {});
  T.setOwn({ kill: [f] }); assert.equal(T.castOf(kill, 'own2').men[1].home.x, -4); assert.equal(T.castOf(kill, 'own2'), T.castOf(kill, 'own2'), 'the same object, or everybody changes clothes'); assert.equal(T.castOf(kill, 'umbrella').men[1].home.x, -5); T.setOwn({}); assert.equal(T.castOf(kill, 'own2'), T.castOf(kill, '131'));
});
test('a shooter with a player in front of him is named and does not shoot', () => {
  const stand = L.DRILLS.find(d => d.id === 'stand'); T.setOwn({ stand: [{ id: 'own1', name: 'x', from: 'usual', men: { 1: [0, -10] } }] }); const C = T.castOf(stand, 'own1'); assert.match(C.say.join(), /^2 has a player in front/); assert.ok(!C.groups.flat().includes(1)); T.setOwn({});
});
const copy = v => JSON.parse(JSON.stringify(v));
test('gear: every ready set goes on, choices survive saving and nonsense becomes the usual gear', () => {
  for (const s of P.SETS) { const g = P.dress(P.plain(), s.id); assert.equal(P.setOf(g), s.id); assert.deepEqual(P.cleanGear(copy(g)), g); }
  const g = P.plain(); g.glove = { make: 'halla', name: 'KARI', paint: [1, 2, 3, null, 5, null, 7, 0] }; g.stick.paint[6] = 0; assert.deepEqual(P.cleanGear(copy(g)), g); assert.equal(P.setOf(g), undefined);
  P.dress(g, 'night', 'glove'); assert.equal(P.setOf(g, 'glove'), 'night'); assert.equal(P.setOf(g, 'pads'), 'gooli'); assert.deepEqual([g.glove.make, g.glove.name], ['halla', 'KARI'], 'ready colours leave brand and name alone');
  assert.deepEqual(P.cleanGear({ pads: [99, 0, 0], glove: 'x', brand: 5, stick: { make: 'gone', name: 7, paint: [0, 1] }, jersey: { paint: [0, 1, 'x'] } }), P.plain()); assert.deepEqual(P.cleanGear(null), P.plain());
  assert.equal(P.cleanGear({ pads: { name: 'ABCDEFGHIJKLM' } }).pads.name.length, P.NAME_MAX); assert.deepEqual(P.cleanGear({ pads: { paint: [0, 1, 2, 99, -1, 'x', 1.5, 4, 5] } }).pads.paint, [0, 1, 2, null, null, null, null, 4]);
});
test('gear saved before 0.13 looks the same: three colours for each piece and one name on everything', () => {
  const g = P.cleanGear({ brand: 'KIEKKO', pads: [2, 4, 9], glove: [2, 4, 9], blocker: [0, 7, 3], stick: [1, 7, 2], jersey: [3, 7, 9] });
  for (const [p] of P.PARTS) { assert.deepEqual([g[p].make, g[p].name, g[p].paint.length], ['gooli', 'KIEKKO', P.AREAS[p].length]); assert.ok(g[p].paint.slice(3).every(c => c === null)); }
  const t = Object.fromEntries(P.PARTS.map(([p]) => [p, P.tints(p, g[p])])); assert.deepEqual(t.pads.slice(4), [P.hex(2), P.hex(4), 0x241a14, P.hex(9)]); assert.deepEqual(t.glove.slice(4), [P.hex(4), 0x241a14, 0xb98350, 0x2b2019]); assert.deepEqual(t.jersey.slice(4), [P.hex(7), P.hex(3), P.hex(7), 0x16202a]);
  assert.equal(t.pads[P.NAME], 0xf3f5f6, 'light letters on black'); assert.equal(t.blocker[P.NAME], 0x16293a, 'dark ones on white');
});
test('every brand has every piece, with a colour for every area, in the size the bounces use', () => {
  assert.equal(new Set(P.MAKES.map(m => m.name)).size, P.MAKES.length);
  for (const { id, name } of P.MAKES) {
    assert.ok(name.length <= P.NAME_MAX); for (const table of [M.PADS, M.PAD_ART, M.BLOCKERS, M.BLOCKER_ART, M.CATCHERS, M.CUFFS, M.STICKS, M.JERSEYS, M.FONTS]) assert.ok(table[id], id);
    for (const [p] of P.PARTS) { const t = P.tints(p, { make: id, name: '', paint: P.plain()[p].paint }); assert.equal(t.length, P.AREAS[p].length); assert.ok(t.every(c => Number.isInteger(c) && c >= 0 && c <= 0xffffff), `${id} ${p}`); }
    const s = M.STICKS[id]; assert.ok(s.waist > 0.8 && s.waist <= 1 && s.tape[0] >= 0 && s.tape[1] <= L.STICK.blade); for (const [a, b, tilt] of s.bands) assert.ok(a < b && a >= 0.04 && b + tilt < L.STICK.paddle, `${id}: a band runs off the paddle`);
    assert.ok(M.PADS[id].shin <= 0.02 && M.PADS[id].taper <= 0.05 && M.BLOCKERS[id].flare < 0.06);
    const letters = v => typeof v === 'number' || 'abcefgh'.includes(v); for (let i = 0; i <= 20; i++) assert.ok(letters(M.JERSEYS[id].body(i / 20)) && letters(M.CUFFS[id].at(i / 20, 0))); for (let i = 0; i <= 12; i++) assert.ok(letters(M.JERSEYS[id].upper(i)) && letters(M.JERSEYS[id].fore(i)));
  }
});
