// The shot of the day: ten shots, the same for everybody on that date, and one try. Pure. Everything comes from the date: which drills, who shoots and where it goes.
// main.js plays it as a round with rules of its own (as arcade.js), playpages.js shows how it went. A catcher on the right hand gets them mirrored.
import { DRILLS } from './logic.js';
import { rng } from './dice.js';
import { LEVELS } from './play.js';
export const DAILY = 'goalie-trainer-daily', TEN = 10, LEVEL = 3, POINTS = { save: 100, catch: 50 }; // LEVEL: the same league for everybody (a place in LEVELS)
const POOL = ['stand', 'mixed', 'cross', 'angle', 'slap', 'two', 'over', 'screen', 'power', 'behind', 'late', 'one'];
const diceOf = day => { const r = rng((day * 7919 + 20011) >>> 0); for (let i = 0; i < 5; i++) r(); return r; };
// The ten of that day: { drill, name, seed, pick }. pick: 0 to 1, which shooter or group. They get harder, and the last one always comes alone.
export function shotsOf(day) {
  const r = diceOf(day), pool = POOL.map(d => [r(), d]).sort((a, b) => a[0] - b[0]).map(p => p[1]), list = ['warmup', ...pool.slice(0, TEN - 2), 'break'];
  return list.map(id => ({ drill: id, name: DRILLS.find(d => d.id === id).name, seed: Math.floor(r() * 2 ** 32), pick: r() }));
}
// What one shot is worth: a hundred, as many as its speed, and fifty for catching it.
export const worthOf = ({ saved, post = false, part = '', kmh = 0 }) => (!saved || post ? 0 : POINTS.save + Math.round(kmh) + (part === 'glove' ? POINTS.catch : 0));
const MARK = { goal: 0, save: 1, catch: 2, post: 3 }; // each shot, as it is saved
// entry: { day, points, marks }. was: today's, when it was begun already: it goes on with the next shot.
export function makeDaily({ day, was = null }) {
  const list = shotsOf(day), S = { id: 'daily', title: 'Shot of the day', day, marks: [...(was?.marks ?? [])], points: was?.points ?? 0, shots: 0, saves: 0, fresh: true, rapid: false, got: [] };
  return Object.assign(S, {
    over: () => S.marks.length >= TEN, now: () => list[Math.min(S.marks.length, TEN - 1)], same: () => list[S.marks.length], entry: () => ({ day, points: S.points, marks: [...S.marks] }),
    shot(o) { S.shots++; if (o.saved && !o.post) S.saves++; const n = worthOf(o); S.points += n; S.got.push(n); S.marks.push(o.post ? MARK.post : !o.saved ? MARK.goal : o.part === 'glove' ? MARK.catch : MARK.save); S.fresh = true; const left = TEN - S.marks.length; return `${n ? `+${n}` : o.post ? 'Off the post: nothing for it' : 'Nothing for that one'}${left ? '' : '. That was the last one'}`; },
    kmh: () => LEVELS[LEVEL].kmh, line: () => `${S.points} points`, hint: () => `Shot ${Math.min(TEN, S.marks.length + 1)} of ${TEN}. One try only`,
  });
}
export const savesOf = e => e.marks.filter(m => m === MARK.save || m === MARK.catch).length;
// The best there was to get that day is not known before; a rough idea of how good yours is.
export const rankOf = e => { const n = savesOf(e); return n === TEN ? 'Perfect!' : n >= 9 ? 'Nearly perfect' : n >= 7 ? 'A very good day' : n >= 5 ? 'A good day' : 'Tomorrow is another one'; };
/* ---------- the days you played ---------- */
const int = v => Number.isInteger(v) && v >= 0;
export const cleanDaily = l => (Array.isArray(l) ? l.filter(e => e && int(e.day) && int(e.points) && Array.isArray(e.marks) && e.marks.length <= TEN && e.marks.every(m => int(m) && m <= 3)).map(({ day, points, marks }) => ({ day, points, marks })).sort((a, b) => a.day - b.day).filter((e, i, l) => l[i + 1]?.day !== e.day).slice(-400) : []);
export const putDay = (l, e) => cleanDaily([...l.filter(o => o.day !== e.day), e]);
export const dayIn = (l, day) => l.find(e => e.day === day) ?? null;
// Days in a row with all ten shots, up to today (or yesterday, when today is still to come).
export function daysInRow(l, day) { const has = d => dayIn(l, d)?.marks.length === TEN; let d = has(day) ? day : day - 1, n = 0; while (has(d--)) n++; return n; }
export const dateOf = day => { const d = new Date(day * 864e5), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return `${d.getUTCDate()} ${M[d.getUTCMonth()]}`; };
