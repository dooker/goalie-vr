// What happens in the league between the games: players get hurt and come back, and teams trade players. And you can ask for a trade yourself. Pure. season.js calls `happen` after each game day,
// leaders.js leaves out who is hurt, main.js dresses the teams with `rosterOf`, paper.js and playpages.js write about it.
// S.news: the newest last. { k: 'hurt', at, t (team), i (his place, 0 to 14), no, until } or { k: 'trade', at, t: [a, b], i: [place, place], no: [who went from a, who came from b], as: [his number at b, at a] } or { k: 'you', at, from, to } or
// { k: 'ban', at, t, i, no, until, of (the team he did it to), met (games between you so far), what, you: true when it was you }: a dirty hit in your game, and the league looked at it. at: the game day.
import { ROSTER } from './match.js';
import { numbersOf } from './clubs.js';
import { starOf } from './snipers.js';
import { meetings, rivalOf } from './rivals.js';
import { rng } from './dice.js';
export const SUBS = ['98', '97', '96'], STOP = 0.7, RATE = { hurt: 0.045, mine: 0.1, trade: 0.14, us: 0.11 }; // the numbers of those who come in; after this part of the season nobody is traded any more; how likely each day: hurt in another team, in yours; a trade between others, with yours
const WHERE = ['knee', 'shoulder', 'hand', 'ankle', 'back', 'jaw', 'ribs'], cap = s => s[0] + s.slice(1).toLowerCase();
export const clockOf = S => S.day + (S.playoff?.day ?? 0);
export const numbersNow = (S, t) => { const l = (t ? numbersOf(S.clubs[t].name) : ROSTER[1]).flat(), own = S.nos?.[t]; if (own) for (const i in own) l[i] = own[i]; return l; };
const missing = e => e.k === 'hurt' || e.k === 'ban'; // he does not play
export const hurtOf = (S, t, at = clockOf(S)) => (S.news ?? []).filter(e => missing(e) && e.t === t && e.at <= at && e.until > at);
export const isOut = (S, t, i, at) => hurtOf(S, t, at).some(e => e.i === i);
export const starIn = (S, t) => !isOut(S, t, starOf(S.clubs[t].name, t === 0).i);
// The three lines as they play today: for each man who is hurt somebody else comes in.
export const subsFor = l => [98, 97, 96, 95, 94, 92].map(String).filter(n => !l.includes(n)).slice(0, SUBS.length); // numbers nobody in the team wears
export function rosterOf(S, t) { const l = numbersNow(S, t), subs = subsFor(l); hurtOf(S, t).slice(0, SUBS.length).forEach((e, k) => { l[e.i] = subs[k]; }); return [0, 5, 10].map(i => l.slice(i, i + 5)); }
export const lastDay = S => Math.floor(S.rounds.length * STOP), canTrade = S => S.champion == null && !S.playoff && S.day < lastDay(S);
const free = (S, t, no) => { const has = numbersNow(S, t); let n = +no; while (has.includes(String(n)) || SUBS.includes(String(n)) || n === 88 || n < 2) n = n % 95 + 1; return String(n); };
function swap(S, a, b, i, j) {
  const no = [numbersNow(S, a)[i], numbersNow(S, b)[j]]; S.nos ??= {}; (S.nos[a] ??= {})[i] = '0'; (S.nos[b] ??= {})[j] = '0'; const as = [free(S, b, no[0]), free(S, a, no[1])]; S.nos[a][i] = as[1]; S.nos[b][j] = as[0];
  for (const T of S.stats) [T.men[a][i], T.men[b][j]] = [T.men[b][j], T.men[a][i]]; if (S.me?.scorers && !a) { delete S.me.scorers[no[0]]; } S.news.push({ k: 'trade', at: clockOf(S), t: [a, b], i: [i, j], no, as });
}
// BAN: how often a dirty hit costs him games, how much more often when he had done it before this season and when it was on you, and how many games at most.
export const BAN = { often: 0.45, again: 0.3, you: 0.3, most: 4 }, WORDS = { Charging: 'charging', Elbowing: 'an elbow', Boarding: 'a hit from behind', Roughing: 'roughing' };
// After your game, before happen: list is M.rough of match.js with places instead of numbers, { side: 0 theirs, 1 yours, i, name, you }. them: whom you played. One man of each team at most. Changes S.
export function suspend(S, them, list) {
  if (S.champion != null || !list?.length) return S; const at = clockOf(S), r = rng((S.seed * 29 + at * 4241 + 11) >>> 0), left = S.rounds.length - S.day + (S.setup.series ? 3 : 0); r(); S.news ??= []; if (left < 1) return S;
  for (const side of [0, 1]) { const t = side ? 0 : them, l = list.filter(o => o.side === side && o.i >= 0 && !isOut(S, t, o.i, at)), chance = r(), long = r(); if (!l.length || hurtOf(S, t, at).length >= SUBS.length) continue; const o = l.find(o => o.you) ?? l[0], before = S.news.filter(e => e.k === 'ban' && e.t === t && e.i === o.i).length + l.filter(q => q.i === o.i).length - 1; if (chance > BAN.often + BAN.again * before + (o.you ? BAN.you : 0)) continue;
    S.news.push({ k: 'ban', at, t, i: o.i, no: numbersNow(S, t)[o.i], until: at + Math.min(BAN.most, 1 + Math.floor(long * 2) + (o.you ? 1 : 0) + before), of: side ? them : 0, met: meetings(S, them).length, what: WORDS[o.name] ?? 'a dirty hit', ...(o.you ? { you: true } : {}) }); }
  return S;
}
// After a game day. Changes S.
export function happen(S) {
  if (S.champion != null || !S.stats) return S; const at = clockOf(S), r = rng((S.seed * 17 + at * 6151 + 5) >>> 0); r(); r(); S.news ??= []; const left = S.rounds.length - S.day + (S.setup.series ? 3 : 0), n = S.clubs.length;
  for (let t = 0; t < n; t++) { const now = hurtOf(S, t, at), chance = r(), who = Math.floor(r() * 15), long = 1 + Math.floor(r() ** 1.7 * Math.min(8, S.rounds.length / 3)), at2 = r(); if (chance < (t ? RATE.hurt : RATE.mine) && now.length < 2 && !now.some(e => e.i === who) && left > 1) S.news.push({ k: 'hurt', at, t, i: who, no: numbersNow(S, t)[who], until: at + long, what: WHERE[Math.floor(at2 * WHERE.length)] }); }
  if (canTrade(S) && S.day >= 2) {
    const pick = t => { const star = starOf(S.clubs[t].name, t === 0).i; for (let k = 0; k < 9; k++) { const i = Math.floor(r() * 15); if (i !== star && !isOut(S, t, i, at)) return i; } return -1; }, deal = (a, b) => { const i = pick(a), l = [i, i - 5, i + 5, i - 10, i + 10].filter(j => j >= 0 && j < 15 && j !== starOf(S.clubs[b].name, b === 0).i && !isOut(S, b, j, at)); if (i >= 0 && l.length) swap(S, a, b, i, l[Math.floor(r() * l.length)]); };
    if (r() < RATE.us) deal(0, 1 + Math.floor(r() * (n - 1))); else if (n > 3 && r() < RATE.trade) { const a = 1 + Math.floor(r() * (n - 1)), b = 1 + (a - 1 + 1 + Math.floor(r() * (n - 2))) % (n - 1); if (a !== b) deal(a, b); }
  }
  if (S.news.length > 80) S.news.splice(0, S.news.length - 80); return S;
}
/* ---------- your own trade ---------- */
// Who would take you now: { t, place, why }. pct: what you save, or null. The best teams want proof.
export function takersOf(S, table, pct) {
  if (!canTrade(S) || S.day < 2 || (S.news ?? []).some(e => e.k === 'you')) return []; const rows = table.filter(o => o.i), good = pct == null ? 0 : pct >= 86 ? 2 : pct >= 76 ? 1 : 0, r = rng((S.seed + S.day * 31 + 3) >>> 0); r(); const third = rows.length / 3;
  const from = good === 2 ? 0 : good === 1 ? Math.floor(third) : Math.floor(2 * third), l = rows.slice(from).filter(o => o.i !== rivalOf(S)); const out = []; while (l.length && out.length < 3) out.push(l.splice(Math.floor(r() * l.length), 1)[0]);
  return out.sort((a, b) => a.place - b.place).map(o => ({ t: o.i, place: o.place, why: o.place <= 2 ? 'They play for the title and want you in goal.' : o.place > rows.length - 1 ? 'They let in too many. You would save them.' : 'Their goalie is out of form.' }));
}
// You change teams in the middle of the season: you stay team 0, so the two change places everywhere. Your saves come along, and their goalie goes the other way.
export function tradeYou(was, t) {
  const S = structuredClone(was); if (!t || !S.clubs[t]) return S; const to = i => (i === 0 ? t : i === t ? 0 : i), from = S.clubs[0].name; [S.clubs[0], S.clubs[t]] = [S.clubs[t], S.clubs[0]];
  for (const d of S.rounds) for (const m of d) { m.a = to(m.a); m.b = to(m.b); } for (const T of S.stats) [T.men[0], T.men[t]] = [T.men[t], T.men[0]]; S.news = (S.news ?? []).map(e => (e.k === 'trade' ? { ...e, t: e.t.map(to) } : e.t == null ? e : { ...e, t: to(e.t), ...(e.of == null ? {} : { of: to(e.of) }) })); delete S.nos; for (const e of S.news) if (missing(e) && e.until > clockOf(S)) e.no = numbersNow(S, e.t)[e.i]; S.me.scorers = {}; S.former = [...new Set([...(S.former ?? []), from])];
  S.news.push({ k: 'you', at: clockOf(S), from, to: S.clubs[0].name }); return S;
}
/* ---------- in words ---------- */
const games = n => (n > 1 ? `${n} games` : 'one game');
export function wordsOf(S, e) {
  const name = t => cap(S.clubs[t].name), he = t => (t ? 'their' : 'your'); if (e.k === 'you') return `You came from ${cap(e.from)} to ${cap(e.to)}.`;
  if (e.k === 'hurt') { const star = starOf(S.clubs[e.t].name, e.t === 0).i === e.i; return `${name(e.t)}: ${star ? `the star, #${e.no},` : `#${e.no}`} is out for ${games(e.until - e.at)} (${e.what ?? 'knee'}).`; }
  if (e.k === 'ban') return `${name(e.t)}: #${e.no} is suspended for ${games(e.until - e.at)} (${e.what}${e.you ? ', on you' : ''}).`;
  const [a, b] = e.t; return a === 0 ? `Trade: your #${e.no[0]} goes to ${name(b)}, and #${e.no[1]} comes to you${e.as[1] !== e.no[1] ? ` as #${e.as[1]}` : ''}.` : `Trade: ${name(a)} sends #${e.no[0]} to ${name(b)} and gets #${e.no[1]}.`;
}
export const newsNow = S => (S.news ?? []).filter(e => e.at === clockOf(S)), mineFirst = (S, l) => [...l].sort((a, b) => about(b) - about(a)); const about = e => (e.k === 'you' ? 3 : e.k === 'trade' ? (e.t.includes(0) ? 2 : 0.5) : e.k === 'ban' ? (e.t === 0 || e.of === 0 ? 2.5 : 0) : e.t === 0 ? 1.5 : 0);
const int = Number.isInteger, no = v => typeof v === 'string' && /^\d{1,2}$/.test(v);
// What was saved, into S. teams: how many.
export function cleanNews(S, teams) {
  const T = t => int(t) && t >= 0 && t < teams, P = i => int(i) && i >= 0 && i < 15; S.news = (Array.isArray(S.news) ? S.news : []).filter(e => int(e?.at) && (e.k === 'hurt' || e.k === 'ban' ? T(e.t) && P(e.i) && no(e.no) && int(e.until) && (e.k === 'hurt' || T(e.of)) : e.k === 'trade' ? [e.t, e.i, e.no, e.as].every(l => Array.isArray(l) && l.length === 2) && e.t.every(T) && e.i.every(P) && [...e.no, ...e.as].every(no) : e.k === 'you' && typeof e.from === 'string' && typeof e.to === 'string')).slice(-80);
  const N = {}; if (S.nos && typeof S.nos === 'object') for (const t in S.nos) if (T(+t) && S.nos[t] && typeof S.nos[t] === 'object') { N[t] = {}; for (const i in S.nos[t]) if (P(+i) && no(S.nos[t][i])) N[t][i] = S.nos[t][i]; } if (Object.keys(N).length) S.nos = N; else delete S.nos; return S;
}
