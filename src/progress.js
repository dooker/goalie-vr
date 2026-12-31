// How you get better over the weeks: a save percentage for each week and each place in the net, your records, and how many days in a row you trained. Pure.
import { percent } from './stats.js';
const DAY = 864e5, local = ms => ms - new Date(ms).getTimezoneOffset() * 60000, dayOf = ms => Math.floor(local(ms) / DAY), weekOf = ms => Math.floor((dayOf(ms) + 3) / 7); // days and weeks since 1970 where you are; a week begins on Monday
export const WEEKS = 12, SOME = 8; // weeks on the graph; shots in a week before its dot counts as sure
const shotsOf = (r, place) => { if (place == null) return [r[4], r[5]]; const a = r[10]?.[place]; return Array.isArray(a) && a.every(Number.isFinite) ? a : [0, 0]; };
// The last weeks, this one at the end: { start (day of its Monday since 1970), shots, saves, percent (null: not played) }.
export function weeksOf(rounds, place = null, now = Date.now(), n = WEEKS) {
  const last = weekOf(now), out = Array.from({ length: n }, (_, i) => ({ start: (last - n + 1 + i) * 7 - 3, shots: 0, saves: 0 }));
  for (const r of rounds) { const w = weekOf(r[0] * 60000) - (last - n + 1); if (w < 0 || w >= n) continue; const [a, b] = shotsOf(r, place); out[w].shots += a; out[w].saves += b; } return out.map(w => ({ ...w, percent: percent(w.saves, w.shots) }));
}
export const dayText = day => { const d = new Date(day * DAY); return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`; };
// Is it better than before? The later half of the weeks with shots against the earlier one.
export function change(weeks) { const l = weeks.filter(w => w.shots), h = Math.floor(l.length / 2); if (!h) return null; const p = a => percent(a.reduce((s, w) => s + w.saves, 0), a.reduce((s, w) => s + w.shots, 0)); return { was: p(l.slice(0, h)), now: p(l.slice(-h)) }; }
// Days in a row. more: other times you trained, in minutes since 1970. now: the days up to today, or up to yesterday when you have not played yet.
export function streakOf(rounds, now = Date.now(), more = []) {
  const days = [...new Set([...rounds.map(r => r[0]), ...more].filter(Number.isFinite).map(m => dayOf(m * 60000)))].sort((a, b) => a - b), today = dayOf(now); let run = 0, best = 0, was = null; for (const d of days) { run = was === d - 1 ? run + 1 : 1; best = Math.max(best, run); was = d; }
  return { days: was != null && was >= today - 1 ? run : 0, best, today: was === today };
}
// best: the best whole round of ten shots or more; saves: the most in one day; week: the best week of thirty shots or more.
export function recordsOf(rounds) {
  let best = null; const day = {}, week = {}; for (const r of rounds) { const p = percent(r[5], r[4]); if (!r[8] && r[4] >= 10 && (!best || p > best.percent || p === best.percent && r[4] > best.shots)) best = { percent: p, shots: r[4], at: r[0], drill: r[1] }; const d = dayOf(r[0] * 60000), w = weekOf(r[0] * 60000); day[d] = (day[d] ?? 0) + r[5]; const k = week[w] ??= [0, 0]; k[0] += r[4]; k[1] += r[5]; }
  const d = Object.entries(day).sort((a, b) => b[1] - a[1])[0], w = Object.entries(week).filter(([, [n]]) => n >= 30).map(([k, [n, s]]) => [k, percent(s, n)]).sort((a, b) => b[1] - a[1])[0]; return { best, saves: d ? { n: d[1], day: +d[0] } : null, week: w ? { percent: w[1], start: w[0] * 7 - 3 } : null };
}
