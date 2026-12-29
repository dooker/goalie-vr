// Pure game rules: no 3D library here, so it can be tested with `npm test`.
// Metres. The goalie stands at x=0, z=0 looking towards -z. Left is -x.
export const GOAL_Z = 0.9, NET_W = 1.83, NET_H = 1.22, PUCK_R = 0.045, G = 9.81;

// zones: which corners the drill shoots at. kind 'break': dekes in close. calm: no dekes.
export const DRILLS = [
  { id: 'warmup', name: 'Warm-up', note: 'Skate in and shoot, no dekes', zones: ['GH', 'BH', 'GL', 'BL'], calm: true },
  { id: 'glove', name: 'Glove side', note: 'High and low to the glove', zones: ['GH', 'GH', 'GL'] },
  { id: 'blocker', name: 'Blocker side', note: 'High and low to the blocker', zones: ['BH', 'BH', 'BL'] },
  { id: 'low', name: 'Butterfly', note: 'Low shots and five-hole', zones: ['GL', 'BL', '5H'] },
  { id: 'break', name: 'Breakaway', note: 'One on one, dekes in close', zones: ['GH', 'BH', 'GL', 'BL', '5H'], kind: 'break' },
  { id: 'mixed', name: 'Mixed', note: 'Anything goes', zones: ['GH', 'BH', 'GL', 'BL', '5H'] },
];
export const ZONE_NAMES = { GH: 'glove high', BH: 'blocker high', GL: 'glove low', BL: 'blocker low', '5H': 'five-hole' };
export const SHOTS = { min: 5, max: 100, step: 5, usual: 10 }, MIN_SPEED = 40, MAX_SPEED = 140; // shots per round
export const clampShots = n => Math.min(SHOTS.max, Math.max(SHOTS.min, Math.round((Number(n) || SHOTS.usual) / SHOTS.step) * SHOTS.step));
// The best result is kept for each drill, level and round length (10 shots: the key of older versions).
export const bestKey = s => s.drill + s.level + (s.shots === SHOTS.usual ? '' : 'x' + s.shots);

export function pickTarget(zone, gloveLeft, rnd = Math.random) {
  const gloveSign = gloveLeft ? -1 : 1, side = zone[0] === 'G' ? gloveSign : zone[0] === 'B' ? -gloveSign : 0;
  const x = side ? side * (0.45 + rnd() * 0.35) : (rnd() - 0.5) * 0.12;
  return { x, y: zone[1] === 'H' && side ? 0.72 + rnd() * 0.38 : PUCK_R, z: GOAL_Z };
}

// Start velocity so the puck passes exactly through the target.
export function launch(from, to, kmh) {
  const dx = to.x - from.x, dz = to.z - from.z, time = Math.hypot(dx, dz) / (kmh / 3.6);
  const slide = to.y <= PUCK_R + 1e-6;
  return { time, slide, v: { x: dx / time, y: slide ? 0 : (to.y - from.y + 0.5 * G * time * time) / time, z: dz / time } };
}

export function puckAt(shot, t) {
  const { from: f, v } = shot;
  return { x: f.x + v.x * t, y: shot.slide ? f.y : f.y + v.y * t - 0.5 * G * t * t, z: f.z + v.z * t };
}

// Rotate vector by the inverse of quaternion q.
function unrotate(p, q) {
  const x = -q.x, y = -q.y, z = -q.z, w = q.w;
  const tx = 2 * (y * p.z - z * p.y), ty = 2 * (z * p.x - x * p.z), tz = 2 * (x * p.y - y * p.x);
  return { x: p.x + w * tx + y * tz - z * ty, y: p.y + w * ty + z * tx - x * tz, z: p.z + w * tz + x * ty - y * tx };
}

export function touches(p, s) {
  let d = { x: p.x - s.c.x, y: p.y - s.c.y, z: p.z - s.c.z };
  if (s.r) return d.x * d.x + d.y * d.y + d.z * d.z <= (s.r + PUCK_R) ** 2;
  if (s.q) d = unrotate(d, s.q);
  return Math.abs(d.x) <= s.h.x + PUCK_R && Math.abs(d.y) <= s.h.y + PUCK_R && Math.abs(d.z) <= s.h.z + PUCK_R;
}

const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });

