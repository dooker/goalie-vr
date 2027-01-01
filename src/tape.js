// The last seconds of play, kept so that a goal or a save can be shown again, slower. Pure: main.js records, replay.js draws.
// A moment: n, a flat list of numbers (SLOTS says which), and men: who does what, { play, t } for each player on the ice. In a game nothing is
// planned, so there it is { pose, no }, and more has the officials and the other goalie.
export const SLOTS = { glove: 0, gloveQ: 3, blocker: 7, blockerQ: 10, head: 14, headQ: 17, puck: 21, close: 24, yaw: 25, leanX: 26, leanZ: 27, down: 28 };
const TURNS = [SLOTS.gloveQ, SLOTS.blockerQ, SLOTS.headQ]; // four numbers that belong together: a direction
export const KEEP = 6; // seconds
// before: how much of the run-up is shown, after: how long past the goal, saved: how long past a save (where does the puck go?), run and fly: speed before and after the release (1: as it was),
// longest: the flight never takes longer than this to watch, hold: the picture stands still at the end.
export const SHOW = { before: 0.6, after: 0.1, saved: 0.45, run: 0.5, fly: 0.2, longest: 4, hold: 1 };

// Between two poses, or anything else made of numbers. Directions go the short way round; whoever jumped (on or off the ice) does not glide there.
const ROUND = new Set(['yaw', 'th']);
export function blend(a, b, k) {
  if (a === b) return a; if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return a; if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], k));
  if (Math.abs(a.x - b.x) > 1 || Math.abs(a.z - b.z) > 1) return a; const o = {}; for (const f in a) o[f] = ROUND.has(f) && typeof b[f] === 'number' ? a[f] + Math.atan2(Math.sin(b[f] - a[f]), Math.cos(b[f] - a[f])) * k : blend(a[f], b[f], k); return o;
}
export function mix(a, b, k) {
  const n = a.n.map((v, i) => v + (b.n[i] - v) * k);
  for (const q of TURNS) { // the short way round, and of length one again
    let dot = 0, l = 0; for (let i = q; i < q + 4; i++) dot += a.n[i] * b.n[i]; const s = dot < 0 ? -1 : 1;
    for (let i = q; i < q + 4; i++) { n[i] = a.n[i] + (s * b.n[i] - a.n[i]) * k; l += n[i] ** 2; } l = Math.sqrt(l) || 1; for (let i = q; i < q + 4; i++) n[i] /= l;
  }
  // a player who started something else in between is shown as he was
  return { n, more: blend(a.more, b.more, k), men: a.men.map((m, i) => (m.pose ? { no: m.no, ...(m.bare ? { bare: m.bare } : {}), pose: m.no === b.men[i]?.no ? blend(m.pose, b.men[i].pose, k) : m.pose } : m.play && b.men[i]?.play === m.play ? { play: m.play, t: m.t + (b.men[i].t - m.t) * k } : m)) };
}
const read = list => t => {
  if (!list.length) return null; let lo = 0, hi = list.length - 1; if (t <= list[0].at) return list[0]; if (t >= list[hi].at) return list[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m].at <= t) lo = m; else hi = m; }
  const a = list[lo], b = list[hi]; return mix(a, b, (t - a.at) / (b.at - a.at || 1));
};
// A part of a tape that nobody records on any more: the moments from a to b, and one more on each side.
export function piece(list, a = -Infinity, b = Infinity) {
  const from = Math.max(0, list.findIndex(m => m.at >= a) - 1), end = list.findIndex(m => m.at > b), moments = list.slice(from, end < 0 ? undefined : end + 1);
  return { at: read(moments), from: moments[0]?.at ?? null, until: moments.at(-1)?.at ?? null, moments };
}
export function buildTape() {
  let list = [];
  return {
    // what was recorded so far, to be kept; the tape goes on empty
    cut() { const was = list; list = []; return piece(was); }, copy: () => piece(list),
    at: t => read(list)(t), add(t, moment) { list.push({ at: t, ...moment }); while (list[0].at < t - KEEP) list.shift(); }, near(t) { let lo = 0, hi = list.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m].at <= t) lo = m; else hi = m; } return !list.length ? null : t - list[lo].at < list[hi].at - t ? list[lo] : list[hi]; }, /* the recorded moment closest to t: cheap */ clear() { list = []; }, get from() { return list[0]?.at ?? null; }, get size() { return list.length; },
  };
}
// shot: when the puck left the blade, goal: when it went in or was saved, first and last: the oldest and the newest moment there is. All on the game's clock.
export function clip(shot, goal, first = -Infinity, last = Infinity, after = SHOW.after) {
  const from = Math.max(first, shot - SHOW.before), to = Math.max(shot + 0.05, Math.min(last, goal + after)), run = Math.max(0, shot - from) / SHOW.run, speed = Math.max(SHOW.fly, (to - shot) / SHOW.longest), fly = (to - shot) / speed;
  return { from, shot, to, long: run + fly + SHOW.hold, time: s => (s < run ? from + s * SHOW.run : Math.min(to, shot + (s - run) * speed)) }; // time: which moment to show s seconds after the replay began
}
// Which camera next: all of them once, in a mixed order, before one comes again, and never the same twice in a row. fine: can this one be used now?
export function buildDeck(names, rnd = Math.random) {
  let left = [], last = null;
  return fine => { for (let round = 0; round < 2; round++) { const i = left.findIndex(n => n !== last && fine(n)); if (i >= 0) return last = left.splice(i, 1)[0]; left = names.map(n => [rnd(), n]).sort((a, b) => a[0] - b[0]).map(p => p[1]); } return last = names.find(n => n !== last); };
}
