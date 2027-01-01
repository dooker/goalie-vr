// Pure game rules: no 3D library here, so it can be tested with `npm test`.
// Metres. The goalie stands at x=0, z=0 looking towards -z. Left is -x.
export const GOAL_Z = 0.9, NET_W = 1.83, NET_H = 1.22, PUCK_R = 0.045, G = 9.81;
// The rink from above: 30 by 60 metres with round corners (r). The goalie guards the near end.
export const RINK = { x: 15, near: GOAL_Z + 4, far: GOAL_Z - 56, r: 8.5 };

// zones: which corners the drill shoots at. kind 'break': dekes in close. calm: no dekes. cast: who is on the ice (team.js).
// rebound: attackers shoot pucks the goalie leaves lying in front.
// Top center comes half as often as each corner: about one shot in ten.
const twice = list => [...list, ...list, 'TC'], WIDE = twice(['GH', 'BH', 'GL', 'BL']), ANY = twice(['GH', 'BH', 'GL', 'BL', '5H']);
// The folders of the menu, and the drills in them in this order.
export const FOLDERS = [
  { id: 'basics', name: 'Basics', note: 'One shooter and one skill at a time' },
  { id: 'alone', name: 'One shooter', note: 'He is alone: rushes, breakaways, and shots from everywhere' },
  { id: 'rush', name: 'Rushes', note: 'They skate in with two or three, and your defenders are not enough' },
  { id: 'zone', name: 'In your zone', note: 'They are set up in front of you: passes, screens and tips' },
  { id: 'sharp', name: 'Sharpen up', note: 'Eyes, hands and legs: work on what is weakest' },
];
// rapid: no rest between the shots, and goals are not shown again by themselves. turns: the corners change from shot to shot.
// late: how much shorter the shooter loads and shows the direction.
export const DRILLS = [
  { id: 'warmup', in: 'basics', name: 'Warm-up', note: 'Skate in and shoot, no dekes', zones: ['GH', 'BH', 'GL', 'BL'], calm: true },
  { id: 'glove', in: 'basics', name: 'Glove side', note: 'High and low to the glove', zones: ['GH', 'GH', 'GL'] },
  { id: 'blocker', in: 'basics', name: 'Blocker side', note: 'High and low to the blocker', zones: ['BH', 'BH', 'BL'] },
  { id: 'low', in: 'basics', name: 'Butterfly', note: 'Low shots and five-hole', zones: ['GL', 'BL', '5H'] },
  { id: 'top', in: 'basics', name: 'Top shelf', note: 'Everything goes high: stay up and use your hands', zones: ['GH', 'BH', 'GH', 'BH', 'TC'] },
  { id: 'updown', in: 'basics', name: 'Up and down', note: 'Low, then high, then low again: get back up at once', zones: ['GL', 'BL', '5H', 'GH', 'BH', 'TC'], turns: [['GL', 'BL', '5H'], ['GH', 'BH', 'GH', 'BH', 'TC']], cast: 'stand', rapid: true },
  { id: 'mixed', in: 'alone', name: 'Mixed', note: 'Anything goes', zones: ANY },
  { id: 'break', in: 'alone', name: 'Breakaway', note: 'One on one, dekes in close', zones: ANY, kind: 'break' },
  { id: 'stand', in: 'alone', name: 'Standing shot', note: 'No skating: five shooters, each from their own spot', zones: WIDE, cast: 'stand' },
  { id: 'angle', in: 'alone', name: 'Sharp angles', note: 'From the side, near the goal line: close the near post', zones: WIDE, cast: 'angle' },
  { id: 'slap', in: 'alone', name: 'Slap shots', note: 'From the blue line, a fifth harder than you set', zones: WIDE, cast: 'point' },
  { id: 'one', in: 'rush', name: '1 on 1', note: 'He has one of your defenders to get past', zones: ANY, cast: 'one' },
  { id: 'two', in: 'rush', name: '2 on 0', note: 'Two alone against you: passes across, then the shot', zones: ANY, cast: 'pair' },
  { id: 'power', in: 'rush', name: 'Power play', note: 'Your team lost the puck: 2 on 1 the other way', zones: ANY, cast: 'odd' },
  { id: 'over', in: 'rush', name: '3 on 1', note: 'Three of them and one defender: be ready to push across', zones: ANY, cast: 'over', rebound: true },
  { id: 'three', in: 'rush', name: '3 on 2', note: 'Three against two of your defenders: find the late man', zones: ANY, cast: 'three', rebound: true },
  { id: 'screen', in: 'zone', name: 'Screen', note: 'Long shots with a player in front blocking your view', zones: WIDE, cast: 'screen' },
  { id: 'tips', in: 'zone', name: 'Tips and rebounds', note: 'The player in front redirects shots and shoots loose pucks', zones: WIDE, cast: 'tips', rebound: true },
  { id: 'cross', in: 'zone', name: 'One-timers', note: 'A pass across and a shot at once: get there first', zones: ANY, cast: 'cross' },
  { id: 'behind', in: 'zone', name: 'Behind the net', note: 'Look over your shoulder: round the net, or a pass out front', zones: ANY, cast: 'behind', rebound: true },
  { id: 'kill', in: 'zone', name: 'Penalty kill', note: '5 on 4 against you: passes, one-timers and a screen', zones: WIDE, cast: 'kill' },
  { id: 'five', in: 'zone', name: '5 on 3', note: 'Two of yours in the box: more passes and more room', zones: WIDE, cast: 'five' },
  { id: 'weak', in: 'sharp', name: 'Weak spots', note: 'Most shots go where you let in goals', zones: ['GH', 'BH', 'GL', 'BL', '5H', 'TC'] }, // stats.js chooses the corners
  { id: 'hidden', in: 'sharp', name: 'Hidden puck', note: 'The puck vanishes on its way: read the blade', zones: ANY, calm: true }, // SEEN: for how much of its way it is seen
  { id: 'late', in: 'sharp', name: 'Quick release', note: 'The blade shows the corner later than usual: react', zones: ANY, calm: true, late: 0.6 },
  { id: 'rapid', in: 'sharp', name: 'Rapid fire', note: 'No rest: the next shot comes at once. Goals are not replayed', zones: ANY, cast: 'stand', rapid: true },
];
export const inFolder = id => DRILLS.filter(d => d.in === id);
export const ZONE_NAMES = { GH: 'glove high', BH: 'blocker high', GL: 'glove low', BL: 'blocker low', '5H': 'five-hole', TC: 'top center' };
export const SHOTS = { min: 5, max: 100, step: 5, usual: 10 }; // shots per round
export const clampShots = n => Math.min(SHOTS.max, Math.max(SHOTS.min, Math.round((Number(n) || SHOTS.usual) / SHOTS.step) * SHOTS.step));

