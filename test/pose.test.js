import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DRILLS } from '../src/logic.js';
import { makePlay, samplePlay } from '../src/play.js';
import { makeRig, solve } from '../src/pose.js';
import { Vector3 } from '../vendor/three.module.js';

test('the sleeves are the right way out', () => {
  const info = JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))), bin = fs.readFileSync(new URL('../assets/player.bin', import.meta.url));
  const get = (A, k) => new A(new Uint8Array(bin).buffer, ...info.parts[k]), P = get(Float32Array, 'position'), N = get(Int8Array, 'normal');
  let seen = 0;
  for (let v = 0; v < info.vertices; v++) {
    if (Math.abs(P[v * 3]) < 0.36 || Math.abs(P[v * 3]) > 0.62) continue; // elbow to just above the glove's cuff
    seen++; assert.ok((P[v * 3 + 1] - 1.452) * N[v * 4 + 1] + (P[v * 3 + 2] + 0.064) * N[v * 4 + 2] > 0);
  }
  assert.ok(seen > 100);
});

test('hands stay on the stick, skates above the ice, joints together', () => {
  const rig = makeRig(JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints);
  let seed = 11, frames = 0, off = 0; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (let i = 0; i < 90; i++) {
    const play = makePlay({ player: i % 3, drill: DRILLS[i % 6], level: i % 3, kmh: 80, gloveLeft: true, rnd });
    for (let t = 0; t < play.end; t += 0.05) {
      solve(rig, samplePlay(play, t), t); frames++; if (rig.miss > 0.03) off++;
      assert.ok(rig.miss < 0.15, `hand ${rig.miss.toFixed(2)} m off the stick, ${(t - play.tR).toFixed(2)} s from a ${play.type}`);
      for (const n of rig.names) assert.ok(Number.isFinite(rig.pos[n].x + rig.pos[n].y + rig.pos[n].z + rig.rot[n].w));
      for (const n of ['footL', 'footR']) assert.ok(rig.pos[n].y > 0.12);
    }
  }
  assert.ok(off / frames < 0.02, `${(100 * off / frames).toFixed(1)}% of frames off the stick`);
});

test('hands and elbows do not jitter at headset speed', () => {
  const rig = makeRig(JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints), J = ['handL', 'handR', 'foreL', 'foreR'];
  let seed = 11, n = 0, jumps = 0, worst = 0; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (let i = 0; i < 40; i++) {
    const rate = [1, 1.5, 2, 2.33][i % 4], play = makePlay({ player: i % 3, drill: DRILLS[i % 6], level: i % 3, kmh: 80, rate, gloveLeft: true, rnd }); let a = null, b = null;
    for (let s = 0; s < play.tR / rate + 1.5; s += 1 / 72) {
      const t = s * rate; solve(rig, samplePlay(play, t), s); const c = J.map(k => rig.pos[k].clone());
      if (a) { const j = Math.max(...c.map((v, k) => v.clone().addScaledVector(b[k], -2).add(a[k]).length())); n++; worst = Math.max(worst, j); if (j > 0.04) jumps++; }
      a = b; b = c;
    }
  }
  assert.ok(worst < 0.3, `a joint jumped ${worst.toFixed(2)} m`); assert.ok(jumps / n < 0.02, `${(100 * jumps / n).toFixed(1)}% of frames jump`);
});

test('carrying the puck: stick in front, top hand from above, bottom hand from below', () => {
  const rig = makeRig(JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints), v = new Vector3();
  const gaps = []; let seed = 7, n = 0, good = 0; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (let i = 0; i < 30; i++) {
    const play = makePlay({ player: i % 3, drill: DRILLS[0], level: 0, kmh: 80, gloveLeft: true, rnd });
    for (let t = 0.3; t < play.busy - 0.2; t += 0.1) {
      const S = samplePlay(play, t), [top, low] = S.s > 0 ? ['L', 'R'] : ['R', 'L']; solve(rig, S, t); n++; gaps.push(rig.pos.handL.distanceTo(rig.pos.handR));
      assert.ok(S.blade.b > 0.75, 'the blade is out in front');
      const fingersDown = v.set(top === 'L' ? 1 : -1, 0, 0).applyQuaternion(rig.rot['hand' + top]).y < -0.5, palmUp = v.set(0, -1, 0).applyQuaternion(rig.rot['hand' + low]).y > 0.3;
      if (fingersDown && palmUp && rig.pos['hand' + top].y < rig.pos.spine3.y) good++;
    }
  }
  assert.ok(n > 100 && good / n > 0.9, `${good} of ${n} frames held right`);
  assert.ok(gaps.sort((x, y) => x - y)[n >> 1] > 0.48, 'hands well apart on the stick');
});

test('the top hand stays outside the body', () => {
  const rig = makeRig(JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints), v = new Vector3(), q = rig.rot.spine2.clone();
  let seed = 11, n = 0, inside = 0; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (let i = 0; i < 36; i++) {
    const play = makePlay({ player: i % 3, drill: DRILLS[i % 6], level: i % 3, kmh: 80, gloveLeft: true, rnd });
    for (let t = 0; t < play.tR + 1; t += 1 / 36) {
      const S = samplePlay(play, t); solve(rig, S, t); n++;
      v.copy(rig.pos[S.s > 0 ? 'handL' : 'handR']).sub(rig.pos.spine2).applyQuaternion(q.copy(rig.rot.spine2).invert());
      if (Math.abs(v.x) < 0.2 && Math.abs(v.y) < 0.3 && v.z < 0.12) inside++;
    }
  }
  assert.ok(inside / n < 0.03, `${inside} of ${n} frames inside`);
});
