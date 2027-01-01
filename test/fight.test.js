// Sticks that break, late hits, and the fights after them (match.js).
import test from 'node:test'; import assert from 'node:assert/strict';
import { makeMatch, FIGHT, MAJOR, DIRTY } from '../src/match.js'; import { rng } from '../src/dice.js'; import { makeRig, solve } from '../src/pose.js'; import { readFileSync } from 'node:fs';
const q = { x: 0, y: 0, z: 0, w: 1 }, W = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.3 }, h: { x: 0.7, y: 0.65, z: 0.1 }, q }], goalie = { before: W, now: W, pocket: { x: -0.5, y: 0.6, z: 0.2 }, open: false, shut: true }, DT = 1 / 60;
const game = (seed, o = {}) => makeMatch({ minutes: 5, periods: 3, level: 2, rnd: rng(seed), ...o }), toPlay = (M, s = 4) => { for (let i = 0, t = 0; i < 60 * 90 && t < s; i++) { M.step(DT, goalie); t = M.phase === 'live' ? t + DT : 0; } assert.equal(M.phase, 'live'); };
const until = (M, f, s, each) => { for (let t = 0; t < s; t += DT) { const ev = M.step(DT, goalie); each?.(ev); if (f(ev)) return true; } return false; }, on = (M, t) => M.men.filter(m => m.team === t && m.on === 'ice' && !m.leave).length;

