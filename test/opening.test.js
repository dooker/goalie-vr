import test from 'node:test';
import assert from 'node:assert/strict';
import { voice, song, mix, INSTRUMENTS, BAR, BARS, LEVEL } from '../src/anthem.js';
import * as O from '../src/opening.js';
import { within } from '../src/match.js';

test('the music: every instrument sounds, every note has one, and it is never too loud', () => {
  const R = 12000; for (const v of INSTRUMENTS) { const w = voice(v, R); assert.ok(w.every(Number.isFinite), v); assert.ok(Math.max(...w.map(Math.abs)) > 0.9, v); assert.ok(Math.abs(w.at(-1)) < 0.05, v + ' ends softly'); assert.ok(LEVEL[v] > 0); }
  const notes = song(); assert.ok(notes.every((n, i) => INSTRUMENTS.includes(n.what) && n.loud > 0 && n.loud <= 1.01 && n.at >= 0 && n.at < BARS * BAR && (!i || n.at >= notes[i - 1].at))); assert.ok(notes.length < 900);
  const x = mix(8000), loud = b => { let s = 0; const n = Math.round(BAR * 8000); for (let i = b * n; i < (b + 1) * n; i++) s += x[i] ** 2; return Math.sqrt(s / n); }; assert.ok(loud(0) < loud(6) && loud(6) < loud(8), 'it grows'); for (let b = 0; b < BARS; b++) assert.ok(loud(b) > 0.08, 'no hole in bar ' + b);
});
test('the show: nobody jumps or leaves the ice, and the camera only cuts where it should', () => {
  const dt = 1 / 72, cuts = [O.AT.arena, 13, 14, 15, 16, 17, 18, 19].map(b => b * BAR), was = {}; let eye = null; for (let t = 0; t < O.END; t += dt) {
    const near = c => Math.abs(t - c) < 2 * dt, cut = near(O.AT.arena * BAR), all = [...O.ours(t).map(o => ['us' + o.slot, o]), ...O.theirs(t).map((o, i) => ['them' + i, o])];
    for (const [id, o] of all) { assert.ok([o.x, o.z, o.yaw, o.tall, o.puck.x].every(Number.isFinite)); const w = was[id]; if (o.on && w?.on && !cut) { const v = Math.hypot(o.x - w.x, o.z - w.z) / dt; assert.ok(v < 13, `${id} at ${t.toFixed(2)}: ${v.toFixed(1)} m/s`); assert.ok(Math.abs(o.yaw - w.yaw) < 0.12, `${id} turns at once at ${t.toFixed(2)}`); assert.ok(Math.abs(o.tall - w.tall) < 0.05); } if (o.on && t > O.AT.arena * BAR) assert.ok(!within(o, 0.3), `${id} outside at ${t.toFixed(2)}`); was[id] = o; }
    const c = O.crane(t); if (eye && !cuts.some(near)) { const v = Math.hypot(...c.eye.map((x, i) => x - eye[i])) / dt; assert.ok(v < 16, `camera ${v.toFixed(1)} m/s at ${t.toFixed(2)}`); } eye = c.eye; assert.ok(c.eye[1] > 0.4); if (t > O.AT.arena * BAR) assert.ok(!within({ x: c.eye[0], z: c.eye[2] }, 0.3), 'camera in the boards at ' + t.toFixed(2));
    const p = O.picture(t); assert.ok(p.k >= 0 && p.k <= 1 && Number.isFinite(p.w + p.h)); assert.ok(O.beams(t).every(b => Number.isFinite(b.at.x + b.at.z + b.k) && b.k >= 0)); assert.ok(O.glow(t) > 0 && O.glow(t) <= 1.001); const [k] = O.veil(t, true); assert.ok(k >= 0 && k <= 1);
  }
  assert.deepEqual(O.crane(O.END).eye, [0, 1.6, 0], 'it ends in the goal'); assert.equal(O.glow(O.END) > 0.99, true); assert.deepEqual(O.floor(O.END), [0, 0, 0]);
});
test('in the headset the floor moves slowly, straight and at one speed', () => {
  const dt = 1 / 72; for (let t = 0; t < O.END - dt; t += dt) { const a = O.floor(t), b = O.floor(t + dt), v = Math.hypot(...a.map((x, i) => x - b[i])) / dt; if (v > 2) { const [k] = O.veil(t, true), [j] = O.veil(t + dt, true); assert.ok(Math.max(k, j) > 0.97, `it jumps in plain sight at ${t.toFixed(2)}`); } else { assert.equal(a[0], b[0]); assert.equal(a[1], b[1]); } }
});
test('everybody is called once, and the scoreboard always has something to say', () => {
  assert.deepEqual(O.CALLED.map(c => c.slot).sort(), [0, 1, 2, 3, 4]); const o = { us: 'GOOLI', them: 'VANTAA', what: 'Final', men: O.CALLED.map(c => ['1' + c.slot, c.slot]) }; for (let b = 0; b < 24; b += 0.2) assert.ok(O.words(b * BAR, o).every(s => typeof s === 'string' && s && !s.includes('undefined')), 'bar ' + b);
});
