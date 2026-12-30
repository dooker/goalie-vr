import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../src/logic.js';
import { samplePlay, idlePose } from '../src/play.js';
import { CASTS, castOf, planScene, planRebound, formsOf } from '../src/team.js';
import { makeRig, solve } from '../src/pose.js';

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }; }
const RATES = [1, 0.67, 1.5, 2, 2.33]; // from the slowest to the fastest you can set
const drills = L.DRILLS.filter(d => d.cast), all = [];
for (const drill of drills) for (const level of [0, 3, 5]) for (let i = 0; i < 60; i++) { const C = castOf(drill), rate = RATES[i % RATES.length]; all.push({ drill, level, C, rate, S: planScene({ drill, group: C.groups[i % C.groups.length], level, rate, kmh: 40 + (i % 5) * 20, pass: 30 + (i % 7) * 10, gloveLeft: i % 2 === 0, rnd: rng(i * 97 + level * 7 + 1) }) }); }
const name = p => `${p.drill.id}, level ${p.level}, rate ${p.rate}`, gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('the puck goes from stick to stick and never jumps, and the shot hits its target', () => {
  for (const p of all) {
    const { S } = p; let q = null;
    for (let t = 0; t <= S.tR; t += 1 / 90) { const o = S.puck(t); const v = q && gap(o, q) * 90 * p.rate; if (q) assert.ok(v < Math.max(28, 24 * p.rate), `${name(p)}: puck at ${v.toFixed(0)} m/s, ${(S.tR - t).toFixed(2)} s before the shot`); q = o; }
    assert.ok(gap(S.puck(S.tR), S.shot.from) < 0.02, name(p)); const leg = S.shot.next ?? S.shot, e = L.puckAt(leg, leg.time); if (S.tip) assert.ok(gap(L.puckAt(S.shot, S.shot.time), S.tip.at) < 1e-9 && gap(samplePlay(S.men[S.tip.by], S.tip.t).puck, S.tip.at) < 0.03, `${name(p)}: tip misses the blade`); for (const f of ['x', 'y', 'z']) assert.ok(Math.abs(e[f] - S.shot.target[f]) < 1e-9);
    S.passes.forEach((a, i) => { assert.ok(a.t0 > 0.35 && a.t1 > a.t0, `${name(p)}: pass at ${a.t0.toFixed(2)}`); assert.ok(gap(samplePlay(S.men[a.by], a.t0).puck, a.from) < 0.02 && gap(samplePlay(S.men[a.for], a.t1).puck, a.to) < 0.02, `${name(p)}: pass misses the blade`); assert.ok(a.t1 <= (S.passes[i + 1]?.t0 ?? S.tR) + 1e-9); });
  }
});
test('the blade shows the true direction before the shot, one-timers too', () => {
  for (const p of all) { const m = p.S.men[p.S.shooter]; for (let t = p.S.tR - m.tell; t <= p.S.tR; t += 0.01) { const o = samplePlay(m, t), dx = p.S.aimed.x - o.puck.x, dz = p.S.shot.target.z - o.puck.z; assert.ok((o.face.x * dx + o.face.z * dz) / Math.hypot(dx, dz) > Math.cos(3 * Math.PI / 180), name(p)); } }
});
test('the blade that redirects a shot is turned the right way before the puck comes', () => {
  let n = 0; for (const p of all.filter(p => p.S.tip)) { n++; const { tip, men } = p.S; for (let t = tip.t - tip.tell; t <= tip.t; t += 0.02) { const { face } = samplePlay(men[tip.by], t); assert.ok(face.x * tip.n.x + face.z * tip.n.z > Math.cos(4 * Math.PI / 180), name(p)); } }
  assert.ok(n > 60);
});
test('nobody stands in the way of the shot or a pass, or skates into someone or the goalie', () => {
  for (const p of all) {
    const { S } = p, ids = Object.keys(S.men);
    for (let t = 0; t <= S.end; t += 1 / 30) {
      const at = ids.map(i => samplePlay(S.men[i], t)); at.forEach((a, i) => { assert.ok((p.C.men[ids[i]].behind ? Math.hypot(a.x, a.z) > 1.6 && a.z < 4.3 && !(Math.abs(a.x) < 1.3 && a.z > 0.6 && a.z < 2.1) : a.z < -1.9) && Math.abs(a.x) < 12 && a.z > -25, `${name(p)}: ${ids[i]} at ${a.x.toFixed(1)}, ${a.z.toFixed(1)}`); if (t < S.tR + 1) for (let j = 0; j < i; j++) assert.ok(gap(a, at[j]) > 0.55, `${name(p)}: ${ids[j]} and ${ids[i]} are ${gap(a, at[j]).toFixed(2)} m apart, ${(t - S.tR).toFixed(2)} s from the shot`); });
      const flies = S.passes.find(a => t > a.t0 && t < a.t1), n2 = (t - S.tR) / p.rate - S.shot.time, puck = flies ? S.puck(t) : t > S.tR && n2 < 0 ? L.puckAt(S.shot, (t - S.tR) / p.rate) : S.shot.next && n2 > 0 && n2 < S.shot.next.time ? L.puckAt(S.shot.next, n2) : null;
      const net = t < S.tR && S.puck(t); if (net) assert.ok(!(Math.abs(net.x) < 0.97 && net.z > 0.9 && net.z < 1.85), `${name(p)}: the puck goes through the net`);
      if (puck) ids.forEach((i, n) => { if (+i !== S.shooter && !(flies && (+i === flies.by || +i === flies.for))) assert.ok(gap(at[n], puck) > (S.tip?.by === +i ? 0.28 : 0.36), `${name(p)}: ${i} is ${gap(at[n], puck).toFixed(2)} m from the puck in the air`); });
    }
  }
});
test('the player in front hides the puck from the goalie most of the time before the shot', () => {
  let n = 0, hid = 0; for (const p of all.filter(p => p.C.men.some(m => m.front) && !p.S.tip)) { const { S } = p, i = p.C.men.findIndex(m => m.front); for (let t = S.tR - 0.6; t < S.tR; t += 0.1) { const o = samplePlay(S.men[i], t), b = S.puck(t); n++; if (Math.abs(o.x - b.x * o.z / b.z) < 0.33) hid++; } }
  assert.ok(hid / n > 0.5, `${hid} of ${n}`);
});
test('team plays start and end in the waiting pose, and nobody jerks', () => {
  for (const p of all) for (const i in p.S.men) {
    const m = p.S.men[i], P = p.C.men[i], a = idlePose(P); for (const o of [samplePlay(m, 0), samplePlay(m, p.S.end)]) assert.ok(gap(o, a) < 0.05 && Math.abs(Math.atan2(Math.sin(o.yaw - a.yaw), Math.cos(o.yaw - a.yaw))) < 0.12, `${name(p)}: ${i} is ${gap(o, a).toFixed(2)} m and ${(o.yaw - a.yaw).toFixed(2)} rad off`);
    let q = null; for (let t = 0; t <= p.S.end; t += 1 / 60) { const o = samplePlay(m, t); if (q) { assert.ok(gap(o, q) * 60 * p.rate < Math.max(12, 6.8 * p.rate), `${name(p)}: ${i} skates too fast`); assert.ok(Math.abs(o.blade.th - q.blade.th) * 60 < 55, `${name(p)}: blade of ${i} snaps round, ${(t - p.S.tR).toFixed(2)} s from the shot`); } q = o; }
  }
});
test('hands stay on the stick in team plays, without jitter', () => {
  const joints = JSON.parse(fs.readFileSync(new URL('../assets/player.json', import.meta.url))).joints, J = ['handL', 'handR', 'foreL', 'foreR']; let n = 0, off = 0, jumps = 0, worst = 0;
  for (const p of all.filter((_, i) => i % 9 === 0)) for (const i in p.S.men) {
    const rig = makeRig(joints); let a = null, b = null;
    for (let s = 0; s < p.S.tR / p.rate + 1.5; s += 1 / 72) { const t = s * p.rate; solve(rig, samplePlay(p.S.men[i], t), s); n++; if (rig.miss > 0.03) off++; assert.ok(rig.miss < 0.15, `${name(p)}: hand of ${i} ${rig.miss.toFixed(2)} m off, ${(t - p.S.tR).toFixed(2)} s from the shot`); const c = J.map(k => rig.pos[k].clone()); if (a) { const j = Math.max(...c.map((v, k) => v.clone().addScaledVector(b[k], -2).add(a[k]).length())); worst = Math.max(worst, j); if (j > 0.04) jumps++; } a = b; b = c; }
  }
  assert.ok(off / n < 0.02, `${(100 * off / n).toFixed(1)}% off the stick`); assert.ok(worst < 0.3 && jumps / n < 0.02, `worst ${worst.toFixed(2)} m, ${(100 * jumps / n).toFixed(1)}% jump`);
});
test('each drill is what it says', () => {
  const of = id => all.filter(p => p.drill.id === id); for (const p of of('stand')) assert.ok(!p.S.passes.length && Object.keys(p.S.men).length === 1); assert.ok(of('two').every(p => p.S.passes.length)); assert.ok(of('kill').every(p => p.S.passes.length && Object.keys(p.S.men).length === 9));
  assert.ok(!all.some(p => p.level === 0 && p.S.once && p.drill.id !== 'cross') && all.some(p => p.level === 5 && p.S.once)); assert.equal(CASTS.kill.men.filter(m => m.defend).length, 4);
});
test('3 on 2: the middle man drives to the net or comes late, and all three get to shoot', () => {
  const a = all.filter(p => p.drill.id === 'three'), late = a.filter(p => p.S.late), depth = p => samplePlay(p.S.men[1], p.S.tR).z; assert.ok(a.every(p => Object.keys(p.S.men).length === 5 && (p.S.end - p.S.tR) / p.rate < 9));
  assert.ok(late.length > 55 && late.length < 125 && late.every(p => depth(p) < -7) && a.filter(p => !p.S.late).every(p => depth(p) > -4.6)); for (const i of [0, 1, 2]) assert.ok(a.filter(p => p.S.shooter === i).length > 15, `${i} hardly shoots`);
  for (const p of a) for (const i of [3, 4]) assert.ok(gap(samplePlay(p.S.men[i], p.S.tR), { x: 0, z: 0 }) < 6.5, `${name(p)}: defender ${i} is not back`);
});
test('from behind the net: he comes round it himself or passes out front, on both sides', () => {
  const a = all.filter(p => p.drill.id === 'behind'), r = a.filter(p => p.S.round); assert.ok(r.length > 20 && a.length - r.length > 40 && r.some(p => p.S.shot.from.x > 1) && r.some(p => p.S.shot.from.x < -1)); assert.ok(a.every(p => S0(p).z > 1.9));
  function S0(p) { return p.S.puck(0); }
});
test('rebounds in 3 on 2 go past your own defenders, and nobody is run over', () => {
  const rnd = rng(9); let n = 0, tries = 0;
  for (const p of all.filter(p => p.drill.id === 'three')) for (let k = 0; k < 3; k++) {
    const { S, C } = p, t0 = S.tR + S.shot.time * 0.85 * p.rate, fly = L.freePath({ x: (rnd() - 0.5) * 1.4, y: 0.1, z: -0.3 }, { x: (rnd() - 0.5) * 3, y: 0, z: -1 - rnd() * 4 }), team = C.men.map((man, i) => ({ man, play: S.men[i], t: t0 }));
    tries++; const r = planRebound({ team, fly, flown: 0.02, drill: p.drill, level: p.level, kmh: 80, rate: p.rate, gloveLeft: true, rnd }); if (!r) continue; n++; assert.ok(!C.men[r.i].defend);
    for (let t = 0; t < r.play.end; t += 1 / 30) {
      const o = samplePlay(r.play, t), puck = t < r.T ? L.puckAt(fly, 0.02 + t / p.rate) : t < r.T + r.shot.time * p.rate ? L.puckAt(r.shot, (t - r.T) / p.rate) : null;
      team.forEach((m, j) => { if (j === r.i) return; const q = t0 + t < m.play.end ? samplePlay(m.play, t0 + t) : idlePose(m.man); assert.ok(gap(o, q) > 0.4, `${name(p)}: ${r.i} runs into ${j}, ${(t - r.T).toFixed(2)} s after the rebound`); if (puck) assert.ok(gap(q, puck) > 0.33, `${name(p)}: the puck goes through ${j}`); });
    }
  }
  assert.ok(n > tries * 0.4, `${n} of ${tries}`);
});
test('rebounds: an attacker gets to the loose puck, his blade meets it and he moves on smoothly', () => {
  const rnd = rng(5); let n = 0, tries = 0;
  for (const p of all.filter(p => p.drill.rebound)) for (let k = 0; k < 3; k++) {
    const { S, C } = p, leg = S.shot.next ?? S.shot, t0 = S.tR + ((S.shot.next ? S.shot.time : 0) + leg.time * 0.8) * p.rate, fly = L.freePath({ x: (rnd() - 0.5) * 1.4, y: 0.1, z: -0.3 }, { x: (rnd() - 0.5) * 3, y: 0, z: -1 - rnd() * 4 }), team = C.men.map((man, i) => ({ man, play: S.men[i], t: t0 }));
    tries++; const r = planRebound({ team, fly, flown: 0.02, drill: p.drill, level: p.level, kmh: 80, rate: p.rate, gloveLeft: true, rnd }); if (!r) continue; n++;
    const old = samplePlay(S.men[r.i], t0), o = samplePlay(r.play, 0), at = samplePlay(r.play, r.T); assert.ok(gap(old, o) < 0.01 && Math.abs(old.yaw - o.yaw) < 0.25 && gap(old.puck, o.puck) < 0.3, `${name(p)}: starts elsewhere`);
    assert.ok(gap(at.puck, L.puckAt(fly, 0.02 + r.T / p.rate)) < 0.05, `${name(p)}: misses the puck by ${gap(at.puck, L.puckAt(fly, 0.02 + r.T / p.rate)).toFixed(2)}`); const e = L.puckAt(r.shot, r.shot.time); assert.ok(gap(e, r.shot.target) < 1e-9);
    const dx = r.shot.target.x - at.puck.x, dz = r.shot.target.z - at.puck.z; assert.ok((at.face.x * dx + at.face.z * dz) / Math.hypot(dx, dz) > Math.cos(4 * Math.PI / 180), 'the blade shows where it goes');
    let q = null; for (let t = 0; t <= r.play.end; t += 1 / 60) { const o = samplePlay(r.play, t); assert.ok(o.z < -1.88, `${name(p)}: at ${o.z.toFixed(2)}`); if (q) assert.ok(gap(o, q) * 60 < 9 && Math.abs(o.blade.th - q.blade.th) * 60 * p.rate < 60 * Math.max(1, p.rate), `${name(p)}: ${(gap(o, q) * 60).toFixed(1)} m/s, blade ${(Math.abs(o.blade.th - q.blade.th) * 60).toFixed(0)}`); q = o; }
    assert.ok(gap(q, C.men[r.i].home) < 0.05 && Math.abs(Math.atan2(Math.sin(q.yaw - idlePose(C.men[r.i]).yaw), Math.cos(q.yaw - idlePose(C.men[r.i]).yaw))) < 0.15, 'ends in the waiting pose');
  }
  assert.ok(n > tries * 0.25, `${n} of ${tries}`);
});
