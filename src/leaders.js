// The statistics of a season: goals, assists and penalties of every player, and what every goalie stopped. Pure. season.js calls `count` after each game.
// Yours are counted from the game you played; the other games are worked out, so who scored there is too. A player is his place in the team
// (0 to 14: three lines of five, 15: the sixth man), so a team can change its name and its numbers in the middle of a season.
import { selfOf } from './clubs.js';
import { tacticOf } from './tactics.js';
import { rng, some } from './dice.js';
import { starOf } from './snipers.js';
import { hurtOf, numbersNow } from './news.js';
const MEN = 16, GOAL = [1, 0.95, 0.95, 0.32, 0.32], HELP = [1.15, 0.85, 0.85, 0.75, 0.75], LINE = [1, 0.68, 0.42]; // center, wings, defenders; first, second, third line
const fresh = n => ({ men: Array.from({ length: n }, () => Array.from({ length: MEN }, () => [0, 0, 0])), goalies: Array.from({ length: n }, () => [0, 0, 0, 0]) }); // [goals, assists, penalty minutes]; [games, shots, goals against, shutouts]
export const newStats = n => [fresh(n), fresh(n)]; // the season, the playoffs
// The number of a player. Your own men keep the numbers they always had.
export const noOf = (S, team, i) => (i > 14 ? '88' : numbersNow(S, team)[i]);
export function placeOf(rosters, team, no) { const i = rosters[team].flat().indexOf(no); return i < 0 ? 15 : i; }
// How good he is, the same all season: a few stars, and many who are not.
const talent = (seed, team, i) => 0.55 + 1.3 * rng((seed ^ (team * 7919 + i * 104729 + 13)) >>> 0)() ** 1.6;
function one(rnd, weight, not = []) { const w = Array.from({ length: 15 }, (_, i) => (not.includes(i) ? 0 : weight(i))); let x = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < 15; i++) if ((x -= w[i]) <= 0 && w[i]) return i; return 0; }
// One game. pair: [a, b] the teams, score: their goals, how it ended. played: the real thing when it was yours, else it is worked out from `id`:
//   { goals: [{ side, i, assists }], fouls: [{ side, i, m: minutes, 2 when it is not there }], shots: [on a's net, on b's], against: [goals a's goalie let in, b's] }, side 0 is a.
export function count(S, { pair, score, how, playoff = false, id, played = null, skipped = false }) {
  const T = S.stats[playoff ? 1 : 0], rnd = rng((S.seed * 31 + id * 7919 + 77) >>> 0); rnd(); rnd(); const real = score.map((g, k) => g - (how === 'shootout' && g > score[1 - k] ? 1 : 0)); let { goals, fouls, shots, against } = played ?? {};
  if (!played) {
    const { minutes, periods } = S.setup, long = minutes * periods; goals = []; fouls = [];
    pair.forEach((t, side) => { const star = starOf(S.clubs[t].name, t === 0).i, out = hurtOf(S, t).map(e => e.i), w = part => i => (out.includes(i) ? 0 : 1) * part[i % 5] * LINE[Math.floor(i / 5)] * (i === star ? 2.1 : talent(S.seed, t, i)); for (let n = 0; n < real[side]; n++) { const i = one(rnd, w(GOAL)), many = rnd() < 0.1 ? 0 : rnd() < 0.3 ? 1 : 2, assists = []; for (let k = 0; k < many; k++) assists.push(one(rnd, w(HELP), [i, ...assists])); goals.push({ side, i, assists }); }
      for (let n = some(0.07 * long * tacticOf(selfOf(S.clubs[t]).style).foul, rnd); n > 0; n--) fouls.push({ side, i: one(rnd, i => (i % 5 > 2 ? 1.5 : 1) * (2 - talent(S.seed + 5, t, i) * 0.6)) }); });
    against = [real[1], real[0]]; shots = pair.map((t, side) => against[side] + some(0.16 * long ** 0.75 * 1.9 * (4.6 + 2 * talent(S.seed + 9, t, 99)), rnd));
  }
  for (const g of goals) { const men = T.men[pair[g.side]]; men[g.i][0]++; for (const a of g.assists) men[a][1]++; } for (const f of fouls) T.men[pair[f.side]][f.i][2] += f.m ?? 2;
  pair.forEach((t, side) => { if (t === 0 && skipped) return; const o = T.goalies[t]; o[0]++; o[1] += shots[side]; o[2] += against[side]; if (!against[side]) o[3]++; }); // a game you skipped is not one of yours in goal
}
export const SORTS = { points: 'Points', goals: 'Goals', assists: 'Assists', pims: 'Penalties', saves: 'Goalies' };
// The best of the league, or of one team. games: how many each team has played.
export function leaders(S, by, { playoff = false, team = null, games = [] } = {}) {
  const T = S.stats[playoff ? 1 : 0], mine = t => team == null || t === team;
  if (by === 'saves') return T.goalies.map(([n, shots, against, so], t) => ({ team: t, you: t === 0, games: n, shots, against, so, pct: shots ? (shots - against) / shots : 0, enough: n > 0 && n >= (games[t] ?? 0) / 3 })).filter(o => mine(o.team) && o.games).sort((a, b) => b.enough - a.enough || b.pct - a.pct || b.shots - a.shots);
  const at = { points: o => [o.points, o.goals], goals: o => [o.goals, o.points], assists: o => [o.assists, o.points], pims: o => [o.pims, -o.points] }[by];
  return T.men.flatMap((men, t) => (mine(t) ? men.map(([goals, assists, pims], i) => ({ team: t, i, no: noOf(S, t, i), games: games[t] ?? 0, goals, assists, points: goals + assists, pims })) : [])).filter(o => at(o)[0] > 0).sort((a, b) => { const x = at(a), y = at(b); return y[0] - x[0] || y[1] - x[1] || a.team - b.team || a.i - b.i; });
}
const int = v => Number.isInteger(v) && v >= 0, rows = (l, n, k) => Array.isArray(l) && l.length === n && l.every(r => Array.isArray(r) && r.length === k && r.every(int));
export const fineStats = (o, n) => Array.isArray(o) && o.length === 2 && o.every(p => Array.isArray(p?.men) && p.men.length === n && p.men.every(m => rows(m, MEN, 3)) && rows(p.goalies, n, 4));
