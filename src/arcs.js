// The shots of a round in the air: where each line runs, where you can look from, and which one you point at. Pure. shotmap.js draws it.
import { GOAL_Z } from './logic.js';
export const MOST = 80, STEPS = 14, BLADE = 0.04; // lines at most (the last ones), and pieces of each
// Where you can stand. at: your feet, yaw: where you look (0: towards the ice from your net), board: where the scoreboard hangs then.
export const STANDS = [
  { id: 'net', name: 'From your net', at: { x: 0, y: 0, z: 0 }, yaw: 0 },
  { id: 'side', name: 'From the side', at: { x: 5.2, y: 0, z: -3 }, yaw: Math.PI / 2 },
  { id: 'them', name: 'As the shooters see it', at: { x: 0, y: 0, z: -8.5 }, yaw: Math.PI },
  { id: 'above', name: 'From above', at: { x: 0, y: 4.6, z: 4.2 }, yaw: 0, down: 0.75 },
];
// The board hangs in front of you, wherever you stand.
export const boardAt = s => ({ x: s.at.x - 13 * Math.sin(s.yaw), y: 4.4 + s.at.y * 0.6, z: s.at.z - (s.id === 'above' ? 17 : 13) * Math.cos(s.yaw), yaw: s.yaw });
export const FILTERS = [['all', 'All shots', () => true], ['goals', 'Only the goals', e => !e.saved], ['saves', 'Only the saves', e => e.saved && !e.post], ['fast', 'The hardest', (e, l) => e.kmh >= [...l].sort((a, b) => b.kmh - a.kmh)[Math.min(4, l.length - 1)].kmh]];
export const fits = log => log.filter(e => [e.fx, e.fz, e.x, e.y, e.kmh].every(Number.isFinite)).slice(-MOST);
export const filtersFor = list => FILTERS.filter(([, , f]) => list.some(e => f(e, list)));
export const pick = (list, id) => { const f = FILTERS.find(o => o[0] === id)?.[2] ?? (() => true); return list.filter(e => f(e, list)); };
// Off the blade, up and down again as a puck flies, to the goal line.
export function arcOf(e, n = STEPS) {
  const a = { x: e.fx, y: BLADE, z: Math.min(e.fz, GOAL_Z - 0.3) }, b = { x: e.x, y: Math.max(BLADE, e.y), z: GOAL_Z }, t = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(5, e.kmh / 3.6), up = (b.y - a.y) / t + 4.9 * t; return Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = k * t; return { x: a.x + (b.x - a.x) * k, y: Math.max(BLADE, a.y + up * s - 4.9 * s * s), z: a.z + (b.z - a.z) * k }; });
}
export const COLOR = e => (e.post ? 0xe8f1f6 : e.saved ? 0x3fbf73 : 0xff4d5a);
// The line closest to where you point. o: the hand, d: its direction (length 1). reach: how far off it may be, for each metre away.
export function nearest(arcs, o, d, reach = 0.045) {
  let best = -1, least = 1; arcs.forEach((l, i) => l.forEach(p => { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, t = x * d.x + y * d.y + z * d.z; if (t < 0.3) return; const off = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)) / (0.12 + reach * t); if (off < least) { least = off; best = i; } })); return best;
}
// What it was, in two lines.
export const wordsOf = (e, place = '') => [e.post ? 'Off the post' : e.saved ? `Save${e.part && e.part !== 'glove' ? `: ${e.part}` : e.part ? ': caught' : ''}` : `Goal${place ? `: ${place.toLowerCase()}` : ''}`, `${Math.round(e.kmh)} km/h, from ${Math.max(1, Math.round(Math.hypot(e.fx, e.fz - GOAL_Z)))} m${Number.isFinite(e.eyes) ? `, eyes ${e.eyes}` : ''}${e.period ? `, period ${e.period}` : ''}`];
