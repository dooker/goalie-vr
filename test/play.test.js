import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/logic.js';
import * as P from '../src/play.js';

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
const plays = [], RATES = [1, 0.67, 1.5, 2, 2.33];
for (const drill of L.DRILLS.filter(d => !d.cast)) for (let level = 0; level < P.LEVELS.length; level++) for (let i = 0; i < 60; i++)
  plays.push({ drill, level, play: P.makePlay({ player: i % 3, drill, level, rate: RATES[i % 5], kmh: 40 + (i % 6) * 20, gloveLeft: i % 2 === 0, rnd: rng(i * 97 + level * 7 + 1) }) });

test('every shot starts at the puck, ends on target and never dips under the ice', () => {
  for (const { play } of plays) {
    const s = play.shot, p = L.puckAt(s, s.time), at = P.samplePlay(play, play.tR).puck;
    assert.deepEqual(s.from, at);
    for (const f of ['x', 'y', 'z']) assert.ok(Math.abs(p[f] - s.target[f]) < 1e-9);
    for (let t = 0; t <= s.time; t += 0.02) assert.ok(L.puckAt(s, t).y > 0);
  }
});
test('the blade face shows the true direction for the whole tell', () => {
  for (const { play } of plays) for (let t = play.tR - play.tell; t <= play.tR; t += 0.01) {
    const o = P.samplePlay(play, t), dx = play.target.x - o.puck.x, dz = play.target.z - o.puck.z, n = Math.hypot(dx, dz);
    const dot = (o.face.x * dx + o.face.z * dz) / n;
    assert.ok(dot > Math.cos(3 * Math.PI / 180), `${play.type} ${(play.tR - t).toFixed(2)} s before release: ${(Math.acos(Math.min(1, dot)) * 57.3).toFixed(1)} deg off`);
  }
});
test('the speeds you set are the ones you get: shots and skating on average, and the tell stays as long as it is', () => {
  const mean = a => a.reduce((x, y) => x + y) / a.length, warm = L.DRILLS[0];
  for (const drill of L.DRILLS.filter(d => !d.cast)) for (const level of [0, 5]) { const rnd = rng(3 + level), a = Array.from({ length: 1500 }, () => P.makePlay({ player: 0, drill, level, kmh: 90, gloveLeft: true, rnd }).shot.kmh); assert.ok(Math.abs(mean(a) - 90) < 2 && Math.max(...a) > 97 && Math.min(...a) < 83, `${drill.id}: ${mean(a).toFixed(1)} km/h`); }
  for (const skate of [8, 12, 16, 20, 24]) {
    const rate = P.rateOf(skate), rnd = rng(9), a = Array.from({ length: 150 }, (_, i) => P.makePlay({ player: i % 3, drill: warm, level: 0, kmh: 90, rate, gloveLeft: true, rnd })); let far = 0;
    for (const p of a) { let q = P.readPath(p, 0); for (let t = 0.05; t < p.tR; t += 0.05) { const r = P.readPath(p, t); far += Math.hypot(r.x - q.x, r.z - q.z); q = r; } }
    const kmh = 3.6 * far / a.reduce((s, p) => s + p.tR / rate, 0); assert.ok(Math.abs(kmh / skate - 1) < 0.12, `${skate} set, ${kmh.toFixed(1)} skated`);
    for (const p of a) assert.ok(Math.abs(p.tell / rate - Math.min(P.LEVELS[0].tell, P.SHOTS_BY[p.type].load * P.LEVELS[0].load * 0.92)) < 1e-9);
  }
  assert.equal(P.clampSpeed('skate', 99), 28); assert.equal(P.clampSpeed('pass', 'x', 5), P.LEVELS[5].pass); assert.equal(P.clampSpeed('speed', 52), 50);
});
test('harder levels show the direction later', () => {
  const mean = lv => { const a = plays.filter(p => p.level === lv).map(p => p.play.tell); return a.reduce((x, y) => x + y) / a.length; };
  assert.ok(mean(0) > mean(1) && mean(1) > mean(2));
});
test('players never skate into the goalie or off the ice, and move smoothly', () => {
  for (const { play } of plays) {
    let q = null;
    for (let t = 0; t <= play.end; t += 1 / 60) {
      const o = P.samplePlay(play, t);
      assert.ok(o.z < -1.9 && Math.abs(o.x) < 12 && o.z > -25, `${play.kind} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`);
      if (q) {
        assert.ok(Math.hypot(o.x - q.x, o.z - q.z) * 60 * play.rate < Math.max(12, 8 * play.rate), 'skates too fast');
        if (t < play.tR) assert.ok(Math.hypot(o.puck.x - q.puck.x, o.puck.z - q.puck.z) * 60 < 16, `puck jumps at ${(play.tR - t).toFixed(2)} (${play.type} ${play.moves})`);
        assert.ok(Math.abs(o.blade.th - q.blade.th) * 60 < 45, 'blade snaps round');
      }
      q = o;
    }
  }
});
test('no fakes on Clear or in the warm-up, some on Tricky; times and speeds vary', () => {
  const fake = m => m === 'fakeshot' || m === 'lookoff', has = f => plays.filter(f).some(p => p.play.moves.some(fake));
  assert.ok(!has(p => p.level === 0) && !has(p => p.drill.calm) && has(p => p.level === 5));
  const t = plays.map(p => p.play.tR); assert.ok(Math.max(...t) - Math.min(...t) > 1.5);
  assert.ok(new Set(plays.map(p => p.play.type)).size === 4);
});
