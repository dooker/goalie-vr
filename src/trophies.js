// What stands on the shelf in your dressing room. Pure: worked out from what is saved anyway. room.js builds it, funpages.js lists it.
import { LEVELS } from './play.js';
import { SKILLS } from './arcade.js';
import { cupMedal, cupName } from './cup.js';
import { MOMENTS } from './moments.js';
const year = m => String(new Date(m * 60000).getFullYear()), leagueOf = key => LEVELS.find(l => l.key === key)?.name ?? '';
// { kind: 'cup' (on the shelf) or 'medal' (on a hook), metal: 1 bronze, 2 silver, 3 gold, name, when }, the best first.
export function trophiesOf({ past = [], career = null, arcade = null, stars = [] } = {}) {
  const out = []; for (const r of past) if (r[4]) out.push({ kind: 'cup', metal: 3, rank: 0, name: `Champions, ${leagueOf(r[1])}`, when: year(r[0]) });
  for (const p of career?.past ?? []) if (p.champion) out.push({ kind: 'cup', metal: 3, rank: 1, name: `Champions with ${p.name}, ${LEVELS[p.level].name}`, when: `career, season ${p.year}` });
  for (const m of career?.medals ?? []) if (m.place <= 3) out.push({ kind: m.place === 1 ? 'cup' : 'medal', metal: 4 - m.place, rank: 2, name: `${cupMedal(m.place)}, ${cupName(m.kind)}, ${m.name}`, when: `career, season ${m.year}` });
  for (const { id, name } of SKILLS) LEVELS.forEach((l, i) => { const r = arcade?.skills?.[id + ':' + i]; if (r?.[1]) out.push({ kind: 'medal', metal: r[1], rank: 3 + (LEVELS.length - i) / 10, name: `${name}, ${l.name}`, when: 'skills night' }); });
  for (const [at, l, games, skills] of stars) { if (games) out.push({ kind: 'cup', metal: 3, rank: 0.5, name: `All-Star champions, ${LEVELS[l].name}`, when: year(at) }); if (skills) out.push({ kind: 'medal', metal: 3, rank: 2.5, name: `All-Star contests, ${LEVELS[l].name}`, when: year(at) }); }
  for (const { id, name } of MOMENTS) LEVELS.forEach((l, i) => { const m = arcade?.moments?.[id + ':' + i]; if (m) out.push({ kind: 'medal', metal: m, rank: 4 + (LEVELS.length - i) / 10, name: `${name}, ${l.name}`, when: 'big moment' }); });
  return out.sort((a, b) => b.metal - a.metal || a.rank - b.rank);
}
