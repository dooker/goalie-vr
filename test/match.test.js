import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, LENGTHS, ROSTER, MID, EXTRA, MINOR, MAJOR, within, round, mmss } from '../src/match.js';
import { planShot, samplePlay, LEVELS } from '../src/play.js';
import { GOAL_Z, RINK } from '../src/logic.js';
import { cleanGames, record } from '../src/stats.js';
import { blend } from '../src/tape.js';

const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
// a goalie as wide as the net, who now and then is not there
const WALL = [{ name: 'body', c: { x: 0, y: 0.6, z: 0.72 }, h: { x: 0.95, y: 0.65, z: 0.1 }, q: { x: 0, y: 0, z: 0, w: 1 } }], AWAY = [{ name: 'mask', c: { x: 0, y: -5, z: 0 }, r: 0.1 }], DT = 1 / 60;
function play({ seed = 1, lets = 0.1, each = () => {}, ...o }) {
  const rnd = rng(seed), M = makeMatch({ minutes: 5, periods: 1, level: 2, rnd, ...o }), all = []; let open = false, t = 0;
  for (; t < 5400 && M.phase !== 'over'; t += DT) { const s = M.puck.shot; if (s?.near && !s.seen) { s.seen = true; open = rnd() < lets; } if (!s && M.phase !== 'live') open = false; const now = open ? AWAY : WALL, ev = M.step(DT, { before: now, now, pocket: { x: 0, y: 1, z: 0 }, open: false }); all.push(...ev); each(M, ev, t); }
  return { M, all, t, n: k => all.filter(e => e.k === k).length };
}

