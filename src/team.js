// Drills with several players, planned up front like a single rush: who has the puck when, the passes, the shot,
// a player who screens the goalie and defenders who keep out of the lanes. Pure like play.js.
import { GOAL_Z, PUCK_R, launch, pickTarget, puckAt, atPost } from './logic.js';
import { PLAYERS, LEVELS, STYLES, styled, sooner, finer, SHOTS_BY, MIX, CARRY, clamp, smooth, makeKeys, dribble, shotKeys, hardness, soft, easy, readPath, rushPath, skate, samplePlay, makePlay, idleYaw, readKeys, idlePose } from './play.js';

// s: 1 shoots right, -1 left. out: faces up the ice. front: screens. defend: the goalie's own team.
const man = (x, z, s, o) => ({ home: { x, z }, s, ...o }), front = man(0, -2.35, 1, { front: true, out: true }), defend = (x, z, s) => man(x, z, s, { defend: true, out: true });
// groups: who plays together. passes: [fewest, most] for each level of the shooters. zone: set up in the end, no rush. lead: extra seconds before the first pass.
export const CASTS = {
  solo: { men: PLAYERS, groups: [[0], [1], [2]] },
  stand: { men: [man(-4.6, -5.6, -1), man(-2.4, -8.6, 1), man(0, -6.6, -1), man(2.4, -8.6, -1), man(4.6, -5.6, 1)], groups: [[0], [1], [2], [3], [4]], passes: [[0, 0], [0, 0], [0, 0]], zone: true, drift: 0 },
  // from low in the corners. low: how close to the goal line they may stand
  angle: { men: [man(-6.3, -2.2, 1), man(-4.7, -4, -1), man(4.7, -4, 1), man(6.3, -2.2, -1)], groups: [[0], [1], [2], [3]], passes: [[0, 0], [0, 0], [0, 0]], zone: true, drift: 0, low: -2.2 },
  // kinds: only these shots. hard: how much harder than the average you set
  point: { men: [man(-6, -12.8, -1), man(-2, -15, 1), man(2, -15, -1), man(6, -12.8, 1)], groups: [[0], [1], [2], [3]], passes: [[0, 0], [0, 0], [0, 0]], zone: true, drift: 0, kinds: ['slap'], hard: 1.2 },
  one: { men: [man(-2.6, -15.5, 1), man(2.6, -15.5, -1), defend(-1.8, -9, 1), defend(1.8, -9, -1)], groups: [[0, 2], [1, 3]], own: [0.8, 3.5, -10.5, -8], passes: [[0, 0], [0, 0], [0, 0]], lead: 1.3 },
  pair: { men: [man(-2.6, -15.5, -1), man(2.6, -15.5, 1), man(-5.2, -17, 1), man(5.2, -17, -1)], groups: [[0, 1], [2, 3]], passes: [[1, 1], [1, 2], [1, 3]] },
  odd: { men: [man(-2.6, -15.5, -1), man(2.6, -15.5, 1), man(-5.2, -17, 1), man(5.2, -17, -1), defend(-3.4, -10.5, 1), defend(3.4, -10.5, -1)], groups: [[0, 1, 4], [2, 3, 5]], passes: [[0, 1], [1, 2], [1, 2]], lead: 1.3 },
  screen: { men: [man(-4.8, -11, -1), man(0, -13, 1), man(4.8, -11, 1), front], groups: [[0, 1, 2, 3]], passes: [[0, 0], [0, 1], [0, 2]], zone: true, drift: 1.8 },
  kill: {
    men: [man(0, -14.6, 1), man(-5.6, -8.8, -1), man(5.6, -8.8, 1), man(0.7, -5.9, -1), front, defend(-2, -11.2, 1), defend(2, -11.2, -1), defend(-2.3, -4.6, 1), defend(2.3, -4.6, -1)],
    groups: [[0, 1, 2, 3, 4, 5, 6, 7, 8]], passes: [[1, 2], [2, 3], [2, 4]], zone: true, drift: 1, start: 0, links: { 0: [1, 2, 3], 1: [0, 2, 3], 2: [0, 1, 3], 3: [1, 2] },
  },
  five: {
    men: [man(0, -14.6, 1), man(-5.6, -8.8, -1), man(5.6, -8.8, 1), man(0.7, -5.9, -1), front, defend(-0.8, -11.2, 1), defend(-2.3, -4.8, 1), defend(2.3, -4.8, -1)],
    groups: [[0, 1, 2, 3, 4, 5, 6, 7]], passes: [[1, 3], [2, 4], [3, 4]], zone: true, drift: 1, start: 0, links: { 0: [1, 2, 3], 1: [0, 2, 3], 2: [0, 1, 3], 3: [1, 2] },
  },
  // two wings and a man in the middle, who drives to the net or comes late. back: seconds from the shot until they are home again
  three: { men: [man(-4.4, -14.4, -1), man(0, -16.4, 1), man(4.4, -14.4, 1), defend(-1.7, -9.8, 1), defend(1.7, -9.8, -1)], groups: [[0, 1, 2, 3, 4]], passes: [[0, 1], [1, 2], [1, 3]], lead: 1.3, middle: 1, back: 5.8 },
  over: { men: [man(-4.4, -14.4, -1), man(0, -16.4, 1), man(4.4, -14.4, 1), defend(0.3, -9.8, 1)], groups: [[0, 1, 2, 3]], passes: [[0, 1], [1, 2], [1, 3]], lead: 1.3, middle: 1, back: 5.8 },
  // once: every pass that can be shot at once is
  cross: { men: [man(-4.9, -5.8, 1), man(4.9, -5.8, -1), man(0, -11.6, 1)], groups: [[0, 1, 2]], passes: [[1, 1], [1, 2], [1, 2]], zone: true, drift: 0.9, once: 1 },
  // tip: how often the player in front redirects the shot
  tips: { men: [man(-4.8, -11, -1), man(0, -13, 1), man(4.8, -11, 1), front], groups: [[0, 1, 2, 3]], passes: [[0, 0], [0, 1], [0, 2]], zone: true, drift: 1.8, tip: [1, 0.8, 0.7] },
  // the first one starts behind the net and comes round it himself, or passes out front (feed: how often)
  behind: { men: [man(0, 3.5, 1, { behind: true }), man(-2.3, -4, -1), man(2.3, -4, 1), man(0, -6.8, 1)], groups: [[0, 1, 2, 3]], zone: true, drift: 0.8, start: 0, lead: 0.8, feed: [0.6, 0.65, 0.65] },
};
// How a group sets up. The first one is the usual one; the others change only what they name. walk: how far each man moves
// from his spot while they pass, at most: that is how a formation comes alive.
export const FORMS = {
  kill: [
    { id: '131', name: '1-3-1', note: 'One high, one on each flank, one in the slot, one in front', walk: { 0: [0, 0.5], 1: [1.1, -1], 2: [-1.1, -1], 3: [-0.9, 0.4] } },
    { id: 'umbrella', name: 'Umbrella', note: 'Three high who shoot from far, two low for the rebound', men: { 0: [0, -14.4], 1: [-5, -11.4], 2: [5, -11.4], 3: [3.3, -3.9], 5: [-1.8, -9], 6: [1.8, -9], 7: [-2.2, -4.8], 8: [1.6, -5.9] }, links: { 0: [1, 2], 1: [0, 2], 2: [0, 1, 3], 3: [2] }, walk: { 0: [1.3, 0.3], 1: [1.5, -0.7], 2: [-1.5, -0.7] } },
    { id: 'overload', name: 'Overload', note: 'Four on one side of the ice, one waits on the other', men: { 0: [-1.6, -14.4], 1: [-6.2, -9.6], 2: [-5.8, -3.9], 3: [3.4, -8.6], 5: [-1.9, -10.6], 6: [0.9, -7.6], 7: [-3, -6.4], 8: [1.9, -4] }, shoots: { 2: -1 }, links: { 0: [1, 3], 1: [0, 2], 2: [1], 3: [0, 1] }, walk: { 0: [1, 0.3], 1: [0.9, 1], 2: [-0.4, -1.1], 3: [-1, 1] } },
  ],
  three: [{ id: 'both', name: 'Mixed', note: 'You never know what the middle man does' }, { id: 'drive', name: 'Middle drives', note: 'The middle man goes hard to the net', late: false }, { id: 'late', name: 'Late man', note: 'The middle man comes behind the others', late: true }],
  behind: [{ id: 'both', name: 'Mixed', note: 'Round the net himself, or a pass out front' }, { id: 'wrap', name: 'Wraparound', note: 'He always comes round the net himself', feed: [0, 0, 0] }, { id: 'pass', name: 'Pass out front', note: 'He always finds a man in front', feed: [1, 1, 1] }],
  pair: [{ id: 'level', name: 'Side by side', note: 'Both come in level: watch the pass across' }, { id: 'trail', name: 'One trails', note: 'One goes first, the other follows behind', trail: 2.4 }],
};
const USUAL = [{ id: 'usual', name: 'Usual', note: 'The set-up this drill comes with' }];
for (const cast of ['stand', 'angle', 'point', 'one', 'odd', 'cross', 'five', 'screen', 'tips']) FORMS[cast] = USUAL; FORMS.over = FORMS.three;

