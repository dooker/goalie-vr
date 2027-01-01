// The coach's challenge: one for each game of a season, and what you get for it. Pure. main.js asks after every shot how it stands.
import { ZONE_NAMES } from './logic.js';
import { rng } from './dice.js';
import { MASKS, painted } from './masks.js';
import { GOODS } from './money.js';
import { cleanLines } from './allstar.js';
const between = (a, v, b) => Math.max(a, Math.min(b, Math.round(v))), th = n => ['first', 'second', 'third'][n - 1];
export const shotsIn = long => 2 * long ** 0.75; // on your net, about, in a game of so many minutes
// seed and day: the same game always has the same challenge. weak: where you let in most (scout.js); percent: how much you save of late, or null.
export function taskFor({ seed, day, minutes, periods, weak = [], percent = null }) {
  const r = rng((seed * 13 + day * 6151 + 5) >>> 0); r(); r(); r(); const n = shotsIn(minutes * periods), kinds = ['percent', 'most', 'row', 'catch', 'spot', ...(periods > 1 ? ['period'] : [])], kind = kinds[(Math.floor(r() * kinds.length) + day) % kinds.length], v = r();
  if (kind === 'percent') return { kind, n: between(65, (percent ?? 78) + 2, 92) }; if (kind === 'most') return { kind, n: between(1, n * 0.16, 9) }; if (kind === 'row') return { kind, n: between(3, n * 0.36, 14) }; if (kind === 'catch') return { kind, n: between(2, n * 0.18, 9) };
  if (kind === 'period') return { kind, n: 1 + Math.floor(v * periods) }; return { kind, zone: weak[0] ?? ['5H', 'GH', 'BH'][Math.floor(v * 3)] };
}
const PLAN = { GL: 'on the glove side, low', BL: 'on the blocker side, low', GH: 'on the glove side, high', BH: 'on the blocker side, high', '5H': 'between the legs', TC: 'under the crossbar' };
export const taskText = t => ({ percent: () => `Save at least ${t.n}% of the shots`, most: () => (t.n === 1 ? 'Let in one goal at most' : `Let in ${t.n} goals at most`), row: () => `Save ${t.n} shots in a row`, catch: () => `Catch ${t.n} shots with your glove`, period: () => `No goals in the ${th(t.n)} period`, spot: () => `No goals ${PLAN[t.zone] ?? ZONE_NAMES[t.zone]}` })[t.kind]();
export const isTask = t => !!t && (t.kind === 'spot' ? !!ZONE_NAMES[t.zone] : ['percent', 'most', 'row', 'catch', 'period'].includes(t.kind) && Number.isInteger(t.n));
const LOW = { FG: 'GL', LG: 'GL', FB: 'BL', LB: 'BL', HG: 'GH', HB: 'BH', '5H': '5H', TC: 'TC' }; // the places of the goal sheet, as corners
// log: the shots on your net, { saved, post, part, aim, place, period, solo }; a shootout does not count. over: the game has ended.
// Returns { state: 'open' | 'done' | 'lost', say: how it stands }.
export function judge(t, log, over = false) {
  const l = log.filter(e => !e.post && !e.solo), goals = l.filter(e => !e.saved), end = (ok, say) => ({ state: over ? (ok ? 'done' : 'lost') : 'open', say }), none = bad => (bad.length ? { state: 'lost', say: `${bad.length} went in` } : end(true, over ? 'none went in' : 'none so far')), count = (n, say) => (n >= t.n ? { state: 'done', say } : end(false, say));
  if (t.kind === 'percent') { const p = l.length ? Math.round(100 * (l.length - goals.length) / l.length) : 100; return end(p >= t.n, l.length ? `${p}%${over ? '' : ' now'}` : 'no shots'); }
  if (t.kind === 'most') return goals.length > t.n ? { state: 'lost', say: `${goals.length} went in` } : end(true, over ? `${goals.length} went in` : `${goals.length} so far`);
  if (t.kind === 'row') { let best = 0, now = 0; for (const e of l) { now = e.saved ? now + 1 : 0; best = Math.max(best, now); } return count(best, over ? `${best} was the most` : `${now} now`); }
  if (t.kind === 'catch') { const n = l.filter(e => e.saved && e.part === 'glove').length; return count(n, `${n} of ${t.n}`); }
  if (t.kind === 'period') return none(goals.filter(e => e.period === t.n)); return none(goals.filter(e => LOW[e.place] === t.zone || !LOW[e.place] && e.zone === t.zone));
}
/* ---------- what you get ---------- */
// at: after so many challenges. The last two masks are not for challenges: win a season, or reach the best league in a career.
export const PRIZES = [{ at: 1, mask: 'stitches' }, { at: 2, paint: 12 }, { at: 3, mask: 'flames' }, { at: 5, set: 'gold' }, { at: 7, mask: 'tiger' }, { at: 9, paint: 13 }, { at: 11, mask: 'ice' }, { at: 14, set: 'aurora' }, { at: 17, mask: 'shark' }, { at: 20, paint: 14 }, { at: 24, mask: 'bolt' }, { at: 28, set: 'royal' }, { at: 32, paint: 15 }, { at: 40, mask: 'night' }];
const count = n => (Number.isInteger(n) && n > 0 ? n : 0);
export const cleanCoach = o => ({ done: count(o?.done), tried: Math.max(count(o?.tried), count(o?.done)), won: !!o?.won, pro: !!o?.pro, stars: cleanLines(o?.stars), goals: Array.isArray(o?.goals) ? o.goals.filter(l => Array.isArray(l) && l.length === 2 && Number.isFinite(l[0]) && typeof l[1] === 'string').slice(-20) : [] }); // goals: those you scored yourself, [minutes since 1970, against whom]; won: a season; pro: played in the best league; stars: your All-Star weekends (allstar.js)
export const prizesAt = done => PRIZES.filter(p => p.at <= done), nextPrize = done => PRIZES.find(p => p.at > done) ?? null;
// Is it yours? kind: mask, paint or set. What is not a prize always is.
export function owns(coach, kind, id) {
  if (kind === 'mask' && id === 'own') return painted(); if (kind === 'paint' && id > 15) return !!coach.goods?.includes(GOODS.find(g => g.paint === id)?.id); if (kind === 'mask' && id === 'champion') return coach.won; if (kind === 'mask' && id === 'pro') return coach.pro; if (kind === 'mask' && id === 'stars') return !!coach.stars?.some(l => l[2]); const p = PRIZES.find(p => p[kind] === id); return !p || p.at <= coach.done;
}
export function howToGet(coach, kind, id) { if (kind === 'mask' && id === 'own') return painted() ? '' : 'Paint it'; if (kind === 'paint' && id > 15) return owns(coach, kind, id) ? '' : 'In the shop'; if (kind === 'mask' && id === 'champion') return 'Win a season'; if (kind === 'mask' && id === 'pro') return 'Play in SM-liiga'; if (kind === 'mask' && id === 'stars') return 'Win the All-Star weekend'; const p = PRIZES.find(p => p[kind] === id), n = p ? p.at - coach.done : 0; return n > 0 ? `${n} more ${n === 1 ? 'challenge' : 'challenges'}` : ''; }
export const maskName = id => MASKS.find(m => m.id === id)?.name;