export function pickTarget(zone, gloveLeft, rnd = Math.random) {
  if (zone === 'TC') return { x: (rnd() - 0.5) * 0.5, y: 0.95 + rnd() * 0.17, z: GOAL_Z }; // just under the bar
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
  const { from: f, v } = shot; if (shot.path) { const k = Math.min(shot.path.length - 1, Math.max(0, t / TICK)), i = Math.floor(k), a = shot.path[i], b = shot.path[Math.min(i + 1, shot.path.length - 1)]; return mix(a, b, k - i); }
  return { x: f.x + v.x * t, y: shot.slide ? f.y : f.y + v.y * t - 0.5 * G * t * t, z: f.z + v.z * t };
}

export const puckSpeed = (shot, t) => shot.path ? shot.path[Math.min(shot.path.length - 1, Math.max(0, Math.round(t / TICK)))].v : { ...shot.v, y: shot.slide ? 0 : shot.v.y - G * t };

// Rotate vector by the inverse of quaternion q.
export function unrotate(p, q) {
  const x = -q.x, y = -q.y, z = -q.z, w = q.w;
  const tx = 2 * (y * p.z - z * p.y), ty = 2 * (z * p.x - x * p.z), tz = 2 * (x * p.y - y * p.x);
  return { x: p.x + w * tx + y * tz - z * ty, y: p.y + w * ty + z * tx - x * tz, z: p.z + w * tz + x * ty - y * tx };
}

