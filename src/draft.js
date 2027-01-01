// Draft day: in the summer you turn eighteen the big league picks its young players, one name after the other. The better your seasons, the earlier your name. Pure. hall.js builds the hall, main.js lets you sit in it.
import { ageOf, lineOf } from './career.js';
import { rng } from './dice.js';
export const ROUNDS = 7, FIRST_AGE = 17, LAST_AGE = 20, SHOWN = 3; // how old you are when a season ends before a draft; how many names you hear before yours
const team = (name, ...paint) => ({ name, paint });
// Sixteen made-up teams from over the ocean, with their colours (paint.js), in the order they pick.
export const BIG = [team('STONEPORT', 2, 8, 2, 2), team('RIVERTON', 4, 0, 3, 4), team('IRONFORD', 7, 2, 2, 7), team('GLACIER', 5, 0, 3, 0), team('EASTHAVEN', 6, 9, 2, 6), team('REDCLIFF', 7, 0, 3, 7), team('SNOWRIDGE', 0, 5, 3, 0), team('PINEFALLS', 6, 0, 2, 2), team('WESTMOOR', 3, 9, 3, 3), team('BLUEWATER', 4, 5, 3, 0), team('FROSTBERG', 0, 4, 4, 4), team('OAKDALE', 8, 0, 2, 8), team('GREYHILL', 2, 0, 2, 0), team('SUNDVALE', 9, 3, 3, 3), team('NORTHPEAK', 3, 7, 3, 3), team('LONGSHORE', 5, 9, 3, 5)];
export const PICKS = BIG.length * ROUNDS, th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), one = L => (L.percent == null ? -8 : clamp(L.percent - 76, -12, 14)) + 4 * (L.level - 1) + (L.champion ? 3 : 0) + (L.games ? 4 * L.stars / L.games : 0);
// What your seasons are worth: the last one counts most. Medals with the national team too.
export function worthOf(C) { const l = [...C.past, lineOf(C)].slice(-4); let sum = 0, all = 0; l.forEach((L, i) => { const w = 1.8 ** i; sum += w * one(L); all += w; }); return sum / all + C.medals.filter(m => m.place < 4).reduce((s, m) => s + (4 - m.place) * 1.5, 0); }
const STEPS = [[24, 1], [19, 5], [14, 14], [10, 28], [5, 56], [0, 84], [-4, PICKS]]; // what it is worth, and the number of the pick
export const LEAST = STEPS.at(-1)[0];
export const canBe = C => !!C && C.now?.champion != null && !C.draft && C.stay !== C.year && ageOf(C) >= FIRST_AGE && ageOf(C) <= LAST_AGE;
export function pickOf(C) {
  const r = rng((C.seed + C.year * 3001 + 17) >>> 0); r(); const w = worthOf(C) + (r() - 0.5) * 3; if (w < LEAST) return null; if (w >= STEPS[0][0]) return 1;
  const k = STEPS.findIndex(s => w >= s[0]), [a, p] = STEPS[k - 1], [b, q] = STEPS[k]; return clamp(Math.round(p * (q / p) ** ((a - w) / (a - b))), 1, PICKS);
}
export const roundOf = no => Math.ceil(no / BIG.length), teamAt = no => BIG[(no - 1) % BIG.length];
export const bonusOf = no => Math.max(100, Math.round(3000 / no ** 0.55 / 50) * 50); // euros, once
const WHO = ['a center', 'a winger', 'a defender', 'a big defender', 'a fast winger', 'a tall center', 'a goalie'], FROM = ['Finland', 'Sweden', 'Canada', 'Czechia', 'Switzerland', 'Latvia', 'Germany', 'Slovakia', 'Finland'];
// The evening: the names before yours, then you. { calls: [{ no, team, who }], no, team, round, bonus }, or null when nobody picks you.
export function eveningOf(C) {
  const no = pickOf(C); if (no == null) return null; const r = rng((C.seed * 7 + C.year * 11) >>> 0); r(); const from = Math.max(1, no - SHOWN); let was = -1; const calls = Array.from({ length: no - from }, (_, i) => { let k = Math.floor(r() * WHO.length); if (k === was) k = (k + 1) % WHO.length; was = k; return { no: from + i, team: teamAt(from + i), who: `${WHO[k]} from ${FROM[Math.floor(r() * FROM.length)]}` }; });
  return { calls, no, team: teamAt(no), round: roundOf(no), bonus: bonusOf(no) };
}
// What is kept in the career.
export const keep = (C, E) => ({ ...C, draft: { year: C.year, no: E.no, team: E.team.name } });
export const later = C => ({ ...C, stay: C.year }); // not this summer
/* ---------- the evening, second by second ---------- */
export const NIGHT = { dark: 1.5, hello: 4.5, think: 2.6, name: 3.4, yours: 4.2 }; // the lights go down; good evening; a team thinks; a name is read; the long wait before yours
// t: seconds since you sat down. { part: 'dark' | 'hello' | 'think' | 'name' | 'yours' | 'you', i (which call), k (0 to 1 in this part) }
export function partAt(t, calls) {
  if (t < NIGHT.dark) return { part: 'dark', i: -1, k: t / NIGHT.dark }; t -= NIGHT.dark; if (t < NIGHT.hello) return { part: 'hello', i: -1, k: t / NIGHT.hello }; t -= NIGHT.hello; const each = NIGHT.think + NIGHT.name, i = Math.floor(t / each);
  if (i < calls) { const u = t - i * each; return u < NIGHT.think ? { part: 'think', i, k: u / NIGHT.think } : { part: 'name', i, k: (u - NIGHT.think) / NIGHT.name }; } t -= calls * each; return t < NIGHT.yours ? { part: 'yours', i: calls, k: t / NIGHT.yours } : { part: 'you', i: calls, k: Math.min(1, (t - NIGHT.yours) / 3) };
}
// The jersey: somebody holds it out; you take it with one hand and pull it over your head. here: where it hangs, hand: the nearest of your hands, eye: your eyes. Returns 'take' or 'on' the moment it happens.
export function makeShirt() { const s = { state: 'held', t: 0, at: null }; return Object.assign(s, { step(dt, { here, hands, eye }) { s.t += dt; if (s.state === 'held') { s.at = here; const h = hands.find(h => Math.hypot(h.x - here.x, h.y - here.y, h.z - here.z) < 0.24); if (h) { s.state = 'yours'; return 'take'; } return null; } if (s.state === 'yours') { const h = hands.reduce((a, b) => (a.y > b.y ? a : b)); s.at = { x: h.x, y: h.y - 0.3, z: h.z }; if (h.y > eye.y + 0.05 && Math.hypot(h.x - eye.x, h.z - eye.z) < 0.55) { s.state = 'on'; return 'on'; } } return null; } }); }
