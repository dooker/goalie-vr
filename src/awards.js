// Awards night, after the last game of a season: the save of the season, the best player and the best goalie of the league. Three names, a drum, an envelope. Pure.
// hall.js has the hall, main.js lets you sit in it and walk up.
import { LEVELS } from './play.js';
import { leaders } from './leaders.js';
import { gamesOf } from './season.js';
import { rng } from './dice.js';
import { titleOf } from './keeps.js';
import { LANDED } from './landed.js';
export const PRIZES = 'goalie-trainer-awards', KINDS = [['save', 'Save of the season'], ['player', 'Player of the season'], ['goalie', 'Goalie of the season']], PAY = { save: 200, player: 0, goalie: 500 }; // euros in a career
const pct = v => `${(v * 100).toFixed(1)}%`;
export const canGo = S => !!S && S.champion != null && !S.gala && S.stats?.[0]?.goalies.some(g => g[0] > 0);
// The evening: [{ kind, title, three: [{ team, name, line, you, mine }], won: which of them }]; mine: somebody of your team, you: yourself.
export function eveningOf(S) {
  const r = rng((S.seed * 13 + 77) >>> 0), club = t => S.clubs[t].name, games = gamesOf(S); r(); r();
  const goalies = leaders(S, 'saves', { games }).slice(0, 3).map(o => ({ team: o.team, name: o.you ? 'YOU' : club(o.team), line: `${pct(o.pct)} saved, ${o.games} ${o.games === 1 ? 'game' : 'games'}`, you: o.you, mine: o.you }));
  const players = leaders(S, 'points', { games }).slice(0, 3).map(o => ({ team: o.team, name: `#${o.no} ${club(o.team)}`, line: `${o.goals} goals, ${o.assists} assists`, you: false, mine: o.team === 0 }));
  // Yours is the best one you made in this season (S.me.top); the others are made up, as good as the league is. A great one wins.
  const T = S.me?.top, others = S.clubs.map((_, i) => i).filter(i => i).map(i => [r(), i]).sort((a, b) => a[0] - b[0]).slice(0, T ? 2 : 3).map(([, i]) => { const k = Math.floor(r() * LANDED.length), kmh = Math.round(LEVELS[S.setup.level].kmh * (1 + 0.35 * r())); return { team: i, name: club(i), line: `${LANDED[k]}, ${kmh} km/h`, you: false, mine: false, worth: 1.35 + 0.55 * r() }; });
  const saves = [...others, ...(T ? [{ team: 0, name: 'YOU', line: titleOf({ kmh: T[1], place: T[2], sig: T[3] }), you: true, mine: true, worth: T[0] }] : [])].sort((a, b) => b.worth - a.worth);
  const E = [saves, players, goalies].map((l, i) => ({ kind: KINDS[i][0], title: KINDS[i][1], best: l[0], three: l })).filter(o => o.three.length); for (const o of E) { o.three = o.three.map(p => [r(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]); o.won = o.three.indexOf(o.best); delete o.best; } return E;
}
// What is yours of it, as it is kept: [minutes since 1970, which prize, league]. 'player': somebody of your team.
export const mineOf = (E, level, now = Date.now()) => E.filter(o => o.three[o.won].you).map(o => [Math.round(now / 60000), KINDS.findIndex(k => k[0] === o.kind), level]);
export const cleanPrizes = l => (Array.isArray(l) ? l.filter(p => Array.isArray(p) && p.length >= 3 && p.every(v => Number.isInteger(v) && v >= 0) && KINDS[p[1]] && LEVELS[p[2]]).slice(-60) : []);
export const payOf = E => E.filter(o => o.three[o.won].you).reduce((n, o) => n + PAY[o.kind], 0);
/* ---------- the evening, second by second ---------- */
export const NIGHT = { title: 2.6, name: 2.1, drum: 3.2, won: 5 };
// t: seconds since this prize began, n: how many names. { part: 'title' | 'name' | 'drum' | 'won' | 'over', i, k }
export function partAt(t, n) { if (t < NIGHT.title) return { part: 'title', i: -1, k: t / NIGHT.title }; t -= NIGHT.title; const i = Math.floor(t / NIGHT.name); if (i < n) return { part: 'name', i, k: t / NIGHT.name - i }; t -= n * NIGHT.name; if (t < NIGHT.drum) return { part: 'drum', i: n, k: t / NIGHT.drum }; t -= NIGHT.drum; return t < NIGHT.won ? { part: 'won', i: n, k: t / NIGHT.won } : { part: 'over', i: n, k: 1 }; }
