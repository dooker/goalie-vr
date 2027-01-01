// The saves you keep, to watch them again later. Pure: main.js stores them, pages.js lists them, replay.js shows them.
// What is kept is how everybody stood at each moment, not the plan it was worked out from: a later version of the game
// plans other moves from the same plan, and an old save must not change.
import { SHOW, clip, piece } from './tape.js';
import { PLACES } from './logic.js';
import { nameOf } from './signature.js';
export const KEEPS = 'goalie-trainer-save:', MOST = 24, BEST = 6; // start of the storage key (one key for each save), how many can be kept, how many a round remembers by itself
const HZ = 45, SLOW = 29; // poses each second (the puck and the gear: every frame there was), numbers in a moment (SLOTS in tape.js)

// How good a save was: a hard shot, little time, far from the body. time: seconds from the blade to the save, reach: metres from the head to where it was going.
export const worth = ({ kmh, time, reach, caught }) => kmh / 100 + 1.2 * Math.min(0.7, Math.max(0, 0.9 - time)) + 1.2 * Math.min(1, Math.abs(reach)) + (caught ? 0.15 : 0);
// Is this save one to shout about? Compared with the others of the same game, so it works in every league. before: how good they were.
export const isBig = (w, before) => (before.length < 3 ? w > 1.25 : before.filter(v => v < w).length >= 0.6 * before.length);
export const best = (list, film, most = BEST) => [...list, film].sort((a, b) => b.worth - a.worth).slice(0, most);

const place = id => (id === 'TC' ? 'Top center' : PLACES.find(p => p[0] === id)?.[1] ?? 'Save');
export const titleOf = o => `${nameOf(o.sig) || place(o.place)}, ${Math.round(o.kmh)} km/h`; // sig: a signature save is called by its name (signature.js)
export const touchOf = part => ({ glove: 'caught', 'open glove': 'off the glove', 'closed glove': 'off the glove', post: 'off the post' }[part] ?? (part ? `off the ${part}` : 'saved'));

/* ---------- a pose as a row of numbers ---------- */
const FLAT = ['s', 'x', 'z', 'yaw', 'lean', 'pitch', 'stride', 'phase', 'tw', 'cr'], BLADE = ['a', 'b', 'y', 'th', 'loft'], LOOK = ['x', 'y', 'z'], WIDE = FLAT.length + BLADE.length + LOOK.length;
const TURNS = [FLAT.indexOf('yaw'), FLAT.length + BLADE.indexOf('th')]; // directions: the short way round
const flat = p => [...FLAT.map(k => p[k] ?? 0), ...BLADE.map(k => p.blade[k]), ...LOOK.map(k => p.look[k])];
function pose(a, i, j, k) { // between row i and row j
  const v = n => { const p = a[i * WIDE + n]; let d = a[j * WIDE + n] - p; if (TURNS.includes(n)) d = Math.atan2(Math.sin(d), Math.cos(d)); return p + d * k; }, o = { blade: {}, look: {} };
  FLAT.forEach((f, n) => { o[f] = v(n); }); BLADE.forEach((f, n) => { o.blade[f] = v(FLAT.length + n); }); LOOK.forEach((f, n) => { o.look[f] = v(FLAT.length + BLADE.length + n); }); return o;
}
const text = list => { const b = new Uint8Array(Float32Array.from(list).buffer); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); };
const numbers = s => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new Float32Array(b.buffer); };

// film: see main.js. poseOf(man, i): how he stood. about: what to say of it. Times are counted from the moment the puck left the blade.
export function pack(film, poseOf, about, now = Date.now()) {
  const T = film.tape, t0 = film.released, c = clip(t0, film.end, T.from, T.until, SHOW.saved), list = piece(T.moments, c.from, c.to).moments, n = Math.max(2, Math.ceil((c.to - c.from) * HZ) + 1), rows = film.men.map(() => []);
  for (let j = 0; j < n; j++) T.at(c.from + (c.to - c.from) * j / (n - 1)).men.forEach((m, i) => rows[i].push(flat(poseOf(m, i))));
  return { v: 1, id: now.toString(36), at: now, ...about, left: film.left, standY: film.standY, vr: film.vr, ...(film.kits ? { kits: film.kits.map(({ name, paint }) => ({ name, paint })) } : {}), end: film.end - t0, from: film.from, stood: film.stood ?? null, span: [c.from - t0, c.to - t0],
    men: film.men.map((m, i) => ({ defend: !!m.defend, front: !!m.front, ...(m.no ? { no: m.no } : {}), p: text(rows[i].every(r => r.every((v, k) => v === rows[i][0][k])) ? rows[i][0] : rows[i].flat()) })), // who only stands there takes one row
    t: text(list.map(m => m.at - t0)), n: text(list.flatMap(m => m.n)) };
}
// Back to a film that can be shown.
export function unpack(o) {
  const t = numbers(o.t), n = numbers(o.n), [a, b] = o.span, men = o.men.map(m => numbers(m.p)); if (!t.length || n.length !== t.length * SLOW || men.some(p => !p.length || p.length % WIDE)) throw new Error('not a whole save');
  const list = Array.from(t, (at, i) => ({ at, n: Array.from(n.subarray(i * SLOW, (i + 1) * SLOW)), men: [] })), T = piece(list);
  const at = s => { const k = Math.min(1, Math.max(0, (s - a) / (b - a || 1))); return { n: T.at(s).n, men: men.map(p => { const last = p.length / WIDE - 1, i = Math.min(last, Math.floor(k * last)), j = Math.min(last, i + 1); return { pose: pose(p, i, j, k * last - i) }; }) }; };
  return { saved: true, released: 0, end: o.end, from: o.from, stood: o.stood, left: o.left, standY: o.standY, vr: o.vr, men: o.men, kits: Array.isArray(o.kits) ? o.kits : null, kept: o.id, tape: { at, from: T.from, until: T.until } };
}
const fine = Number.isFinite;
export const isKeep = o => !!o && o.v === 1 && typeof o.id === 'string' && fine(o.at) && fine(o.kmh) && fine(o.end) && fine(o.standY) && !!o.from && fine(o.from.x) && fine(o.from.z) && Array.isArray(o.span) && o.span.every(fine) && Array.isArray(o.men) && o.men.length > 0 && o.men.every(m => typeof m.p === 'string') && typeof o.t === 'string' && typeof o.n === 'string';
// Everything kept in this browser, the newest first. box: localStorage, or something like it.
export function readKeeps(box) {
  const out = []; for (let i = 0; i < box.length; i++) { const k = box.key(i); if (!k?.startsWith(KEEPS)) continue; try { const o = JSON.parse(box.getItem(k)); if (isKeep(o) && k === KEEPS + o.id) out.push(o); } catch {} }
  return out.sort((a, b) => b.at - a.at);
}