/* ---------- your own formations ---------- */
// { cast: [{ id, name, from, men: { index: [x, z] } }] }: a ready-made formation (from) with some players moved.
export const OWN_MAX = 3; let own = {};
const built = new Map(); // the same object every time, so nobody changes clothes for nothing
export function setOwn(all) { own = all; for (const k of built.keys()) if (k.includes('/own')) built.delete(k); }
export const formsOf = drill => [...(FORMS[drill.cast] ?? []), ...(own[drill.cast] ?? [])], formOf = (drill, id) => formsOf(drill).find(f => f.id === id) ?? formsOf(drill)[0];
const gapTo = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k); };

// Where player i may stand: [left, right, up the ice, close to the goal]; null: he stays where he is.
// In a rush this is where he starts, and the sides stay as they are: the rest of the play is built on that.
export function roomFor(drill, i) {
  const C = CASTS[drill.cast], m = C?.men[i]; if (!m || m.front || m.behind) return null; const s = Math.sign(m.home.x), side = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
  if (C.feed) return s ? [...side(1.6, 5.5), -8, -3.2] : [-1.2, 1.2, -9.5, -6];
  if (C.zone) return m.defend ? [-6.5, 6.5, -13.5, -3.6] : [-7, 7, -16, C.low ?? -3.4];
  if (C.middle !== undefined) return m.defend ? C.men.length < 5 ? [-1.5, 1.5, -11.5, -8.5] : [...side(1.2, 3), -11.5, -8.5] : s ? [...side(3.4, 7), -16, -13] : [0, 0, -17.5, -15.6];
  return m.defend ? C.own ? [...side(C.own[0], C.own[1]), C.own[2], C.own[3]] : [...side(3.2, 6), -11.5, -10] : i < 2 ? [...side(1.5, 3.2), -17, -14.5] : [...side(5.4, 7.2), -18, -16.6]; // the pair that waits stays out of the way of the other
}
// The nearest spot to p that he may take, not too close to anybody else; null if there is none.
export function placeFor(drill, form, i, p) {
  const room = roomFor(drill, i); if (!room) return null; const [l, r, up, low] = room, me = castOf(drill, form).men[i], others = castOf(drill, form).men.filter((m, j) => j !== i).map(m => ({ ...m.home, gap: m.front || (m.defend && me.defend) ? 2.4 : 1.8 })), into = q => ({ x: Math.min(r, Math.max(l, q.x)), z: Math.min(low, Math.max(up, q.z)) });
  const start = into(p), free = q => others.every(o => Math.hypot(o.x - q.x, o.z - q.z) >= o.gap); if (free(start)) return start; let best = null, least = 3;
  for (let d = 0.2; d < least; d += 0.2) for (let a = 0; a < 16; a++) { const q = into({ x: start.x + Math.cos(a * 0.3927) * d, z: start.z + Math.sin(a * 0.3927) * d }), far = Math.hypot(q.x - start.x, q.z - start.z); if (far < least && free(q)) { least = far; best = q; } }
  return best;
}
// What moving the players around changes: who can pass to whom, who has a free shot, who can still move about.
function rethink(C) {
  const put = C.men.map(m => m.home), shooters = C.men.map((m, i) => i).filter(i => !C.men[i].defend && !C.men[i].front && !C.men[i].behind), net = { x: 0, z: GOAL_Z }, say = [];
  if (!C.zone || C.feed) return { say };
  if (!C.passes?.[2]?.[1]) { // everybody shoots from where he stands: nobody may stand in front of him
    const shut = shooters.filter(i => shooters.some(j => j !== i && gapTo(put[j], put[i], net) < 1.25)); for (const i of shut) say.push(`${i + 1} has a player in front of him, so he does not shoot`);
    return { say, groups: C.groups.filter(g => !shut.includes(g[0])) };
  }
  const walk = {}; for (const i of shooters) { const w = C.walk?.[i]; if (!w) continue; const end = { x: put[i].x + w[0], z: Math.min(-3.4, put[i].z + w[1]) }; if (put.every((p, j) => j === i || gapTo(p, put[i], end) > 1.9)) walk[i] = [w[0], end.z - put[i].z]; }
  const links = {}, clear = (i, j) => { const l = Math.hypot(put[i].x - put[j].x, put[i].z - put[j].z); return l < 13 && C.men.every((m, k) => k === i || k === j || m.defend || gapTo(put[k], put[i], put[j]) > (m.front ? 1.2 : 1.8)); };
  const near = i => shooters.filter(j => j !== i).sort((a, b) => Math.hypot(put[a].x - put[i].x, put[a].z - put[i].z) - Math.hypot(put[b].x - put[i].x, put[b].z - put[i].z))[0];
  for (const i of shooters) { links[i] = shooters.filter(j => j !== i && clear(i, j)); if (!links[i].length) links[i] = [near(i)]; }
  if (C.start !== undefined) { const seen = new Set([C.start]); for (const i of seen) links[i].forEach(j => seen.add(j)); for (const i of shooters) if (!seen.has(i)) say.push(`Nobody can pass to ${i + 1}: a player is in the way`); }
  return { say, links, walk: Object.keys(walk).length ? walk : undefined };
}
export function castOf(drill, form) {
  const base = CASTS[drill.cast || 'solo'], F = formOf(drill, form); if (!F) return base; const key = drill.cast + '/' + F.id;
  if (!built.has(key)) {
    const from = F.from === undefined ? F : FORMS[drill.cast].find(f => f.id === F.from) ?? FORMS[drill.cast][0], { id, name, note, men, shoots, ...rest } = from, moved = F === from ? men : { ...men, ...F.men };
    const C = { ...base, ...rest, men: base.men.map((m, i) => ({ ...m, ...(moved?.[i] && { home: { x: moved[i][0], z: moved[i][1] } }), ...(shoots?.[i] && { s: shoots[i] }) })) }; built.set(key, F === from ? C : { ...C, ...rethink(C) });
  }
  return built.get(key);
}
// Your own formations read back from the browser: only what the game can play.
export function cleanOwn(all, drills) {
  const out = {}; for (const drill of drills.filter(d => FORMS[d.cast])) {
    const list = (Array.isArray(all?.[drill.cast]) ? all[drill.cast] : []).filter(f => /^own\d+$/.test(f?.id) && f.men && typeof f.men === 'object').slice(0, OWN_MAX);
    if (list.length) out[drill.cast] = list.map(f => ({ id: f.id, name: String(f.name || 'My own').slice(0, 12), from: FORMS[drill.cast].some(b => b.id === f.from) ? f.from : FORMS[drill.cast][0].id, men: Object.fromEntries(Object.entries(f.men).filter(([i, p]) => roomFor(drill, i) && Array.isArray(p) && p.every(Number.isFinite)).map(([i, p]) => { const [l, r, up, low] = roomFor(drill, i); return [i, [Math.min(r, Math.max(l, p[0])), Math.min(low, Math.max(up, p[1]))]]; })) }));
  }
  return out;
}
const PUT = { fore: { a: 0.34, b: 1 }, back: { a: -0.2, b: 0.98 }, take: { a: 0.34, b: 1.02 }, slap: { a: 0.52, b: 0.72 }, snap: { a: 0.48, b: 0.74 }, wrist: { a: 0.45, b: 0.8 }, backhand: { a: -0.38, b: 0.78 } };
const to = (p, q) => Math.atan2(q.x - p.x, q.z - p.z); // direction from p to q
const wrap = d => Math.atan2(Math.sin(d), Math.cos(d)), mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });

