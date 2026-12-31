// Big moments: straight into the last minute, five on three, overtime of game seven. Pure. Each is a game that has already begun, written down as
// M.save() of match.js would, so the match simply goes on from there; what you do in it is judged here. main.js plays it, playpages.js lists it.
import { LEVELS } from './play.js';
import { DOTS, MID, ROSTER, way } from './match.js';
const at = (u, l) => ({ x: way(0) * l, z: MID + way(0) * u }), DEEP = at(DOTS.end, DOTS.x), LEFT = at(DOTS.end, -DOTS.x), MIDDLE = { x: 0, z: MID };
// score: [the others, you]. calls: your men in the box, [place in the line, seconds left, what for]. long: it ends after so many seconds, else with the game. say: the first words on the scoreboard.
// aims: what bronze, silver and gold ask for; medal gets { won, how, them: goals you let in, tied: it went to overtime } and returns 0 to 3.
export const MOMENTS = [
  { id: 'hold', name: 'Hold the lead', about: 'One goal up. They take their goalie out and come with six.', period: 3, clock: 60, score: [2, 3], shots: [31, 26], at: DEEP, say: 'One minute. One goal up. Hold on!', aims: ['Win after overtime', 'Win in the third period', 'Win without letting one in'], medal: r => (!r.won ? 0 : r.how ? 1 : r.them ? 2 : 3) },
  { id: 'five', name: 'Five on three', about: 'Two of your men sit in the box, and a minute and a half is long.', period: 2, clock: 480, score: [1, 1], shots: [17, 14], at: LEFT, long: 90, calls: [[1, 90, 'Tripping'], [4, 90, 'High-sticking']], say: 'Five on three. Survive 90 seconds!', aims: ['Two goals at most', 'One goal at most', 'No goals'], medal: r => Math.max(0, 3 - r.them) },
  { id: 'seven', name: 'Game seven, overtime', about: 'Three on three. The next goal wins the series.', period: 4, clock: 300, score: [2, 2], shots: [38, 35], at: MIDDLE, extra: true, say: 'Game seven. The next goal wins it all', aims: ['Get it to a shootout', 'Win the shootout', 'Win in overtime'], medal: r => (r.won ? r.how === 'overtime' ? 3 : 2 : r.how === 'shootout' ? 1 : 0) },
  { id: 'kill', name: 'The last penalty kill', about: 'One goal up, a man short, and their net is empty: four against six.', period: 3, clock: 90, score: [3, 4], shots: [34, 22], at: LEFT, calls: [[3, 115, 'Hooking']], say: 'A man short for the last 90 seconds!', aims: ['Win after overtime', 'Win in the third period', 'Win without letting one in'], medal: r => (!r.won ? 0 : r.how ? 1 : r.them ? 2 : 3) },
  { id: 'down', name: 'One goal down', about: 'Two minutes left. Keep it at one, pass the puck, or go out for a sixth man.', period: 3, clock: 120, score: [3, 2], shots: [27, 33], at: MIDDLE, say: 'Two minutes to find a goal', aims: ['Let nothing in yourself', 'Get it to overtime', 'Win the game'], medal: r => (r.won ? 3 : r.tied ? 2 : r.them ? 0 : 1) },
  { id: 'shoot', name: 'Shootout for the cup', about: 'Three shooters each, then sudden death. Only you and them.', shootout: true, say: 'The cup is decided here', aims: ['Win', 'Win, one goal at most', 'Win without letting one in'], medal: r => (!r.won ? 0 : r.them > 1 ? 1 : r.them ? 2 : 3) },
];
export const MINUTES = 20, momentOf = id => MOMENTS.find(m => m.id === id) ?? null;
const SIXTH = '88', lines = r => r.flatMap(l => [...l[0], SIXTH]);
// The game as it stands when you come in, or null for the shootout, which has nothing before it.
export function stateOf(K, rosters = ROSTER) {
  if (K.shootout) return null; const { period, clock, score, shots } = K, byPeriod = Array.from({ length: period }, () => [0, 0]), saves = shots[0] - score[0]; [0, 1].forEach(t => { for (let i = 0; i < score[t]; i++) byPeriod[(i + t) % Math.min(3, Math.max(1, period - 1))][t]++; });
  const nos = lines(rosters), calls = (K.calls ?? []).map(([slot, left, name], i) => ({ team: 1, slot, no: nos[6 + slot], name, left, at: -20 + i, period, clock }));
  return { v: 1, phase: 'pre', minutes: MINUTES, periods: 3, period, clock, t: 0, score: [...score], shots: [...shots], saves, byPeriod, goals: [], fouls: [1, 1 + calls.length], line: [0, 0], faces: [20, 20], nets: 0, theirNets: 0, pims: calls.map(c => ({ team: 1, no: c.no })), side1: [1, 1], at: { ...K.at }, extra: !!K.extra, asks: 1, toSo: false, so: null, nos, calls };
}
// Has it ended before the game does? Then you have made it.
export const isOver = (K, M) => !!K.long && M.phase === 'live' && M.clock <= K.clock - K.long;
// M: the match when it is over; let in: only what went in while you were in the net. tied: it was a tie after the third period.
export function judgeMoment(K, M) {
  const start = K.shootout ? 0 : K.score[0], so = M.so ? M.so.list[0].filter(Boolean).length : 0, extra = !K.shootout && M.how === 'shootout' && M.winner === 0 ? 1 : 0; // the goal the winner of a shootout gets is not one you let in
  const r = { won: K.long ? true : M.winner === 1, how: M.how, tied: !!M.how && !K.extra && !K.shootout, them: K.shootout ? so : Math.max(0, M.score[0] - start - M.nets - extra), saves: K.shootout ? M.so.list[0].length - so : M.saves - (K.shots[0] - K.score[0]) }; return { ...r, medal: K.medal(r) };
}
export const wordsFor = (K, r, score) => (K.id === 'five' ? (r.them ? `${r.them} ${r.them === 1 ? 'goal' : 'goals'} let in` : 'Not one goal!') : `You ${r.won ? 'won' : 'lost'} ${score[1]}–${score[0]}`);
/* The records are in the book of the extras (arcade.js): { 'hold:3': medal } for each moment and league. */
export function cleanMoments(o) { const out = {}; for (const { id } of MOMENTS) LEVELS.forEach((_, l) => { const v = o?.[id + ':' + l]; if (Number.isInteger(v) && v > 0 && v <= 3) out[id + ':' + l] = v; }); return out; }
export function keepMoment(book, id, level, medal) { const k = id + ':' + level, was = book[k] ?? 0; return { book: medal > was ? { ...book, [k]: medal } : book, first: medal > was, was }; }
