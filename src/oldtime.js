// Old-time hockey: one quick game as in the seventies. Pure: who wears what, how the hall is lit and how rough it is. arena.js and world.js have the rink,
// player.js the men without helmets, head.js the old mask. Nothing here changes what you have chosen for yourself: it is worn for one game and then put away.
// The shapes that stop pucks stay the same too: brown leather is only a look.
export const OLD = 'old', YEAR = 1974, isOld = where => where === OLD;
const CREAM = 1, BLACK = 2, TAN = 10, LEATHER = { pads: [TAN, TAN, BLACK], glove: [TAN, TAN, BLACK], blocker: [TAN, TAN, BLACK], stick: [CREAM, CREAM, CREAM] };
// A set of gear in leather and wood. The jersey keeps its colours; who made it is not written on anything.
export function oldGear(gear) {
  const out = structuredClone(gear); for (const [p, c] of Object.entries(LEATHER)) out[p] = { ...out[p], name: '', make: p === 'stick' ? out[p].make : 'halla', paint: out[p].paint.map((_, i) => (i < 3 ? c[i] : null)) }; out.jersey.name = ''; return out;
}
export const HAIR = [0x3a2616, 0x17110d, 0x8a6230, 0x5c3318, 0x2a1c12, 0x7c4a22]; // everybody's own, by his place in the team
export const LIGHT = { sky: 0xffe9cc, ground: 0x9a8468, much: 1.95, sun: 0xffdcae, strong: 1.25, ice: [0.9, 0.82, 0.69] }; // a few bulbs under tin shades
export const ROUGH = 0.5; // how much the teams hate each other, on rivals.js' scale
// What people wear in the stand.
export const COATS = [0x4a3a2a, 0x2e2a28, 0x5a4a38, 0x3a4048, 0x6b5a44, 0x252b33, 0x7a6a50, 0x50322a, 0x3d4a3a, 0x86765e];
// No goal song from a loudspeaker yet: somebody plays the organ.
export const songOf = (song, old) => (old && song !== 'none' ? 'organ' : song);
