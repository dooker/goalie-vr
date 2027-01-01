// The Hall of Fame: a career that is over, in one line each, and how the evening goes on which your number rises to the roof. Pure. ceremony.js draws it.
import { LEVELS } from './play.js';
import { ageOf, lineOf } from './career.js';
import { cleanClub, CLUBS } from './clubs.js';
export const FAME = 'goalie-trainer-fame', MOST = 6, NAME_MAX = 10; // so many hang in the roof
const int = Number.isInteger, many = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`;
// At least one whole season: then your team says goodbye properly. Before that it just ends.
export const worthy = C => !!C && (C.past.length > 0 || C.now?.champion != null);
// Everything about a career that anybody will ask about later.
export function lifeOf(C, { no = 1, name = '', now = Date.now() } = {}) {
  const own = C.now.me.games ? [...C.past, lineOf(C)] : [...C.past], sum = f => own.reduce((s, p) => s + (f(p) ?? 0), 0), games = sum(p => p.games), counted = own.filter(p => p.percent != null), n = counted.reduce((s, p) => s + p.games, 0), top = own.reduce((b, p) => Math.max(b, p.level), 0), clubs = [...new Set(own.map(p => p.name))];
  const shelf = { past: own.filter(p => p.champion).map(({ name, level, year }) => ({ champion: true, name, level, year })), medals: C.medals.filter(m => m.place < 4), draft: C.draft ?? null }; // what stays on your shelf (trophies.js)
  return { v: 1, at: now, shelf, no, name: name.slice(0, NAME_MAX), club: { ...cleanClub(C.club, CLUBS[0]) }, seasons: own.length, games, percent: n ? Math.round(counted.reduce((s, p) => s + p.percent * p.games, 0) / n) : null, titles: own.filter(p => p.champion).length, golds: C.medals.filter(m => m.place === 1).length, medals: C.medals.filter(m => m.place < 4).length, stars: sum(p => p.stars), top, clubs: clubs.length, age: ageOf(C) };
}
// An evening from before 0.37 knows only how many there were.
function shelfOf(o) {
  const S = o.shelf, ok = l => (Array.isArray(l) ? l : []), year = n => (int(n) && n > 0 ? n : o.seasons), draft = S?.draft; if (!S) return { past: Array.from({ length: Math.min(o.titles, 20) }, () => ({ champion: true, name: o.club.name, level: o.top, year: o.seasons })), medals: Array.from({ length: Math.min(o.golds, 20) }, () => ({ place: 1, kind: '', name: 'national team', year: o.seasons })), draft: null };
  return { past: ok(S.past).filter(p => p && typeof p.name === 'string' && LEVELS[p.level]).slice(0, 40).map(p => ({ champion: true, name: p.name.slice(0, 20), level: p.level, year: year(p.year) })), medals: ok(S.medals).filter(m => m && [1, 2, 3].includes(m.place) && typeof m.kind === 'string' && typeof m.name === 'string').slice(0, 30).map(m => ({ place: m.place, kind: m.kind, name: m.name.slice(0, 20), year: year(m.year) })), draft: draft && int(draft.no) && draft.no > 0 && typeof draft.team === 'string' ? { no: draft.no, team: draft.team.slice(0, 24), year: year(draft.year) } : null };
}
export function cleanFame(list) {
  return (Array.isArray(list) ? list : []).filter(o => o?.v === 1 && Number.isFinite(o.at) && int(o.no) && o.no > 0 && o.no < 100 && typeof o.name === 'string' && typeof o.club?.name === 'string' && ['seasons', 'games', 'titles', 'golds', 'medals', 'stars', 'top', 'clubs', 'age'].every(k => int(o[k]) && o[k] >= 0) && LEVELS[o.top] && (o.percent === null || int(o.percent)))
    .map(o => ({ ...o, name: o.name.slice(0, NAME_MAX), club: cleanClub(o.club, CLUBS[0]), shelf: shelfOf(o) })).sort((a, b) => b.at - a.at).slice(0, MOST);
}
// How great it was, in a word.
export function rankOf(L) { const p = L.seasons + 4 * L.titles + 3 * L.golds + L.medals + L.top * 1.5 + L.stars / 12; return p >= 26 ? 'A legend' : p >= 16 ? 'One of the greats' : p >= 8 ? 'A crowd favourite' : 'One of us, for ever'; }
// What the board says, one after the other.
export function linesOf(L) {
  return [[`Number ${L.no}`, L.name || L.club.name], [many(L.seasons, 'season'), `${many(L.games, 'game')}${L.percent == null ? '' : `, ${L.percent}% saved`}`], [`Up to ${LEVELS[L.top].name}`, many(L.clubs, 'team')],
    ...(L.titles || L.medals ? [[L.titles ? many(L.titles, 'title') : many(L.medals, 'medal'), L.titles && L.medals ? `and ${many(L.medals, 'medal')} with the national team` : L.titles ? 'Champion!' : 'with the national team']] : []), ...(L.stars ? [[`A star ${L.stars === 1 ? 'once' : `${L.stars} times`}`, 'after the game']] : []), [rankOf(L), `Nobody here will wear number ${L.no} again`]];
}
/* ---------- the evening ---------- */
export const SPOT = { x: -3.1, z: -8 }; // where the banner goes up: beside the scoreboard, which tells the story
export const NIGHT = { dark: 2.2, words: 3, up: 9.5, top: 21.5, end: 29 }; // seconds: it is dark, the board begins, the banner leaves the ice, it hangs, the lights are back
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// k: how bright the hall is (1: as usual); rise: 0 on the ice, 1 in the roof; line: which one the board shows; beam: how strong the light on the banner is
export function nightAt(t, lines) {
  const span = (NIGHT.top - NIGHT.words) / lines, out = smooth((t - NIGHT.end + 3) / 3); return { k: Math.max(1 - 0.92 * smooth(t / NIGHT.dark), out), rise: smooth((t - NIGHT.up) / (NIGHT.top - NIGHT.up)), line: t < NIGHT.words ? -1 : Math.min(lines - 1, Math.floor((t - NIGHT.words) / span)), beam: smooth((t - 1.5) / 1.5) * (1 - out), rain: t > NIGHT.top && t < NIGHT.end + 2, done: t >= NIGHT.end };
}
// What is to be heard, and when.
export const HEARD = [{ t: 0.4, what: 'applause', loud: 0.8 }, { t: 5.5, what: 'applause', loud: 0.9 }, { t: NIGHT.up, what: 'cheer', loud: 0.8 }, { t: 13, what: 'applause', loud: 1.1 }, { t: 17, what: 'applause', loud: 1.1 }, { t: NIGHT.top, what: 'cheer', loud: 1.3 }, { t: NIGHT.top + 0.3, what: 'horn', loud: 0.8 }, { t: NIGHT.top + 3, what: 'applause', loud: 1.2 }];
// Where the banners hang in your own hall: in front of the old ones, on both sides of the scoreboard. i: 0 is the newest.
export const hangAt = i => ({ x: (i % 2 ? 1 : -1) * (5.6 + 2.7 * Math.floor(i / 2)), y: 9.4, z: -21 });
