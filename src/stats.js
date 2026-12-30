// Every round you play, kept in the headset's browser. Pure: main.js saves it, pages.js shows it.
// A round: [minutes since 1970, drill, level key, km/h that was set (the hardest shot; from 0.15 on the average), shots on goal, saves, off the post, { place: goals }, 1 if left early,
// the real average in km/h (from 0.15 on), { place: [shots on goal, saves] } (from 0.16 on), { lane: [shots, on the angle, saves on it, saves off it, cm off in all] } (from 0.16 on, only in VR),
// % of its way the puck was seen at the end (only the hidden puck)].
// As in real statistics a shot off the post is not a shot on goal. A round left early counts for the percentage, not as a best round.
import { ON_ANGLE } from './logic.js';
export const KEEP = 4000; // rounds; about 700 kB

// Shots on goal and saves for each place they were going to. A goal off the goalie counts where the shot was going.
export function aimsOf(log) { const o = {}; for (const e of log) if (!e.post && e.aim) { const a = o[e.aim] ??= [0, 0]; a[0]++; if (e.saved) a[1]++; } return o; }
// Where the goalie stood: logic.js, standing().
export function stoodOf(log) { const o = {}; for (const e of log) if (!e.post && e.stood) { const a = o[e.stood.lane] ??= [0, 0, 0, 0, 0], on = Math.abs(e.stood.off) <= ON_ANGLE; a[0]++; if (on) a[1]++; if (e.saved) a[on ? 2 : 3]++; a[4] += Math.round(e.stood.off * 100); } return o; }
const merge = (into, from, n) => { if (from && typeof from === 'object') for (const k in from) { const a = from[k]; if (!Array.isArray(a) || a.length !== n || !a.every(Number.isFinite)) continue; const b = into[k] ??= Array(n).fill(0); a.forEach((v, i) => { b[i] += v; }); } };
// Save percentage for each place, and all together. weakest: the lowest one that had enough shots to say.
export const SOME = 5;
export function byPlace(aims) {
  const all = [0, 0], places = {}; let weakest = null; for (const k in aims) { const [n, s] = aims[k]; all[0] += n; all[1] += s; places[k] = { shots: n, saves: s, percent: percent(s, n) }; if (n >= SOME && s < n && (!weakest || s / n < places[weakest].saves / places[weakest].shots)) weakest = k; }
  return { places, shots: all[0], saves: all[1], percent: percent(all[1], all[0]), weakest };
}
// On the angle or not, and what it did for the saves.
export function byAngle(stood) {
  const t = [0, 0, 0, 0, 0], lanes = {}; for (const k in stood) { const a = stood[k]; a.forEach((v, i) => { t[i] += v; }); lanes[k] = { shots: a[0], on: a[1], percent: percent(a[1], a[0]), off: a[0] ? Math.round(a[4] / a[0]) : 0 }; }
  return { lanes, shots: t[0], on: t[1], percent: percent(t[1], t[0]), saved: percent(t[2], t[1]), savedOff: percent(t[3], t[0] - t[1]) };
}
export function roundOf({ drill, level, kmh, log, left = false, now = Date.now(), seen = null }) {
  const on = log.filter(e => !e.post), places = {}; for (const e of on) if (e.place) places[e.place] = (places[e.place] ?? 0) + 1;
  return [Math.round(now / 60000), drill, level, kmh, on.length, on.filter(e => e.saved).length, log.length - on.length, places, left ? 1 : 0, Math.round(log.reduce((s, e) => s + (e.kmh ?? kmh), 0) / (log.length || 1)), aimsOf(log), stoodOf(log), ...(seen == null ? [] : [Math.round(seen * 100)])];
}
// Rounds read back from the browser: whatever is not a round is left out.
export const clean = list => (Array.isArray(list) ? list.filter(r => Array.isArray(r) && typeof r[1] === 'string' && [r[0], r[2], r[4], r[5]].every(Number.isFinite) && r[5] <= r[4]).slice(-KEEP) : []);
export const percent = (saves, shots) => (shots ? Math.round(100 * saves / shots) : null);
const mine = (drill, level) => r => (drill == null || (Array.isArray(drill) ? drill.includes(r[1]) : r[1] === drill)) && (level == null || r[2] === level);