// Checks the whole path between two frames in ~2 cm steps, so fast pucks
// cannot jump through the gear. `before` and `now` list the same shapes.
export function firstTouch(shot, t0, t1, before, now) {
  const a = puckAt(shot, t0), b = puckAt(shot, t1);
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.02));
  for (let i = 1; i <= n; i++) {
    const k = i / n, p = puckAt(shot, t0 + (t1 - t0) * k);
    if (p.z >= GOAL_Z) return null;
    for (let j = 0; j < now.length; j++) {
      const s = now[j], c = before && before[j] ? mix(before[j].c, s.c, k) : s.c;
      if (touches(p, { ...s, c })) return { part: s.name, point: p, t: t0 + (t1 - t0) * k };
    }
  }
  return null;
}

// Body and leg pads are guessed from the head, because Quest cannot see legs.
// drop: 0 standing, 1 full butterfly.
export function dropAmount(headY, standY) {
  return Math.min(1, Math.max(0, (0.88 - headY / standY) / 0.16));
}
export function bodyShapes(head, standY) {
  const d = dropAmount(head.y, standY), z = head.z + 0.05;
  const top = head.y - 0.2, bottom = Math.min(top - 0.1, 0.72 - 0.45 * d);
  const padX = 0.24 + 0.17 * d, padW = 0.13 + 0.28 * d, padH = 0.39 - 0.25 * d;
  return [
    { name: 'mask', c: { ...head }, r: 0.15 },
    { name: 'body', c: { x: head.x, y: (top + bottom) / 2, z }, h: { x: 0.25, y: (top - bottom) / 2, z: 0.14 } },
    { name: 'left pad', c: { x: head.x - padX, y: padH, z: z - 0.05 }, h: { x: padW, y: padH, z: 0.08 } },
    { name: 'right pad', c: { x: head.x + padX, y: padH, z: z - 0.05 }, h: { x: padW, y: padH, z: 0.08 } },
  ];
}
// The stick sits fixed in the blocker hand, so it moves, tilts and turns with the blocker. In the hand's grip
// space (x: back of the hand, -y: fingers, -z: thumb) it runs down past the fingers, in towards the thumb side
// and a little out towards the shooter; the blade points to the thumb side. Only the ice changes that: a stick
// pressed against it slides out along it, hand and length kept, and the blade settles flat.
export const STICK = { length: 0.95, dir: { x: 0.24, y: -0.82, z: -0.52 }, toe: { x: 0, y: 0, z: -1 }, ice: 0.05, blade: 0.15 };
const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k }), unit = (a, l = Math.hypot(a.x, a.y, a.z) || 1) => ({ x: a.x / l, y: a.y / l, z: a.z / l });
const turn = (p, q) => unrotate(p, { x: -q.x, y: -q.y, z: -q.z, w: q.w }), smooth = k => k * k * (3 - 2 * k);
// hand: where the fist is, q: how it is turned, side: 1 right hand, -1 left hand (mirrored)
export function stickPose(hand, q, side = 1) {
  let dir = turn(unit({ ...STICK.dir, x: STICK.dir.x * side }), q), toe = turn(STICK.toe, q);
  const below = STICK.ice - (hand.y + dir.y * STICK.length); // how far the blade would go through the ice
  if (below > 0) {
    const y = Math.min(1, Math.max(-1, (STICK.ice - hand.y) / STICK.length)), flat = Math.hypot(dir.x, dir.z);
    let h = add({ x: dir.x, y: 0, z: dir.z }, { x: toe.x, y: 0, z: toe.z }, Math.max(0, 0.2 - flat)); if (Math.hypot(h.x, h.z) < 1e-4) h = { x: 0, y: 0, z: -1 };
    h = unit(h); const k = Math.sqrt(1 - y * y); dir = { x: h.x * k, y, z: h.z * k };
    toe = { ...toe, y: toe.y * (1 - smooth(Math.min(1, below / 0.12))) };
  }
  const heel = add(hand, dir, STICK.length), low = (STICK.ice - heel.y) / (2 * STICK.blade); // the toe stays above the ice too
  toe = unit(toe); if (Math.hypot(toe.x, toe.z) < 1e-4) toe = unit({ x: 0, y: toe.y, z: -0.01 });
  if (toe.y < low) { const k = Math.sqrt(Math.max(0, 1 - low * low)) / Math.hypot(toe.x, toe.z); toe = { x: toe.x * k, y: low, z: toe.z * k }; }
  return { heel, dir, toe, blade: add(heel, toe, STICK.blade) };
}
