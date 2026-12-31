// The scouting report: what your shots of late say about you, and where the other coach therefore lets them shoot. Pure.
// Not how many goals went in counts here but how many of the shots to a place were saved. Otherwise a place they aim at would look weak only because they aim at it.
import { ZONE_NAMES } from './logic.js';
import { TACTICS } from './tactics.js';
export const LATELY = 200, ENOUGH = 20, SOME = 4; // shots that count, shots before anybody can say something, shots to one place
const FROM = { GH: ['HG'], BH: ['HB'], GL: ['LG', 'FG'], BL: ['LB', 'FB'], '5H': ['5H'], TC: ['TC'] };
export const EVERY = ['GH', 'BH', 'GL', 'BL', 'GH', 'BH', 'GL', 'BL', '5H', '5H', 'TC']; // how a team shoots that knows nothing of you
// rounds: as in stats.js. Returns { shots, percent, spots: [{ zone, shots, percent }] weakest first, weak: the one or two they will aim at }.
export function readYou(rounds) {
  const n = Object.fromEntries(Object.keys(FROM).map(z => [z, [0, 0]])); let all = [0, 0];
  for (let i = rounds.length - 1; i >= 0 && all[0] < LATELY; i--) { const aims = rounds[i][10]; if (!aims || typeof aims !== 'object') continue; for (const z in FROM) for (const p of FROM[z]) { const a = aims[p]; if (!Array.isArray(a) || !a.every(Number.isFinite)) continue; n[z][0] += a[0]; n[z][1] += a[1]; all[0] += a[0]; all[1] += a[1]; } }
  const mean = all[0] ? all[1] / all[0] : 0, spots = Object.entries(n).map(([zone, [shots, saves]]) => ({ zone, shots, percent: shots ? Math.round(100 * saves / shots) : null, k: (saves + 5 * mean) / (shots + 5) })).sort((a, b) => a.k - b.k);
  const weak = all[0] < ENOUGH ? [] : spots.filter(s => s.shots >= SOME && s.k < mean - 0.015).slice(0, 2); return { shots: all[0], percent: all[0] ? Math.round(100 * mean) : null, spots, weak: weak.map(s => s.zone) };
}
// Where they shoot. The better the league, the better its coaches read you: level 0 (U16) to 5 (SM-liiga). Never only there: you still have to watch the rest.
export const aimAt = (weak, level) => (weak.length ? [...EVERY, ...Array(2 + level).fill(weak[0]), ...(weak[1] ? Array(1 + Math.floor(level / 2)).fill(weak[1]) : [])] : [...EVERY]);
export const shareOf = (zones, z) => Math.round(100 * zones.filter(v => v === z).length / zones.length);
const TIP = { GH: 'Keep the catcher up and in front of you.', BH: 'Keep the blocker high and out in front.', GL: 'Down in time, catcher just above the pad.', BL: 'Down in time, stick and blocker side closed.', '5H': 'Knees together, stick on the ice.', TC: 'Stay tall a little longer before you drop.' };
export const tipFor = zone => TIP[zone] ?? '';
export const nameOf = zone => ZONE_NAMES[zone];
// What to expect from the way they play.
const WATCH = { round: 'Nothing special. Follow the puck.', shoot: 'Be set early: they shoot from far away.', pass: 'Watch for the pass across. Do not commit early.', hard: 'They forecheck with two. Expect power plays for you.', trap: 'Long passes: be ready for breakaways.', crash: 'Control rebounds: two men wait in front of you.' };
export const watchFor = style => WATCH[style] ?? WATCH[TACTICS[0].id];
// After the game: how often they did shoot there, and what you made of it. log: the shots on your net, with the zone each was meant for.
export function planWent(log, zone) { const l = log.filter(e => e.zone === zone && !e.post); return { shots: l.length, saves: l.filter(e => e.saved).length }; }
