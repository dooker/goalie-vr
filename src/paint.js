// Colours and brand names of your own gear. Pure: gear.js puts them on, pages.js lets you choose. The brands are made up; a real
// one may be typed in by whoever owns the headset, but none is shipped here: the repository is public.
export const PAINTS = [['White', 0xf3f5f6], ['Cream', 0xe9e4d8], ['Black', 0x1b1f24], ['Navy', 0x16293a], ['Blue', 0x1d5fb8], ['Sky', 0x6fc3ea], ['Green', 0x1f7a4a], ['Red', 0xc4202c], ['Orange', 0xee7623], ['Yellow', 0xf2c230], ['Brown', 0x8a5a34], ['Pink', 0xe86aa6]];
const [W, C, K, N, B, Y, G, R, O, S, T] = PAINTS.map((p, i) => i);
export const PARTS = [['pads', 'Pads'], ['glove', 'Catcher'], ['blocker', 'Blocker'], ['stick', 'Stick'], ['jersey', 'Jersey']];
export const SLOTS = ['Main', 'Second', 'Third'];
// each part: main, second and third colour
export const SETS = [
  { id: 'gooli', name: 'I Gooli!', pads: [W, R, N], glove: [W, R, N], blocker: [W, R, N], stick: [C, R, K], jersey: [N, R, S] },
  { id: 'white', name: 'All white', pads: [W, W, K], glove: [W, W, K], blocker: [W, W, K], stick: [W, K, K], jersey: [W, N, K] },
  { id: 'night', name: 'Night', pads: [K, B, Y], glove: [K, B, Y], blocker: [K, B, Y], stick: [K, B, K], jersey: [K, B, Y] },
  { id: 'old', name: 'Old school', pads: [T, C, K], glove: [T, C, K], blocker: [T, C, K], stick: [C, T, K], jersey: [G, C, S] },
  { id: 'blaze', name: 'Blaze', pads: [O, K, W], glove: [O, K, W], blocker: [O, K, W], stick: [W, O, K], jersey: [K, O, W] },
];
export const BRANDS = ['', 'I GOOLI!', 'ROUTA', 'HALLA'], BRAND_MAX = 10;
export const plain = () => dress('gooli', '');
export function dress(id, brand = '') { const s = SETS.find(s => s.id === id) ?? SETS[0]; return { brand, ...Object.fromEntries(PARTS.map(([p]) => [p, [...s[p]]])) }; }
export const setOf = gear => SETS.find(s => PARTS.every(([p]) => s[p].every((c, i) => c === gear[p][i])))?.id;
export function cleanGear(g) { const out = plain(); for (const [p] of PARTS) if (Array.isArray(g?.[p]) && g[p].length === 3 && g[p].every(c => PAINTS[c])) out[p] = [...g[p]]; out.brand = typeof g?.brand === 'string' ? g.brand.slice(0, BRAND_MAX) : ''; return out; }
export const hex = i => PAINTS[i][1], css = i => '#' + hex(i).toString(16).padStart(6, '0');
// dark letters on a light colour, light ones on a dark colour
export const ink = i => { const c = hex(i); return (0.3 * (c >> 16) + 0.59 * (c >> 8 & 255) + 0.11 * (c & 255)) > 140 ? '#16293a' : '#f3f5f6'; };
