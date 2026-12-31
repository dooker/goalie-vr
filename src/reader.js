// Two trainings with numbers of their own. Read the shot: the picture freezes as the puck leaves the blade, and you touch the place where you think it goes.
// My level: every save makes the shots faster, every goal slower, until you stop 85 of 100; the speed where that happens is your level. Pure. main.js plays them.
import { NET_W, NET_H, PUCK_R } from './logic.js';
import { LEVELS } from './play.js';
export const READS = 'goalie-trainer-reads', RISE = 'goalie-trainer-rise'; // where they are kept
export const READ = { shots: 12, near: 0.3, pane: -1.6, flat: -2.7, show: 1.2 }; // shots in a round; how far off (metres, in the net) still counts as right; where the glass stands, in the headset and on a screen (far enough to see all of it); seconds the answer is shown
export const TYPES = [['wrist', 'Wrist shots'], ['snap', 'Snap shots'], ['slap', 'Slap shots'], ['backhand', 'Backhands']];
// The glass is a picture of the goal behind you, as big as it is: left post at the ice, up, over and down again.
export const mouth = z => [[-1, 0], [-1, 1], [1, 1], [1, 0]].map(([a, b]) => ({ x: a * NET_W / 2, y: b * NET_H, z }));
// Where a hand is on it: right in front of it, wherever you stand. Never further than a little beside the goal.
export const onGlass = (hand, z) => ({ x: Math.min(1.2, Math.max(-1.2, hand.x)), y: Math.min(1.5, Math.max(PUCK_R, hand.y)), z });
export function judge(s, pick) { const at = { x: s.target.x, y: Math.max(PUCK_R, s.target.y), z: pick.z }, m = Math.hypot(at.x - pick.x, at.y - pick.y); return { at, cm: Math.round(m * 100), ok: m <= READ.near }; }
export function makeRead({ level = 0 } = {}) {
  const S = { id: 'read', title: 'Read the shot', rapid: true, fresh: true, list: [], shots: 0, saves: 0, goals: 0 };
  return Object.assign(S, { now: () => ({ drill: 'mixed', name: 'Read the shot' }), kmh: () => LEVELS[level].kmh, over: () => S.list.length >= READ.shots, shot: () => '',
    answer(s, pick) { const j = judge(s, pick); S.list.push({ type: s.type, zone: s.zone, cm: j.cm, ok: j.ok }); S.shots++; return j; },
    line: () => `${S.list.filter(e => e.ok).length} of ${S.list.length}`, hint: () => `Shot ${Math.min(READ.shots, S.list.length + 1)} of ${READ.shots}: touch where it goes` });
}
const mean = l => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null);
export function sumRead(list) { return { shots: list.length, right: list.filter(e => e.ok).length, cm: mean(list.map(e => e.cm)), types: TYPES.map(([id, name]) => { const l = list.filter(e => e.type === id); return { id, name, shots: l.length, right: l.filter(e => e.ok).length, cm: mean(l.map(e => e.cm)) }; }) }; }
// A round that is kept: [minutes since 1970, right, shots, centimetres off, league, 1 in the headset, then right and shots for each of TYPES]. Only ever add at the end.
export const roundOfRead = (list, level, vr, now = Date.now()) => { const s = sumRead(list); return [Math.round(now / 60000), s.right, s.shots, s.cm, level, vr ? 1 : 0, ...s.types.flatMap(t => [t.right, t.shots])]; };
export const cleanReads = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 14 && r.every(Number.isFinite) && r[2] > 0).slice(-500) : []);
// All rounds together: how often you were right for each kind of shot.
export const everRead = list => TYPES.map(([id, name], i) => { const right = list.reduce((s, r) => s + r[6 + i * 2], 0), shots = list.reduce((s, r) => s + r[7 + i * 2], 0); return { id, name, right, shots, percent: shots ? Math.round(100 * right / shots) : null }; });

/* ---------- my level ---------- */
export const GOAL = 0.85, CLIMB = { shots: 20, first: 0.05, step: 0.016, min: 30, max: 140, from: 45, last: 12 }; // first: how big the steps are at the start of a first round
const inside = v => Math.min(CLIMB.max, Math.max(CLIMB.min, v));
export const leagueAt = v => { let i = 0; LEVELS.forEach((l, n) => { if (l.kmh <= v + 1) i = n; }); return i; };
export const levelText = v => { const i = leagueAt(v), next = LEVELS[i + 1]; return v < LEVELS[0].kmh - 1 ? `On the way to ${LEVELS[0].name}` : next && v > (LEVELS[i].kmh + next.kmh) / 2 ? `Between ${LEVELS[i].name} and ${next.name}` : LEVELS[i].name; };
// was: your level after the last round, or null
export function makeClimb({ was = null } = {}) {
  const S = { id: 'climb', title: 'My level', rapid: true, fresh: true, exact: true, shots: 0, saves: 0, goals: 0, v: inside(was ?? CLIMB.from), list: [], was }; let step = was == null ? CLIMB.first : CLIMB.step * 1.6, row = 0;
  return Object.assign(S, { now: () => ({ drill: 'mixed', name: 'My level' }), kmh: () => Math.round(S.v), league: () => leagueAt(S.v), over: () => S.shots >= CLIMB.shots,
    shot({ saved, post = false }) {
      if (post) return 'Off the post: once more'; S.shots++; S.list.push(S.v); if (saved) S.saves++; else S.goals++; S.v = inside(S.v * (saved ? 1 + step : 1 - step * GOAL / (1 - GOAL))); row = saved ? row + 1 : 0; step = row > 7 ? Math.min(CLIMB.first, step * 1.35) : Math.max(CLIMB.step, step * (saved ? 0.86 : 0.7)); /* far too easy: bigger steps */ return saved ? 'Faster now' : 'A little slower';
    },
    line: () => `${Math.round(S.v)} km/h`, hint: () => `Shot ${Math.min(CLIMB.shots, S.shots + 1)} of ${CLIMB.shots}`,
    // Your level: the middle of the last shots, and what it was before counts too, so that one lucky round does not count for too much.
    result() { const l = [...S.list.slice(-CLIMB.last), S.v], m = l.reduce((a, b) => a + b, 0) / l.length, k = was == null ? 1 : Math.abs(m - was) > was * 0.12 ? 0.8 : 0.5; return { level: Math.round(was == null ? m : was + (m - was) * k), now: Math.round(m), was, shots: S.shots, saves: S.saves, whole: S.shots >= CLIMB.last }; } });
}
// Kept: [minutes since 1970, level, that round alone, shots, saves, 1 in the headset]. Only ever add at the end.
export const roundOfClimb = (r, vr, now = Date.now()) => [Math.round(now / 60000), r.level, r.now, r.shots, r.saves, vr ? 1 : 0];
export const cleanClimbs = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 6 && r.every(Number.isFinite) && r[1] >= CLIMB.min && r[1] <= CLIMB.max).slice(-500) : []);
// Week by week: the last level of each week, oldest first. at: Monday, in ms.
export function weekly(list, most = 10) { const by = new Map(); for (const r of list) { const d = new Date(r[0] * 60000); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); by.set(d.getTime(), r[1]); } return [...by].sort((a, b) => a[0] - b[0]).slice(-most).map(([at, level]) => ({ at, level })); }