// Moves p sideways until it is `gap` away from the line a-b.
export function clearOf(p, a, b, gap) {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, along = ((p.x - a.x) * dx + (p.z - a.z) * dz) / l, d = (p.x - a.x) * nx + (p.z - a.z) * nz;
  if (along < -gap || along > l + gap || Math.abs(d) >= gap) return p; const k = (d < 0 ? -gap : gap) - d; return { x: p.x + nx * k, z: p.z + nz * k };
}
// How far p is from the piece of ice between a and b.
const off = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k); };
// A path through [t, x, z] with smooth speeds; it starts and ends standing still.
function through(list) {
  const K = list.filter((k, i) => !i || i === list.length - 1 || list[i + 1][0] - k[0] > 0.12);
  return K.map(([t, x, z], i) => { const a = K[i - 1], b = K[i + 1], still = (a && Math.hypot(a[1] - x, a[2] - z) < 0.01) || (b && Math.hypot(b[1] - x, b[2] - z) < 0.01), go = a && b && !still, h = go ? b[0] - a[0] : 1; return { t, x, z, vx: go ? (b[1] - a[1]) / h : 0, vz: go ? (b[2] - a[2]) / h : 0 }; });
}

// Now and then somebody still stands in a lane, in a formation of your own or with very fast passes: then the play is planned again.
export function planScene(o) {
  let S = makeScene(o); if (!o.drill.cast) return S;
  for (let n = 0; n < 3 && (inTheWay(S, castOf(o.drill, o.form)) || collide(S)); n++) S = makeScene(o); return S;
}
// Does anybody skate into somebody else before the shot?
function collide(S) {
  const men = Object.values(S.men); for (let t = 0.3; t < S.tR + 1; t += 0.12) { const at = men.map(m => readPath(m, t)); if (at.some((a, i) => at.some((b, j) => j < i && Math.hypot(a.x - b.x, a.z - b.z) < 0.65))) return true; }
  return false;
}
const LANE = Array.from({ length: 16 }, (_, i) => (i + 1) / 16);
// Is anybody closer than half a metre to the puck on its way? The ones who wait for their turn count too.
function inTheWay(S, C) {
  return [...S.passes, { from: S.shot.from, to: S.tip ? S.tip.at : { x: S.shot.target.x, z: GOAL_Z }, t0: S.tR, t1: S.tR + S.shot.time * S.rate, by: S.shooter, for: S.tip?.by }].some(l => l.t0 < 0.35 || C.men.some((m, i) => {
    if (i === l.by || i === l.for || m.behind) return false; if (!S.men[i]) return gapTo(m.home, l.from, l.to) < 0.6;
    return LANE.some(k => { const p = mix(l.from, l.to, k), q = readPath(S.men[i], l.t0 + (l.t1 - l.t0) * k); return p.z < -1 && Math.hypot(p.x - q.x, p.z - q.z) < 0.5; });
  }));
}
// One play for a group of the cast: { men: { index: play }, shooter, tR, end, shot, puck(t) }.
// kmh: the average of all shots, pass: km/h, rate: how much faster than planned it is played (rateOf in play.js): times are the plan's, except shot.time.
// form: one of formsOf(drill). styles: { index: 'shoot' | 'mixed' | 'wait' }, mixed for those left out.
export function makeScene({ drill, group, level, kmh, pass = LEVELS[level].pass, rate = 1, gloveLeft, form, styles = {}, iron = 0, rnd = Math.random }) {
  if (!drill.cast) { const i = group[0], p = makePlay({ player: i, drill, level, kmh, gloveLeft, style: styles[i], iron, rate, rnd }); return { rate, men: { [i]: p }, shooter: i, tR: p.tR, end: p.end, shot: p.shot, passes: [], puck: t => samplePlay(p, t).puck }; }
  const C = castOf(drill, form), base = LEVELS[level], tier = base.tier, styleOf = i => styles[i] ?? 'mixed', pick = a => a[Math.min(a.length - 1, Math.floor(rnd() * a.length))], between = (a, b) => a + (b - a) * rnd();
  const attack = group.filter(i => !C.men[i].front && !C.men[i].defend), [few, most] = C.passes?.[tier] ?? [0, 0];

  // who gets the puck, and how it ends
  const M = C.middle, coin = M !== undefined && rnd() < 0.5, late = C.late ?? coin, links = M === undefined ? C.links : late ? null : { 0: [1], 2: [1] }; // on his way to the net the middle man is between the wings: no pass across
  const order = [C.start ?? pick(attack)], next = from => pick((links?.[from] ?? attack).filter(i => i !== from));
  if (!most || attack.every(i => styleOf(i) === 'mixed')) for (let n = few + Math.floor(rnd() * (most - few + 1)); n > 0; n--) order.push(next(order[order.length - 1]));
  else for (const cap = C.zone ? most + 1 : Math.min(3, most + 1); order.length <= cap;) { // each one with the puck decides for himself: shoot, or pass on
    const i = order[order.length - 1], style = STYLES.find(s => s.id === styleOf(i)); if ((order.length > few || style.id === 'shoot') && rnd() < style.eager) break; order.push(next(i));
  }
  const way = rnd() < 0.5 ? -1 : 1; // behind the net: the side he comes out on. From there he sees the man on that side and the one in the middle.
  if (C.feed && rnd() < C.feed[tier]) { order.push(rnd() < 0.6 ? (way < 0 ? 1 : 2) : 3); if (tier && rnd() < 0.35) order.push(order[1] === 3 ? pick([1, 2]) : 3 - order[1]); }
  const last = order.length - 1, shooter = order[last], lv = sooner(styled(base, styleOf(shooter)), drill.late), once = last > 0 && rnd() < (C.once ?? lv.once), good = finer(pickTarget(pick(drill.zones), gloveLeft, rnd), styleOf(shooter), rnd), target = iron && !C.tip && rnd() < iron ? atPost(good, rnd) : good, zone = zoneOf(target, gloveLeft);
  const kinds = C.kinds ?? (once ? ['slap', 'snap', 'snap'] : C.feed && !last ? ['snap', 'snap', 'wrist', 'backhand'] : C.zone ? ['wrist', 'wrist', 'snap', 'snap', 'slap'] : MIX.break), type = pick(kinds), q = soft(rate), w = easy(rate), load = SHOTS_BY[type].load * lv.load * rate, tell = lv.tell * rate;
  const speed = pass / 3.6 / rate * between(0.9, 1.1), hold = order.map(i => (styled(base, styleOf(i)).hold + rnd() * 0.45) * q), ready = once ? 0 : load + between(0.32, 0.65) * q;
  const fast = Math.max(25, kmh * (C.hard ?? 1) * (C.feed && !last ? 0.7 : 1) * hardness(type, kinds, lv.spread, rnd)), late1 = fast / 3.6 / rate; // round the net he has no room to shoot hard. late1: m/s in the plan's time

  // where they are when the shot leaves
  const behind = C.trail ? pick(attack) : -1, spot = {}; for (const i of attack) {
    const H = C.men[i].home, side = Math.sign(H.x) || 1;
    const [wx, wz] = C.walk?.[i] ?? [0, 0], go = C.walk ? 0.3 + 0.7 * rnd() : 0;
    spot[i] = C.zone ? { x: H.x + wx * go + (rnd() - 0.5) * C.drift, z: H.z + wz * go + (rnd() - 0.5) * C.drift * 0.6 } : M !== undefined ? i === M ? { x: between(-0.7, 0.7), z: late ? between(-8.6, -7.4) : between(-4.4, -3.8) } : { x: side * between(2.5, 3.6), z: between(-6.6, -5.2) } : { x: side * between(1.3, 2.4), z: (i === shooter ? between(-5.4, -3.9) : between(-4.9, -3.6)) - (C.trail && i === behind ? C.trail : 0) };
  }
  const round = C.feed && !last; if (C.feed) spot[0] = round ? { x: way * between(2.3, 2.6), z: between(-1, -0.5) } : { x: way * between(2.3, 2.7), z: between(2.3, 2.7) };
  for (const i of attack) if (C.zone && i !== shooter && !C.men[i].behind) spot[i] = clearOf(spot[i], spot[shooter], target, 1.1); // out of the shooting lane
  if (M !== undefined && shooter !== M) spot[M] = clearOf(spot[M], spot[shooter], target, 0.8);
  const flight = Math.hypot(spot[shooter].x - target.x, spot[shooter].z - GOAL_Z) / late1;
  const first = drill.rapid ? between(0.35, 0.6) : between(0.9, 1.7) + (C.lead ?? 0) + (last > 2 ? 0.4 : 0) + 0.3 * Math.max(0, rate - 1); // time for the first of many passes
  const wide = C.zone ? 1 : 1 + clamp(1 - speed / 9, 0, 1); // in a rush they come from further apart: a slow pass across takes longer than between the last two spots
  let tR = first + (last ? 0.3 : load) + ready; for (let n = 1; n <= last; n++) { const a = spot[order[n - 1]], b = spot[order[n]]; tR += wide * Math.hypot(a.x - b.x, a.z - b.z) / speed + (n < last ? hold[n] : 0); }
  if (!C.zone) tR = Math.max(tR, between(3.2, 4)); const end = tR + (C.zone ? round ? 3.6 : Math.max(2.4 * Math.max(1, q), flight + 1.2 * q) + (C.tip ? 0.5 * q : 0) : (C.back ?? 8.1) * w), still = tR + Math.max(0.7 * q, flight * (C.tip ? 1.4 : 1));

  /* ---------- timing: worked out backwards from the shot ---------- */
  const got = order.map(() => 0), gave = order.map(() => 0), men = {}; got[last] = tR - ready;
  const at = (i, t, put) => { const m = men[i], p = readPath(m, t), f = clamp(t * 30, 0, m.skate.yaw.length - 1.001), n = Math.floor(f), yaw = m.skate.yaw[n] + (m.skate.yaw[n + 1] - m.skate.yaw[n]) * (f - n), x = Math.sin(yaw), z = Math.cos(yaw); return { x: p.x - z * m.s * put.a + x * put.b, z: p.z + x * m.s * put.a + z * put.b }; };
  // where the puck is, roughly: at the feet of whoever has it. Everybody turns towards that.
  const where = t => { t = clamp(t, 0, tR); for (let n = last; n >= 0; n--) { if (n && t < gave[n - 1]) continue; const to = readPath(men[order[n]], t); return n && t < got[n] ? mix(readPath(men[order[n - 1]], t), to, smooth((t - gave[n - 1]) / (got[n] - gave[n - 1]))) : to; } return readPath(men[order[0]], t); };
  let seen = []; const glance = t => seen[Math.round(t * 30)] ??= where(t); // the same for everyone, for the 1/30 s steps of skate()
  const awake = t => smooth(t / 0.5) * smooth((end - t - 0.2) / 0.7), apart = (p, q) => smooth((Math.hypot(q.x - p.x, q.z - p.z) - 0.5) / 2);
  for (const i of attack) {
    const P = C.men[i], R = spot[i], vR = C.zone ? 0 : between(1.3, 2);
    men[i] = {
      player: i, s: P.s, type, moves: [], jinks: [], tR, busy: tR - 0.8, end, rate, steady: C.zone && !P.behind && 'always', along: P.behind ? 0.85 : undefined,
      path: P.behind ? through(round ? [[0, 0, P.home.z], [tR - 1.5, way * 1.7, 3.2], [tR - 0.75, way * 2.7, 1.5], [tR, R.x, R.z], [tR + 0.8, way * 3.3, -1.5], [tR + 1.9, way * 3.6, 1], [tR + 2.8, way * 1.9, 3.4], [end, 0, P.home.z]] : [[0, 0, P.home.z], [first * 0.6, way * 1.4, 3.3], [first, R.x, R.z], [tR + 0.5, R.x, R.z + 0.1], [tR + 1.4, way * 1.4, 3.4], [end, 0, P.home.z]]) : C.zone ? [{ t: 0, ...P.home, vx: 0, vz: 0 }, { t: tR, ...R, vx: 0, vz: 0 }, { t: still, ...R, vx: 0, vz: 0 }, { t: end, ...P.home, vx: 0, vz: 0 }] : home(rushPath(P.home, R, M === i && late ? 0.8 : vR, tR, rnd, 1, w), i),
      turn: (t, p) => { const net = to(p, { x: 0, z: GOAL_Z }), w = glance(t); return net + 0.45 * Math.sin(to(p, w) - net) * apart(p, w) * awake(t); },
      watch: (t, o) => { const w = where(t), k = apart(o, w) * awake(t) * (1 - smooth((t - tR) / 0.4)), a = o.yaw + 1.1 * Math.sin(to(o, w) - o.yaw), g = Math.hypot(o.look.x - o.x, o.look.z - o.z); return { x: o.look.x + (o.x + Math.sin(a) * g - o.look.x) * k, y: 0.75, z: o.look.z + (o.z + Math.cos(a) * g - o.look.z) * k }; },
    };
  }
  // a shorter way home than after a rush of one or two, so the next one comes soon: the wings along the boards, the middle man between them
  function home(path, i) {
    if (!C.back) return path; const [a, b, shot] = path, H = C.men[i].home, side = Math.sign(H.x), z = Math.min(shot.z + 0.8, -2.6);
    if (!side) return [a, b, shot, { t: tR + w, x: shot.x, z, vx: 0, vz: 0 }, { t: tR + 2 * w, x: shot.x * 0.6, z: z - 0.6, vx: 0, vz: -2.2 / w }, { t: end - w, x: H.x, z: H.z - 0.8, vx: 0, vz: -0.3 }, { t: end, x: H.x, z: H.z, vx: 0, vz: 0 }]; // he waits for the others to clear the way
    return [a, b, shot, { t: tR + 0.95 * w, x: shot.x + side * 1.1, z, vx: side * 1.8 / w, vz: 0 }, { t: tR + 2.6 * w, x: side * 6.6, z: Math.min(z - 2.6, -6), vx: side * 0.5 / w, vz: -3 / w }, { t: end - 0.9 * w, x: H.x + side * 0.6, z: H.z - 0.9, vx: -side * 0.8 / w, vz: -0.6 / w }, { t: end, x: H.x, z: H.z, vx: 0, vz: 0 }];
  }
  const passes = [], give = [];
  for (let round = 0; round < 3; round++) { // passes start where the players really are at that moment, so go round a few times
    for (let n = last; n > 0; n--) {
      const b = at2(order[n], got[n], once && n === last ? PUT[type] : PUT.take); let a = b;
      for (let k = 0; k < 3; k++) { const l = round || k ? Math.hypot(b.x - a.x, b.z - a.z) : 5; gave[n - 1] = got[n] - l / speed; a = at2(order[n - 1], gave[n - 1], PUT[give[n - 1]?.back ? 'back' : 'fore']); }
      if (n > 1) got[n - 1] = gave[n - 1] - hold[n - 1];
      if (men[order[n - 1]].skate) { const m = men[order[n - 1]], p = readPath(m, gave[n - 1]), yaw = m.skate.yaw[Math.min(m.skate.yaw.length - 1, Math.round(gave[n - 1] * 30))], d = to(p, b) - yaw; give[n - 1] ??= { back: Math.sin(d) * -m.s > 0.35 }; } // towards the forehand side: a backhand pass
      passes[n - 1] = { from: a, to: b, t0: gave[n - 1], t1: got[n], by: order[n - 1], for: order[n] };
    }
    seen = []; for (const i of attack) men[i].skate = skate(men[i], round < 2 ? tR + 0.1 : end);
  }
  function at2(i, t, put) { return men[i].skate ? at(i, t, put) : readPath(men[i], t); }
  for (const p of passes) { const n = passes.indexOf(p); p.from = at(p.by, p.t0, PUT[give[n].back ? 'back' : 'fore']); p.to = at(p.for, p.t1, once && n === last - 1 ? PUT[type] : PUT.take); }

  /* ---------- the player in front and the defenders ---------- */
  const from = { ...at(shooter, tR, PUT[type]), y: PUCK_R }; let tip = null;
  const lanes = [...passes.map(p => ({ ...p })), { from, to: target, t0: tR, t1: still }], times = [...new Set([...passes.flatMap(p => [p.t0, p.t1]), tR])].sort((a, b) => a - b);
  for (const i of group.filter(j => !attack.includes(j))) {
    const P = C.men[i], H = P.home, k = makeKeys(), knots = [[0, H.x, H.z]], tips = P.front && rnd() < (C.tip?.[tier] ?? 0); let stick = 0.3;
    // the spot nearest to `want` that is out of the lanes, and so is the way there from the last spot
    const free = (want, t, gap) => {
      const [t0, x0, z0] = knots[knots.length - 1], old = { x: x0, z: z0 }, busy = lanes.filter(l => t > l.t0 - 0.1 && t0 < l.t1 + 0.1); let best = want, least = Infinity;
      for (let r = 0; r < 7 && r * 0.35 < least; r++) for (let d = 0; d < (r ? 10 : 1); d++) {
        const p = { x: want.x + Math.cos(d * 0.6283) * r * 0.35, z: Math.min(-2.4, want.z + Math.sin(d * 0.6283) * r * 0.35) }; let bad = r * 0.35 + 0.15 * Math.hypot(p.x - x0, p.z - z0) + Math.max(0, Math.hypot(p.x - x0, p.z - z0) / Math.max(0.2, t - t0) - Math.min(5, 9 / rate)) * 2;
        for (const i of attack) { const q = readPath(men[i], t); bad += 8 * Math.max(0, 1.4 - Math.hypot(p.x - q.x, p.z - q.z)); }
        if (M !== undefined) { // three against two is crowded: look at the way there too, and at the other defender
          bad += 6 * Math.max(0, Math.hypot(p.x - x0, p.z - z0) / Math.max(0.2, t - t0) - Math.min(4, 8 / rate));
          for (const j of group) if (j < i) for (const k of [0.35, 0.7, 1]) { const q = readPath(men[j], t0 + (t - t0) * k), h = mix(old, p, k); bad += 8 * Math.max(0, 1.3 - Math.hypot(h.x - q.x, h.z - q.z)); }
        }
        for (const l of busy) for (const k of [0.34, 0.67, 1]) { const at = t0 + (t - t0) * k; if (at > l.t0 - 0.1 && at < l.t1 + 0.1) bad += 12 * Math.max(0, gap - off(mix(old, p, k), l.from, l.to)); }
        if (bad < least) { least = bad; best = p; }
      }
      return best;
    };
    // room for the redirected puck to pass his legs; under the middle of the bar it comes closest
    const beside = x0 => { const sg = Math.sign(target.x) || 1, room = zone === 'TC' ? 0.6 : 0.43; for (let n = 0; n < 11; n++) { const p = { x: x0 - sg * 0.1 * n, z: H.z }, d = to(p, from), a = 0.46 * sg, b = { x: p.x - Math.cos(d) * a + Math.sin(d) * 0.9, z: p.z + Math.sin(d) * a + Math.cos(d) * 0.9 }; if (off(p, b, target) > room && off(p, from, b) > 0.43 || n === 10) return p.x; } };
    if (P.front) { // between the goalie's eyes and the puck, but not in the way of the shot
      const see = t => { const w = where(t), x = clamp(w.x * H.z / w.z, -1.1, 1.1); return { x, z: H.z }; }, sees = see(tR), line = from.x + (target.x - from.x) * (H.z - from.z) / (GOAL_Z - from.z), side = Math.sign(sees.x - line) || 1;
      const room = 0.52 * Math.hypot(1, (target.x - from.x) / (GOAL_Z - from.z)), x = tips ? beside(clamp(sees.x, -0.3, 0.3)) : Math.abs(sees.x - line) < room ? line + side * room : sees.x; for (const t of times.filter(t => t > 0.4 && t < tR - 0.1 - 0.4 * Math.max(0.5, rate))) { const [t0, x0] = knots[knots.length - 1], far = 3 * (t - t0) / rate; knots.push([t, clamp(see(t).x, x0 - far, x0 + far), H.z]); } // a quick pass is quicker than he is
      knots.push([tR - 0.1, x, H.z], [still, x, H.z]); stick = 0.32 * side * P.s; // facing up the ice, a right-hander has the stick at +x
    } else if (C.zone) {
      for (const t of times.filter(t => t > 0.4)) { const w = where(t), p = free({ x: H.x + 0.17 * w.x, z: H.z + 0.12 * (w.z + 10) }, t, 1); knots.push([t, p.x, p.z]); }
      const [, x, z] = knots[knots.length - 1]; knots.push([still, x, z]);
    } else { // backwards in front of the two, in the middle; two defenders back up side by side, level with the wings, whoever has the puck
      const side = Math.sign(H.x), go = (t, gap = 0.85) => { if (M !== undefined) { const w = where(t), wings = attack.filter(j => j !== M).map(j => readPath(men[j], t).z); return free({ x: C.men.length < 5 ? 0.45 * w.x : side * 1.2 + 0.22 * w.x, z: clamp(Math.max(...wings) + 2.4, H.z, -3) }, t, gap); } const a = readPath(men[attack[0]], t), b = readPath(men[attack[1] ?? attack[0]], t), w = where(t); return free({ x: 0.7 * (a.x + b.x) / 2 + 0.2 * w.x, z: Math.min(-2.4, Math.max(a.z, b.z) + 2.5) }, t, 0.85); };
      const first = Math.min(tR * 0.42, times[0] - 0.45); let list = C.own ? [0.2, 0.36, 0.52, 0.68, 0.84, 1].map(k => k * tR).concat(tR + 0.6) : [first, ...times.filter(t => t > first + 0.05), tR + 0.6]; if (M !== undefined) list = list.filter((t, n) => !n || n === list.length - 1 || t - list[n - 1] > 0.5);
      const clear = () => { const path = { jinks: [], path: through([...knots, [still + 1, ...knots[knots.length - 1].slice(1)]]) }; return lanes.every(l => [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].every(k => { const p = mix(l.from, l.to, k), q = readPath(path, l.t0 + (l.t1 - l.t0) * k); return Math.hypot(p.x - q.x, p.z - q.z) > 0.45 || p.z > -1; })); };
      for (const gap of [0.85, 1.15, 0.6, 1.5]) { knots.length = 1; for (const t of list) { const p = go(t, gap), [t0, x0, z0] = knots[knots.length - 1], k = Math.min(1, 7.5 / rate * (t - t0) / (Math.hypot(p.x - x0, p.z - z0) || 1)); knots.push([t, x0 + (p.x - x0) * k, z0 + (p.z - z0) * k]); } if (M === undefined || clear()) break; } // each spot: only as far as he can get by then
      const [, x, z] = knots[knots.length - 1]; knots.push([Math.max(tR + 0.9, still), x, z]); if (C.back) knots.push([tR + 2.2 * w, x, z]); else knots.push([tR + 3.2 * w, side * 4.5, -4.5], [tR + 5.4 * w, side * 6.2, -8.5]);
    }
    knots.push([end, H.x, H.z]);
    const idle = idleYaw(P), m = men[i] = {
      player: i, s: P.s, type, moves: [], jinks: [], tR, busy: tR - 0.8, end, rate, steady: C.zone ? 'always' : true, path: through(knots),
      turn: (t, p) => idle + wrap(to(p, glance(t)) - idle) * awake(t), watch: (t, o) => { const w = where(t); return { x: w.x, y: 0.6, z: w.z }; },
    };
const ready = { ...CARRY, a: stick, b: 0.95, cr: 0.6, tw: 0 }; m.skate = skate(m); k.add(0.5, ready);
    if (tips) { // the shot goes to his blade, which turns it towards the net: its face looks halfway between the way in and the way out
      const a = 0.46 * (Math.sign(target.x) || 1) * P.s, h = target.y > 0.4 ? between(0.1, 0.32) : PUCK_R, fast2 = Math.max(25, fast * [0.65, 0.75, 0.85][tier]); let t = tR + 0.5 * rate, p;
      for (let n = 0; n < 3; n++) { p = at(i, t, { a, b: 0.9 }); t = tR + Math.hypot(p.x - from.x, p.z - from.z) / late1; }
      const one = to(from, p), two = to(p, target), nx = Math.sin(two) - Math.sin(one), nz = Math.cos(two) - Math.cos(one), l = Math.hypot(nx, nz) || 1, n = { x: nx / l, z: nz / l };
      const yaw = m.skate.yaw[Math.round(t * 30)], back = Math.sin(Math.atan2(n.x, n.z) - yaw) * -P.s > 0, tell1 = Math.min(tell, 0.36 * rate), put = { a, b: 0.9, y: Math.max(0, h - 0.03) };
      tip = { at: { x: p.x, y: h, z: p.z }, t, fast: fast2, by: i, n, tell: tell1 }; const aim = { ax: p.x + n.x * 8, az: p.z + n.z * 8, ay: 0, bh: back ? 1 : 0, c: back ? -0.045 : 0.045 };
      k.add(t - tell1 - 0.09 * q, { ...ready, ...aim, w: 0 }); k.add(t - tell1, { ...put, w: 1 }); k.add(t, put); k.add(t + 0.16 * q, { b: 0.98, y: put.y * 0.5 }); k.add(t + 0.42 * q, { ...ready, ...aim, w: 0 }); k.add(t + 0.46 * q, ready);
    }
    k.add(end - 0.7, ready); k.add(end - 0.1, { ...CARRY }); m.keys = k.list;
  }

  /* ---------- hands ---------- */
  const aimed = tip ? { x: from.x + (tip.at.x - from.x) * (GOAL_Z - from.z) / (tip.at.z - from.z), y: tip.at.y > 0.05 ? 0.4 : 0.05 } : target; // where the shot itself is going
  const lies = rnd() < lv.lie, wrong = target.x > 0 ? -0.6 : 0.6;
  for (const i of attack) {
    const k = makeKeys();
    order.forEach((who, n) => {
      if (who !== i) return; let t = 0.1; const shoots = n === last;
      if (n && !(shoots && once)) { k.add(got[n] - 0.25 * q, { ...CARRY }); k.add(got[n], { ...PUT.take, w: 0 }); k.add(t = got[n] + 0.14 * q, { a: 0.28, b: 0.88 }); } // the blade gives a little
      if (shoots) { const go = tR - load - 0.1; if (!once) { if (C.drift !== 0 && go - t > 0.8 * q) dribble(k, t, go, rnd, q); else k.add(go, { a: 0.3, b: 0.96 }); } shotKeys(k, type, tR, load, tell, aimed, lies ? wrong : aimed.x, rate); return; }
      const { back } = give[n], p = passes[n], aim = { ax: p.to.x, az: p.to.z, ay: 0, bh: back ? 1 : 0, c: back ? -0.045 : 0.045 }, sg = back ? -1 : 1, go = p.t0 - 0.34 * q;
      if (go - t > 0.8 * q) dribble(k, t, go, rnd, q); else k.add(go, { a: 0.3, b: 0.94 });
      k.add(go + 0.03, { ...aim, w: 0 }); k.add(p.t0 - 0.16 * q, { a: back ? -0.24 : 0.44, b: 0.74, w: 0.7, tw: 0.35 * sg, cr: 0.55 });
      k.add(p.t0, { ...PUT[back ? 'back' : 'fore'], w: 1, tw: 0 }); k.add(p.t0 + 0.14 * q, { a: back ? 0.08 : 0.1, b: 1.14, y: 0.07, w: 0.8, tw: -0.15 * sg }); k.add(p.t0 + 0.42 * q, { a: 0.26, b: 1.02, y: 0, w: 0, tw: 0.1, cr: 0.35 }); k.add(p.t0 + 0.46 * q, { ...CARRY, a: 0.27, b: 1.01 });
    });
    k.add(Math.max(k.last.t + 0.1, 0.5), { ...CARRY }); men[i].keys = k.list;
  }
  const shot = tip ? { player: shooter, zone, type: 'tip', kmh: tip.fast, from, target, ...launch(from, tip.at, fast), next: { from: tip.at, target, ...launch(tip.at, target, tip.fast) } }
    : { player: shooter, zone, type, kmh: fast, from, target, ...launch(from, target, fast) }; men[shooter].tell = Math.min(tell, load * 0.92);

  const lift = C.men.some(m => m.defend) ? 0.16 : 0; // over the defenders' sticks
  const puck = t => { for (const p of passes) if (t > p.t0 && t < p.t1) { const k = (t - p.t0) / (p.t1 - p.t0); return { ...mix(p.from, p.to, k), y: PUCK_R + 4 * lift * k * (1 - k) }; } let n = last; while (n && t <= passes[n - 1].t0) n--; return samplePlay(men[order[n]], t).puck; };
  return { rate, men, shooter, order, once, type, tR, end, shot, passes, puck, tip, aimed, round, late };
}
const zoneOf = (t, gloveLeft) => t.y > 0.4 && Math.abs(t.x) < 0.3 ? 'TC' : Math.abs(t.x) < 0.2 ? '5H' : (t.x < 0 === gloveLeft ? 'G' : 'B') + (t.y > 0.4 ? 'H' : 'L');

