// The star of every team: one man of the first line with a trick of his own, and a golden helmet like the best scorer of a team in Finland. You learn his trick by facing him. Pure.
// match.js lets him play like that, gamepages.js tells about him before a game, main.js keeps what he did to you.
import { ROSTER } from './match.js';
import { numbersOf } from './clubs.js';
export const SNIPERS = 'goalie-trainer-snipers', KNOWN = 3; // after so many of his shots you know his trick
// slot: his place on the line (0 center, 1 and 2 the wings, 3 a defender). want: how much sooner he shoots, far: from the blue line; find: how much more the others look for him; once: how much more often he shoots a pass straight away.
// hard: how hard against the others. sharp: so many leagues quicker off the stick. types, zones, moves: what he does then; no moves when the pass comes straight to him.
const trick = (id, name, slot, about, tip, o) => ({ id, name, slot, about, tip, want: 1.5, far: 1, find: 1.5, once: 1, hard: 1, sharp: 0, types: null, zones: null, moves: null, ...o });
export const TRICKS = [
  trick('once', 'One-timer', 2, 'He shoots the pass straight away, and hard.', 'Slide across with the pass. Be set before it reaches him.', { want: 0.7, find: 3.6, once: 3.5, hard: 1.15, types: ['snap'] }),
  trick('roof', 'Top shelf', 1, 'He looks for the space under the crossbar.', 'Stay up a moment longer, with your hands high.', { types: ['wrist', 'snap'], zones: ['GH', 'BH', 'GH', 'BH', 'TC'] }),
  trick('bomb', 'Blue line bomb', 3, 'The hardest slap shot of the league, from far away.', 'Come out a step and find the puck early.', { want: 1.1, far: 5, find: 3.2, hard: 1.3, types: ['slap'] }),
  trick('deke', 'Patient hands', 0, 'He fakes a shot and waits until you go down.', 'Stay on your feet. Let him move first.', { want: 1.3, types: ['snap', 'backhand'], moves: ['fakeshot', 'dangle'], zones: ['GH', 'BH', 'GL', 'BL'] }),
  trick('legs', 'Between the legs', 0, 'He looks at a corner and shoots between your legs.', 'Knees together, stick on the ice, whatever his eyes say.', { types: ['wrist', 'snap'], moves: ['lookoff'], zones: ['5H'] }),
  trick('quick', 'Quick release', 1, 'The puck is gone before you see him load.', 'Be set as soon as he has the puck.', { want: 2, sharp: 2, types: ['snap'] }),
];
export const trickOf = id => TRICKS.find(t => t.id === id) ?? null;
const sum = name => { let s = 79; for (const c of name) s = Math.imul(s ^ c.codePointAt(0), 16777619) >>> 0; s = Math.imul(s ^ s >>> 13, 1540483477) >>> 0; return (s ^ s >>> 15) >>> 0; };
// The star of a team, always the same one for the same name. own: your team, whose men keep their numbers. { i: his place in the team, no, trick }
export function starOf(name, own = false) { const t = TRICKS[sum(name) % TRICKS.length]; return { i: t.slot, no: (own ? ROSTER[1] : numbersOf(name))[0][t.slot], trick: t.id }; }
// For a game (match.js): [theirs, yours], with everything about their tricks.
export const starsOf = clubs => clubs.map((c, t) => { const s = starOf(c.name, t === 1); return { no: s.no, trick: trickOf(s.trick) }; });
/* ---------- what you know of them ---------- */
// The book: { 'TEAM NAME': [shots on your net, saves] }, over all your games against them.
const num = v => Number.isInteger(v) && v >= 0;
export function cleanBook(o) { const b = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o).slice(0, 300)) if (Array.isArray(v) && v.length === 2 && v.every(num) && v[1] <= v[0]) b[k.slice(0, 24)] = [...v]; return b; }
export const faced = (book, name, saved) => { const [a, b] = book[name] ?? [0, 0]; return { ...book, [name]: [a + 1, b + (saved ? 1 : 0)] }; };
export const knows = (book, name) => (book[name]?.[0] ?? 0) >= KNOWN;
// What the scouting report says about him: { no, title, about, tip, line }
export function reportOf(book, name) {
  const s = starOf(name), t = trickOf(s.trick), [n, saves] = book[name] ?? [0, 0], left = KNOWN - n, line = n ? `Against you: ${n} ${n === 1 ? 'shot' : 'shots'}, ${n - saves} in` : 'You have not faced him yet';
  return n >= KNOWN ? { ...s, known: true, title: t.name, about: t.about, tip: t.tip, line } : { ...s, known: false, title: 'His trick: ?', about: 'He wears the golden helmet.', tip: `Face ${left} ${left === 1 ? 'shot' : 'shots'} of his and you know his trick.`, line };
}
