// All-Star weekend: play well in the first half of a season and you are asked. Three contests against three other goalies, then three on three against the best
// scorers of the league: a semifinal and a final. Pure: it is kept in the season (S.star), main.js plays it, playpages.js draws it.
import { LEVELS } from './play.js';
import { CLUBS, cleanClub, numbersOf } from './clubs.js';
import { ratingOf } from './career.js';
import { leaders, noOf } from './leaders.js';
import { SKILLS, aimsFor } from './arcade.js';
import { gamesOf } from './season.js';
import { ROSTER } from './match.js';
import { rng } from './dice.js';
export const STARS = 3, LONG = 10, MINUTES = 5, POINTS = [3, 2, 1, 0], ORDER = SKILLS.map(k => k.id); // stars from the scouts, games in the season, minutes of a game, points for a contest
// The four teams. Yours is the first.
export const TEAMS = [['TEAM NORTH', [4, 9, 3, 4], 'flake'], ['TEAM SOUTH', [7, 9, 2, 7], 'bolt'], ['TEAM EAST', [6, 0, 2, 6], 'wolf'], ['TEAM WEST', [8, 2, 2, 2], 'bear']].map(([name, paint, logo]) => ({ name, paint, logo }));
const dice = (S, n) => { const r = rng((S.seed * 13 + n * 104729 + 5) >>> 0); r(); r(); return r; };
// Is there an invitation on the table? From the middle of the season until its last game, once.
export const invited = S => !!S && !S.star && !S.playoff && S.champion == null && S.rounds.length >= LONG && S.day >= Math.ceil(S.rounds.length / 2) && S.day < S.rounds.length && ratingOf(S).stars >= STARS && ratingOf(S).seen;
export const open = S => !!S?.star && !/^(done|no)$/.test(S.star.stage) && S.champion == null;
export function goTo(S) {
  if (!invited(S)) return S; const r = dice(S, 1), others = S.clubs.map((c, i) => i).filter(i => i).map(i => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(p => p[1]);
  const order = [1, 2, 3].map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]); return { ...S, star: { v: 1, stage: 'skills', rivals: others, results: [], games: [], teams: order } }; // teams: whom you meet in the semifinal, and the two of the other one
}
export const sayNo = S => (invited(S) ? { ...S, star: { v: 1, stage: 'no', rivals: [], results: [], games: [], teams: [1, 2, 3] } } : S);
/* ---------- the contests ---------- */
export const contestNow = S => (S.star?.stage === 'skills' ? ORDER[S.star.results.length] ?? null : null);
// What the other three do in it: good goalies, about silver.
export function theirs(S, id, n = ORDER.indexOf(id)) { const r = dice(S, 20 + n), [a, b, c] = aimsFor(id, S.setup.level), top = c + (c - b) * 0.6; return S.star.rivals.map(() => { const k = 0.15 + 0.75 * (r() + r()) / 2, v = a + (top - a) * k; return Math.max(0, id === 'alone' ? Math.min(8, Math.round(v)) : Math.round(v)); }); }
export function afterContest(S, value) { const id = contestNow(S); if (!id) return S; const T = { ...S.star, results: [...S.star.results, [Math.max(0, Math.round(value) || 0), ...theirs(S, id)]] }; if (T.results.length >= ORDER.length) T.stage = 'semi'; return { ...S, star: T }; }
// Points of all four, you first. The same result: the same points.
export function pointsOf(T) { const out = [0, 0, 0, 0]; for (const l of T.results) l.forEach((v, i) => { out[i] += POINTS[l.filter(o => o > v).length]; }); return out; }
export const skillsPlace = T => { const p = pointsOf(T); return 1 + p.filter(v => v > p[0]).length; };
/* ---------- three on three ---------- */
export const gameNow = S => (S.star?.stage === 'semi' ? { them: S.star.teams[0], what: 'All-Star semifinal' } : S.star?.stage === 'final' ? { them: finalist(S), what: 'All-Star final' } : null);
const finalist = S => S.star.teams[1 + Math.floor(dice(S, 40)() * 2)];
const club = i => ({ ...cleanClub({ ...TEAMS[i], arena: 0 }, CLUBS[0]), paint: [...TEAMS[i].paint] });
export const clubsFor = them => [club(them), club(0)];
// The best scorers of the league, not yours: they are spread over the three teams, and each keeps his number when nobody else there has it.
export function starsOf(S, them) {
  const best = leaders(S, 'points', { games: gamesOf(S, false) }).filter(o => o.team !== 0), nth = [1, 2, 3].indexOf(them), mine = best.filter((_, i) => i % 3 === nth).slice(0, 5), used = new Set(['88', '1', '30', '31']);
  return mine.map(o => { const no = String(noOf(S, o.team, o.i)); if (used.has(no)) return null; used.add(no); return { no, club: S.clubs[o.team].name, points: o.points, goals: o.goals }; }).filter(Boolean);
}
export function rostersFor(S, them) { const stars = starsOf(S, them).map(o => o.no), rest = numbersOf(TEAMS[them].name).flat().filter(n => !stars.includes(n)), all = [...stars, ...rest].slice(0, 15); return [[0, 5, 10].map(i => all.slice(i, i + 5)), ROSTER[1]]; }
export function afterGame(S, { us, them, how = '' }) {
  const G = gameNow(S); if (!G || us === them) return S; const T = { ...S.star, games: [...S.star.games, { them: G.them, score: [them, us], how }] }; T.stage = us > them ? (S.star.stage === 'semi' ? 'final' : 'done') : 'done'; return { ...S, star: T };
}
export const levelFor = S => Math.min(LEVELS.length - 1, S.setup.level + 1);
export const wonIt = T => T?.stage === 'done' && T.games.length === 2 && T.games[1].score[1] > T.games[1].score[0], wonSkills = T => T?.results.length === ORDER.length && skillsPlace(T) === 1;
export const endText = T => (wonIt(T) ? 'All-Star champions!' : T.games.length > 1 ? 'You lost the final. What a weekend!' : 'Out in the semifinal. What a weekend!');
/* ---------- what stays: [minutes since 1970, league, won the games, won the contests] ---------- */
export const lineOf = (S, now = Date.now()) => [Math.round(now / 60000), S.setup.level, +wonIt(S.star), +wonSkills(S.star)];
export const cleanLines = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length === 4 && r.every(v => Number.isInteger(v) && v >= 0) && LEVELS[r[1]]).slice(-50) : []);
// Whatever was saved with the season; undefined when it is not whole: then you are asked again.
export function cleanStar(o, teams) {
  const int = v => Number.isInteger(v) && v >= 0; if (o?.v !== 1 || !['skills', 'semi', 'final', 'done', 'no'].includes(o.stage) || !Array.isArray(o.rivals) || !Array.isArray(o.results) || !Array.isArray(o.games) || !Array.isArray(o.teams)) return undefined;
  if ([...o.teams].sort().join() !== '1,2,3' || !o.rivals.every(i => int(i) && i && i < teams) || o.stage !== 'no' && o.rivals.length !== 3 || !o.results.every(l => Array.isArray(l) && l.length === 4 && l.every(int)) || !o.games.every(g => TEAMS[g?.them] && g.score?.length === 2 && g.score.every(int))) return undefined;
  if (o.stage === 'skills' ? o.results.length >= ORDER.length : o.stage !== 'no' && o.results.length !== ORDER.length) return undefined; return { v: 1, stage: o.stage, rivals: [...o.rivals], results: o.results.map(l => [...l]), games: o.games.map(g => ({ them: g.them, score: [...g.score], how: String(g.how ?? '') })), teams: [...o.teams] };
}