/* ---------- loose pucks ---------- */
// The goalie left the puck in front: who gets to it first, and shoots it in one touch?
// team: [{ man, play, t }], fly: the puck's path after the bounce, at `flown` seconds. Returns { i, T, play, shot } or null.
// rate: as in makeScene; T and the players' times are the plan's, the puck's (fly, flown) are real.
export function planRebound({ team, fly, flown, drill, level, kmh, rate = 1, gloveLeft, rnd = Math.random }) {
  let best = null; const lv = LEVELS[level], q = Math.min(rate, soft(rate)), puckIn = dt => puckAt(fly, flown + dt / rate), own = team.filter(m => m.man.defend), pose = (m, dt) => m.play ? samplePlay(m.play, Math.min(m.t + dt, m.play.end)) : idlePose(m.man);
  // with the goalie's own defenders around it is crowded: the puck, the attacker and his shot all need room
  const roomy = (i, T, p, B, now) => !own.length || [1, 2, 3, 4, 5, 6, 7, 8].every(n => {
    const k = n / 8, a = puckIn(T * k), h = mix(now, B, k);
    return team.every((m, j) => { if (j === i) return true; const q = pose(m, T * k); return Math.hypot(q.x - a.x, q.z - a.z) > 0.45 && Math.hypot(q.x - h.x, q.z - h.z) > (n === 8 ? 0.95 : 0.75); });
  }) && team.every((m, j) => j === i || [0.35, 0.7, 1.05].every(dt => { const q = pose(m, T + dt); return Math.hypot(q.x - B.x, q.z - B.z) > 0.85; }));
  team.forEach(({ man: P, play, t }, i) => {
    if (P.defend || P.behind) return; const now = play ? samplePlay(play, t) : idlePose(P);
    for (let T = lv.react * rate; T <= 1.2 * rate && flown + T / rate < fly.time && !(best && T >= best.T); T += 0.04 * rate) {
      const p = puckIn(T); if (p.y > 0.1 || p.z < -5 || p.z > -1 || Math.abs(p.x) > 3) continue;
      const f = to(p, { x: 0, z: GOAL_Z }), x = Math.sin(f), z = Math.cos(f), B = { x: p.x + z * P.s * 0.4 - x * 0.85, z: p.z - x * P.s * 0.4 - z * 0.85 };
      if (B.z < -1.95 && Math.hypot(B.x - now.x, B.z - now.z) < (T - 0.15 * rate) * 4.5 / q && roomy(i, T, p, B, now)) { best = { i, T, p, B, now, P, play, t }; break; }
    }
  });
  if (!best) return null; const { i, T, p, now, P } = best, H = P.home, aimAt = () => pickTarget(drill.zones[Math.floor(rnd() * drill.zones.length)], gloveLeft, rnd), open = q => !own.length || team.every((m, j) => j === i || [0, 0.3].every(dt => off(pose(m, T + dt), p, q) > 0.5)); let target = aimAt(); for (let n = 0; n < 8 && !open(target); n++) target = aimAt(); if (!open(target)) return null;
  const fast = Math.max(25, kmh * (0.65 + rnd() * 0.25)), far = H.z < -13.5, end = T + (far ? 5.6 : 3); // a long way home: he turns and skates it
  const was = best.play && samplePlay(best.play, Math.max(0, best.t - 1 / 30)), v = was ? { x: (now.x - was.x) * 30, z: (now.z - was.z) * 30 } : { x: 0, z: 0 };
  const m = { player: i, s: P.s, type: 'rebound', moves: [], jinks: [], tR: T, busy: T, end, rate, steady: far ? true : 'always', quick: 11, start: { yaw: now.yaw, lean: now.lean, pitch: now.pitch, stride: now.stride, phase: now.phase }, tell: Math.min(lv.tell * rate, T * 0.3) };
  const idle = idleYaw(P); m.turn = (t, q) => { const net = to(q, { x: 0, z: GOAL_Z }), a = now.yaw + wrap(net - now.yaw) * smooth(t / (T * 0.7)); return t < T + 1 ? a : a + wrap(idle - a) * smooth((t - T - 1) / 1.2); };
  // the way home that keeps furthest from the others
  const wayHome = B => {
    const tail = x => [{ t: T + 1.3, x: B.x + clamp(x - B.x, -1, 1) * 0.35, z: B.z - 0.5, vx: clamp(x - B.x, -1, 1) * 1.5, vz: -1 }, { t: T + 2.9, x, z: -8, vx: 0, vz: -3.5 }, { t: end - 1, x: H.x, z: H.z - 0.8, vx: 0, vz: -0.3 }]; let top = -1, way;
    for (const x of [H.x * 0.8, 0, -3.4, 3.4, -5.6, 5.6].filter(x => Math.abs(x - H.x) < 6)) {
      const list = tail(x), o = { jinks: [], path: [{ t: T + 0.6, ...B, vx: 0, vz: 0 }, ...list] }; let least = 1.2;
      for (let t = T + 0.7; t < end - 1 && least > top; t += 0.2) { const h = readPath(o, t); team.forEach((q, j) => { if (j === i) return; const at = q.play && q.t + t < q.play.end ? readPath(q.play, q.t + t) : q.man.home; least = Math.min(least, Math.hypot(at.x - h.x, at.z - h.z)); }); }
      if (least > top) { top = least; way = list; } if (top >= 1.2) break;
    }
    return way;
  };
  let { B } = best, yaw = 0; const step = () => { m.path = [{ t: 0, x: now.x, z: now.z, vx: v.x, vz: v.z }, { t: T, ...B, vx: 0, vz: 0.4 }, { t: T + 0.6, x: B.x, z: Math.min(B.z + 0.1, -1.95), vx: 0, vz: 0 }, ...(far ? wayHome(B) : [{ t: end - 0.3, x: H.x, z: H.z, vx: 0, vz: 0 }]), { t: end, x: H.x, z: H.z, vx: 0, vz: 0 }]; m.skate = skate(m); const n = Math.min(m.skate.yaw.length - 2, Math.floor(T * 30)); yaw = m.skate.yaw[n] + (m.skate.yaw[n + 1] - m.skate.yaw[n]) * (T * 30 - n); };
  for (let n = 0; n < 2; n++) { step(); B = { x: p.x + Math.cos(yaw) * P.s * 0.4 - Math.sin(yaw) * 0.85, z: Math.min(-1.95, p.z - Math.sin(yaw) * P.s * 0.4 - Math.cos(yaw) * 0.85) }; } step();
  // the puck as he sees it: how far to the side and in front
  const dx = p.x - B.x, dz = p.z - B.z, a = -(dx * Math.cos(yaw) - dz * Math.sin(yaw)) * P.s, b = dx * Math.sin(yaw) + dz * Math.cos(yaw); if (Math.abs(a) > 0.75 || b < 0.3 || b > 1.3) return null;
  const back = Math.sin(to(p, target) - yaw) * -P.s > 0.6, aim = { ax: target.x, ay: target.y, az: GOAL_Z, bh: back ? 1 : 0, c: back ? -0.045 : 0.045, lx: target.x }, k = makeKeys();
  k.list[0] = { ...(best.play ? readKeys(best.play.keys, best.t) : CARRY), t: 0 };
  k.add(0.12 * q, { w: 0, y: 0, oa: 0, ob: 0 }); // the blade turns to the net once he does
  k.add(T - m.tell - 0.12 * q, { ...aim, a: a + 0.05, b: b - 0.1, y: 0.03, w: 0, tw: 0.2, cr: 0.6 }); k.add(T - m.tell, { a, b: b - 0.22, y: 0.03, oa: 0, ob: 0, w: 1 }); k.add(T, { a, b, y: 0, w: 1, tw: 0 });
  k.add(T + 0.14 * q, { a: a * 0.6, b: b + 0.25, y: 0.1 + 0.3 * target.y, tw: -0.2 }); k.add(T + 0.5 * q, { a: 0.28, b: 1.02, y: 0, w: 0.2 }); k.add(T + 0.7 * q, { ...CARRY }); m.keys = k.list;
  const from = { ...p, y: PUCK_R }; return { i, T, play: m, shot: { player: i, zone: zoneOf(target, gloveLeft), type: 'rebound', kmh: fast, from, target, ...launch(from, target, fast) } };
}
