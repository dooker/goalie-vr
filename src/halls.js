// Where a team plays at home: the kind of hall, its name, colours and sponsors. Pure; arena.js and world.js draw it.
// All sponsors are made up (Finnish words for snow and ice, and what they might sell). No real brands: the repository is public.
import { luma } from './paint.js';
import { coloursOf, numberOf, selfOf } from './clubs.js';
export const HALLS = [{ id: 'big', name: 'Big arena' }, { id: 'barn', name: 'Old barn' }, { id: 'small', name: 'Small hall' }, { id: 'glass', name: 'Glass hall' }];
// Under the open sky, for one game: whose ice it is stays the same.
export const OUTSIDE = [{ id: 'lake', name: 'Frozen lake' }, { id: 'stadium', name: 'Stadium' }], outsideOf = id => (OUTSIDE.some(o => o.id === id) ? id : null);
const NAVY = '#0b2233', RED = '#d8212f', BLUE = '#1d5fb8';
// [name, the board, the letters]
export const SPONSORS = [['ROUTA', '#ffffff', NAVY], ['HALLA', BLUE, '#f6fafc'], ['TUISKU', '#ffffff', '#1f7a4a'], ['LOSKA BOOTS', '#5b3a21', '#ffe9c9'], ['PYRY PIZZA', '#ffd447', '#b3131f'], ['SOHJO SODA', '#e3f4ff', '#0b63a8'], ['KINOS COFFEE', '#2b1a12', '#f0c98a'], ['TYKKY TRUCKS', '#f26a21', '#16202a'], ['NUOSKA NOODLES', '#ffffff', RED], ['RAILO REPAIRS', '#16202a', '#ffd447'], ['HYYDE HOT DOGS', '#b3131f', '#fff3c4'], ['AVANTO SWIMWEAR', '#0d8a9e', '#ffffff'], ['KUURA CANDY', '#f7b7d4', '#7a1450'], ['VITI VACUUMS', '#ffffff', '#5a2ea6'], ['UISKO UMBRELLAS', '#1f7a4a', '#ffffff'], ['RIITE RAZORS', '#dfe6ea', '#16202a']];
// Which of them are on the boards of the teams that come with the game.
const ADS = { GOOLI: [0, 1, 2], VANTAA: [4, 9, 13, 0], UKKONEN: [7, 6, 10], PAKKANEN: [5, 12, 8], NAALIT: [3, 10, 14], TUNTURI: [6, 14, 2], HUURRE: [11, 5, 15], KAIRA: [9, 7, 4], SUSIRAJA: [7, 3, 6], KELOT: [14, 15, 11] };
export function hallOf(club, where = null) {
  const n = Math.floor(numberOf(club.name) / 7), { logo, arena } = selfOf(club), ads = ADS[club.name] ?? [0, 5, 10].map(i => (n + i) % SPONSORS.length), { main, other } = coloursOf(club);
  return { kind: outsideOf(where) ?? HALLS[arena].id, name: `${club.name} ${{ lake: 'LAKE', stadium: 'STADIUM' }[where] ?? ['ARENA', 'BARN', 'HALL', 'DOME'][arena]}`, club: club.name, logo, ads: ads.map(i => SPONSORS[i]), main, other, ink: luma(main) > 150 ? '#0b2233' : '#ffffff' };
}
export const hallKey = (club, where = null) => { const h = hallOf(club, where); return [h.kind, h.name, h.logo, h.main, h.other].join('|'); };
