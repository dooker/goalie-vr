// Where a team plays at home: the kind of hall, its name, colours and sponsors. Pure; arena.js and world.js draw it.
// All sponsors are made up (Finnish words for snow and ice, and what they might sell). No real brands: the repository is public.
import { luma } from './paint.js';
import { coloursOf, numberOf, selfOf } from './clubs.js';
import { OLD } from './oldtime.js';
export const HALLS = [{ id: 'big', name: 'Big arena' }, { id: 'barn', name: 'Old barn' }, { id: 'small', name: 'Small hall' }, { id: 'glass', name: 'Glass hall' }];
// Under the open sky, for one game: whose ice it is stays the same.
export const OUTSIDE = [{ id: 'lake', name: 'Frozen lake' }, { id: 'stadium', name: 'Stadium' }], outsideOf = id => (id === OLD || OUTSIDE.some(o => o.id === id) ? id : null);
export const PLACES = [...OUTSIDE, { id: OLD, name: 'In 1974' }]; // and the rink of the old days (oldtime.js), which has a roof
const NAVY = '#0b2233', RED = '#d8212f', BLUE = '#1d5fb8';
// [name, the board, the letters, its picture (ads.js), how it is written: 0 leaning, 1 straight, 2 with feet, 3 wide]
export const SPONSORS = [['ROUTA', '#ffffff', NAVY, 'flake', 0], ['HALLA', BLUE, '#f6fafc', 'peak', 0], ['TUISKU', '#ffffff', '#1f7a4a', 'wind', 0], ['LOSKA BOOTS', '#5b3a21', '#ffe9c9', 'boot', 2], ['PYRY PIZZA', '#ffd447', '#b3131f', 'slice', 0], ['SOHJO SODA', '#e3f4ff', '#0b63a8', 'bottle', 0], ['KINOS COFFEE', '#2b1a12', '#f0c98a', 'cup', 2], ['TYKKY TRUCKS', '#f26a21', '#16202a', 'truck', 1], ['NUOSKA NOODLES', '#ffffff', RED, 'bowl', 1], ['RAILO REPAIRS', '#16202a', '#ffd447', 'gear', 1], ['HYYDE HOT DOGS', '#b3131f', '#fff3c4', 'sausage', 0], ['AVANTO SWIMWEAR', '#0d8a9e', '#ffffff', 'wave', 0], ['KUURA CANDY', '#f7b7d4', '#7a1450', 'candy', 0], ['VITI VACUUMS', '#ffffff', '#5a2ea6', 'swirl', 3], ['UISKO UMBRELLAS', '#1f7a4a', '#ffffff', 'umbrella', 2], ['RIITE RAZORS', '#dfe6ea', '#16202a', 'bolt', 3],
  ['LUMI BANK', '#0b3d2e', '#f4e3b2', 'coin', 2], ['JÄÄ JUICE', '#fff2d6', '#d9480f', 'drop', 0], ['POLANNE TYRES', '#ffd21f', '#101418', 'wheel', 0], ['HANKI MATTRESS', '#e9e4f7', '#3b2a78', 'moon', 2], ['REVE ELECTRIC', '#101a3a', '#5fe0ff', 'bolt', 3], ['PAKKAS PARCEL', '#c8102e', '#ffffff', 'box', 1], ['KALJAMA GRIP', '#20262c', '#ff8a1f', 'peak', 3], ['NIETOS SKIS', '#ffffff', '#0077b6', 'peak', 0], ['ILJANNE GLASS', '#cfeef5', '#0b4f6c', 'gem', 1], ['HUURTEEN TOWING', '#0b2233', '#ffb703', 'truck', 1], ['SULAA CHOCOLATE', '#3c1a14', '#ffd9b0', 'candy', 2], ['RÄNTÄ RAINWEAR', '#ffb703', '#0b2233', 'umbrella', 0], ['TALVI TOOLS', '#e63022', '#ffffff', 'gear', 3], ['KOHVA FISH', '#eaf6fb', '#0b4f8a', 'fish', 2], ['AHTO SAILS', '#ffffff', '#c1121f', 'sail', 0], ['VIIMA AIR', '#d9f0ff', '#1240ab', 'wind', 3], ['TÄHTI TV', '#160c33', '#ff5fd2', 'star', 1], ['KUUTAR GAMES', '#24123f', '#b8ff5f', 'moon', 3], ['KARHU-ALA GYM', '#111111', '#ffffff', 'dumbbell', 1], ['PIIPPU SAUNAS', '#7a4a24', '#fff1d8', 'steam', 2]];
// Which of them are on the boards of the teams that come with the game.
const ADS = { GOOLI: [0, 1, 2], VANTAA: [4, 9, 13, 0], UKKONEN: [7, 6, 10], PAKKANEN: [5, 12, 8], NAALIT: [3, 10, 14], TUNTURI: [6, 14, 2], HUURRE: [11, 5, 15], KAIRA: [9, 7, 4], SUSIRAJA: [7, 3, 6], KELOT: [14, 15, 11] };
// The three big ones of a team are everywhere in its hall; these ten more have a board each. Always the same for the same team.
const moreOf = (n, ads) => { const out = []; for (let i = n % SPONSORS.length, step = [5, 7, 11, 13][n % 4]; out.length < 10; i = (i + step) % SPONSORS.length) if (!ads.includes(i) && !out.includes(SPONSORS[i])) out.push(SPONSORS[i]); return out; };
export function hallOf(club, where = null) {
  const n = Math.floor(numberOf(club.name) / 7), { logo, arena } = selfOf(club), ads = ADS[club.name] ?? [0, 5, 10].map(i => (n + i) % SPONSORS.length), { main, other } = coloursOf(club);
  return { kind: outsideOf(where) ?? HALLS[arena].id, name: `${club.name} ${{ lake: 'LAKE', stadium: 'STADIUM', [OLD]: 'RINK' }[where] ?? ['ARENA', 'BARN', 'HALL', 'DOME'][arena]}`, club: club.name, logo, ads: ads.map(i => SPONSORS[i]), more: moreOf(n, ads), main, other, ink: luma(main) > 150 ? '#0b2233' : '#ffffff' };
}
export const hallKey = (club, where = null) => { const h = hallOf(club, where); return [h.kind, h.name, h.logo, h.main, h.other].join('|'); };
