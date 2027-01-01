// The teams: a name, four colours and how well they play. Pure. The shooters wear the first of the two you set, your own men the second;
// a season has a whole league of them. All names here are made up: the repository is public. What you type stays in the headset.
import { PAINTS, hex, css, luma } from './paint.js';
import { LEVELS } from './play.js';
import { LOGO_IDS } from './crests.js';
import { TACTICS } from './tactics.js';
export const KIT = ['Jersey', 'Stripes', 'Pants', 'Helmet'], CLUB_MAX = 10; // the areas (saved by place) and the longest name
const club = (name, ...paint) => ({ name, paint });
// Yours first, then the usual opponent, then the rest of the league. The numbers are places in PAINTS.
export const CLUBS = [club('GOOLI', 4, 0, 3, 0), club('VANTAA', 0, 8, 3, 0), club('UKKONEN', 2, 9, 2, 2), club('PAKKANEN', 5, 0, 3, 0), club('NAALIT', 0, 7, 7, 7), club('TUNTURI', 6, 0, 3, 0), club('HUURRE', 0, 5, 4, 4), club('KAIRA', 7, 2, 2, 2), club('SUSIRAJA', 8, 2, 2, 2), club('KELOT', 1, 10, 10, 10)];
// The other teams of a career (career.js): those of Suomi-sarja and Mestis, and those of SM-liiga. The junior leagues have the ones above.
export const MEN = [club('KORPIT', 2, 0, 2, 2), club('AAPA', 6, 9, 10, 0), club('MYRSKY', 3, 5, 3, 3), club('KALLIO', 7, 0, 2, 7), club('KOSKET', 4, 9, 3, 4), club('SALAMA', 9, 2, 2, 2), club('VIIMA', 0, 4, 4, 4), club('RAKKA', 8, 0, 3, 8), club('OTSO', 10, 1, 10, 10), club('KOMEETTA', 11, 2, 2, 2)];
export const TOP = [club('MAJAKKA', 0, 7, 3, 7), club('TITAANIT', 3, 8, 3, 3), club('LINNA', 7, 9, 2, 2), club('REVONTULI', 6, 5, 2, 2), club('SATAMA', 4, 0, 4, 4), club('KRUUNU', 9, 3, 3, 3), club('MERIKOTKA', 5, 3, 3, 0), club('POHJOLA', 0, 4, 3, 4), club('HIRVET', 10, 9, 2, 2), club('TUNDRA', 2, 5, 2, 2)];
// What else makes a team: its logo, its kind of hall (a place in HALLS, halls.js) and how it plays. A team with another name gets some of its own,
// always the same for the same name; `logo`, `arena` and `style` on the team itself are what you chose.
const SELF = { GOOLI: ['mask', 0, 'round'], VANTAA: ['vee', 3, 'shoot'], UKKONEN: ['bolt', 0, 'hard'], PAKKANEN: ['flake', 2, 'trap'], NAALIT: ['fox', 1, 'pass'], TUNTURI: ['fell', 1, 'crash'], HUURRE: ['shard', 3, 'pass'], KAIRA: ['auger', 2, 'shoot'], SUSIRAJA: ['wolf', 1, 'hard'], KELOT: ['pine', 2, 'trap'],
  KORPIT: ['letter', 1, 'crash'], AAPA: ['pine', 1, 'round'], MYRSKY: ['bolt', 3, 'shoot'], KALLIO: ['fell', 2, 'hard'], KOSKET: ['vee', 0, 'pass'], SALAMA: ['bolt', 2, 'shoot'], VIIMA: ['flake', 3, 'pass'], RAKKA: ['shard', 1, 'trap'], OTSO: ['bear', 1, 'hard'], KOMEETTA: ['letter', 0, 'crash'],
  MAJAKKA: ['letter', 0, 'round'], TITAANIT: ['fell', 0, 'hard'], LINNA: ['shard', 3, 'trap'], REVONTULI: ['flake', 0, 'pass'], SATAMA: ['auger', 3, 'crash'], KRUUNU: ['vee', 0, 'shoot'], MERIKOTKA: ['letter', 3, 'trap'], POHJOLA: ['bear', 0, 'pass'], HIRVET: ['letter', 2, 'hard'], TUNDRA: ['wolf', 0, 'shoot'] };
