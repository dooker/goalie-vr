// The three stars, rivals, the scouting report, the coach's challenges with their prizes, and the masks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { threeStars, reelOf, GOALS } from '../src/stars.js';
import { rivalOf, heatOf, whyRival, meetings, rough, RIVAL } from '../src/rivals.js';
import { readYou, aimAt, shareOf, planWent, tipFor, watchFor, EVERY } from '../src/scout.js';
import { taskFor, taskText, judge, isTask, shotsIn, PRIZES, prizesAt, nextPrize, owns, howToGet, cleanCoach } from '../src/tasks.js';
import { MASKS, maskOf, paintMask } from '../src/masks.js';
import { PAINTS, SETS, AREAS, cleanGear, dress, plain, setOf } from '../src/paint.js';
import { ZONE_NAMES } from '../src/logic.js';
import { TACTICS } from '../src/tactics.js';
import { cleanSetup, leagueFor, newSeason, next, report, cleanSeason } from '../src/season.js';
import { makeFans } from '../src/fans.js';
import { makeMatch } from '../src/match.js';
import { rng } from '../src/dice.js';
const goal = (team, no, assists = [], how = '') => ({ team, no, assists, how, period: 1 }), start = (o = {}, seed = 3) => { const s = cleanSetup({ teams: 6, games: 10, ...o }, 2); return newSeason(s, leagueFor(null, s), seed, 0); };