test('a man whose stick breaks plays on without, never has the puck, and comes back with a new one', () => {
  let fetched = 0; for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = game(seed, { fights: false }); toPlay(M); const ok = M.snap(1); assert.ok(ok); const m = M.men.find(m => m.bare); assert.equal(M.bits.length, 2); assert.deepEqual(M.bits.map(b => b.kind), ['top', 'low']);
    assert.ok(until(M, () => { assert.ok(!(m.bare && M.owner === m), 'he has the puck without a stick'); assert.ok(!(m.bare && m.act && !m.act.gone), 'he shoots without a stick'); return !m.bare; }, 60), 'no new stick'); fetched++; assert.ok(until(M, () => m.pose && !m.pose.arms, 3), 'his arms are free but he has a stick');
  } assert.equal(fetched, 6);
});
test('the pieces are gone at the next faceoff', () => { const M = game(8, { fights: false }); toPlay(M); M.snap(0); assert.ok(until(M, () => M.phase === 'face', 200)); assert.ok(until(M, () => M.phase === 'live', 10)); assert.equal(M.bits.length, 0); });
test('your own stick can break: you cannot pick it up, a teammate brings you one', () => {
  const M = game(11, { fights: false }); toPlay(M); assert.ok(M.lose(true)); assert.ok(M.stick.broken && !M.stick.on); M.step(1, goalie); assert.equal(M.grab({ x: M.stick.x, y: 0.1, z: M.stick.z }, 9), false); assert.ok(until(M, () => M.stick.on, 60)); assert.ok(!M.stick.broken);
});
test('a dirty hit: first the whistle, then the gloves, and never a fight while they play', () => {
  for (const seed of [21, 22, 23, 24]) for (const you of [false, true]) {
    const M = game(seed, { heat: 1 }); toPlay(M); if (M.delayed) continue; assert.ok(M.dirty(0, you)); const seen = []; assert.ok(M.delayed && M.grudge); assert.ok(until(M, () => M.phase === 'dead', 6, ev => { seen.push(...ev.map(e => e.k)); assert.ok(!M.fight || M.phase === 'dead'); }), 'no whistle'); assert.ok(!seen.includes('gloves'));
  }
});
test('a fight: both lose their gloves, five minutes each, two more for the hit, nobody else is missing', () => {
  let n = 0; for (const seed of [31, 32, 33, 34, 35]) {
    const M = game(seed); toPlay(M); if (M.delayed || !M.brawl(0)) continue; n++; const { a, d } = M.fight, all = []; let t = 0, near = 9, far = 0; assert.equal(M.fists ?? null, null);
    assert.ok(until(M, () => { t += DT; assert.equal(M.phase, 'dead'); if (M.fight?.on > 2 && M.fight.on < FIGHT.long) { const l = Math.hypot(a.x - d.x, a.z - d.z); near = Math.min(near, l); far = Math.max(far, l); assert.ok(a.bare && d.bare && a.pose.arms && d.pose.arms); } return !M.fight; }, 30, ev => all.push(...ev)), 'it never ends'); assert.ok(t < FIGHT.long + FIGHT.wait + 5, `${t} s`);
    const k = s => all.filter(e => e.k === s).length; assert.equal(k('gloves'), 1); assert.equal(k('fightend'), 1); assert.ok(k('punch') >= 4, `${k('punch')} punches`); assert.ok(near > 0.55 && far < 1.35, `they stand ${near.toFixed(2)} to ${far.toFixed(2)} m apart`);
    const five = M.calls.filter(c => c.name === 'Fighting'); assert.deepEqual(five.map(c => [c.left, c.even]), [[MAJOR, true], [MAJOR, true]]); assert.equal(M.calls.filter(c => !c.even && c.team === 0 && c.left > 0).length, 1); assert.deepEqual(M.pims.filter(p => p.min === 5).length, 2);
    toPlay(M, 0.5); assert.equal(on(M, 0), 4); assert.equal(on(M, 1), 5); assert.equal(a.on, 'box'); assert.equal(d.on, 'box'); assert.ok(Math.abs(a.z - d.z) > 2);
    const S = M.save.call(null); if (S) assert.ok(S.calls.every(c => 'slot' in c)); assert.ok(until(M, () => a.on !== 'box' && d.on !== 'box', 1500), 'they sit for ever');
  } assert.ok(n >= 3, `${n} fights`);
});
test('a game that is left after a fight goes on with both of them in the box', () => {
  const M = game(41); toPlay(M); assert.ok(M.brawl(1)); assert.ok(until(M, () => !M.fight, 30)); assert.ok(until(M, () => M.phase === 'pre', 30)); const s = M.save(); assert.ok(s); const N = game(42, { from: JSON.parse(JSON.stringify(s)) }); for (let i = 0; i < 30; i++) N.step(DT, goalie); assert.equal(N.men.filter(m => m.on === 'box').length, 2); toPlay(N, 0.5); assert.equal(on(N, 1), 4); assert.equal(on(N, 0), 5);
});
test('whoever leaves the game in the middle of a fight does not get away with it', () => {
  const M = game(43); toPlay(M); assert.ok(M.brawl(1)); const before = M.save(); assert.deepEqual(before.calls.map(c => c.left), [120], 'the gloves are still on'); assert.ok(until(M, () => M.fight?.on > 2, 20)); const s = JSON.parse(JSON.stringify(M.save())); assert.deepEqual(s.calls.map(c => c.left), [120, MAJOR, MAJOR]); assert.ok(until(M, () => !M.fight, 20)); assert.deepEqual(s.fouls, M.fouls); assert.deepEqual(s.pims, M.pims);
  const N = game(44, { from: s }); toPlay(N, 0.5); assert.equal(on(N, 1), 4); assert.equal(on(N, 0), 5); assert.equal(N.men.filter(m => m.on === 'box').length, 2);
});
test('whole games: rare, the right number of men, no endless waits, and it can be switched off', () => {
  const n = { snap: 0, dirty: 0, gloves: 0 }; let off = 0, short = 0; for (let g = 0; g < 6; g++) for (const fights of g < 5 ? [true] : [false]) { const M = game(100 + g, { fights }); let dead = 0; for (let t = 0; t < 2400 && M.phase !== 'over'; t += DT) { for (const e of M.step(DT, goalie)) { if (fights && e.k in n) n[e.k]++; if (!fights && e.k === 'gloves') off++; } dead = /dead|pre/.test(M.phase) ? dead + DT : 0; assert.ok(dead < 45, `waits ${dead} s`); if (M.phase === 'live') for (const k of [0, 1]) if (on(M, k) !== M.allowed(k)) short += DT; } assert.equal(M.phase, 'over'); }
  assert.equal(off, 0); assert.ok(short < 1, `${short} s with the wrong number of men`); assert.ok(n.snap >= 2 && n.snap <= 24, `${n.snap} sticks`); assert.ok(n.dirty >= 2 && n.dirty <= 20, `${n.dirty} dirty hits`); assert.ok(n.gloves <= 10, `${n.gloves} fights`); assert.ok(DIRTY.rest > 60);
});
test('nothing of a body jumps when he lets go of his stick, strikes, or gets a new one', () => {
  const info = JSON.parse(readFileSync(new URL('../assets/player.json', import.meta.url))), M = game(51), dt = 1 / 72; toPlay(M); assert.ok(M.brawl(0)); const two = [M.fight.a, M.fight.d], rigs = two.map(() => makeRig(info.joints)), was = [null, null]; let most = 0, clock = 0, what = '';
  for (let i = 0; i < 72 * 22; i++) { M.step(dt, goalie); clock += dt; two.forEach((m, k) => { const S = m.pose; if (m.on !== 'ice') { was[k] = null; return; } const r = solve(rigs[k], S, clock), at = ['handL', 'handR', 'foreL', 'foreR', 'head'].map(n => r.pos[n].clone()); if (was[k]) at.forEach((p, j) => { const v = p.distanceTo(was[k][j]) / dt; if (v > most) { most = v; what = `${j} at ${clock.toFixed(2)} (fight ${M.fight?.on.toFixed(2)})`; } }); was[k] = at; }); }
  assert.ok(most < 17, `${most.toFixed(1)} m/s: ${what}`);
});
