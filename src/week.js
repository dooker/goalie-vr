// Plays of the week: your five best saves of the last seven days, kept by themselves, and shown as a countdown. Pure; main.js stores them. Each is packed like the saves you keep (keeps.js).
// Their keys begin like those of the kept saves, so that the copies leave them out as well, but the name behind it is another one: the list of kept saves does not see them.
import { KEEPS, isKeep, titleOf } from './keeps.js';
export const WEEK = KEEPS + 'week-', TOP = 5, DAYS = 7, LEAST = 0.75; // LEAST: less than this is an ordinary save, and nobody wants to see it twice
const fine = o => isKeep(o) && Number.isFinite(o.worth), order = (a, b) => b.worth - a.worth || b.at - a.at;
export function readWeek(box) { const out = []; for (let i = 0; i < box.length; i++) { const k = box.key(i); if (!k?.startsWith(WEEK)) continue; try { const o = JSON.parse(box.getItem(k)); if (fine(o) && k === WEEK + o.id) out.push(o); } catch {} } return out.sort(order); }
export const fresh = (list, now = Date.now()) => list.filter(o => now - o.at < DAYS * 864e5 && o.at <= now + 6e4);
// films: the best of a round, each with its worth. Which of them get in, and which of the old ones have to go: { take: films, drop: old ones, stay }
export function choose(list, films, now = Date.now()) {
  const old = fresh(list, now), all = [...old.map(o => ({ o, worth: o.worth, at: o.at })), ...films.filter(f => f.worth >= LEAST).map(f => ({ f, worth: f.worth, at: now }))].sort(order).slice(0, TOP), stay = all.filter(a => a.o).map(a => a.o);
  return { take: all.filter(a => a.f).map(a => a.f), stay, drop: list.filter(o => !stay.includes(o)) };
}
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], WORD = ['Play of the week!', 'So close to the top', 'What a stop', 'They could not believe it', 'It starts well'];
export const whenOf = (o, now = Date.now()) => { const d = new Date(o.at), t = new Date(now); return d.toDateString() === t.toDateString() ? 'today' : now - o.at < 6 * 864e5 ? 'on ' + DAY[d.getDay()] : 'last ' + DAY[d.getDay()]; };
// The card over a save in the show. i: 0 is the best one.
export const cardOf = (o, i, now) => ({ title: `Number ${i + 1}: ${titleOf(o)}`, sub: `${WORD[i] ?? ''}${o.vs ? `, against ${o.vs}` : ''}, ${whenOf(o, now)}` });
