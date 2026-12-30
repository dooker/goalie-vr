// A season: a league of teams, who plays whom, the table and the playoffs. Pure. Your team is always number 0. You play your own games
// (or skip one); the others are worked out the moment you are done. main.js stores it, pages.js draws it.
// Points as in Finland: 3 for a win, 2 for a win after regular time, 1 for losing there.
import { LEVELS } from './play.js';
import { CLUBS, cleanClub } from './clubs.js';
export const TEAMS = [4, 6, 8, 10], GAMES = [5, 10, 20, 30, 44], SERIES = [0, 1, 3, 5], MIX = ['even', 'mixed']; // teams, games for each team, best of how many in the playoffs (0: none), all as good or not
export const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
export const cleanSetup = (o, level = 0) => ({ teams: TEAMS.includes(o?.teams) ? o.teams : 6, games: GAMES.includes(o?.games) ? o.games : 10, minutes: [5, 10, 15, 20].includes(o?.minutes) ? o.minutes : 5, periods: o?.periods === 1 ? 1 : 3, series: SERIES.includes(o?.series) ? o.series : 3, level: LEVELS[o?.level] ? o.level : level, mix: MIX.includes(o?.mix) ? o.mix : 'mixed' });
// How good each team of the league is: all alike, or some a level above or below. Yours is as good as the league.
const STEP = [0, 1, -1, 0, 1, -1, 0, 1, -1, 0];
export const levelsFor = setup => Array.from({ length: 10 }, (_, i) => Math.max(0, Math.min(LEVELS.length - 1, setup.level + (setup.mix === 'mixed' ? STEP[i] : 0))));
export const leagueFor = (list, setup) => { const at = levelsFor(setup); return CLUBS.map((c, i) => ({ ...cleanClub(list?.[i], c), level: LEVELS[list?.[i]?.level] ? list[i].level : at[i] })); };
// Everybody against everybody, again and again until each has played enough. Every round each team plays once; home and away take turns.
export function fixtures(teams, games) {
  const ring = Array.from({ length: teams }, (_, i) => i), out = [];
  for (let r = 0; r < games; r++) { const lap = Math.floor(r / (teams - 1)), round = []; for (let i = 0; i < teams / 2; i++) { const a = ring[i], b = ring[teams - 1 - i], swap = (r + (i ? i : 0) + lap) % 2; round.push(swap ? [b, a] : [a, b]); } out.push(round); ring.splice(1, 0, ring.pop()); }
  return out;
}
export function newSeason(setup, clubs, seed = 1, now = Date.now()) { return { v: 1, at: now, seed: seed >>> 0, setup: { ...setup }, clubs: clubs.slice(0, setup.teams).map(c => ({ ...c, paint: [...c.paint] })), rounds: fixtures(setup.teams, setup.games).map(r => r.map(([a, b]) => ({ a, b }))), day: 0, playoff: null, champion: null, me: { shots: 0, saves: 0, games: 0, scorers: {} } }; }
/* ---------- games nobody plays ---------- */
const RATE = 0.16; // goals a minute for each team, as in the games you do play
function some(mean, rnd) { let n = 0, p = Math.exp(-mean), s = p, u = rnd(); while (u > s && n < 15) { n++; p *= mean / n; s += p; } return n; }
export function guess(A, B, setup, rnd) {
  const long = setup.minutes * setup.periods, base = RATE * long ** 0.75 * 1.9, edge = 0.19 * ((A.level ?? 0) - (B.level ?? 0)), g = [some(base * Math.exp(edge), rnd), some(base * Math.exp(-edge), rnd)]; if (g[0] !== g[1]) return { score: g, how: '' };
  g[rnd() < 1 / (1 + Math.exp(-2 * edge)) ? 0 : 1]++; return { score: g, how: rnd() < 0.55 ? 'overtime' : 'shootout' };
}
const dice = S => { const r = rng((S.seed + S.day * 7919 + (S.playoff ? 104729 * (1 + S.playoff.day) : 0)) >>> 0); r(); r(); return r; };
/* ---------- the table ---------- */
export function table(S) {
  const rows = S.clubs.map((c, i) => ({ i, name: c.name, games: 0, won: 0, extra: 0, late: 0, lost: 0, for: 0, against: 0, points: 0, last: [] }));
  for (const r of S.rounds) for (const m of r) { if (!m.score) continue; [[m.a, 0], [m.b, 1]].forEach(([t, k]) => { const o = rows[t], win = m.score[k] > m.score[1 - k]; o.games++; o.for += m.score[k]; o.against += m.score[1 - k]; if (win) { o[m.how ? 'extra' : 'won']++; o.points += m.how ? 2 : 3; } else { o[m.how ? 'late' : 'lost']++; o.points += m.how ? 1 : 0; } o.last.push(win ? 'W' : 'L'); }); }
  return rows.sort((a, b) => b.points - a.points || (b.for - b.against) - (a.for - a.against) || b.for - a.for || a.i - b.i).map((o, i) => ({ ...o, place: i + 1 }));
}
/* ---------- playoffs: the first four ---------- */
const need = S => Math.ceil(S.setup.series / 2), over = (S, s) => Math.max(...s.won) >= need(S), winner = s => (s.won[0] > s.won[1] ? s.a : s.b), pair = (a, b) => ({ a, b, won: [0, 0], games: [] });
const live = S => (S.playoff.final ? [S.playoff.final] : S.playoff.semis).filter(s => !over(S, s)), mine = s => s.a === 0 || s.b === 0;
function add(s, score, how) { s.games.push({ score, how }); s.won[score[0] > score[1] ? 0 : 1]++; }
// Plays on by itself until it is your turn, or somebody has won it all.
function settle(S) {
  for (let i = 0; i < 99 && S.champion == null; i++) {
    if (S.day < S.rounds.length) return S; if (!S.setup.series) { S.champion = table(S)[0].i; break; }
    if (!S.playoff) { const t = table(S).map(o => o.i); S.playoff = { semis: [pair(t[0], t[3]), pair(t[1], t[2])], final: null, day: 0 }; }
    const P = S.playoff; if (P.final && over(S, P.final)) { S.champion = winner(P.final); break; } if (!P.final && !live(S).length) { const [a, b] = P.semis.map(winner), t = table(S).findIndex.bind(table(S)), first = t(o => o.i === a) < t(o => o.i === b); P.final = pair(first ? a : b, first ? b : a); }
    if (live(S).some(mine)) return S; const rnd = dice(S); for (const s of live(S)) { const g = guess(S.clubs[s.a], S.clubs[s.b], S.setup, rnd); add(s, g.score, g.how); } P.day++;
  }
  return S;
}
// Your next game: whom, and what for. null when the season is over for you.
export function next(S) {
  if (S.champion != null) return null; if (S.day < S.rounds.length) { const m = S.rounds[S.day].find(m => m.a === 0 || m.b === 0); return { them: m.a === 0 ? m.b : m.a, home: m.a === 0, what: `Game ${S.day + 1} of ${S.rounds.length}`, stage: 'season' }; }
  const s = live(S).find(mine); if (!s) return null; const k = s.a === 0 ? 0 : 1; return { them: k ? s.a : s.b, home: (s.games.length + k) % 2 === 0, what: `${S.playoff.final ? 'Final' : 'Semifinal'}, game ${s.games.length + 1}`, won: [s.won[k], s.won[1 - k]], need: need(S), stage: S.playoff.final ? 'final' : 'semi' };
}
// Your game is over: us, them: goals. more: shots on you, saves, and who scored for you. Without a result it is worked out like the others.
export function report(was, result = null) {
  const S = structuredClone(was), N = next(S); if (!N) return S; const rnd = dice(S); if (!result) { const g = guess(S.clubs[0], S.clubs[N.them], S.setup, rnd); result = { us: g.score[0], them: g.score[1], how: g.how, skipped: true }; }
  const put = (a) => (a === 0 ? [result.us, result.them] : [result.them, result.us]);
  if (S.day < S.rounds.length) { for (const m of S.rounds[S.day]) { if (m.a === 0 || m.b === 0) { m.score = put(m.a); m.how = result.how || ''; if (result.skipped) m.skipped = true; } else { const g = guess(S.clubs[m.a], S.clubs[m.b], S.setup, rnd); m.score = g.score; m.how = g.how; } } S.day++; }
  else { for (const s of live(S)) { if (mine(s)) add(s, put(s.a), result.how || ''); else { const g = guess(S.clubs[s.a], S.clubs[s.b], S.setup, rnd); add(s, g.score, g.how); } } S.playoff.day++; }
  if (!result.skipped) { const me = S.me; me.games++; me.shots += result.shots ?? 0; me.saves += result.saves ?? 0; for (const no of result.scorers ?? []) me.scorers[no] = (me.scorers[no] ?? 0) + 1; }
  return settle(S);
}
// How it went for you, in a few words.
export function ending(S) {
  const place = table(S).findIndex(o => o.i === 0) + 1; if (S.champion == null) return null; const P = S.playoff, out = s => s && mine(s) && winner(s) !== 0;
  return { place, champion: S.champion === 0, name: S.clubs[S.champion].name, text: S.champion === 0 ? 'You are the champions!' : out(P?.final) ? 'You lost the final.' : P?.semis.some(out) ? 'Out in the semifinal.' : P ? 'You missed the playoffs.' : `You came ${place}${['th', 'st', 'nd', 'rd'][place] ?? 'th'}.` };
}
const int = Number.isInteger;
// Whatever was saved; null when it is not a whole season.
export function cleanSeason(o) {
  try {
    if (o?.v !== 1 || !TEAMS.includes(o.clubs?.length) || !Array.isArray(o.rounds) || !int(o.day) || o.day < 0 || o.day > o.rounds.length) return null; const setup = cleanSetup(o.setup), ok = i => int(i) && i >= 0 && i < o.clubs.length; if (setup.teams !== o.clubs.length) return null;
    if (!o.rounds.every((r, i) => Array.isArray(r) && r.length === setup.teams / 2 && r.some(m => m.a === 0 || m.b === 0) && r.every(m => ok(m.a) && ok(m.b) && (i >= o.day || m.score?.every(int))))) return null; const pairs = o.playoff ? [...o.playoff.semis, ...(o.playoff.final ? [o.playoff.final] : [])] : []; if (!pairs.every(s => ok(s.a) && ok(s.b) && s.won.every(int) && s.games.every(g => g.score.every(int)))) return null; if (o.champion != null && !ok(o.champion)) return null;
    const S = { ...structuredClone(o), setup, clubs: o.clubs.map((c, i) => ({ ...cleanClub(c, CLUBS[i]), level: LEVELS[c.level] ? c.level : setup.level })), me: { shots: +o.me?.shots || 0, saves: +o.me?.saves || 0, games: +o.me?.games || 0, scorers: { ...o.me?.scorers } } }; table(S); next(S); return S;
  } catch { return null; }
}
// Seasons played before: [minutes since 1970, level, place, teams, 1 if you won it all, games]
export const cleanPast = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 6 && r.every(Number.isFinite)).slice(-50) : []);
export const pastOf = (S, now = Date.now()) => { const e = ending(S); return [Math.round(now / 60000), LEVELS[S.setup.level].key, e.place, S.clubs.length, e.champion ? 1 : 0, S.rounds.length]; };