// from the middle of a ball to p; a limb is a ball drawn out from c - v to c + v
const offBall = (p, s) => { const d = add(p, s.c, -1); return s.v ? add(d, s.v, -Math.min(1, Math.max(-1, dot(d, s.v) / (dot(s.v, s.v) || 1)))) : d; };
export function touches(p, s) {
  let d = s.r ? offBall(p, s) : add(p, s.c, -1);
  if (s.r) return d.x * d.x + d.y * d.y + d.z * d.z <= (s.r + PUCK_R) ** 2;
  if (s.q) d = unrotate(d, s.q);
  return Math.abs(d.x) <= s.h.x + PUCK_R && Math.abs(d.y) <= s.h.y + PUCK_R && Math.abs(d.z) <= s.h.z + PUCK_R;
}

const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });

// Checks the whole path between two frames in ~2 cm steps, so fast pucks
// cannot jump through the gear. `before` and `now` list the same shapes. v: the puck's speed after the bounce.
export function firstTouch(shot, t0, t1, before, now) {
  const a = puckAt(shot, t0), b = puckAt(shot, t1);
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.02));
  for (let i = 1; i <= n; i++) {
    const k = i / n, p = puckAt(shot, t0 + (t1 - t0) * k);
    if (p.z >= GOAL_Z && !shot.path) return null;
    for (let j = 0; j < now.length; j++) {
      const s = now[j], c = before && before[j] ? mix(before[j].c, s.c, k) : s.c;
      const at = { ...s, c }; if (!touches(p, at)) continue;
      const t = t0 + (t1 - t0) * k; if (s.name === 'glove') return { part: 'glove', point: p, t };
      const v = bounce(puckSpeed(shot, t), normalAt(p, at), s.name, speedAt(p, before?.[j] && { ...before[j], c: add(c, add(before[j].c, s.c, -1)) }, at, t1 - t0));
      if (v) return { part: s.name, point: p, t, v };
    }
  }
  return null;
}

