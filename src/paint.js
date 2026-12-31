// Colours, brands and names of your own gear. Pure: makes.js has the shapes and pictures of each brand, gear.js puts them on, pages.js
// lets you choose. The brands are made up; a real one may be typed in by whoever owns the headset, but none is shipped here: the repository is public.
export const PAINTS = [['White', 0xf3f5f6], ['Cream', 0xe9e4d8], ['Black', 0x1b1f24], ['Navy', 0x16293a], ['Blue', 0x1d5fb8], ['Sky', 0x6fc3ea], ['Green', 0x1f7a4a], ['Red', 0xc4202c], ['Orange', 0xee7623], ['Yellow', 0xf2c230], ['Brown', 0x8a5a34], ['Pink', 0xe86aa6],
  ['Gold', 0xd9a21b], ['Silver', 0xa9b6c0], ['Purple', 0x6a35a8], ['Mint', 0x35d0b0], ['Lime', 0xb4e02c], ['Copper', 0xb96a3c]]; // from the 13th on they are prizes (tasks.js), and the last two are in the shop (money.js). Saved by place: only ever add at the end
const [W, C, K, N, B, Y, G, R, O, S, T] = PAINTS.map((p, i) => i);
export const PARTS = [['pads', 'Pads'], ['glove', 'Catcher'], ['blocker', 'Blocker'], ['stick', 'Stick'], ['jersey', 'Jersey']];
// What can be painted. The first four are the same for every piece, so they can be set for all at once. Saved by place in the list: only ever add at the end.
export const AREAS = {
  all: ['Main', 'Second', 'Third', 'Name'],
  pads: ['Front', 'Stripes', 'Shapes', 'Name', 'Sides', 'Edge', 'Straps', 'Calf'],
  glove: ['Back', 'Stripes', 'Trim', 'Name', 'The T', 'Binding', 'Palm', 'Webbing'],
  blocker: ['Board', 'Stripes', 'Lines', 'Name', 'Binding', 'Cuff', 'Palm', 'Inside'],
  stick: ['Paddle', 'Stripes', 'Grip', 'Name', 'Shaft', 'Blade', 'Blade tape'],
  jersey: ['Body', 'Stripes', 'Lines', 'Name', 'Shoulders', 'Sleeves', 'Hem', 'Pants'],
};
export const NAME = 3, FIXED = 3; // the name's place in the lists; how many areas always have a colour. The others are null until chosen, and then look as in FOLLOW.
const as = area => ({ as: area }), LEATHER = 0x241a14, TAN = 0xb98350;
const FOLLOW = {
  pads: { 4: as(0), 5: as(1), 6: LEATHER, 7: as(2) }, glove: { 4: as(1), 5: LEATHER, 6: TAN, 7: 0x2b2019 }, blocker: { 4: LEATHER, 5: as(2), 6: TAN, 7: as(2) },
  stick: { 4: as(0), 5: 0x1b1f24, 6: as(5) }, jersey: { 4: as(1), 5: as(0), 6: as(1), 7: 0x16202a },
};
// The brands. on: the area the name stands on, piece by piece; follow: where an unpainted area looks different from FOLLOW.
export const MAKES = [
  { id: 'gooli', name: 'I GOOLI!', note: 'the usual look', on: {} },
  { id: 'routa', name: 'ROUTA', note: 'square and flat', on: { pads: 1, glove: 1, blocker: 1, jersey: 1 }, follow: { stick: { 6: 0xf3f5f6 }, jersey: { 4: as(0) } } },
  { id: 'halla', name: 'HALLA', note: 'round and classic', on: {}, follow: { glove: { 5: 0x5b3a22 }, blocker: { 4: 0x5b3a22 }, pads: { 5: as(0) }, stick: { 5: as(0), 6: 0x1b1f24 }, jersey: { 4: as(0) } } },
  { id: 'tuisku', name: 'TUISKU', note: 'curved and light', on: {}, follow: { stick: { 5: as(1), 6: as(5) }, jersey: { 4: as(0) } } },
];
export const makeOf = id => MAKES.find(m => m.id === id) ?? MAKES[0], NAME_MAX = 10;
// ready colours for each part: main, second and third
export const SETS = [
  { id: 'gooli', name: 'I Gooli!', pads: [W, R, N], glove: [W, R, N], blocker: [W, R, N], stick: [C, R, K], jersey: [N, R, S] },
  { id: 'white', name: 'All white', pads: [W, W, K], glove: [W, W, K], blocker: [W, W, K], stick: [W, K, K], jersey: [W, N, K] },
  { id: 'night', name: 'Night', pads: [K, B, Y], glove: [K, B, Y], blocker: [K, B, Y], stick: [K, B, K], jersey: [K, B, Y] },
  { id: 'old', name: 'Old school', pads: [T, C, K], glove: [T, C, K], blocker: [T, C, K], stick: [C, T, K], jersey: [G, C, S] },
  { id: 'blaze', name: 'Blaze', pads: [O, K, W], glove: [O, K, W], blocker: [O, K, W], stick: [W, O, K], jersey: [K, O, W] },
  // prizes (tasks.js)
  { id: 'gold', name: 'Golden', prize: true, pads: [12, K, W], glove: [12, K, W], blocker: [12, K, W], stick: [K, 12, 12], jersey: [K, 12, W] },
  { id: 'aurora', name: 'Aurora', prize: true, pads: [N, 15, 14], glove: [N, 15, 14], blocker: [N, 15, 14], stick: [N, 15, 15], jersey: [N, 15, 14] },
  { id: 'royal', name: 'Royal', prize: true, pads: [14, 12, W], glove: [14, 12, W], blocker: [14, 12, W], stick: [W, 14, 12], jersey: [14, 12, W] },
];
const ids = PARTS.map(p => p[0]), blank = (part, three) => AREAS[part].map((a, i) => (i < FIXED ? three[i] : null));
export const partsOf = part => (part === 'all' ? ids : [part]);
// a piece: { make, name, paint: a colour (its place in PAINTS) or null for each area }
export const plain = () => Object.fromEntries(ids.map(p => [p, { make: 'gooli', name: '', paint: blank(p, SETS[0][p]) }]));
// ready colours on these parts; brand and name stay
export function dress(gear, id, part = 'all') { const s = SETS.find(s => s.id === id) ?? SETS[0]; for (const p of partsOf(part)) gear[p].paint = blank(p, s[p]); return gear; }
export const setOf = (gear, part = 'all') => SETS.find(s => partsOf(part).every(p => gear[p].paint.every((c, i) => c === (i < FIXED ? s[p][i] : null))))?.id;
// what all these parts agree on, or undefined
export const shared = (gear, part, f) => { const all = partsOf(part).map(p => f(gear[p], p)); return all.every(v => v === all[0]) ? all[0] : undefined; };
// Whatever was saved. Before 0.13 a piece was a list of three colours, and one name was on everything.
export function cleanGear(g) {
  const out = plain(), one = typeof g?.brand === 'string' ? g.brand : '', fine = c => Number.isInteger(c) && !!PAINTS[c];
  for (const p of ids) {
    const was = g?.[p], list = Array.isArray(was) ? was : was?.paint, o = out[p]; o.name = (typeof was?.name === 'string' ? was.name : one).slice(0, NAME_MAX); o.make = makeOf(was?.make).id;
    if (Array.isArray(list) && list.slice(0, FIXED).length === FIXED && list.slice(0, FIXED).every(fine)) o.paint = AREAS[p].map((a, i) => (fine(list[i]) ? list[i] : null));
  }
  if (CAGES.includes(g?.cage)) out.cage = g.cage; return out;
}
export const CAGES = ['black', 'gold']; // of the mask, from the shop; without one it is steel
export const hex = i => PAINTS[i][1], css = c => '#' + c.toString(16).padStart(6, '0');
export const luma = c => 0.3 * (c >> 16) + 0.59 * (c >> 8 & 255) + 0.11 * (c & 255); // how light it looks: 0..255
// The colour of every area of a piece, as numbers. A name nobody painted is dark on a light colour and light on a dark one.
export function tints(part, piece) {
  const m = makeOf(piece.make), rule = { ...FOLLOW[part], ...m.follow?.[part] };
  const at = i => { const c = piece.paint[i]; if (c != null) return hex(c); if (i === NAME) return luma(at(m.on[part] ?? 0)) > 140 ? 0x16293a : 0xf3f5f6; const r = rule[i]; return typeof r === 'number' ? r : at(r.as); };
  return AREAS[part].map((a, i) => at(i));
}
