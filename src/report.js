// Your coach after a game: one thing that went well, one to work on, and the drill for it. Pure; stars.js and tasks.js are about other things.
import { DRILLS, OPEN_NET, ON_ANGLE } from './logic.js';
import { tipFor, nameOf } from './scout.js';
export const FEW = 4; // shots: fewer say nothing
const TO = { HG: 'GH', HB: 'BH', TC: 'TC', LG: 'GL', FG: 'GL', LB: 'BL', FB: 'BL', '5H': '5H' }; // the places of the goal sheet, as corners
const DRILL = { GH: 'glove', GL: 'glove', BH: 'blocker', BL: 'blocker', '5H': 'low', TC: 'top' }, times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`), capital = s => s[0].toUpperCase() + s.slice(1);
// log: the shots on your net, as in game.log. usual: how much you save of late, in percent, or null.
// Returns null (too few shots) or { good: { title, text }, fix: { title, text, drill, name } }.
export function reportOf(log, usual = null) {
  const l = log.filter(e => !e.post), n = l.length; if (n < FEW) return null; const goals = l.filter(e => !e.saved), pct = Math.round(100 * (n - goals.length) / n), good = [], fix = [], corner = {};
  for (const e of l) { const z = (e.saved ? TO[e.aim] : TO[e.place]) ?? e.zone; if (!z) continue; const c = corner[z] ??= { shots: 0, goals: 0 }; c.shots++; if (!e.saved) c.goals++; }
  let run = 0, most = 0; for (const e of l) { run = e.saved ? run + 1 : 0; most = Math.max(most, run); } const caught = l.filter(e => e.saved && e.part === 'glove').length, stood = l.filter(e => e.stood), on = stood.filter(e => Math.abs(e.stood.off) <= ON_ANGLE).length;
  /* ---------- what went well: the one that says most ---------- */
  if (!goals.length) good.push([99, 'A shutout', `${n} shots, and none went in.`]);
  if (usual != null && pct > usual) good.push([3 + (pct - usual) / 4, `${pct}% saved`, `Better than your usual ${usual}%.`]);
  for (const z in corner) { const c = corner[z]; if (c.shots >= 3 && !c.goals) good.push([2 + c.shots, `Nothing got past you ${nameOf(z)}`, `${c.shots} shots there, ${c.shots} saves.`]); }
  if (most >= 4) good.push([most * 0.9, `${most} saves in a row`, 'You stayed in it, shot after shot.']); if (caught >= 2) good.push([1.5 + caught, `You caught ${caught} shots`, 'A caught puck leaves no rebound.']);
  if (stood.length >= FEW && on / stood.length >= 0.6) good.push([4 * on / stood.length, 'You stood in the right place', `On your angle for ${on} of ${stood.length} shots.`]); good.push([0, `${n - goals.length} ${n - goals.length === 1 ? 'save' : 'saves'}`, 'You kept going to the end.']);
  /* ---------- what to work on: what cost the most goals ---------- */
  const add = (k, title, text, drill) => fix.push([k, title, text, drill]), of = (f, k = 1) => goals.filter(f).length * k;
  for (const z in corner) if (corner[z].goals) add(corner[z].goals + (corner[z].goals / corner[z].shots) * 0.5, `${capital(nameOf(z))}: ${corner[z].goals} ${corner[z].goals === 1 ? 'goal' : 'goals'}`, tipFor(z), DRILL[z]);
  const tips = of(e => e.type === 'tip'), slaps = of(e => e.type === 'slap'), far = of(e => e.place === OPEN_NET), off = of(e => e.stood && Math.abs(e.stood.off) > ON_ANGLE), open = l.filter(e => e.part === 'open glove').length;
  if (tips > 1) add(tips + 0.6, `${tips} goals off a tip`, 'Get close to the man in front: a tip needs room.', 'tips'); if (slaps > 1) add(slaps + 0.6, `${slaps} goals on slap shots`, 'Be set before he winds up.', 'slap');
  if (far) add(far + 0.8, `Out of position ${times(far)}`, 'Push across as soon as the pass leaves the blade.', 'cross'); if (off > 1 && off >= goals.length * 0.6) add(off + 0.4, `Off your angle on ${off} goals`, 'Stand on the line from the puck to the middle of the net.', 'angle');
  if (open > 1) add(1.4 + open * 0.3, `The catcher stayed open ${times(open)}`, 'Close it as the puck lands, not after.', 'glove'); if (!goals.length) add(0, 'Make it harder', 'Nothing went in, so read the blade later than usual.', 'late');
  const best = list => list.sort((a, b) => b[0] - a[0])[0], [, title, text] = best(good), f = best(fix) ?? [0, 'Everything a little', 'No single weak spot in this game.', 'mixed']; return { good: { title, text }, fix: { title: f[1], text: f[2], drill: f[3], name: DRILLS.find(d => d.id === f[3]).name } };
}