// The leg pads are guessed from the head, because Quest cannot see legs. The rest of the body: body.js.
// drop: 0 standing tall, 1 the widest stance. DOWN: how high the head is in a butterfly, as a share of standing.
export const DOWN = 0.7;
// The go-down button. Hold: down while it is pressed. Tap: one press down, the next one up.
// The press that started the round does not count: the button has to be let go once first.
export function goDownButton(b, pressed, tap) {
  const now = pressed && b.ready, fresh = now && !b.was; if (!pressed) b.ready = true;
  b.on = tap ? b.on !== fresh : now; b.was = now; return b.on;
}
// The catcher's trigger: closed while it is held, open again when it is let go. k: 0..1, how far it is closed; held: for how long.
// Only closing on the puck is a catch: just before it comes, or just after, while it drops out of the open pocket.
// An open catcher stops the puck dead and lets it fall; one that was shut before the puck came lets it bounce off.
export const SHUT = 0.25, LATE = 0.3, REACH = 0.2; // seconds before, seconds after, and how far the puck may be out by then (metres)
export const catcherName = g => (g.shut ? 'closed glove' : g.held > 0 ? 'glove' : 'open glove');
// Why it was no catch, for the scoreboard. held: how long the catcher had been shut when the puck came,
// after: how long after the puck it closed; null: it never did.
export const tooEarly = held => `Closed ${Math.max(0.01, held - SHUT).toFixed(2)} s too early`;
export const tooLate = after => (after == null ? 'The catcher stayed open' : after > LATE ? `Closed ${Math.max(0.01, after - LATE).toFixed(2)} s too late` : 'Closed in time, but the puck was out');
export function squeeze(g, pressed, dt) {
  g.held = pressed ? g.held + dt : 0; const d = Math.min(1, dt / 0.09); g.k = Math.min(1, Math.max(0, g.k + (pressed ? d : -d))); g.shut = g.held > SHUT; return g;
}
export function dropAmount(headY, standY) {
  return Math.min(1, Math.max(0, (0.96 - headY / standY) / 0.24));
}
// A leg pad keeps its size and only tilts: the knees stay in the middle, the skate slides out along the ice, and an
// open triangle grows under the pads. `tilt` is the angle from upright, `gap` the space between the knees.
export const PAD = { w: 0.28, h: 0.86, d: 0.16, stand: 6 * Math.PI / 180, wide: 45 * Math.PI / 180, gap: 0.22 };
// close: 0..1, the go-down button: the same pads lie flat on the ice with the knees together.
export function padPose(drop, close = 0) {
  const lean = PAD.stand + (PAD.wide - PAD.stand) * drop, tilt = lean + (Math.PI / 2 - lean) * close, s = Math.sin(tilt), c = Math.cos(tilt);
  return { tilt, x: PAD.gap / 2 * (1 - close) + (PAD.h * s + PAD.w * c) / 2, y: (PAD.h * c + PAD.w * s) / 2 };
}
export function bodyShapes(head, standY, close = 0) {
  const d = Math.max(dropAmount(head.y, standY), close), p = padPose(d, close);
  const pad = (name, side) => ({ name, c: { x: head.x + side * p.x, y: p.y, z: head.z }, h: { x: PAD.w / 2, y: PAD.h / 2, z: PAD.d / 2 }, q: { x: 0, y: 0, z: Math.sin(side * p.tilt / 2), w: Math.cos(p.tilt / 2) } });
  return [
    { name: 'mask', c: { ...head }, r: 0.15 },
    pad('left pad', -1), pad('right pad', 1),
  ];
}
/* ---------- the stick ---------- */
// Sizes of a senior goalie stick: paddle 26 in (66 cm) by 3.5 in, blade 15.5 in along the ice, lie 14.
// Lie 5 is 135 degrees between shaft and blade and each step takes 2 off, so lie 14 is 63 degrees to the ice.
const LIE = 63 * Math.PI / 180, PADDLE_W = 0.089;
export const STICK = { lie: LIE, paddle: 0.66, width: PADDLE_W, thick: 0.025, blade: 0.39, high: 0.089, thin: 0.014, curve: 0.1, above: 0.6, grip: 0.7 };
// Flat drawing of the stick: x along the blade from the heel, y up. `mid`: where the shaft's middle line starts;
// `fist`: where the blocker hand holds it, just above the paddle.
const mid = { x: Math.sin(LIE) * PADDLE_W / 2, y: Math.cos(LIE) * PADDLE_W / 2 };
export const onShaft = (l, w = 0) => ({ x: mid.x - Math.cos(LIE) * l + Math.sin(LIE) * w, y: mid.y + Math.sin(LIE) * l + Math.cos(LIE) * w });
const fist = onShaft(STICK.grip), ICE = 0.004;
export const add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
export const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const unit = (a, l = Math.hypot(a.x, a.y, a.z) || 1) => ({ x: a.x / l, y: a.y / l, z: a.z / l });
export const turn = (p, q) => unrotate(p, { x: -q.x, y: -q.y, z: -q.z, w: q.w }), clamp1 = v => Math.min(1, Math.max(-1, v));
const swing = (v, a, t) => add(add({ x: v.x * Math.cos(t), y: v.y * Math.cos(t), z: v.z * Math.cos(t) }, cross(a, v), Math.sin(t)), a, dot(a, v) * (1 - Math.cos(t))); // v turned by t about a
export function quatOf(x, y, z) { // from three axes
  const t = x.x + y.y + z.z; let q;
  if (t > 0) { const s = 2 * Math.sqrt(1 + t); q = { w: s / 4, x: (y.z - z.y) / s, y: (z.x - x.z) / s, z: (x.y - y.x) / s }; }
  else if (x.x > y.y && x.x > z.z) { const s = 2 * Math.sqrt(1 + x.x - y.y - z.z); q = { w: (y.z - z.y) / s, x: s / 4, y: (y.x + x.y) / s, z: (z.x + x.z) / s }; }
  else if (y.y > z.z) { const s = 2 * Math.sqrt(1 + y.y - x.x - z.z); q = { w: (z.x - x.z) / s, x: (y.x + x.y) / s, y: s / 4, z: (z.y + y.z) / s }; }
  else { const s = 2 * Math.sqrt(1 + z.z - x.x - y.y); q = { w: (x.y - y.x) / s, x: (z.x + x.z) / s, y: (z.y + y.z) / s, z: s / 4 }; }
  return q;
}
// The stick sits fixed in the blocker hand, so it moves, tilts and turns with the blocker. In the hand's grip space
// (x: back of the hand, -y: fingers, -z: thumb) the blade points to the thumb side and the stick leans a little out
// towards the shooter. It is one stiff piece: when the ice is in the way the whole stick turns about the fist. First
// it slides out with the blade flat, and if that is not enough it rises onto the heel or the toe.
// hand: where the fist is, q: how it is turned, side: 1 right hand, -1 left hand (mirrored)
export function stickPose(hand, q, side = 1) {
  let toe = turn({ x: 0, y: 0, z: -1 }, q), up = turn(unit({ x: -0.28 * side, y: 0.96, z: 0 }), q);
  const from = (x, y) => add(add({ x: 0, y: 0, z: 0 }, toe, x - fist.x), up, y - fist.y), floor = ICE - hand.y;
  const rotate = (a, t) => { toe = swing(toe, a, t); up = swing(up, a, t); };
  const w = from(0, 0), flat = Math.hypot(toe.x, toe.z);
  if (w.y < floor && flat > 0.5) {
    const a = unit({ x: toe.x, y: 0, z: toe.z }), f = cross({ x: 0, y: 1, z: 0 }, a), out = dot(w, f), r = Math.hypot(out, w.y);
    const y = r * clamp1(floor / r), to = Math.atan2(y, (out < 0 ? -1 : 1) * Math.sqrt(r * r - y * y)); let t = to - Math.atan2(w.y, out);
    t = Math.atan2(Math.sin(t), Math.cos(t)); const k = Math.min(1, (flat - 0.5) / 0.4); rotate(a, t * k * k * (3 - 2 * k));
  }
  for (let i = 0; i < 6; i++) {
    const p = [from(0, 0), from(STICK.blade, 0)].sort((m, n) => m.y - n.y)[0]; if (p.y >= floor - 1e-5) break;
    const l = Math.hypot(p.x, p.y, p.z), a = Math.hypot(p.x, p.z) < 1e-4 ? { x: 1, y: 0, z: 0 } : unit(cross(p, { x: 0, y: 1, z: 0 })); rotate(a, Math.asin(clamp1(floor / l)) - Math.asin(clamp1(p.y / l)));
  }
  toe = unit(toe); up = unit(add(up, toe, -dot(up, toe))); const face = cross(toe, up), lift = Math.max(0, floor - Math.min(from(0, 0).y, from(STICK.blade, 0).y));
  const at = (x, y) => { const p = from(x, y); return { x: hand.x + p.x, y: hand.y + p.y + lift, z: hand.z + p.z }; };
  const down = { x: 0, y: 0, z: 0 }, dir = add(add(down, toe, Math.cos(LIE)), up, -Math.sin(LIE)), half = onShaft(STICK.paddle / 2);
  return { toe, up, face, dir, heel: at(0, 0), tip: at(STICK.blade, 0), q: quatOf(toe, up, face), shapes: [
    { name: 'stick', c: at(STICK.blade / 2, STICK.high / 2), h: { x: STICK.blade / 2, y: STICK.high / 2, z: STICK.thin / 2 }, q: quatOf(toe, up, face), curve: STICK.curve * side },
    { name: 'stick', c: at(half.x, half.y), h: { x: PADDLE_W / 2, y: STICK.paddle / 2, z: STICK.thick / 2 }, q: quatOf(cross(dir, face), dir, face) },
  ] };
}

