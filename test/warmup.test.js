import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWarmup, PICTURES, SIDE, CLIPS, ALL, HALF, lap, LAP, liner, LINERS, BEAT } from '../src/warmup.js';
import { within } from '../src/match.js';
import { makeRig, solve } from '../src/pose.js';
import fs from 'node:fs';

const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, HZ = 72, homes = [[-4.6, -5.6], [-2.4, -8.6], [0, -6.6], [2.4, -8.6], [4.6, -5.6]].map(([x, z]) => ({ x, z }));
test('the pictures: every clip begins and ends as he glides, and all of them can be stood', () => {
  assert.equal(PICTURES.length, 2 * SIDE); const joints = JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints, near = (a, b) => Math.hypot(a.puck.x - b.puck.x, a.puck.z - b.puck.z, a.blade.y - b.blade.y) < 0.02;
  for (const o of [0, SIDE]) for (const c of [CLIPS.shot, CLIPS.pass]) { assert.ok(near(PICTURES[o + c.at], PICTURES[o]), 'begins'); assert.ok(near(PICTURES[o + c.at + c.n - 1], PICTURES[o]), 'ends'); }
  for (const p of PICTURES) { const r = solve(makeRig(joints), p, 0); assert.ok(r.names.every(n => Number.isFinite(r.pos[n].x + r.pos[n].y + r.pos[n].z + r.rot[n].w))); assert.ok(r.miss < 0.12, `out of reach by ${r.miss.toFixed(2)}`); }
});
test('the ways they skate have no gaps', () => {
  for (const [f, long, most] of [[lap, LAP, 0.11], [liner, BEAT * LINERS, 1.4]]) { let was = f(0); for (let s = 0.1; s < long + 0.2; s += 0.1) { const p = f(s); assert.ok(Math.hypot(p.x - was.x, p.z - was.z) < most, `${f.name} jumps at ${s.toFixed(1)}`); assert.ok(!within(p, 0.45)); was = p; } }
});
test('ten minutes with both whole teams: each in its half, nobody jumps, and your shooters have room', () => {
  for (const seed of [3, 8]) {
    const W = makeWarmup({ skate: seed * 3 + 6, rnd: seeded(seed) }), was = new Map(), heard = {}, PART = 90; let cast = homes, on = 0, tight = 0, inWay = 0; W.call([0, 1, 2, 3, 4], homes, true); assert.equal(W.men.length, 2 * ALL);
    for (let f = 0; f < 600 * HZ; f++) {
      const part = Math.floor(f / HZ / PART), t = f / HZ - part * PART; if (part && t === 0) { const ids = k => [0, 1, 2, 3, 4].map(i => (i + k * 5) % ALL); W.call(ids(part), homes, false, Object.fromEntries(ids(part - 1).map((id, i) => [id, { ...homes[i], yaw: 0 }]))); cast = []; for (const id of ids(part - 1)) was.delete(ALL + id); }
      if (part && t === 4.5) { for (const m of W.men) if (m.job === 'home') assert.ok(Math.hypot(m.x - m.home.x, m.z - m.home.z) < 1.2, 'he is where the drill begins'); W.seated(); cast = homes; assert.equal(W.men.filter(m => m.on).length, 2 * ALL - 5); }
      W.step(1 / HZ, cast); for (const h of W.heard) heard[h.k] = (heard[h.k] ?? 0) + 1;
      for (const m of W.men) {
        if (!m.on) { was.delete(m.id); continue; } on++; assert.ok([m.x, m.z, m.yaw, m.roll, ...m.frames, m.puck.x, m.puck.y, m.puck.z].every(Number.isFinite)); assert.ok(m.frames.slice(0, 2).every(i => PICTURES[i])); assert.ok(m.frames[2] >= 0 && m.frames[2] <= 1 && m.frames[4] >= 0 && m.frames[4] <= 1);
        assert.ok(!within(m, 0.43) && m.z >= HALF - 0.05, 'on the ice, in his own half'); if (m.puck.on) assert.ok(!within(m.puck, 0.03));
        const w = was.get(m.id); if (w) { assert.ok(Math.hypot(w.x - m.x, w.z - m.z) < 0.17, `${m.job} jumps`); assert.ok(Math.abs(w.yaw - m.yaw) < 0.08); assert.ok(w.mode === m.mode || w.m < 0.15 && m.m < 0.15, 'from one way to stand to another only through the glide'); } was.set(m.id, { x: m.x, z: m.z, yaw: m.yaw, mode: m.mode, m: m.m });
        if (m.team && m.job !== 'home' && t > 12 && Math.abs(m.x) < 5 && m.z > -15 && m.z < 0.9) inWay++; for (const o of W.men) if (o.id > m.id && o.on && o.team === m.team && Math.hypot(o.x - m.x, o.z - m.z) < 0.5) tight++;
      }
    }
    assert.ok(heard.wrist > 200 && heard.wrist < 420, `${heard.wrist} shots at the other goalie`); assert.ok(heard.pad && heard.glove && heard.skate); assert.ok(inWay / HZ < 3, `${(inWay / HZ).toFixed(1)} s in front of you`); assert.ok(tight / on < 0.002, `through each other: ${(tight / on * 100).toFixed(2)} %`);
  }
});
