// Pure game rules: no 3D library here, so it can be tested with `npm test`.
// Metres. The goalie stands at x=0, z=0 looking towards -z. Left is -x.
export const GOAL_Z = 0.9, NET_W = 1.83, NET_H = 1.22, PUCK_R = 0.045, G = 9.81;

export const SHOOTERS = [
  { x: 0, z: -9 }, { x: -5, z: -8 }, { x: 5, z: -8 },
];

// zones: which corners the drill shoots at. shooters: indexes in SHOOTERS.
export const DRILLS = [
  { id: 'warmup', name: 'Warm-up', note: 'One shooter, all corners', zones: ['GH', 'BH', 'GL', 'BL'], shooters: [0] },
  { id: 'glove', name: 'Glove side', note: 'High and low to the glove', zones: ['GH', 'GH', 'GL'], shooters: [0, 1, 2] },
  { id: 'blocker', name: 'Blocker side', note: 'High and low to the blocker', zones: ['BH', 'BH', 'BL'], shooters: [0, 1, 2] },
  { id: 'low', name: 'Butterfly', note: 'Low shots and five-hole', zones: ['GL', 'BL', '5H'], shooters: [0, 1, 2] },
  { id: 'mixed', name: 'Mixed', note: 'Three shooters, anything goes', zones: ['GH', 'BH', 'GL', 'BL', '5H'], shooters: [0, 1, 2] },
];
export const ZONE_NAMES = { GH: 'glove high', BH: 'blocker high', GL: 'glove low', BL: 'blocker low', '5H': 'five-hole' };
export const SHOTS = 10, MIN_SPEED = 40, MAX_SPEED = 140;

export function makeShot(drill, kmh, gloveLeft, rnd = Math.random) {
  const pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))];
  const shooter = pick(drill.shooters), zone = pick(drill.zones);
  const gloveSign = gloveLeft ? -1 : 1;
  const side = zone[0] === 'G' ? gloveSign : zone[0] === 'B' ? -gloveSign : 0;
  const x = side ? side * (0.45 + rnd() * 0.35) : (rnd() - 0.5) * 0.12;
  const y = zone[1] === 'H' && zone !== '5H' ? 0.72 + rnd() * 0.38 : PUCK_R;
  const from = { x: SHOOTERS[shooter].x, y: PUCK_R, z: SHOOTERS[shooter].z + 0.7 };
  return { shooter, zone, from, target: { x, y, z: GOAL_Z }, ...launch(from, { x, y, z: GOAL_Z }, kmh) };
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
// Stick blade hangs under the blocker hand and rests on the ice.
export function stickBlade(head, hand) {
  return { x: head.x + (hand.x - head.x) * 0.35, y: Math.max(0.05, hand.y - 0.95), z: Math.min(head.z, hand.z) - 0.3 };
}
