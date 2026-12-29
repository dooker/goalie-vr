// The goalie's own body: chest, belly, arms and thighs, in the pads a goalie wears over them. The headset only knows
// the head and the hands; the rest is worked out from them. No 3D library here. Metres; the goalie looks to -z.
import { PAD, add, cross, dot, unit, quatOf, turn, dropAmount, bodyShapes } from './logic.js';

export const TORSO = { w: 0.27, d: 0.15, back: 0.14, neck: 0.235, long: 0.52 }, ARM = { upper: 0.3, fore: 0.27, r: 0.08, wrist: 0.062 }, THIGH = 0.095;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), UP = { x: 0, y: 1, z: 0 };

// How far the hips and the pads go to the side with the hands, metres. Both hands out to one side: the whole body goes along.
// One hand reaching for a puck: half of it. Small movements of a goalie who stands ready do nothing.
export const SHIFT = { free: 0.05, most: 0.4, neck: 0.3 };
export function shiftTo(head, hands) {
  const mid = (hands[0].x + hands[1].x) / 2 - head.x, over = Math.max(0, Math.abs(mid) - SHIFT.free); return Math.sign(mid) * SHIFT.most * Math.tanh(over / SHIFT.most);
}
// The chest turns to where the hands are, not to where the head looks: a goalie looks over the shoulder too.
export function facing(head, hands) {
  const x = (hands[0].x + hands[1].x) / 2 - head.x, z = (hands[0].z + hands[1].z) / 2 - head.z;
  return clamp(Math.atan2(x, Math.max(0.25, -z)), -0.5, 0.5);
}
// Upper arm and forearm from the shoulder to the wrist. The elbow points out, down and a little back, and to where the hand
// says the forearm is (to.arm: from the wrist up the arm), so it runs straight into the cuff like a real one.
function arm(from, to, out, back, k) {
  const d = add(to, from, -1), l = Math.max(1e-4, Math.hypot(d.x, d.y, d.z)), dir = unit(d), long = Math.max(1, l / ((ARM.upper + ARM.fore) * k * 0.995)), a = ARM.upper * k * long, b = ARM.fore * k * long;
  const along = clamp((l * l + a * a - b * b) / (2 * l), -a, a), high = Math.sqrt(Math.max(0, a * a - along * along));
  const flat = v => add(v, dir, -dot(v, dir)); let pole = unit(flat(add(add({ x: 0, y: -0.6, z: 0 }, out, 0.5), back, 0.6)));
  if (to.arm) { const p = flat(to.arm), l = Math.hypot(p.x, p.y, p.z); pole = unit(add(pole, p, 2.2 * l)); } // the more the hand is bent to the side, the more it decides
  return add(add(from, dir, along), pole, high);
}
// head: the eyes, standY: how high they are when standing, close: 0..1 the go-down button, wrists: [left, right] or null, yaw: facing(),
// shift: shiftTo(). The head is where the headset says; the chest leans between it and the hips.
export function goalieBody(head, standY, close = 0, wrists = null, yaw = 0, shift = 0) {
  const drop = Math.max(dropAmount(head.y, standY), close), k = clamp(standY / 1.62, 0.7, 1.15), [mask] = bodyShapes(head, standY, close), pads = bodyShapes({ ...head, x: head.x + shift }, standY, close).slice(1);
  const right = { x: Math.cos(yaw), y: 0, z: Math.sin(yaw) }, back = { x: -Math.sin(yaw), y: 0, z: Math.cos(yaw) };
  const neck = add(add({ ...head, x: head.x + shift * SHIFT.neck }, UP, -TORSO.neck * k), back, TORSO.back), hipY = Math.min(neck.y - 0.2, 0.86 - 0.2 * drop - 0.34 * close), rise = neck.y - hipY;
  const hips = add({ ...neck, x: neck.x + shift * (1 - SHIFT.neck), y: hipY }, back, Math.min(0.38, Math.sqrt(Math.max(0, (TORSO.long * k) ** 2 - rise * rise)))); // crouching: the seat goes back
  const up = unit(add(neck, hips, -1)), across = unit(add(right, up, -dot(right, up))), q = quatOf(across, up, cross(across, up)), long = Math.hypot(neck.x - hips.x, rise, neck.z - hips.z), chest = Math.min(0.36 * k, long * 0.7), low = long - chest + 0.08;
  const shapes = [
    mask, ...pads,
    { name: 'body', c: add(neck, up, -chest / 2), h: { x: TORSO.w * k * 0.86, y: chest / 2, z: TORSO.d }, q },
    { name: 'body', c: add(hips, up, low / 2 - 0.08), h: { x: TORSO.w * k * 0.8, y: low / 2, z: TORSO.d * 0.95 }, q },
  ], limbs = [];
  const limb = (name, a, b, r) => { const half = add({ x: 0, y: 0, z: 0 }, add(b, a, -1), 0.5); shapes.push({ name, c: add(a, half), v: half, r }); return { a, b, r }; };
  for (const i of [0, 1]) {
    const side = i ? 1 : -1, out = add({ x: 0, y: 0, z: 0 }, right, side), pad = pads[i], knee = add(add(pad.c, turn({ x: 0, y: PAD.h / 2 - 0.07, z: 0 }, pad.q)), { x: 0, y: 0, z: PAD.d / 2 + 0.05 });
    limbs.push(limb('body', add(hips, out, 0.11 * k), knee, THIGH));
    if (!wrists?.[i]) continue;
    const shoulder = add(add(neck, across, side * 0.21 * k), up, -0.07 * k), elbow = arm(shoulder, wrists[i], out, back, k);
    limbs.push(limb('arm', shoulder, elbow, ARM.r), limb('arm', elbow, wrists[i], ARM.wrist));
  }
  return { shapes, limbs, neck, hips, q, long, k };
}
