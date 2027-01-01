// Turns "skate here, blade there" (play.js) into bone positions and rotations.
// Works in the player's own space: +z forwards, +x to the player's left, y up,
// ice at y = 0. Bones are stored flat: each has a position and the rotation away
// from the resting T-pose, so there is no hierarchy to keep in step.
import { Vector3, Quaternion, Matrix4 } from '../vendor/three.module.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0);
const SKATE = 0.065, BLADE = 0.135;
// how the stick is held; found by trying many values over hundreds of rushes
export const HOLD = { stick: 1.322, grip: 0.635, slide: 0.103, widest: 0.7, x: -0.189, y: -0.113, z: 0.203, ahead: -0.323, backX: -0.261, bend: 1.048, dip: 0, sink: 0.12, out: 1.076, up: -0.223, behind: -0.1, lowOut: 0.476, lowUp: 0.4, over: 0.625, front: 0.443, under: 0.597, arm: 0.64, thigh: 0.22, lift: 0.9, fwd: 0.2, highX: 0.026, highY: 0.009, highZ: 0.045, ease: 0.04 };
// The stick in the hand, measured from the wrist: x towards the fingers, y towards the back of
// the hand. tilt: a relaxed fist holds a stick at 90 deg minus this to the forearm, not square.
export const GRIP = { x: 0.092, y: -0.026, tilt: 0.33 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, sm = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const FQ = new Quaternion(), m0 = new Matrix4(), m1 = new Matrix4(), bx = V(), by = V(), bz = V();

// rotation that brings the direction+side pair (d0, s0) onto (d1, s1)
function basis(m, d, s) { bx.copy(d).normalize(); by.crossVectors(s, bx).normalize(); bz.crossVectors(bx, by); return m.makeBasis(bx, by, bz); }
function turn(q, d0, s0, d1, s1) { basis(m0, d0, s0).transpose(); return q.setFromRotationMatrix(basis(m1, d1, s1).multiply(m0)); }

const memory = () => ({ t: -9, aim: V(), push: V(), L: 0, R: 0, elbowL: V(), elbowR: V(), fistL: V(), fistR: V() });
export function makeRig(joints) {
  const rest = {}, pos = {}, rot = {};
  for (const n in joints) { rest[n] = V(...joints[n]); rest[n].y += SKATE; pos[n] = rest[n].clone(); rot[n] = new Quaternion(); }
  return { rest, pos, rot, names: Object.keys(joints), stick: { top: V(), heel: V(), toe: V(), loft: 0 }, miss: 0, clip: 0, pull: V(), wrist: { L: 0, R: 0 }, now: memory(), was: memory() };
}

let ease = 1; // how much of the way to the new pose this frame goes
const a = V(), b = V(), c = V(), d = V(), e = V(), q = new Quaternion();
const child = (r, n, p) => r.pos[n].copy(r.rest[n]).sub(r.rest[p]).applyQuaternion(r.rot[p]).add(r.pos[p]);
const local = (r, n, p, o) => o.copy(r.rest[n]).sub(r.rest[p]);

// two-bone reach: `up` and `low` bones, `end` joint to `goal`, bending towards `pole`
const hip = V(), dir = V(), side = V(), knee = V(), r0 = V(), r1 = V();
function reach(r, up, low, end, goal, pole, restPole, memo) {
  local(r, low, up, r0); local(r, end, low, r1); const A = r0.length(), B = r1.length();
  hip.copy(r.pos[up]); dir.copy(goal).sub(hip); const want = dir.length(), L = clamp(want, 0.12, A + B - 0.004); dir.divideScalar(want || 1);
  const x = (A * A + L * L - B * B) / (2 * L), h = Math.sqrt(Math.max(0, A * A - x * x));
  side.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  if (memo) { r.now[memo].copy(r.was[memo]).lerp(side, ease).normalize(); side.copy(r.now[memo]).addScaledVector(dir, -r.now[memo].dot(dir)).normalize(); } // the elbow swings, it never flips
  knee.copy(hip).addScaledVector(dir, x).addScaledVector(side, h);
  r.pos[low].copy(knee); r.pos[end].copy(hip).addScaledVector(dir, L);
  turn(r.rot[up], r0, restPole, d.copy(knee).sub(hip), side); turn(r.rot[low], r1, restPole, e.copy(r.pos[end]).sub(knee), side);
  return Math.max(0, want - L);
}

const euler = (o, x, y, z) => { o.setFromAxisAngle(UP, y); q.setFromAxisAngle(a.set(1, 0, 0), x); o.multiply(q); q.setFromAxisAngle(a.set(0, 0, 1), z); return o.multiply(q); };
// how deep a point is inside the front of the jersey (with room for a glove)
function clearChest(r, p) {
  c.copy(p).sub(r.pos.spine3).applyQuaternion(q.copy(r.rot.spine3).invert()); 
  const x = c.x / 0.34, edge = sm((1 - Math.abs(x)) / 0.3) * sm((c.y + 0.6) / 0.12) * sm((0.36 - c.y) / 0.12);
  return edge && edge * Math.max(0, 0.25 * (1 - x * x) - 0.03 - c.z);
}
// how deep a glove at p sinks into the thigh
function clearThigh(r, n, p) {
  c.copy(p).sub(r.pos['thigh' + n]); d.copy(r.pos['shin' + n]).sub(r.pos['thigh' + n]);
  return Math.max(0, HOLD.thigh - c.addScaledVector(d, -clamp(c.dot(d) / d.lengthSq(), 0, 1)).length());
}
const BACK = V(0, 0, -1), FRONT = V(0, 0, 1), T1 = V(), T2 = V(), shaft = V(), goal = V(), pole = V(), wrist = V(), T3 = V(), T4 = V(), T5 = V(), f = V();

// When the stick is out of reach the player leans the whole body after it.
// Everything here has to change smoothly with the input, with no "good enough, stop":
// a jump of a few centimetres from one frame to the next shows as jitter in the headset.
const push = V();
export function solve(r, S, clock = 0) {
  // Hands and body follow with a short delay, like muscles do; the blade never does. After a
  // jump in time (a new rush, a test) they are simply where they should be.
  const dt = clock - r.was.t; ease = dt > 0 && dt < 0.1 ? 1 - Math.exp(-dt / HOLD.ease) : 1;
  push.set(0, 0, 0); pose(r, S, clock);
  for (let i = 0; i < 3 && r.miss > 1e-4; i++) { push.addScaledVector(r.pull, 0.8); push.y = clamp(push.y, -0.1, 0.02); push.clampLength(0, 0.2); pose(r, S, clock); }
  const w = r.was; r.was = r.now; r.now = w; return r;
}
function pose(r, S, clock) {
  const { pos, rot, rest } = r, s = S.s, sx = (v) => -s * v; // forehand side -> x
  const st = S.stride, ph = S.phase * Math.PI * 2, breathe = Math.sin(clock * 1.7) * 0.004;
  const straight = S.straight ?? 0, tall = 1 - (0.75 + 0.2 * straight) * (S.tall ?? 0), deep = (0.1 + HOLD.sink + 0.1 * S.cr + 0.03 * st) * tall, lean = S.lean, rock = Math.sin(ph) * st;

  // hips: low and behind the feet, swaying over the gliding leg
  pos.hips.set(rock * 0.07 + lean * -0.12, rest.hips.y - deep + Math.abs(Math.cos(ph)) * 0.02 * st + breathe, (-0.1 - 0.06 * S.cr - 0.04 * st) * (1 - 0.85 * straight)); // straight: legs and back of somebody who only stands there (the goalie coach)
  const sit = S.sit ?? 0; if (sit) { pos.hips.y = lerp(pos.hips.y, 0.61 + breathe, sit); pos.hips.z = lerp(pos.hips.z, -0.42, sit); } // on a bench, with his feet on the floor ahead of him
  const tw = S.tw, bend = (HOLD.bend + 0.3 * S.cr + 0.2 * st) * tall + S.pitch * 0.5, yaw = -s * tw;
  euler(rot.hips, (0.22 + 0.1 * S.cr) * (1 - 0.9 * straight), yaw * 0.3 + rock * 0.1, lean * 0.35 - rock * 0.05);
  r.now.t = clock; r.now.push.copy(r.was.push).lerp(push, ease); pos.hips.add(r.now.push);
  const dip = HOLD.dip * s * clamp(S.blade.a / 0.4, -1, 1) * (1 - 0.8 * clamp(S.blade.y, 0, 1)); // the shoulder over the stick drops
  let k = 0.35;
  for (const [n, p] of [['spine1', 'hips'], ['spine2', 'spine1'], ['spine3', 'spine2']]) { child(r, n, p); euler(rot[n], 0.22 * (1 - 0.8 * straight) + (bend - 0.1) * k, yaw * (0.3 + k * 0.7) - rock * 0.12 * k, lean * (0.35 + k * 0.4) + dip * k); k += 0.325; }

  // head: up and looking at the goal line (or at a fake corner)
  child(r, 'neck', 'spine3'); euler(rot.neck, bend * 0.45, yaw * 0.6, lean * 0.4); child(r, 'head', 'neck');
  const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), wx = S.look.x - S.x, wz = S.look.z - S.z, lx = wx * cy - wz * sy, lz = wx * sy + wz * cy;
  const ly = clamp(Math.atan2(lx, lz), -1.15, 1.15), lp = clamp(Math.atan2(pos.head.y + 0.1 - S.look.y, Math.hypot(lx, lz)), -0.2, 0.6);
  euler(rot.head, lp + 0.04, ly, lean * 0.2);

  /* legs: push out and back on one skate while the other glides under the body */
  for (const [n, sg, off] of [['L', 1, 0], ['R', -1, 0.5]]) {
    const u = (((S.phase + off) % 1) + 1) % 1, push = u < 0.52 ? sm(u / 0.52) : 1 - sm((u - 0.52) / 0.48), lift = u > 0.52 ? Math.sin((u - 0.52) / 0.48 * Math.PI) : 0;
    const wide = lerp(0.2 + 0.05 * S.cr - 0.06 * straight + 0.07 * sit, 0.13 + 0.33 * push, st), fore = lerp(sg * s * 0.09 - 0.02, 0.12 - 0.5 * push, st), out = lerp(0.12, 0.18 + 0.5 * push, st);
    const foot = 'foot' + n; goal.set(sg * wide, rest[foot].y + 0.1 * lift * st, fore + rest[foot].z);
    child(r, 'thigh' + n, 'hips'); pole.set(sg * (0.22 + out * 0.5), 0.1 + 0.9 * sit, 1);
    reach(r, 'thigh' + n, 'shin' + n, foot, goal, pole, FRONT);
    euler(rot[foot], lift * 0.45 * st, sg * out, -lean * 0.5 + sg * -0.22 * push * st);
  }

  if (S.arms && (S.arms.k ?? 1) >= 1) { // an official: no stick. arms: where the wrists are, in his own space
    r.miss = 0; for (const n of ['L', 'R']) { const sg = n === 'L' ? 1 : -1, p = S.arms[n]; child(r, 'clav' + n, 'spine3'); rot['clav' + n].copy(rot.spine3); child(r, 'arm' + n, 'clav' + n); wrist.set(p.x, p.y, p.z); reach(r, 'arm' + n, 'fore' + n, 'hand' + n, wrist, pole.set(sg * 0.7, -0.2, -0.7), BACK, 'elbow' + n); rot['hand' + n].copy(rot['fore' + n]); } return;
  }
  /* stick: heel of the blade on the ice, hands somewhere up the shaft */
  const B = S.blade, K = r.stick; T1.set(sx(Math.cos(B.th)), 0, Math.sin(B.th)); // toe direction
  K.toe.copy(T1); K.loft = B.loft * s; K.heel.set(sx(B.a), 0.012 + B.y, B.b).addScaledVector(T1, -BLADE);
  const over = sm(-B.a / 0.4), high = clamp(B.y / 0.9, 0, 1);
  T2.set(sx(lerp(HOLD.x, HOLD.backX, over) - HOLD.highX * high), pos.spine2.y + HOLD.y + HOLD.highY * high, HOLD.z + HOLD.highZ * high + HOLD.ahead * sm(clamp(1.2 - K.heel.length(), 0, 1))); // blade close to the feet: hands go ahead of it
  const low = s > 0 ? 'R' : 'L', top = s > 0 ? 'L' : 'R'; r.clip = 0;
  for (let i = 0; i < 4; i++) { // hands stay in front of the chest
    shaft.copy(T2).sub(K.heel).normalize(); K.top.copy(K.heel).addScaledVector(shaft, HOLD.stick);
    r.clip = clearChest(r, a.copy(K.top).addScaledVector(shaft, -0.07));
    T2.addScaledVector(b.copy(FRONT).applyQuaternion(rot.spine2), r.clip * 0.45);
    r.sunk = clearThigh(r, top, a.copy(K.top).addScaledVector(shaft, -0.05)); T2.y += r.sunk * HOLD.lift; T2.z += r.sunk * HOLD.fwd; // and above the thigh
  }

  r.now.aim.copy(r.was.aim).lerp(T2, ease); shaft.copy(r.now.aim).sub(K.heel).normalize(); K.top.copy(K.heel).addScaledVector(shaft, HOLD.stick);

  r.miss = 0;
  for (const [n, want, lo, hi] of [[top, 0.05, 0.045, 0.09], [low, HOLD.grip, 0.36, HOLD.widest]]) {
    const sg = n === 'L' ? 1 : -1;
    child(r, 'clav' + n, 'spine3'); rot['clav' + n].copy(rot.spine3); child(r, 'arm' + n, 'clav' + n);
    // the hand slides a little along the shaft towards where the arm reaches best
    // and never further than the arm is long
    c.copy(K.top).sub(pos['arm' + n]); const near = c.dot(shaft), slack = Math.sqrt(Math.max(0, HOLD.arm ** 2 - c.lengthSq() + near * near));
    const along = r.now[n] = lerp(r.was[n], clamp(clamp(clamp(lerp(want, near, n === top ? 0.6 : HOLD.slide), lo, hi), near - slack, near + slack), n === top ? lo : 0.24, hi), ease);
    c.copy(K.top).addScaledVector(shaft, -along);
    // the fist closes square on the shaft, thumb side towards the blade, and turns
    // around it until the back of the hand runs on from the forearm
    const tilt = T3.set(sg * Math.cos(GRIP.tilt), 0, -Math.sin(GRIP.tilt)), thumb = T4.set(sg * Math.sin(GRIP.tilt), 0, Math.cos(GRIP.tilt));
    b.copy(c).sub(pos['arm' + n]).normalize().addScaledVector(FRONT, 0.35); T1.copy(shaft).negate();
    // top hand: over the end of the stick, fingers down, back of the glove to the front; low hand: under it, palm up
    n === top ? T5.crossVectors(FRONT, T1).multiplyScalar(sg * HOLD.front).addScaledVector(UP, -HOLD.over) : T5.crossVectors(UP, T1).multiplyScalar(-sg * HOLD.under);
    n === top ? pole.set(sg * HOLD.out, HOLD.up, HOLD.behind) : pole.set(sg * HOLD.lowOut, HOLD.lowUp, -0.55); let far = 0;
    for (let i = 0; i < 4; i++) {
      b.addScaledVector(shaft, -b.dot(shaft)).normalize(); if (i === 3) { r.now['fist' + n].copy(r.was['fist' + n]).lerp(b, ease); b.copy(r.now['fist' + n]).addScaledVector(shaft, -b.dot(shaft)).normalize(); } turn(rot['hand' + n], tilt, thumb, b, T1);
      wrist.copy(c).sub(T2.set(sg * GRIP.x, GRIP.y, 0).applyQuaternion(rot['hand' + n]));
      far = reach(r, 'arm' + n, 'fore' + n, 'hand' + n, wrist, pole, BACK, 'elbow' + n);
      f.copy(pos['hand' + n]).sub(pos['fore' + n]).normalize(); r.wrist[n] = Math.acos(clamp(-f.dot(shaft), -1, 1)); // angle between forearm and shaft
      if (i < 3) b.multiplyScalar(0.4).addScaledVector(f, 0.6).addScaledVector(T5, 0.6);
    }
    if (far > r.miss) { r.miss = far; r.pull.copy(wrist).sub(pos['arm' + n]).setLength(far); }
  }
  if (S.arms) for (const n of ['L', 'R']) { const sg = n === 'L' ? 1 : -1, p = S.arms[n]; wrist.copy(pos['hand' + n]).lerp(T1.set(p.x, p.y, p.z), S.arms.k); FQ.copy(rot['hand' + n]); reach(r, 'arm' + n, 'fore' + n, 'hand' + n, wrist, pole.set(sg * 0.7, -0.2, -0.7), BACK, 'elbow' + n); rot['hand' + n].copy(FQ).slerp(rot['fore' + n], S.arms.k); } // he lets go of his stick: on the way from it to where his arms are then
  if (S.fist) { // the lower hand lets go of the stick and is held out to somebody (match.js, FIST). k: how far, 0 to 1
    const { k, x, y, z } = S.fist, n = low, sg = n === 'L' ? 1 : -1; wrist.copy(pos['hand' + n]).lerp(T1.set(x, y, z), k); FQ.copy(rot['hand' + n]); reach(r, 'arm' + n, 'fore' + n, 'hand' + n, wrist, pole.set(sg * 0.7, -0.5, -0.5), BACK, 'elbow' + n); rot['hand' + n].copy(FQ).slerp(rot['fore' + n], k);
  }
}
