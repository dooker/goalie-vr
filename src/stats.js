// Every round you play, kept in the headset's browser. Pure: main.js saves it, pages.js shows it.
// A round: [minutes since 1970, drill, level key, km/h that was set (the hardest shot; from 0.15 on the average), shots on goal, saves, off the post, { place: goals }, 1 if left early,
// the real average in km/h (from 0.15 on)].
// As in real statistics a shot off the post is not a shot on goal. A round left early counts for the percentage, not as a best round.
export const KEEP = 4000; // rounds; about 300 kB

export function roundOf({ drill, level, kmh, log, left = false, now = Date.now() }) {
  const on = log.filter(e => !e.post), places = {}; for (const e of on) if (e.place) places[e.place] = (places[e.place] ?? 0) + 1;
  return [Math.round(now / 60000), drill, level, kmh, on.length, on.filter(e => e.saved).length, log.length - on.length, places, left ? 1 : 0, Math.round(log.reduce((s, e) => s + (e.kmh ?? kmh), 0) / (log.length || 1))];
}
// Rounds read back from the browser: whatever is not a round is left out.
export const clean = list => (Array.isArray(list) ? list.filter(r => Array.isArray(r) && typeof r[1] === 'string' && [r[0], r[2], r[4], r[5]].every(Number.isFinite) && r[5] <= r[4]).slice(-KEEP) : []);
export const percent = (saves, shots) => (shots ? Math.round(100 * saves / shots) : null);
const mine = (drill, level) => r => (drill == null || r[1] === drill) && (level == null || r[2] === level);

// drill, level: null for all. best: results of versions before 0.11, which kept only the best round.
export function sum(list, drill = null, level = null, best = {}) {
  const o = { rounds: 0, shots: 0, saves: 0, posts: 0, best: null, places: {}, last: [], since: null };
  for (const r of list.filter(mine(drill, level))) {
    o.rounds++; o.shots += r[4]; o.saves += r[5]; o.posts += r[6] || 0; o.since ??= r[0]; const p = percent(r[5], r[4]); if (p == null) continue; o.last.push(p); if (!r[8]) o.best = Math.max(o.best ?? 0, p);
    for (const k in r[7]) o.places[k] = (o.places[k] ?? 0) + r[7][k];
  }
  for (const k in best) { const m = /^([a-z]+)(\d)(x\d+)?$/.exec(k); if (m && (drill == null || m[1] === drill) && (level == null || +m[2] === level) && Number.isFinite(best[k])) o.best = Math.max(o.best ?? 0, best[k]); }
  o.percent = percent(o.saves, o.shots); return o;
}
// Is it getting better? The last ten rounds against the ones before them, by shots. null: too few rounds to say.
export function trend(list, drill = null, level = null) {
  const a = list.filter(mine(drill, level)), n = Math.min(10, Math.floor(a.length / 2)); if (n < 3) return null;
  const p = b => percent(b.reduce((s, r) => s + r[5], 0), b.reduce((s, r) => s + r[4], 0)), now = p(a.slice(-n)), was = p(a.slice(0, -n)); return now == null || was == null ? null : { n, now, was };
}

// The drill that shoots where goals go in. Its corners come from the last goals of the other drills: a drill that only shoots at one side says
// nothing about the other, and this one would only prove itself right. Goals off the goalie or past one out of position have no corner.
const ONE_SIDED = ['glove', 'blocker', 'low', 'weak'], CORNER = { HG: ['GH'], HB: ['BH'], TC: ['GH', 'BH'], LG: ['GL'], FG: ['GL'], LB: ['BL'], FB: ['BL'], '5H': ['5H'] };
export const FEW = 8, LATELY = 60, CORNERS = ['GH', 'BH', 'GL', 'BL', '5H']; // goals: too few to say anything, and how many count
// zones: a list to pick from, twenty places: two for each corner, ten shared out by the goals. top: the corners with the most, weakest first; none when there are too few goals.
export function weakSpots(list) {
  const n = Object.fromEntries(CORNERS.map(c => [c, 0])); let all = 0;
  for (let i = list.length - 1; i >= 0 && all < LATELY; i--) { if (ONE_SIDED.includes(list[i][1])) continue; const p = list[i][7]; for (const k in p) { const to = CORNER[k]; if (to && p[k] > 0) { all += p[k]; for (const c of to) n[c] += p[k] / to.length; } } }
  if (all < FEW) return { zones: CORNERS, top: [], goals: all };
  const part = CORNERS.map(c => ({ c, k: 10 * n[c] / all })), more = part.map(p => Math.floor(p.k)); let left = 10 - more.reduce((a, b) => a + b, 0);
  for (const i of part.map((p, i) => i).sort((a, b) => part[b].k % 1 - part[a].k % 1)) if (left-- > 0) more[i]++;
  return { zones: CORNERS.flatMap((c, i) => Array(2 + more[i]).fill(c)), top: [...part].sort((a, b) => b.k - a.k).filter(p => p.k >= 2.5).slice(0, 2).map(p => p.c), goals: all };
}