test('whole games end with a winner, and the numbers add up', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const { M, all, n } = play({ seed, level: seed % 6 }); assert.equal(M.phase, 'over', 'seed ' + seed); assert.notEqual(M.score[0], M.score[1]); assert.equal(M.winner, M.score[0] > M.score[1] ? 0 : 1);
    const solo = M.how === 'shootout' ? 1 : 0; assert.equal(M.goals.length, M.score[0] + M.score[1] - solo); assert.equal(M.byPeriod.flat().reduce((a, b) => a + b, 0), M.goals.length);
    assert.equal(M.saves, n('save') - n('unsave'), 'saves'); assert.ok(M.shots[0] >= M.saves + M.goals.filter(g => g.team === 0).length, 'a save or a goal is a shot'); assert.equal(n('penalty'), M.fouls[0] + M.fouls[1]); assert.ok(all.some(e => e.k === 'drop'));
  }
});
test('nobody jumps, leaves the ice or stands in the goalie', () => {
  const was = new Map(); let most = 0; play({ seed: 11, level: 5, each(M, ev, t) {
    for (const m of M.men) {
      const w = was.get(m), p = m.pose; for (const v of [m.x, m.z, p.yaw, p.puck.x, p.blade.th]) assert.ok(Number.isFinite(v), 'a number at ' + t);
      if (m.on === 'ice') { if (M.owner === m && !m.act) assert.ok(!within(M.puck, 0.02), 'the puck in the boards at ' + t.toFixed(1)); assert.ok(!within(m, 0.1), `#${m.no} outside at ${t.toFixed(1)}`); if (w?.on === 'ice' && M.phase !== 'solo' && w.phase !== 'solo') { const v = Math.hypot(m.x - w.x, m.z - w.z) / DT; most = Math.max(most, v); assert.ok(v < 13, `#${m.no} jumped at ${t.toFixed(1)}: ${v.toFixed(1)} m/s`); const d = p.yaw - w.yaw; assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 0.2, 'turned at once at ' + t.toFixed(1)); } }
      was.set(m, { x: m.x, z: m.z, yaw: p.yaw, on: m.on, phase: M.phase });
    }
  } }); assert.ok(most > 5, 'they do skate');
});
test('a penalty: one man less, back after two minutes, or after a goal', () => {
  let seen = 0, early = 0; for (const seed of [3, 5]) { let foul = false; play({ seed, each(M, ev) {
    if (!foul && M.phase === 'live' && M.time > 5) { M.foul(1); foul = true; } const sit = M.calls.filter(c => c.left > 0 && !c.even); if (M.phase === 'live' && !M.extra) { const n = [0, 1].map(t => M.men.filter(m => m.team === t && m.on === 'ice' && !m.leave).length); for (const t of [0, 1]) assert.equal(n[t], M.allowed(t)); if (sit.length === 1) { seen++; assert.equal(M.allowed(sit[0].team), M.six[sit[0].team] ? 5 : 4); assert.equal(sit[0].man.on, 'box'); } }
    for (const c of M.calls) assert.ok(c.left <= (c.even ? MAJOR : MINOR)); if (ev.some(e => e.k === 'goal') && M.goals.at(-1)?.how === 'power play') early++;
  } }); } assert.ok(seen > 1000);
});
test('a tie: three against three, then a shootout', () => {
  const { M, n } = play({ seed: 2, lets: 0, each(M) { if (M.phase === 'live') { M.score[1] = M.score[0]; if (M.clock > 20) M.clock = 20; M.puck.shot && !M.puck.shot.near && (M.puck.shot.in = false); } if (M.extra && M.phase === 'live') { assert.ok(M.clock <= EXTRA); assert.ok(M.men.filter(m => m.on === 'ice' && !m.leave).length <= 8); } } });
  assert.equal(M.how, 'shootout'); assert.equal(n('shootout'), 1); const [a, b] = M.so.list; assert.ok(Math.abs(a.length - b.length) <= 1); assert.notEqual(a.filter(Boolean).length, b.filter(Boolean).length);
});
test('only a shootout', () => { for (let seed = 1; seed < 6; seed++) { const { M, t } = play({ seed, shootout: true, lets: 0.3 }); assert.equal(M.how, 'shootout'); assert.equal(M.byPeriod.length, 0); assert.equal(M.score[0] + M.score[1], 1); assert.ok(t < 600); } });
test('the puck in the catcher: a whistle, unless it is let go', () => {
  const M = makeMatch({ minutes: 5, rnd: rng(8) }), hold = open => ({ before: WALL, now: WALL, pocket: { x: 0, y: 1, z: 0 }, open }); while (M.phase !== 'live') M.step(DT, hold(false)); M.owner = null; Object.assign(M.puck, { held: 0.001, to: null, x: 0, y: 1, z: 0 }); let ev = []; for (let i = 0; i < 30; i++) ev.push(...M.step(DT, hold(false))); assert.ok(M.puck.held > 0.4); M.step(DT, hold(true)); assert.equal(M.puck.held, 0); assert.equal(M.phase, 'live');
  M.owner = null; Object.assign(M.puck, { held: 0.001, to: null }); ev = []; for (let i = 0; i < 70; i++) ev.push(...M.step(DT, hold(false))); assert.ok(ev.some(e => e.k === 'whistle')); assert.equal(M.phase, 'dead');
});
test('a shot in a game starts from how he skates, and shows the target before it leaves', () => {
  const rnd = rng(5); for (let i = 0; i < 300; i++) {
    const level = i % 6, at = { x: (rnd() - 0.5) * 16, z: -3 - rnd() * 14, vx: (rnd() - 0.5) * 8, vz: rnd() * 6, yaw: (rnd() - 0.5) * 2, lean: 0, pitch: 0, stride: 0.5, phase: 0.2 }, p = planShot({ at, h: { a: 0.3, b: 0.98, oa: 0, ob: 0, y: 0, c: 0.045, w: 0, ax: 0, ay: 0.4, az: GOAL_Z, bh: 0, tw: 0.12, cr: 0.35, lx: 0 }, s: i % 2 ? 1 : -1, level, kmh: 80, gloveLeft: true, type: ['wrist', 'snap', 'slap', 'backhand'][i % 4], zones: ['GH', 'BL', '5H'], rnd });
    const a = samplePlay(p, 0); assert.ok(Math.hypot(a.x - at.x, a.z - at.z) < 0.01 && Math.abs(a.yaw - at.yaw) < 0.35); const o = samplePlay(p, p.tR - 0.5 * p.tell), aim = Math.atan2(p.target.x - o.puck.x, p.target.z - o.puck.z), d = Math.atan2(o.face.x, o.face.z) - aim; assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 0.06, `${p.type} ${i}`);
    assert.ok(Math.hypot(p.shot.from.x - samplePlay(p, p.tR).puck.x, p.shot.from.z - samplePlay(p, p.tR).puck.z) < 1e-6); if (p.target.x ** 2 < 0.7) assert.ok(p.shot.time > 0);
  }
});
test('small things', () => {
  assert.deepEqual(LENGTHS, [5, 10, 15, 20]); assert.equal(mmss(300), '5:00'); assert.equal(mmss(59.2), '1:00'); assert.equal(mmss(0), '0:00'); for (const t of ROSTER) { const all = t.flat(); assert.equal(new Set(all).size, 15); assert.ok(all.every(n => /^\d+$/.test(n))); }
  assert.equal(within({ x: 0, z: MID }, 0.4), null); assert.ok(within({ x: RINK.x + 1, z: MID }, 0.4).x < RINK.x); const way = round({ x: -4, z: 2.5 }, { x: 4, z: 2.5 }); assert.ok(way.z > 2 || way.x === 4); assert.notDeepEqual(round({ x: -4, z: 0.5 }, { x: 4, z: 0.5 }), { x: 4, z: 0.5 });
  assert.deepEqual(record(cleanGames([[1, 0, 5, 3, 2, 1, ''], [1, 0, 5, 3, 0, 1, 'overtime'], [1, 0, 5, 3, 1, 1, ''], 'x', null])), { won: 1, lost: 1 }); assert.deepEqual(cleanGames('no'), []);
  const p = blend({ x: 0, z: 0, yaw: 3.1, blade: { a: 1 }, off: false }, { x: 0.5, z: 0, yaw: -3.1, blade: { a: 2 }, off: false }, 0.5); assert.ok(Math.abs(p.yaw - Math.PI) < 0.01); assert.equal(p.blade.a, 1.5); assert.equal(p.x, 0.25); assert.equal(blend({ x: 0, z: 0 }, { x: 0, z: 60 }, 0.5).z, 0);
});
