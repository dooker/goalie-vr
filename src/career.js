// A career: you start in U18 at sixteen, play a season for your team, and when you do well better teams want you. Pure. Each season is one of season.js;
// main.js stores it, gamepages.js draws it. Your team changes, you do not: your gear and your masks come along.
import { LEVELS } from './play.js';
import { CLUBS, MEN, TOP, cleanClub } from './clubs.js';
import { newSeason, cleanSeason, cleanSetup, table, next, gamesOf } from './season.js';
import { rng } from './dice.js';
import { percent } from './stats.js';
import { newDuel, cleanDuel } from './duel.js';
import { dealOf } from './money.js';
import { STARS, cleanCup, kindOf, newCup, nationOf, overCup, placeOf } from './cup.js';
export const FIRST = 1, LAST = LEVELS.length - 1, TEAMS = 8, AGE = 16, PLANS = { games: [5, 10, 20], minutes: [5, 10, 15, 20], periods: [1, 3] }; // the first league and the best one; how long you want the seasons
export const cleanPlan = o => ({ games: PLANS.games.includes(o?.games) ? o.games : 10, minutes: PLANS.minutes.includes(o?.minutes) ? o.minutes : 5, periods: o?.periods === 1 ? 1 : 3 });
export const poolOf = level => (level <= 2 ? CLUBS : level <= 4 ? MEN : TOP);
// How strong a team is in its league: 1 one of the best, 0 as good as most, -1 one of the weakest.
const at = (level, strong) => Math.max(0, Math.min(LAST, level + strong)), FIELD = [1, 0, -1, 0, 1, -1, 0];
export const strongText = s => (s > 0 ? 'one of the best teams' : s < 0 ? 'one of the weaker teams' : 'a team in the middle');
const shuffle = (l, r) => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]), dice = (C, n) => { const r = rng((C.seed + C.year * 7919 + n * 104729) >>> 0); r(); r(); return r; };
const teamOf = (c, level, strong) => ({ ...cleanClub(c, c), level: at(level, strong) });
// The season of this year: your team first, and seven others of its league.
function start(C, now) {
  const r = dice(C, 1), others = shuffle(poolOf(C.level).filter(c => c.name !== C.club.name), r).slice(0, TEAMS - 1), how = shuffle(FIELD, r), setup = cleanSetup({ ...C.plan, teams: TEAMS, series: C.plan.games > 5 ? 3 : 1, level: C.level, mix: 'mixed' });
  const S = newSeason(setup, [teamOf(C.club, C.level, C.strong), ...others.map((c, i) => teamOf(c, C.level, how[i]))], Math.floor(r() * 2 ** 31), now); S.former = [...new Set(C.past.map(p => p.name))].filter(n => n !== C.club.name); return { ...C, now: S };
}
export function newCareer(plan, club = CLUBS[0], seed = 1, now = Date.now()) { return start({ v: 1, at: now, seed: seed >>> 0, year: 1, level: FIRST, strong: 0, club: { ...cleanClub(club, CLUBS[0]), level: null }, plan: cleanPlan(plan), deal: 'safe', past: [], now: null, duel: newDuel(seed), nation: 'FINLAND', cup: null, medals: [], draft: null, stay: 0 }, now); }
export const ageOf = C => AGE + C.year - 1;
/* ---------- the scouts ---------- */
const NEED = 0.35; // they want to see you in a good third of the games
// What the scouts think of this season so far. score: 0 is what they expect in this league. stars: 0 to 5, in halves.
export function ratingOf(S) {
  const all = S.day + (S.playoff ? gamesOf(S, true)[0] : 0), me = S.me, rows = table(S), place = rows.findIndex(o => o.i === 0) + 1, pct = percent(me.saves, me.shots), seen = me.games > 0 && me.games >= NEED * all;
  if (pct == null) return { score: 0, stars: 0, percent: null, place, seen: false, games: me.games }; const run = S.champion === 0 ? 5 : S.playoff?.final && (S.playoff.final.a === 0 || S.playoff.final.b === 0) ? 3 : 0;
  const sure = 100 * (me.saves + 0.76 * 15) / (me.shots + 15); // a few shots say little: fifteen ordinary ones are counted with them
  const score = Math.max(-14, Math.min(14, sure - 76)) + (place <= 2 ? 3 : place <= 4 ? 1.5 : place > 6 ? -1.5 : 0) + run + 6 * (me.stars ?? 0) / me.games + 3 * (me.tasks ?? 0) / me.games;
  return { score, stars: Math.max(0.5, Math.min(5, Math.round(2 * (2.2 + score / 5)) / 2)), percent: pct, place, seen, games: me.games };
}
export const UP = 3, FAR = 13; // from this score on a better league calls, and from the second one two leagues up
export function saysOf(R, level) { return !R.games ? 'Play a game and the scouts will have something to say.' : !R.seen ? 'The scouts see too little of you. Play more of the games yourself.' : R.score >= FAR ? 'They have never seen anything like it.' : R.score >= UP ? (level < LAST ? `Good enough for ${LEVELS[level + 1].name}. Keep it up.` : 'One of the best goalies of the league.') : R.score >= -4 ? 'Not bad. A few more saves and better teams will call.' : 'They want to see more saves.'; }
// Who wants you when the season is over. The first is always your own team. { club, level, strong, stay, why }
export function offersOf(C) {
  const S = C.now, R = ratingOf(S), r = dice(C, 2), taken = new Set([C.club.name]), out = [{ club: C.club, level: C.level, strong: C.strong, stay: true, why: R.seen ? 'They want to keep you.' : 'They hope to see more of you.' }];
  const from = (level, strong, why) => { const c = shuffle(poolOf(level).filter(c => !taken.has(c.name)), r)[0]; if (!c || out.length > 3) return; taken.add(c.name); out.push({ club: { ...cleanClub(c, c), level: null }, level, strong, stay: false, why }); };
  if (!R.seen) return out; const up = Math.min(LAST, C.level + 1);
  if (R.score >= FAR && C.level + 2 <= LAST) from(C.level + 2, -1, 'They need a goalie now, and think you are ready.');
  if (R.score >= UP) { if (up > C.level) { from(up, R.score >= 8 ? 1 : 0, `Their coach liked your ${R.percent}%.`); from(up, R.score >= 8 ? 0 : -1, 'You would play every game there.'); } else { from(LAST, 1, 'They play for the title.'); from(LAST, 0, `Their coach liked your ${R.percent}%.`); } }
  else if (R.score >= -4 && C.strong < 1) from(C.level, Math.min(1, C.strong + 1), 'A better team in the same league.'); else if (R.score < -4) from(C.level, C.strong, 'A fresh start somewhere else.'); return out;
}
// The season as one line of your history.
export function lineOf(C) { const S = C.now, R = ratingOf(S); return { year: C.year, age: ageOf(C), level: C.level, name: C.club.name, place: R.place, teams: S.clubs.length, games: S.me.games, percent: R.percent, champion: S.champion === 0, stars: S.me.stars ?? 0 }; }
// You sign: the next season begins.
// deal: how you are paid (money.js)
export function sign(C, i, now = Date.now(), deal = C.deal) { const o = offersOf(C)[i]; if (!o || next(C.now)) return C; return start({ ...C, deal: dealOf(deal), year: C.year + 1, level: o.level, strong: o.strong, club: { ...o.club, level: null }, past: [...C.past, lineOf(C)].slice(-30), now: null, duel: newDuel(C.seed + C.year * 31, C.duel?.on ?? true), cup: null }, now); }
/* ---------- the national team (cup.js) ---------- */
// After a good season, once: before you sign for the next one.
export function invited(C) { if (C.now.champion == null || C.cup) return false; const R = ratingOf(C.now); return R.seen && R.stars >= STARS; }
export const goToCup = C => ({ ...C, cup: newCup({ nation: C.nation, kind: kindOf(ageOf(C)), level: C.level, seed: (C.seed + C.year * 6151) >>> 0, year: C.year, plan: C.plan }) });
export const sayNo = C => ({ ...C, cup: 'no' }); // asked, and you stayed at home
// The tournament has moved on. When it is over it goes into your history.
export const afterCup = (C, T) => ({ ...C, cup: T, medals: overCup(T) ? [...C.medals, { year: C.year, kind: T.kind, place: placeOf(T), name: T.clubs[0].name }].slice(-30) : C.medals });
const int = Number.isInteger, num = Number.isFinite;
// Whatever was saved; null when it is not a whole career.
export function cleanCareer(o) {
  try {
    if (o?.v !== 1 || !int(o.seed) || !int(o.year) || o.year < 1 || !int(o.level) || o.level < 0 || o.level > LAST || ![-1, 0, 1].includes(o.strong) || typeof o.club?.name !== 'string') return null; const now = cleanSeason(o.now); if (!now) return null; now.former = Array.isArray(o.now.former) ? o.now.former.filter(n => typeof n === 'string') : [];
    return { v: 1, at: num(o.at) ? o.at : 0, seed: o.seed >>> 0, year: o.year, level: o.level, strong: o.strong, club: { ...cleanClub(o.club, CLUBS[0]), level: null }, plan: cleanPlan(o.plan), deal: dealOf(o.deal), past: Array.isArray(o.past) ? o.past.filter(p => p && int(p.year) && LEVELS[p.level] && typeof p.name === 'string' && int(p.place) && int(p.games)) : [], now, duel: cleanDuel(o.duel) ?? newDuel(o.seed + o.year * 31), draft: o.draft && int(o.draft.year) && int(o.draft.no) && o.draft.no > 0 && typeof o.draft.team === 'string' ? { year: o.draft.year, no: o.draft.no, team: o.draft.team.slice(0, 12) } : null, stay: int(o.stay) ? o.stay : 0, nation: nationOf(o.nation).name, cup: o.cup === 'no' ? 'no' : cleanCup(o.cup), medals: Array.isArray(o.medals) ? o.medals.filter(m => m && int(m.year) && int(m.place) && m.place > 0 && ['U18', 'U20', ''].includes(m.kind)).map(m => ({ year: m.year, kind: m.kind, place: m.place, name: nationOf(m.name).name })) : [] };
  } catch { return null; }
}