export const ARENAS = 4, numberOf = s => { let n = 11; for (const c of s) n = (n * 33 + c.codePointAt(0)) >>> 0; return n; };
export function selfOf(c) { const n = numberOf(c.name), [logo, arena, style] = SELF[c.name] ?? ['letter', n % ARENAS, TACTICS[Math.floor(n / 5) % TACTICS.length].id]; return { logo: c.logo ?? logo, arena: c.arena ?? arena, style: c.style ?? style }; }
const chosen = o => ({ ...(LOGO_IDS.includes(o?.logo) ? { logo: o.logo } : {}), ...(Number.isInteger(o?.arena) && o.arena >= 0 && o.arena < ARENAS ? { arena: o.arena } : {}), ...(TACTICS.some(t => t.id === o?.style) ? { style: o.style } : {}) });
// The two colours it is known by: the first real one it wears, and one that shows on it.
export function coloursOf(c) { const p = (c.usual ?? c.paint).map(hex), real = v => { const a = rgb(v); return Math.max(...a) - Math.min(...a) > 60; }, main = p.find(real) ?? 0x51606c; return { main, other: p.find(v => v !== main && Math.abs(luma(v) - luma(main)) > 60) ?? (luma(main) > 140 ? 0x16293a : 0xf4f7fa) }; }
export const lookOf = c => ({ ...coloursOf(c), logo: selfOf(c).logo, name: c.name });
// Colours to start from.
export const KITS = [['Blue', 4, 0, 3, 0], ['White', 0, 8, 3, 0], ['Black', 2, 9, 2, 2], ['Red', 7, 0, 3, 7], ['Green', 6, 9, 3, 0], ['Sky', 5, 0, 3, 0], ['Orange', 8, 2, 2, 2], ['Pink', 11, 0, 2, 0]].map(([name, ...paint]) => ({ name, paint }));
const fine = c => Number.isInteger(c) && !!PAINTS[c];
export function cleanClub(o, usual) { return { name: typeof o?.name === 'string' && o.name.trim() ? o.name.trim().slice(0, CLUB_MAX) : usual.name, paint: Array.isArray(o?.paint) && o.paint.length === KIT.length && o.paint.every(fine) ? [...o.paint] : [...usual.paint], level: LEVELS[o?.level] ? o.level : LEVELS[usual.level] ? usual.level : null, ...chosen(o) }; }
// The two of a quick game: [them, you].
export const cleanClubs = list => [cleanClub(list?.[0], CLUBS[1]), cleanClub(list?.[1], CLUBS[0])];
export const sameKit = (a, b) => a.name === b.name && selfOf(a).logo === selfOf(b).logo && a.paint.every((c, i) => c === b.paint[i]);
const rgb = c => [c >> 16, c >> 8 & 255, c & 255], apart = (a, b) => Math.hypot(...rgb(hex(a)).map((v, i) => v - rgb(hex(b))[i]));
// Would you mix them up on the ice?
export const alike = (a, b) => apart(a.paint[0], b.paint[0]) < 105;
// Then the other team wears its second jersey: white with its own colour, or dark when yours is light.
export function away(them, us) {
  if (!alike(them, us)) return them; const [jersey, stripes, pants, helmet] = them.paint, light = luma(hex(us.paint[0])) > 165;
  const main = [jersey, stripes, pants, helmet].find(c => c > 2 && apart(c, us.paint[0]) >= 105) ?? 7, shirt = light ? (luma(hex(main)) < 140 ? main : 3) : 0;
  return { ...them, usual: them.paint, paint: light ? [shirt, 0, pants === 0 ? 3 : pants, helmet] : [0, main, pants === 0 ? 3 : pants, 0] };
}
// The easy colours: they in orange, you in blue. Nearly everybody can tell these two apart, also who is colour-blind. Names and logos stay.
export const EASY = [[8, 2, 2, 8], [4, 0, 3, 4]];
export const easyKits = clubs => clubs.map((c, i) => ({ ...c, paint: [...EASY[i]] }));
// The number on a jersey: the colour that shows best, with another of the team's colours round it.
export function ink(paint) {
  const back = luma(hex(paint[0])), far = c => Math.abs(luma(hex(c)) - back), fill = [paint[2], paint[1], 0, 3].reduce((a, b) => (far(b) > far(a) + 25 ? b : a)), rim = [paint[1], paint[2], paint[3], 3, 0].find(c => c !== fill && c !== paint[0]) ?? fill;
  return { fill: css(hex(fill)), rim: css(hex(rim)) };
}
// The colour a team is known by, light enough to write its name with on something dark: the first real colour it wears, else white.
export function bright(paint) { const c = paint.map(hex).find(c => Math.max(...rgb(c)) - Math.min(...rgb(c)) > 60) ?? 0xf3f5f6; const [r, g, b] = rgb(c), k = Math.max(0, (150 - luma(c)) / 255); return css([r, g, b].reduce((n, v) => n * 256 + Math.round(v + (255 - v) * k), 0)); }
// Fifteen numbers for a team of its own: three lines of five. The same name always gives the same ones. 88 is the sixth man's.
export function numbersOf(name) {
  let s = 7; for (const c of name) s = (s * 31 + c.codePointAt(0)) >>> 0; const used = new Set([1, 30, 31, 35, 88]), one = () => { for (;;) { s = (s * 1664525 + 1013904223) >>> 0; const n = 2 + Math.floor(s / 2 ** 32 * 97); if (!used.has(n)) { used.add(n); return String(n); } } };
  return [0, 1, 2].map(() => Array.from({ length: 5 }, one));
}
