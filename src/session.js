// One press, and the game puts a training together: a warm-up, your weakest spot, and a hard finish. Pure. main.js plays the parts one after the other.
import { DRILLS, ZONE_NAMES } from './logic.js';
import { tipFor } from './scout.js';
export const MINUTES = [5, 10, 15];
const FINISH = ['rapid', 'cross', 'late', 'break', 'tips'], SITUATION = ['two', 'behind', 'screen', 'over', 'angle'], name = id => DRILLS.find(d => d.id === id).name;
const EVERY = ['GH', 'BH', 'GL', 'BL', '5H', 'TC'];
// weak: the corners you save least, weakest first (scout.js); day: a number that grows every day, so the end is not always the same.
// Returns the parts: { drill, title, note, seconds, pace (how fast compared with what you set), zones (or null: those of the drill), zone }.
export function sessionFor(minutes, { weak = [], day = 0 } = {}) {
  const z = weak[0], share = { 5: [1.25, 2.25, 0, 1.5], 10: [2, 4.5, 0, 3.5], 15: [2.5, 5, 3.5, 4] }[minutes] ?? [2, 4.5, 0, 3.5], end = FINISH[day % FINISH.length], sit = SITUATION[day % SITUATION.length];
  const middle = z ? { drill: 'weak', title: `Your weak spot: ${ZONE_NAMES[z]}`, note: tipFor(z), pace: 1, zones: [...EVERY, ...Array(8).fill(z), ...(weak[1] ? Array(3).fill(weak[1]) : [])], zone: z } : { drill: 'mixed', title: 'Shots everywhere', note: 'After 20 shots the game knows your weak spot.', pace: 1, zones: null, zone: null };
  return [{ drill: 'warmup', title: 'Warm-up', note: 'Easy shots. Find your angles.', pace: 0.85, zones: null, zone: null }, middle, { drill: sit, title: name(sit), note: 'As in a game.', pace: 1, zones: null, zone: null }, { drill: end, title: `Hard finish: ${name(end).toLowerCase()}`, note: 'Faster than you set. Hang on.', pace: 1.12, zones: null, zone: null }]
    .map((p, i) => ({ ...p, seconds: share[i] * 60 })).filter(p => p.seconds);
}
export const dayOf = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 864e5); // days since 1970, where you are
// What came of it. parts: as above, each with its log. before: { zone: percent } of the shots before this training.
export function sumUp(parts, before = {}) {
  return parts.map(p => { const on = p.log.filter(e => !e.post), l = p.zone ? on.filter(e => e.zone === p.zone) : on, pct = a => (a.length ? Math.round(100 * a.filter(e => e.saved).length / a.length) : null); return { title: p.title, shots: on.length, saves: on.filter(e => e.saved).length, percent: pct(on), zone: p.zone, there: p.zone ? { shots: l.length, percent: pct(l), was: before[p.zone] ?? null } : null }; });
}