/* ---------- the posts and the crossbar ---------- */
const PIPE = 0.03, half = (x, y) => ({ x, y, z: 0 });
export const POSTS = [...[-1, 1].map(s => ({ name: 'post', c: { x: s * NET_W / 2, y: NET_H / 2, z: GOAL_Z }, v: half(0, NET_H / 2), r: PIPE })), { name: 'post', c: { x: 0, y: NET_H, z: GOAL_Z }, v: half(NET_W / 2, 0), r: PIPE }];
// A shot that catches the iron: from just inside, where it goes in off the post, to the middle of the pipe, where it flies out.
export function atPost(p, rnd) {
  const top = p.y > 0.4 && Math.abs(p.x) < 0.3; if (!top && Math.abs(p.x) < 0.2) return p; const near = PIPE + PUCK_R, k = 0.1 * rnd();
  return top ? { ...p, y: NET_H - near + k } : p.y > 0.4 && rnd() < 0.35 ? { ...p, x: p.x * 0.8, y: NET_H - near + k } : { ...p, x: Math.sign(p.x) * (NET_W / 2 - near + k) };
}

/* ---------- where goals go in ---------- */
// The places of a goalie coach's goal sheet, as the goalie sees them, for a catcher on the left.
export const PLACES = [['HG', 'High glove'], ['TC', 'Bardown / top center'], ['HB', 'High blocker'], ['FG', 'Far glove'], ['OFF', 'Off pad / body'], ['FB', 'Far blocker'], ['LG', 'Low glove'], ['5H', '5-hole'], ['LB', 'Low blocker']], OPEN_NET = 'OUT';
// at: where it crossed the goal line, from: where the shot left, off: it touched the goalie first, head: the goalie's eyes
// aim: only where the shot was going, whether it was saved or not: no 'OFF' and no 'OUT'. That is how shots and saves are counted for each place.
export function goalPlace({ at, from, off, head, gloveLeft, aim = false }) {
  if (off && !aim) return 'OFF'; const k = (head.z - from.z) / (GOAL_Z - from.z), past = from.x + (at.x - from.x) * k - head.x; // how far from the goalie it went by
  if (Math.abs(past) > 0.85 && !aim) return OPEN_NET; const high = at.y > 0.6, side = at.x < 0 === gloveLeft ? 'G' : 'B';
  if (!high && Math.abs(past) < 0.2) return '5H'; if (high) return Math.abs(at.x) < 0.3 ? 'TC' : 'H' + side;
  return Math.abs(at.x) > 0.4 && from.x * at.x < 0 && Math.abs(from.x) > 0.8 ? 'F' + side : 'L' + side; // far: from the other side of the ice
}

