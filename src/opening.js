// The show before a game, on the beat of anthem.js: out through the tunnel behind your team, a dark arena with a picture on the ice, your men one
// by one, both teams, and the lights. Pure: where everybody and everything is at a moment t (seconds). intro.js draws it.
// The tunnel is a place of its own, far from the rink: its floor is y = 0, it runs from z = 0 to -TUNNEL.long, and the white light at its end hides the cut.
import { BEAT, BAR } from './anthem.js';
import { GOAL_Z } from './logic.js';
import { MID, BENCH } from './match.js';
import { CARRY, build, clamp, smooth } from './play.js';
export const AT = { tunnel: 0, arena: 8, meet: 13, both: 19, lights: 22, end: 24 }; // bars
export const SHORT = AT.both, END = AT.end * BAR, bars = t => t / BAR; // the short show begins with both teams on the ice
export const TUNNEL = { long: 26, wide: 3.6, high: 2.9, z: 160 };
const lerp = (a, b, k) => a + (b - a) * k, part = (t, a, b) => clamp((t - a) / (b - a), 0, 1), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export const LINE = { us: GOAL_Z - 17.5, them: 2 * MID - (GOAL_Z - 17.5) };
// Your five in the order they are called: the defenders, the wings, the center. slot: as in match.js; x: where he stops.
export const CALLED = [[4, -6], [3, -3], [2, 3], [1, 6], [0, 0]].map(([slot, x]) => ({ slot, x })), JOB = ['Center', 'Left wing', 'Right wing', 'Defense', 'Defense'], YOU = AT.meet + CALLED.length; // the bar in which you are called
const GATE = 13.3, WALK = 1.35;
const stand = (x, z, yaw, { hands, ...k } = {}) => build(1, { x, z }, { yaw, lean: 0, pitch: 0, stride: 0, phase: 0, ...k }, { ...CARRY, cr: 0.12, ...hands });
// In from the bench along his line, a turn and a stop. t0: when he stands.
function comeIn(t, t0, x, z, face) {
  const d = GATE - x, T = d / 5.6, u = clamp((t - t0) / T + 1, 0, 1), s = 1 - (1 - u) ** 1.6, v = u < 1 ? 1.6 * (1 - u) ** 0.6 * d / T : 0, turn = smooth((u - 0.55) / 0.45), side = face > 1 ? -1 : 1;
  const o = stand(GATE - d * s, z, -Math.PI / 2 + (face > 1 ? -Math.PI / 2 : Math.PI / 2) * turn, { stride: 0.8 * smooth(v / 5) * (1 - turn), phase: T * u * 1.5 + x, lean: side * 0.22 * Math.sin(Math.PI * turn) }); o.tall = 0.85 * smooth((t - t0 + 0.5) / 0.8); o.on = u > 0; o.look = { x: o.x * 0.3, y: 1.4, z: MID }; return o;
}
// Your men. Which of them is where in the list: his slot. on: false when he is not to be seen.
export function ours(t) {
  if (bars(t) < AT.arena) return CALLED.map((c, i) => { // two by two through the tunnel; the last bars they run out into the light
    const row = Math.floor(i / 2), go = Math.max(0, t - (4.9 + row * 0.75) * BAR), run = 1.4 * go ** 1.7, z = -3.3 - (2 - row) * 1.75 - (i % 2) * 0.35 - WALK * t - run, v = WALK + 1.4 * 1.7 * go ** 0.7, fast = smooth((v - 1.6) / 3);
    const o = stand((i === 4 ? 0 : i % 2 ? 0.62 : -0.62) + 0.04 * Math.sin(t * 2.2 + i), z, Math.PI + 0.05 * Math.sin(t * 1.3 + i * 2), { stride: 0.2 + 0.55 * fast, phase: 0.85 * t + i * 0.37 + 0.35 * go, pitch: 0.12 * fast }); o.tall = 0.9 - 0.75 * fast; o.on = z > -TUNNEL.long - 6; o.slot = c.slot; o.look = { x: 0, y: 1.5, z: z - 12 }; return o;
  }).sort((a, b) => a.slot - b.slot);
  const b = bars(t), round = smooth((b - YOU) / 0.5) * (1 - smooth((b - AT.both - 0.25) / 0.5)); // when you are called they turn round to you, and tap the ice
  return CALLED.map((c, i) => {
    const o = comeIn(t, (AT.meet + i) * BAR + 0.9, c.x, LINE.us, Math.PI); if (round > 0) { const o2 = stand(o.x, o.z, o.yaw - (o.x > 0 ? -1 : 1) * Math.PI * round, { hands: { y: 0.16 * round * Math.max(0, Math.sin(t / BEAT * Math.PI * 2)) } }); Object.assign(o, o2, { tall: o.tall, on: o.on }); o.look = { x: 0, y: 1.4, z: lerp(MID, GOAL_Z, round) }; } o.slot = c.slot; return o;
  }).sort((a, b) => a.slot - b.slot);
}
export const THEIRS = [-6, -3, 0, 3, 6], theirs = t => THEIRS.map((x, i) => comeIn(t, (AT.arena + 3.1 + i * 0.36) * BAR, x, LINE.them, 0)); // by slot; the sixth man stays on the bench
export const officials = t => [[1.1, 0.35], [-0.4, 0], [-1.9, 0.35]].map(([x, z], i) => ({ i, x, z: MID + z, vx: 0, vz: 0, yaw: 0, lean: 0, pitch: 0, stride: 0, phase: 0, arm: 0, drop: 0 }));
/* ---------- where it is seen from ---------- */
// On a flat screen a camera on a crane; the last picture is exactly where the game begins. eye and to: [x, y, z].
const FLY = [[8, [11, 1.1, -3], [0, 2, -25]], [9.6, [9, 5.2, 1.5], [0, 0.5, -20]], [11.4, [1, 8.2, 2.5], [0, 0, -17]], [13, [-8, 7, -5], [0, 0.6, -24]]], WIDE = [[19, [-11, 2.2, -23], [2, 0.8, -26]], [20.6, [-8, 5.5, -9], [0, 0, -25]], [22, [0, 8.5, 3], [0, 0, -23]], [23.3, [0, 1.6, 0], [0, 1.6, -20]], [24, [0, 1.6, 0], [0, 1.6, -20]]];
function along(list, b) { let i = 0; while (i < list.length - 2 && b >= list[i + 1][0]) i++; const [a, e, l] = list[i], [c, f, m] = list[i + 1], k = smooth((b - a) / (c - a)); return { eye: mix(e, f, k), to: mix(l, m, k) }; }
export function crane(t) {
  const b = bars(t); if (b < AT.arena) { const z = TUNNEL.z - 0.8 - WALK * t; return { eye: [0.1 * Math.sin(t * 0.9), 1.52 + 0.025 * Math.sin(t * 5.3), z], to: [0.25 * Math.sin(t * 0.5), 1.3, z - 9] }; }
  if (b < AT.meet) return along(FLY, b); if (b >= AT.both) return along(WIDE, b);
  const i = Math.floor(b) - AT.meet, k = b % 1; if (i >= CALLED.length) return { eye: [1.6 - 1.6 * k, 1.5 - 0.3 * k, lerp(-8, -5, smooth(k))], to: [0, 0.75, GOAL_Z] }; // and you: an empty net in the light
  const { x } = CALLED[i], s = i % 2 ? -1 : 1; return { eye: [x + s * 1.5, 1.05 + 0.3 * k, LINE.us - 4.6 + 1.1 * k], to: [x + 0.5 * (1 - smooth(k * 2)), 1.2, LINE.us] };
}
// In the headset the head is your own: only the floor under it moves, slowly, straight ahead and at one speed, or not at all. First you walk, then you
// stand in your goal, on the ice like everybody else, to the end.
export const floor = t => (bars(t) < AT.arena ? [0, 0, TUNNEL.z - 0.8 - WALK * t] : [0, 0, 0]);
// White or black in front of the eyes: [how much, how light].
export function veil(t) {
  const b = bars(t), dip = (at, before, after) => (b < at ? smooth((b - at + before) / before) : 1 - smooth((b - at) / after)), start = 1 - smooth(t / 1.4); if (start > 0 && b < 1) return [start, 0]; if (Math.abs(b - AT.arena) < 1) return [dip(AT.arena, 0.55, 0.5), 1]; return [0, 0];
}
// The scoreboard waits under the roof, out of the light, and comes down when the lamps go on.
export const lift = t => 5.6 * (1 - smooth((bars(t) - AT.lights) / 1.6));
/* ---------- light ---------- */
export const beatOf = t => { const k = t / BEAT % 1; return Math.exp(-k * 5); };
// How bright the hall is (0..1): the lamps come on in four blows, with the music. And how bright the players are.
export function glow(t) { const b = bars(t), up = (at, k) => k * smooth((b - at) * 14); return b < AT.lights ? 0.05 + 0.02 * beatOf(t) : 0.05 + up(AT.lights, 0.2) + up(AT.lights + 0.375, 0.2) + up(AT.lights + 0.75, 0.2) + up(AT.lights + 1, 0.35); }
export const shine = t => (bars(t) < AT.arena ? 0.62 : Math.max(0.34, glow(t)));
// Eight lamps under the roof that move. tone: 0 their colour, 1 yours, 2 white. r: the size of the light on the ice.
export const HUNG = Array.from({ length: 8 }, (_, i) => [(i % 2 ? 1 : -1) * (i < 4 ? 9 : 5), 13.5, -4 - Math.floor(i / 2) * 11]);
export function beams(t) {
  const b = bars(t), off = 1 - smooth((b - AT.lights) / 0.5), i0 = Math.floor(b) - AT.meet, men = i0 >= 0 && b < AT.both, on = smooth((b - AT.arena) * 2) * off;
  return HUNG.map((from, i) => {
    const w = t * (0.55 + 0.07 * i) + i * 2.1, free = { x: 9.5 * Math.sin(w), z: MID + 6 + 17 * Math.cos(w * 0.73 + i) }; let at = free, r = 1.7, tone = i % 2, k = on * (0.55 + 0.45 * beatOf(t));
    if (men && (i === 2 || i === 3)) { const c = CALLED[i0], o = c ? ours(t).find(m => m.slot === c.slot) : { x: 0, z: GOAL_Z - 0.6 }; at = { x: o.x, z: o.z }; r = 1.5; tone = 2; k = on * 0.6; } else if (b >= AT.both) { at = i < 4 ? { x: -6 + i * 4, z: LINE.us } : { x: -6 + (i - 4) * 4, z: LINE.them }; const m = smooth((b - AT.both) * 1.5); at = { x: lerp(free.x, at.x, m), z: lerp(free.z, at.z, m) }; r = 2.6; tone = i < 4 ? 1 : 0; k = on * 0.9; } else if (men) k *= 0.6;
    return { from, at, r, tone, k };
  });
}
/* ---------- the picture on the ice ---------- */
// cell: which picture; x, z: its middle, w, h: its size in metres; k: how bright; look: what moves around it (0 rays, 1 arrows, 2 two halves).
// low: seen from the goal it lies almost flat, so there it is drawn longer and closer.
export function picture(t, low = false) {
  const p = drawn(t), h = p.h * 1.2; return low ? { ...p, z: -2.6 - h / 2, w: p.w * 0.9, h } : p;
}
function drawn(t) {
  const b = bars(t), show = (a, c, o) => ({ x: 0, z: -13, w: 11, h: 15, look: 0, ...o, k: smooth((b - a) * 5) * (1 - smooth((b - c + 0.2) * 5)) }), pop = a => 1 + 0.35 * Math.exp(-Math.max(0, b - a) * 9);
  if (b < 10) return show(8.1, 10, { cell: 'logo', w: 13 * smooth((b - 7.8) / 0.9), h: 17 * smooth((b - 7.8) / 0.9) }); if (b < 11.5) return show(10, 11.5, { cell: 'us', w: 15 * pop(10), h: 15 * pop(10), look: 1 }); if (b < AT.meet) return show(11.5, 13, { cell: 'them', w: 15 * pop(11.5), h: 15 * pop(11.5), look: 1 });
  if (b < AT.both) { const i = Math.floor(b) - AT.meet; return show(AT.meet + i, AT.meet + i + 1, { cell: i < CALLED.length ? 'n' + i : 'you', w: 10 * pop(AT.meet + i), h: 14 * pop(AT.meet + i), z: -8.5 }); }
  return show(AT.both, AT.lights + 0.4, { cell: 'vs', w: 17 * pop(AT.both), h: 21 * pop(AT.both), z: -20, look: 2 });
}
// Fountains of sparks: when, and where from.
export const SPARKS = [8, 13, 14, 15, 16, 17, 18, 19, 22, 23].map(b => ({ t: b * BAR, at: b >= 13 && b < 18 ? [[-10, LINE.us], [10, LINE.us]] : b === 18 ? [[-3.2, GOAL_Z], [3.2, GOAL_Z]] : [[-8, MID + 8], [8, MID + 8]] }));
// What the hall hears besides the music.
export const HEARD = [{ t: 8.05 * BAR, what: 'cheer', loud: 1.1 }, { t: 11.5 * BAR, what: 'groan', loud: 0.9 }, ...[13, 14, 15, 16, 17].map(b => ({ t: (b + 0.5) * BAR, what: 'cheer', loud: 0.45 })), { t: 18.4 * BAR, what: 'cheer', loud: 1.1 }, { t: 23 * BAR, what: 'goal', loud: 0.8 }, { t: 23.05 * BAR, what: 'cheer', loud: 1 }];
// What the scoreboard says. men: [number, slot] in the order they are called.
export function words(t, { us, them, what, men, away = false }) {
  const b = bars(t), i = Math.floor(b) - AT.meet; if (b < 10) return [us, away ? 'tonight away from home' : 'tonight at home']; if (b < 11.5) return [us, what]; if (b < AT.meet) return [them, 'the other team']; if (b < AT.both) return i < men.length ? ['#' + men[i][0], JOB[men[i][1]]] : ['And in goal', 'you']; return b < AT.lights ? [`${us} – ${them}`, what] : ['Game on!', `${us} – ${them}`];
}
