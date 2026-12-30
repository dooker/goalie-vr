// The teams: a name, four colours and how well they play. Pure. The shooters wear the first of the two you set, your own men the second;
// a season has a whole league of them. All names here are made up: the repository is public. What you type stays in the headset.
import { PAINTS, hex, css, luma } from './paint.js';
import { LEVELS } from './play.js';
export const KIT = ['Jersey', 'Stripes', 'Pants', 'Helmet'], CLUB_MAX = 10; // the areas (saved by place) and the longest name
const club = (name, ...paint) => ({ name, paint });
// Yours first, then the usual opponent, then the rest of the league. The numbers are places in PAINTS.
export const CLUBS = [club('GOOLI', 4, 0, 3, 0), club('VANTAA', 0, 8, 3, 0), club('UKKONEN', 2, 9, 2, 2), club('PAKKANEN', 5, 0, 3, 0), club('NAALIT', 0, 7, 7, 7), club('TUNTURI', 6, 0, 3, 0), club('HUURRE', 0, 5, 4, 4), club('KAIRA', 7, 2, 2, 2), club('SUSIRAJA', 8, 2, 2, 2), club('KELOT', 1, 10, 10, 10)];
// Colours to start from.
export const KITS = [['Blue', 4, 0, 3, 0], ['White', 0, 8, 3, 0], ['Black', 2, 9, 2, 2], ['Red', 7, 0, 3, 7], ['Green', 6, 9, 3, 0], ['Sky', 5, 0, 3, 0], ['Orange', 8, 2, 2, 2], ['Pink', 11, 0, 2, 0]].map(([name, ...paint]) => ({ name, paint }));
const fine = c => Number.isInteger(c) && !!PAINTS[c];
export function cleanClub(o, usual) { return { name: typeof o?.name === 'string' && o.name.trim() ? o.name.trim().slice(0, CLUB_MAX) : usual.name, paint: Array.isArray(o?.paint) && o.paint.length === KIT.length && o.paint.every(fine) ? [...o.paint] : [...usual.paint], level: LEVELS[o?.level] ? o.level : LEVELS[usual.level] ? usual.level : null }; }
// The two of a quick game: [them, you].
export const cleanClubs = list => [cleanClub(list?.[0], CLUBS[1]), cleanClub(list?.[1], CLUBS[0])];
export const sameKit = (a, b) => a.name === b.name && a.paint.every((c, i) => c === b.paint[i]);
const rgb = c => [c >> 16, c >> 8 & 255, c & 255], apart = (a, b) => Math.hypot(...rgb(hex(a)).map((v, i) => v - rgb(hex(b))[i]));
// Would you mix them up on the ice?
export const alike = (a, b) => apart(a.paint[0], b.paint[0]) < 105;
// Then the other team wears its second jersey: white with its own colour, or dark when yours is light.
export function away(them, us) {
  if (!alike(them, us)) return them; const [jersey, stripes, pants, helmet] = them.paint, light = luma(hex(us.paint[0])) > 165;
  const main = [jersey, stripes, pants, helmet].find(c => c > 2 && apart(c, us.paint[0]) >= 105) ?? 7, shirt = light ? (luma(hex(main)) < 140 ? main : 3) : 0;
  return { ...them, paint: light ? [shirt, 0, pants === 0 ? 3 : pants, helmet] : [0, main, pants === 0 ? 3 : pants, 0] };
}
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