/* ---------- standing on the angle ---------- */
// The angle: the line from the puck to the middle of the net. off: how far from it the goalie's head is when the puck leaves the blade,
// in metres, + is too far to the goalie's right. lane: where the shot came from, L, M or R as the goalie sees it.
// null: so close to the net that the post counts, not the angle.
export const ON_ANGLE = 0.15, LANES = [['L', 'From your left'], ['M', 'From the middle'], ['R', 'From your right']];
export function standing(from, head) {
  const x = -from.x, z = GOAL_Z - from.z, l = Math.hypot(x, z); if (l < 2) return null;
  return { off: ((head.x - from.x) * z - (head.z - from.z) * x) / l, lane: from.x < -1 ? 'L' : from.x > 1 ? 'R' : 'M' };
}
export const angleNote = s => (!s ? '' : Math.abs(s.off) <= ON_ANGLE ? 'On your angle' : `${Math.round(Math.abs(s.off) * 100)} cm too far ${s.off > 0 ? 'right' : 'left'}`);

/* ---------- the drill with the hidden puck ---------- */
// The share of its way that the puck is seen, one number for each level. A save makes it vanish sooner, a goal later: it settles where two of three are saved.
export const SEEN = { start: 0.6, least: 0, most: 0.9, save: -0.05, goal: 0.1 };
export const cleanSeen = v => (Number.isFinite(v) ? Math.min(SEEN.most, Math.max(SEEN.least, Math.round(v * 20) / 20)) : SEEN.start);
export const nextSeen = (v, saved) => cleanSeen(cleanSeen(v) + (saved ? SEEN.save : SEEN.goal));

