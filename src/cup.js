// The national team: after a good season of a career you are asked to come to a short tournament. Pure; career.js keeps it, main.js plays it.
// Eight countries in two groups of four; the first two of each play semifinals, then the final and the game for third place. Yours is always number 0.
import { LEVELS } from './play.js';
import { cleanClub } from './clubs.js';
import { guess } from './season.js';
import { rng } from './dice.js';
export const DAYS = 5, STARS = 3.5; // days of play; what the scouts have to think of you
// Colours are places in PAINTS; strong: how many leagues above (or below) the usual team of its age.
export const NATIONS = [['FINLAND', [0, 4, 4, 4], 0, 'shard'], ['SWEDEN', [9, 4, 4, 4], 1, 'vee'], ['CANADA', [7, 0, 2, 7], 1, 'letter'], ['USA', [3, 0, 3, 3], 1, 'letter'], ['CZECHIA', [7, 0, 4, 4], 0, 'letter'], ['SLOVAKIA', [4, 7, 4, 4], -1, 'fell'], ['LATVIA', [10, 0, 10, 10], -1, 'pine'], ['GERMANY', [2, 9, 2, 2], -1, 'letter']].map(([name, paint, strong, logo]) => ({ name, paint, strong, logo }));
export const nationOf = name => NATIONS.find(n => n.name === name) ?? NATIONS[0];
export const kindOf = age => (age <= 18 ? 'U18' : age <= 20 ? 'U20' : ''), cupName = kind => `${kind ? kind + ' ' : ''}World Cup`;
const LAST = LEVELS.length - 1, clamp = v => Math.max(0, Math.min(LAST, v)), PAIRS = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], dice = (T, n) => { const r = rng((T.seed + n * 104729) >>> 0); r(); r(); return r; };
export function newCup({ nation = 'FINLAND', kind = 'U18', level = 1, seed = 1, year = 1, plan = {} }) {
  const r = rng(seed >>> 0); r(); r(); const me = nationOf(nation), others = NATIONS.filter(n => n !== me).map(n => [r(), n]).sort((a, b) => a[0] - b[0]).map(p => p[1]), base = clamp(level + 1), club = (n, own) => ({ ...cleanClub({ name: n.name, paint: n.paint, logo: n.logo }, n), level: own ? base : clamp(base + n.strong) });
  return { v: 1, seed: seed >>> 0, year, kind, setup: { minutes: [5, 10, 15, 20].includes(plan.minutes) ? plan.minutes : 5, periods: plan.periods === 1 ? 1 : 3 }, clubs: [club(me, true), ...others.map(n => club(n))], day: 0, games: [], me: { games: 0, shots: 0, saves: 0 } };
}
const GROUP = g => [0, 1, 2, 3].map(i => i + 4 * g);
// The table of a group: [{ i, points, won, lost, for, against }], the best first.
export function group(T, g) {
  const rows = GROUP(g).map(i => ({ i, points: 0, won: 0, lost: 0, for: 0, against: 0 }));
  for (const m of T.games) if (m.stage === 'group') [[m.a, 0], [m.b, 1]].forEach(([t, k]) => { const o = rows.find(r => r.i === t); if (!o) return; const win = m.score[k] > m.score[1 - k]; o.for += m.score[k]; o.against += m.score[1 - k]; o[win ? 'won' : 'lost']++; o.points += win ? (m.how ? 2 : 3) : m.how ? 1 : 0; });
  return rows.sort((a, b) => b.points - a.points || (b.for - b.against) - (a.for - a.against) || b.for - a.for || a.i - b.i);
}
const won = m => (m.score[0] > m.score[1] ? m.a : m.b), lost = m => (m.score[0] > m.score[1] ? m.b : m.a), stage = (T, s) => T.games.filter(m => m.stage === s);
// Who plays today: [{ a, b, stage }].
export function today(T) {
  if (T.day < 3) return [0, 1].flatMap(g => PAIRS[T.day].map(([a, b]) => ({ a: a + 4 * g, b: b + 4 * g, stage: 'group' })));
  if (T.day === 3) { const [A, B] = [0, 1].map(g => group(T, g).map(r => r.i)); return [{ a: A[0], b: B[1], stage: 'semi' }, { a: B[0], b: A[1], stage: 'semi' }]; }
  if (T.day === 4) { const s = stage(T, 'semi'); return [{ a: won(s[0]), b: won(s[1]), stage: 'final' }, { a: lost(s[0]), b: lost(s[1]), stage: 'bronze' }]; } return [];
}
const WHAT = { semi: 'Semifinal', final: 'Final', bronze: 'Game for third place' };
// Your next game, or null when it is over for you.
export function nextCup(T) { const m = today(T).find(m => m.a === 0 || m.b === 0); return m ? { them: m.a === 0 ? m.b : m.a, home: m.a === 0, stage: m.stage, what: `${cupName(T.kind)}, ${m.stage === 'group' ? `group game ${T.day + 1}` : WHAT[m.stage].toLowerCase()}` } : null; }
function day(T, mine) { const r = dice(T, T.day + 1); for (const m of today(T)) { const us = m.a === 0 || m.b === 0, g = us && mine ? { score: m.a === 0 ? [mine.us, mine.them] : [mine.them, mine.us], how: mine.how || '' } : guess(T.clubs[m.a], T.clubs[m.b], T.setup, r); T.games.push({ ...m, day: T.day, score: g.score, how: g.how, ...(us && !mine ? { skipped: true } : {}) }); } T.day++; }
// Your game is over (or skipped: then it is worked out). When you are out, the rest is played at once.
export function reportCup(was, result = null) {
  const T = structuredClone(was); if (!nextCup(T)) return T; day(T, result); if (result) { T.me.games++; T.me.shots += result.shots ?? 0; T.me.saves += result.saves ?? 0; } while (T.day < DAYS && !nextCup(T)) day(T); return T;
}
export const overCup = T => T.day >= DAYS;
// 1 to 4, or 5 when you did not get out of your group.
export function placeOf(T) { if (!overCup(T)) return null; const [f] = stage(T, 'final'), [b] = stage(T, 'bronze'); return won(f) === 0 ? 1 : lost(f) === 0 ? 2 : won(b) === 0 ? 3 : lost(b) === 0 ? 4 : 5; }
export const endText = T => ['', 'World champions!', 'Silver: you lost the final', 'Bronze: you won the game for third place', 'Fourth, just without a medal', 'Out after the group'][placeOf(T)];
export const cupMedal = place => (place <= 3 ? ['Gold', 'Silver', 'Bronze'][place - 1] : '');
const int = v => Number.isInteger(v) && v >= 0;
export function cleanCup(o) {
  try {
    if (o?.v !== 1 || !int(o.seed) || !int(o.year) || !int(o.day) || o.day > DAYS || !['U18', 'U20', ''].includes(o.kind) || !Array.isArray(o.clubs) || o.clubs.length !== 8 || !Array.isArray(o.games) || !o.games.every(m => m.a < 8 && m.b < 8 && int(m.a) && int(m.b) && m.score.length === 2 && m.score.every(int) && m.score[0] !== m.score[1])) return null;
    const T = { v: 1, seed: o.seed, year: o.year, kind: o.kind, setup: { minutes: [5, 10, 15, 20].includes(o.setup?.minutes) ? o.setup.minutes : 5, periods: o.setup?.periods === 1 ? 1 : 3 }, clubs: o.clubs.map(c => ({ ...cleanClub(c, NATIONS[0]), level: LEVELS[c.level] ? c.level : 0 })), day: o.day, games: structuredClone(o.games), me: { games: +o.me?.games || 0, shots: +o.me?.shots || 0, saves: +o.me?.saves || 0 } }; today(T); if (overCup(T)) placeOf(T); return T;
  } catch { return null; }
}