test('three stars: who won it, who scored, and the goalie who stood on his head', () => {
  const big = threeStars({ goals: [goal(1, '19')], winner: 1, shots: [31, 20], saves: [19, 31] }); assert.deepEqual(big.map(o => [o.you, o.no]), [[true, null], [false, '19'], [false, null]].slice(0, big.length)); assert.match(big[0].text, /31 saves, a shutout/); assert.match(big[1].text, /1 goal, the winner/);
  const bad = threeStars({ goals: [goal(0, '9'), goal(0, '9', ['4']), goal(0, '9', ['4']), goal(0, '7', ['4']), goal(1, '19')], winner: 0, shots: [10, 12], saves: [11, 6] }); assert.equal(bad[0].no, '9'); assert.match(bad[0].text, /hat trick/); assert.ok(!bad.some(o => o.you), 'six of ten is no star');
  assert.equal(threeStars({ goals: [], winner: 1, how: 'shootout', shots: [2, 2], saves: [2, 2] }).length, 0, 'too short a game'); const ot = threeStars({ goals: [goal(0, '9'), goal(1, '8'), goal(1, '19')], winner: 1, how: 'overtime', shots: [5, 5], saves: [3, 4] }); assert.equal(ot.find(o => o.no === '19').text, '1 goal, the winner'); assert.ok(!/winner/.test(ot.find(o => o.no === '8')?.text ?? ''));
});
test('the highlights come in the order of the game, and not without end', () => {
  const l = reelOf([{ end: 5, saved: true }, { end: 1, saved: true }], Array.from({ length: 12 }, (_, i) => ({ end: i * 2 }))); assert.equal(l.length, GOALS + 2); l.forEach((f, i) => assert.ok(!i || l[i - 1].end <= f.end)); assert.equal(l.at(-1).end, 22);
});
test('one rival from the start, others become one, and only the games you played count', () => {
  for (let seed = 1; seed < 60; seed++) { const S = start({}, seed), r = rivalOf(S); assert.ok(r > 0 && r < 6); assert.ok(heatOf(S, r) >= RIVAL && whyRival(S, r)); for (let t = 1; t < 6; t++) if (t !== r) { assert.equal(heatOf(S, t), 0); assert.equal(whyRival(S, t), ''); } }
  let S = start({ teams: 4, games: 20 }); while (S.day < 20) S = report(S, { us: 3, them: 2, how: '', shots: 20, saves: 18, scorers: [] }); for (let t = 1; t < 4; t++) assert.ok(heatOf(S, t, false) >= RIVAL, 'one goal apart, again and again'); assert.equal(meetings(S, 1).length + meetings(S, 2).length + meetings(S, 3).length, 20);
  let K = start({ teams: 4, games: 20 }); while (K.day < 20) K = report(K); for (let t = 1; t < 4; t++) if (t !== rivalOf(K)) assert.equal(heatOf(K, t, false), 0); const F = start(); F.former = [F.clubs[2].name]; assert.match(whyRival(F, 2), /used to play/); assert.ok(heatOf(S, 1, true) <= 1);
});
test('against a rival there are more hits and more penalties, and the hall is louder', () => {
  const play = heat => { let hits = 0, fouls = 0; for (let g = 0; g < 5; g++) { const M = makeMatch({ minutes: 5, periods: 1, level: 3, heat, rnd: rng(100 + g) }); M.go?.(); for (let i = 0; i < 60 * 420 && M.phase !== 'over' && M.period < 2; i++) for (const e of M.step(1 / 60, null)) if (e.k === 'check') hits++; fouls += M.fouls[0] + M.fouls[1]; } return [hits, fouls]; };
  const [a, b] = play(0), [c, d] = play(1); assert.ok(c > a * 1.1, `hits ${a} and ${c}`); assert.ok(d > b, `penalties ${b} and ${d}`); assert.deepEqual(rough(0), { hit: 1, foul: 1 });
  const loud = heat => { const F = makeFans({ home: 1, names: ['VANTAA', 'GOOLI'], heat, rnd: rng(4) }); let s = 0, songs = 0; for (let i = 0; i < 60 * 60; i++) { songs += F.step(1 / 60, [], { phase: 'live', clock: null, lead: 0, u: 0 }).length; s += F.loud; } return [s, songs]; }; const [x, m] = loud(0), [y, n] = loud(1); assert.ok(y > x * 1.4 && n > m, `${x} ${y}, ${m} ${n}`);
});
const round = aims => [0, 'warmup', 0, 50, 30, 20, 0, {}, 0, 50, aims, {}];
test('a scout finds the place where you save least, not the one that was shot at most', () => {
  const Y = readYou([round({ HG: [40, 34], HB: [10, 9], LB: [10, 5], TC: [2, 0], '5H': [10, 9] })]); assert.equal(Y.weak[0], 'BL'); assert.ok(!Y.weak.includes('GH')); assert.equal(Y.shots, 72); assert.deepEqual(readYou([]).weak, []); assert.deepEqual(readYou([round({ LB: [10, 1] })]).weak, [], 'too few shots to say'); assert.deepEqual(readYou([[0, 'x', 0, 50, 9, 9, 0, {}]]).weak, [], 'rounds from before 0.16');
  for (const z in ZONE_NAMES) { assert.ok(tipFor(z)); for (let level = 0; level < 6; level++) { const l = aimAt([z, z === 'GH' ? 'BL' : 'GH'], level), k = shareOf(l, z); assert.ok(k > shareOf(EVERY, z) + 5 && k <= 62, `${z} ${level}: ${k}%`); assert.ok(Object.keys(ZONE_NAMES).every(v => l.includes(v)), 'you still have to watch the rest'); assert.ok(!level || k >= shareOf(aimAt([z, z === 'GH' ? 'BL' : 'GH'], level - 1), z) - 1); } }
  assert.deepEqual(aimAt([], 5), EVERY); assert.ok(TACTICS.every(t => watchFor(t.id))); assert.deepEqual(planWent([{ zone: 'GH', saved: true }, { zone: 'GH', saved: false }, { zone: 'GH', saved: true, post: true }, { zone: 'BL', saved: true }], 'GH'), { shots: 2, saves: 1 });
});
test('in a game they do shoot more at your weak spot', () => {
  const share = zones => { let n = 0, all = 0; for (let g = 0; g < 14; g++) { const M = makeMatch({ minutes: 5, periods: 1, level: 5, zones, rnd: rng(50 + g) }); for (let i = 0; i < 60 * 420 && M.phase !== 'over' && M.period < 2; i++) for (const e of M.step(1 / 60, null)) if (e.k === 'shot' && e.shot.near) { all++; if (e.shot.zone === '5H') n++; } } return [n / all, all]; };
  const [a, n] = share(undefined), [b, m] = share(aimAt(['5H'], 5)); assert.ok(n > 25 && m > 25, `${n} and ${m} shots`); assert.ok(b > a + 0.12, `${a.toFixed(2)} and ${b.toFixed(2)}`);
});
const save = o => ({ saved: true, part: 'left pad', period: 1, ...o }), hit = o => ({ saved: false, part: '', period: 1, place: 'HG', ...o });
test('every game has a challenge that can be done, always the same one', () => {
  const kinds = new Set(); for (let seed = 0; seed < 40; seed++) for (let day = 0; day < 12; day++) for (const [minutes, periods] of [[5, 1], [5, 3], [20, 3]]) { const o = { seed, day, minutes, periods, weak: seed % 2 ? ['GL'] : [], percent: seed % 3 ? 81 : null }, t = taskFor(o); kinds.add(t.kind); assert.deepEqual(t, taskFor(o)); assert.ok(isTask(t)); assert.ok(taskText(t).length < 40 && !/undefined|NaN/.test(taskText(t))); if (t.kind === 'period') assert.ok(t.n <= periods); if (['row', 'catch'].includes(t.kind)) assert.ok(t.n <= shotsIn(minutes * periods) * 0.8); const all = Array.from({ length: 30 }, () => save({ part: 'glove' })); assert.equal(judge(t, all, true).state, 'done', JSON.stringify(t)); } assert.equal(kinds.size, 6);
  let same = 0; for (let day = 1; day < 40; day++) if (taskFor({ seed: 5, day, minutes: 5, periods: 3 }).kind === taskFor({ seed: 5, day: day - 1, minutes: 5, periods: 3 }).kind) same++; assert.ok(same < 14, `${same} of 39 were the same as the day before`);
});
test('the coach sees at once when it is done, and when it cannot be done any more', () => {
  const row = { kind: 'row', n: 3 }; assert.equal(judge(row, [save(), save()]).state, 'open'); assert.equal(judge(row, [save(), save(), save(), hit()]).state, 'done'); assert.equal(judge(row, [save(), save(), hit(), save()], true).state, 'lost');
  assert.equal(judge({ kind: 'most', n: 1 }, [hit()]).state, 'open'); assert.equal(judge({ kind: 'most', n: 1 }, [hit(), hit()]).state, 'lost'); assert.equal(judge({ kind: 'most', n: 1 }, [hit(), hit({ solo: true })], true).state, 'done', 'a shootout does not count');
  assert.equal(judge({ kind: 'period', n: 2 }, [hit()], true).state, 'done'); assert.equal(judge({ kind: 'period', n: 2 }, [hit({ period: 2 })]).state, 'lost'); assert.equal(judge({ kind: 'spot', zone: 'GH' }, [hit()]).state, 'lost'); assert.equal(judge({ kind: 'spot', zone: 'GL' }, [hit()], true).state, 'done');
  assert.equal(judge({ kind: 'percent', n: 80 }, [save(), save(), save(), hit()], true).state, 'lost'); assert.equal(judge({ kind: 'percent', n: 75 }, [save(), save(), save(), hit(), save({ post: true, part: 'post' })], true).state, 'done'); assert.equal(judge({ kind: 'catch', n: 1 }, [save({ part: 'open glove' })]).state, 'open');
});
test('prizes: more and more challenges, everything can be won, and nothing you had is taken away', () => {
  PRIZES.forEach((p, i) => { assert.ok(!i || p.at > PRIZES[i - 1].at); assert.ok(p.mask ? maskOf(p.mask).id === p.mask : p.set ? SETS.some(s => s.id === p.set && s.prize) : PAINTS[p.paint]); }); const none = cleanCoach(null), all = cleanCoach({ done: 40, tried: 50, won: true, pro: true }); assert.deepEqual(none, { done: 0, tried: 0, won: false, pro: false }); assert.deepEqual(cleanCoach({ done: 'x', tried: NaN }), none); assert.equal(cleanCoach({ done: 5, tried: 2 }).tried, 5);
  for (let i = 0; i < 12; i++) assert.ok(owns(none, 'paint', i)); assert.ok(owns(none, 'mask', 'usual')); for (const s of SETS) assert.equal(owns(none, 'set', s.id), !s.prize); for (const m of MASKS) { assert.ok(owns(all, 'mask', m.id)); if (m.id !== 'usual') { assert.ok(!owns(none, 'mask', m.id), m.id); assert.ok(howToGet(none, 'mask', m.id)); } } for (let i = 12; i < PAINTS.length; i++) assert.ok(!owns(none, 'paint', i) && owns(all, 'paint', i));
  assert.equal(nextPrize(40), null); assert.equal(nextPrize(0).at, 1); assert.equal(prizesAt(7).length, 5); for (const s of SETS) { const g = dress(plain(), s.id); assert.equal(setOf(g), s.id); assert.deepEqual(cleanGear(JSON.parse(JSON.stringify(g))), g); } assert.ok(AREAS.pads);
});
test('every mask can be painted', () => {
  for (const m of MASKS) { let n = 0; const g = new Proxy({}, { get: (_, k) => (k === 'createLinearGradient' ? () => ({ addColorStop(at, c) { assert.ok(at >= 0 && at <= 1 && /^#/.test(c)); } }) : (...a) => { n++; for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${m.id}: ${k}`); }), set: () => true }); paintMask(g, 512, 256, m.id, 0x16293a, 0xc4202c); assert.ok(n > 4, m.id); }
});
test('stars and challenges of a season are counted, and an old season has none', () => {
  let S = start(); S = report(S, { us: 2, them: 1, how: '', shots: 20, saves: 19, scorers: [], star: true, task: true }); assert.equal(S.me.stars, 1); assert.equal(S.me.tasks, 1); assert.deepEqual(cleanSeason(JSON.parse(JSON.stringify(S))), S); const old = JSON.parse(JSON.stringify(S)); delete old.me.stars; delete old.me.tasks; assert.equal(cleanSeason(old).me.stars, 0); assert.ok(next(S));
});