/* ---------- bounces ---------- */
// e: how much speed comes back straight off the surface, grip: how much it slows the puck along the surface.
// soft: the most it can take off that speed; a jersey over a chest protector swallows the puck.
// Estimates for a cold puck: no measured values for goalie gear were found.
export const BOUNCE = { 'closed glove': { e: 0.25, grip: 0.4 }, 'open glove': { e: 0.03, grip: 3, soft: 0.9 }, stick: { e: 0.35, grip: 0.2 }, blocker: { e: 0.4, grip: 0.25 }, pad: { e: 0.35, grip: 0.35 }, mask: { e: 0.4, grip: 0.2 }, body: { e: 0.08, grip: 3, soft: 0.98 }, arm: { e: 0.12, grip: 1.2, soft: 0.8 }, post: { e: 0.55, grip: 0.1 } };
const matter = name => BOUNCE[name.endsWith('pad') ? 'pad' : name] ?? BOUNCE.body;
// Which way the surface faces where the puck touches it.
export function normalAt(p, s) {
  if (s.r) return unit(offBall(p, s)); let d = add(p, s.c, -1); if (s.q) d = unrotate(d, s.q);
  const near = (v, h) => Math.min(h, Math.max(-h, v)), g = { x: d.x - near(d.x, s.h.x), y: d.y - near(d.y, s.h.y), z: d.z - near(d.z, s.h.z) }; let n;
  if (Math.hypot(g.x, g.y, g.z) > 1e-6) n = unit(g);
  else { const k = ['x', 'y', 'z'].sort((a, b) => (s.h[a] - Math.abs(d[a])) - (s.h[b] - Math.abs(d[b])))[0]; n = { x: 0, y: 0, z: 0, [k]: d[k] < 0 ? -1 : 1 }; }
  if (s.curve) n = unit({ ...n, x: n.x - n.z * 2 * s.curve * Math.min(s.h.x * 2, Math.max(0, d.x + s.h.x)) }); // the blade bends towards the toe
  return s.q ? turn(n, s.q) : n;
}
// How fast that spot of the gear moves; a tracking jump must not fire the puck away.
function speedAt(p, was, s, dt) {
  if (!was || !(dt > 0)) return { x: 0, y: 0, z: 0 };
  let d = add(p, s.c, -1); if (s.q && was.q) d = turn(unrotate(d, s.q), was.q);
  const v = add(p, add(was.c, d), -1), l = Math.hypot(v.x, v.y, v.z) / dt, k = Math.min(l, 10) / (l || 1) / dt; return { x: v.x * k, y: v.y * k, z: v.z * k };
}
// Velocity after touching a surface that faces n and moves with u. null: the puck is already leaving.
export function bounce(v, n, name, u = { x: 0, y: 0, z: 0 }) {
  const r = add(v, u, -1), into = dot(r, n); if (into > -1e-3) return null;
  const { e, grip, soft = 1 / 3 } = matter(name), side = add(r, n, -into), l = Math.hypot(side.x, side.y, side.z), slow = Math.min(grip * (1 + e) * -into, l * soft);
  return add(add(add(u, n, -e * into), side, l > 1e-9 ? 1 - slow / l : 0), { x: 0, y: 0, z: 0 });
}
// Free flight after a bounce: air, bounces on the ice, sliding. Ends in the net (`goal`) or after 1.4 seconds.
const TICK = 1 / 240;
export function freePath(from, v0) {
  const p = { ...from }, v = { ...v0 }, path = [], out = { path, from, v: v0, goal: null }; p.y = Math.max(PUCK_R, p.y);
  for (let t = 0; t <= 1.4; t += TICK) {
    path.push({ x: p.x, y: p.y, z: p.z, v: { ...v } }); const z = p.z;
    if (p.y <= PUCK_R + 1e-4 && Math.abs(v.y) < 0.35) { v.y = 0; const l = Math.hypot(v.x, v.z), k = l > 0 ? Math.max(0, l - 1 * TICK) / l : 0; v.x *= k; v.z *= k; } else v.y -= G * TICK;
    p.x += v.x * TICK; p.y += v.y * TICK; p.z += v.z * TICK; if (p.y < PUCK_R) { p.y = PUCK_R; v.y = Math.abs(v.y) * 0.3; }
    if (z < GOAL_Z && p.z >= GOAL_Z && Math.abs(p.x) < NET_W / 2 - PUCK_R / 2 && p.y < NET_H - PUCK_R / 2) { path.push({ ...p, v: { ...v } }); out.goal = { x: p.x, y: p.y, t: t + TICK }; break; }
  }
  out.time = (path.length - 1) * TICK; return out;
}
// Where the puck ends up if nobody moves: 'goal', 'glove' or 'clear'.
export function outcome(shot, gear) {
  for (let i = 0; i < 6; i++) {
    let hit = null; for (let t = 0; t < shot.time && !hit; t += 1 / 60) hit = firstTouch(shot, t, Math.min(shot.time, t + 1 / 60), gear, gear);
    if (!hit) return shot.goal ? 'goal' : 'clear'; if (hit.part === 'glove') return 'glove';
    shot = freePath(hit.point, hit.v);
  }
  return 'clear';
}