// drill: one, or a list of them (a folder); drill, level: null for all. best: results of versions before 0.11, which kept only the best round.
export function sum(list, drill = null, level = null, best = {}) {
  const o = { rounds: 0, shots: 0, saves: 0, posts: 0, best: null, places: {}, aims: {}, stood: {}, seen: [], last: [], since: null };
  for (const r of list.filter(mine(drill, level))) {
    o.rounds++; o.shots += r[4]; o.saves += r[5]; o.posts += r[6] || 0; o.since ??= r[0]; const p = percent(r[5], r[4]); if (p == null) continue; o.last.push(p); if (!r[8]) o.best = Math.max(o.best ?? 0, p);
    merge(o.aims, r[10], 2); merge(o.stood, r[11], 5); if (Number.isFinite(r[12])) o.seen.push(r[12]);
    for (const k in r[7]) o.places[k] = (o.places[k] ?? 0) + r[7][k];
  }
  for (const k in best) { const m = /^([a-z]+)(\d)(x\d+)?$/.exec(k); if (m && (drill == null || (Array.isArray(drill) ? drill.includes(m[1]) : m[1] === drill)) && (level == null || +m[2] === level) && Number.isFinite(best[k])) o.best = Math.max(o.best ?? 0, best[k]); }
  o.percent = percent(o.saves, o.shots); return o;
}
// Is it getting better? The last ten rounds against the ones before them, by shots. null: too few rounds to say.
export function trend(list, drill = null, level = null) {
  const a = list.filter(mine(drill, level)), n = Math.min(10, Math.floor(a.length / 2)); if (n < 3) return null;
  const p = b => percent(b.reduce((s, r) => s + r[5], 0), b.reduce((s, r) => s + r[4], 0)), now = p(a.slice(-n)), was = p(a.slice(0, -n)); return now == null || was == null ? null : { n, now, was };
}

// Games: [minutes since 1970, level key, minutes in a period, periods (0: only a shootout), our goals, theirs, how it ended ('', 'overtime' or 'shootout')].
export const cleanGames = list => (Array.isArray(list) ? list.filter(g => Array.isArray(g) && g.slice(0, 6).every(Number.isFinite) && g[4] !== g[5] && typeof g[6] === 'string').slice(-1000) : []);
export const record = list => ({ won: list.filter(g => g[4] > g[5]).length, lost: list.filter(g => g[4] < g[5]).length });

// The drill that shoots where goals go in. Its corners come from the last goals of the other drills: a drill that only shoots at one side says
// nothing about the other, and this one would only prove itself right. Goals off the goalie or past one out of position have no corner.
const ONE_SIDED = ['glove', 'blocker', 'low', 'top', 'weak'], CORNER = { HG: ['GH'], HB: ['BH'], TC: ['TC'], LG: ['GL'], FG: ['GL'], LB: ['BL'], FB: ['BL'], '5H': ['5H'] };
export const FEW = 8, LATELY = 60, CORNERS = ['GH', 'BH', 'GL', 'BL', '5H', 'TC']; // goals: too few to say anything, and how many count
const least = c => (c === 'TC' ? 1 : 2), REST = 20 - CORNERS.reduce((s, c) => s + least(c), 0);
// zones: a list to pick from, twenty places: two for each corner and one for top center, the rest shared out by the goals. top: the corners with the most, weakest first; none when there are too few goals.
export function weakSpots(list) {
  const n = Object.fromEntries(CORNERS.map(c => [c, 0])); let all = 0;
  for (let i = list.length - 1; i >= 0 && all < LATELY; i--) { if (ONE_SIDED.includes(list[i][1])) continue; const p = list[i][7]; for (const k in p) { const to = CORNER[k]; if (to && p[k] > 0) { all += p[k]; for (const c of to) n[c] += p[k] / to.length; } } }
  if (all < FEW) return { zones: CORNERS, top: [], goals: all };
  const part = CORNERS.map(c => ({ c, k: REST * n[c] / all })), more = part.map(p => Math.floor(p.k)); let left = REST - more.reduce((a, b) => a + b, 0);
  for (const i of part.map((p, i) => i).sort((a, b) => part[b].k % 1 - part[a].k % 1)) if (left-- > 0) more[i]++;
  return { zones: CORNERS.flatMap((c, i) => Array(least(c) + more[i]).fill(c)), top: [...part].sort((a, b) => b.k - a.k).filter(p => p.k >= 2.5).slice(0, 2).map(p => p.c), goals: all };
}
