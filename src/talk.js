// Between two periods: the coach shows where the shots came from, and you say what your team should do now. Pure. match.js plays it that way (M.tell), playpages.js draws the board.
import { GOAL_Z } from './logic.js';
export const REST = 30; // seconds in the dressing room
// change: what it does to how your team plays (tactics.js); the rest is in match.js: how often they get in the way of a shot, and how long one of them may stand in front of you.
export const CALLS = [
  { id: 'block', name: 'Block more shots', good: 'Your men go down in front of shots.', bad: 'You see less of the puck.', change: { shoot: 0.95 } },
  { id: 'crease', name: 'Clear the crease', good: 'Nobody stands in your eyes for long.', bad: 'More penalties.', change: { foul: 1.35 } },
  { id: 'back', name: 'Stay back', good: 'Fewer chances against you.', bad: 'Fewer goals for you.', change: { chase: 1, sit: 3, shoot: 0.85, hit: 1.2 } },
  { id: 'press', name: 'Go for goals', good: 'Two men on the puck, more shots.', bad: 'More of them come at you alone.', change: { chase: 2, sit: -1.5, shoot: 1.45, far: 1.3, hit: 1.15 } },
  { id: 'clean', name: 'Stay out of the box', good: 'Hardly any penalties.', bad: 'They win fewer pucks.', change: { foul: 0.3, hit: 0.82 } },
];
export const callOf = id => CALLS.find(c => c.id === id) ?? null;
export function played(W, id) { const c = callOf(id); if (!c) return W; const o = { ...W }; for (const [k, v] of Object.entries(c.change)) o[k] = /chase|sit/.test(k) ? (k === 'sit' ? W.sit + v : v) : W[k] * v; return o; }
/* ---------- the board ---------- */
// log: your shots, with fx and fz: where they left the blade. Where that is, as the coach says it.
export function areaOf(e) { const x = e.fx, d = Math.hypot(e.fx, GOAL_Z - e.fz); return d > 11.5 ? 'far' : Math.abs(x) < 3.4 && d < 9.5 ? 'slot' : x < 0 ? 'left' : 'right'; }
export const AREAS = { slot: 'from right in front', left: 'from your left', right: 'from your right', far: 'from far away' };
export const fromWhere = (log, period = null) => log.filter(e => !e.solo && Number.isFinite(e.fx) && Number.isFinite(e.fz) && (period == null || e.period === period));
export function countAreas(l) { const n = { slot: [0, 0], left: [0, 0], right: [0, 0], far: [0, 0] }; for (const e of l) { const o = n[areaOf(e)]; o[0]++; if (!e.saved) o[1]++; } return n; } // [shots, goals]
// What the coach would do. S: { shots: the log of the last period, bumps, fouls (yours, last period), lead, last: the last period comes }. Returns { id, why }.
export function advice({ shots, bumps = 0, fouls = 0, lead = 0, last = false }) {
  const n = countAreas(shots), all = shots.length || 1, top = Object.entries(n).sort((a, b) => b[1][0] + 2 * b[1][1] - a[1][0] - 2 * a[1][1])[0]?.[0] ?? 'slot';
  if (fouls >= 2) return { id: 'clean', why: `${fouls} penalties in one period. That is too many.` }; if (last && lead < 0) return { id: 'press', why: 'We are behind. We need goals now.' }; if (bumps >= 2) return { id: 'crease', why: `They ran into you ${bumps} times.` };
  if (n.far[0] / all > 0.4 && shots.length > 3) return { id: 'block', why: `${n.far[0]} of their ${shots.length} shots came from far away.` }; if (last && lead > 0) return { id: 'back', why: 'We are ahead. Give them nothing.' }; if (n.slot[0] / all > 0.4 && shots.length > 3) return { id: 'back', why: `${n.slot[0]} of their ${shots.length} shots came from right in front of you.` };
  return shots.length > 9 ? { id: 'back', why: `${shots.length} shots in one period. Let us give you some help.` } : { id: lead < 0 ? 'press' : 'block', why: shots.length ? `Most shots came ${AREAS[top]}.` : 'They had nothing. Keep it that way.' };
}
// What came of what you asked for: this period against the one before. was, now: { blocks, bumps, fouls, shots, theirs }.
export function cameOf(id, was, now) {
  const say = (n, one, many) => `${n} ${n === 1 ? one : many}`, w = { block: () => [say(now.blocks, 'blocked shot', 'blocked shots'), was.blocks], crease: () => [now.bumps ? `They ran into you ${say(now.bumps, 'time', 'times')}` : 'Nobody ran into you', was.bumps], back: () => [`${say(now.shots, 'shot', 'shots')} at you`, was.shots], press: () => [`${say(now.theirs, 'shot', 'shots')} at their net`, was.theirs], clean: () => [say(now.fouls, 'penalty', 'penalties'), was.fouls] }[id]; if (!w) return ''; const [t, before] = w(); return `You asked: ${callOf(id).name.toLowerCase()}. ${t}, ${before} in the period before.`;
}
