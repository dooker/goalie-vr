// The last seconds of play, kept so that a goal can be shown again, slower. Pure: main.js records, replay.js draws.
// A moment: n, a flat list of numbers (SLOTS says which), and men: who does what, { play, t } for each player on the ice.
export const SLOTS = { glove: 0, gloveQ: 3, blocker: 7, blockerQ: 10, head: 14, headQ: 17, puck: 21, close: 24, yaw: 25, leanX: 26, leanZ: 27, down: 28 };
const TURNS = [SLOTS.gloveQ, SLOTS.blockerQ, SLOTS.headQ]; // four numbers that belong together: a direction
export const KEEP = 4; // seconds
// before: how much of the run-up is shown, after: how long past the goal, run and fly: speed before and after the release (1: as it was),
// longest: the flight never takes longer than this to watch, hold: the picture stands still at the end.
export const SHOW = { before: 0.6, after: 0.1, run: 0.5, fly: 0.2, longest: 4, hold: 1 };

export function mix(a, b, k) {
  const n = a.n.map((v, i) => v + (b.n[i] - v) * k);
  for (const q of TURNS) { // the short way round, and of length one again
    let dot = 0, l = 0; for (let i = q; i < q + 4; i++) dot += a.n[i] * b.n[i]; const s = dot < 0 ? -1 : 1;
    for (let i = q; i < q + 4; i++) { n[i] = a.n[i] + (s * b.n[i] - a.n[i]) * k; l += n[i] ** 2; } l = Math.sqrt(l) || 1; for (let i = q; i < q + 4; i++) n[i] /= l;
  }
  // a player who started something else in between is shown as he was
  return { n, men: a.men.map((m, i) => (m.play && b.men[i]?.play === m.play ? { play: m.play, t: m.t + (b.men[i].t - m.t) * k } : m)) };
}
export function buildTape() {
  let list = [];
  const at = t => {
    if (!list.length) return null; let lo = 0, hi = list.length - 1; if (t <= list[0].at) return list[0]; if (t >= list[hi].at) return list[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (list[m].at <= t) lo = m; else hi = m; }
    const a = list[lo], b = list[hi]; return mix(a, b, (t - a.at) / (b.at - a.at || 1));
  };
  return { at, add(t, moment) { list.push({ at: t, ...moment }); while (list[0].at < t - KEEP) list.shift(); }, clear() { list = []; }, get from() { return list[0]?.at ?? null; }, get size() { return list.length; } };
}
// shot: when the puck left the blade, goal: when it went in, first: the oldest moment there is. All on the game's clock.
export function clip(shot, goal, first = -Infinity) {
  const from = Math.max(first, shot - SHOW.before), to = goal + SHOW.after, run = Math.max(0, shot - from) / SHOW.run, speed = Math.max(SHOW.fly, (to - shot) / SHOW.longest), fly = (to - shot) / speed;
  return { from, shot, to, long: run + fly + SHOW.hold, time: s => (s < run ? from + s * SHOW.run : Math.min(to, shot + (s - run) * speed)) }; // time: which moment to show s seconds after the replay began
}
