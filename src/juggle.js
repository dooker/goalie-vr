// Two pucks: a shot from one side, and as soon as it is done with, one from the other. It trains getting up and pushing across. Pure; main.js plays it.
import { LEVELS } from './play.js';
export const JUGGLE = 'goalie-trainer-juggle', PAIRS = 10, GAP = [1.9, 1.75, 1.6, 1.45, 1.3, 1.2], STEP = { both: 0.96, second: 1.04, min: 0.85, max: 2.2 }, CLEAR = 0.3; // GAP: seconds between the two shots in each league; STEP: faster after two saves, slower after a second goal; CLEAR: the first puck needs this long after its flight
export function makeJuggle({ level }) {
  const S = { id: 'juggle', title: 'Two-puck juggle', level, rapid: false, fresh: true, shots: 0, saves: 0, goals: 0, half: 0, gap: GAP[level], list: [], points: 0, pair: null };
  return Object.assign(S, {
    now: () => ({ drill: 'stand', name: 'Two pucks, two sides' }), kmh: () => LEVELS[level].kmh * 0.85, over: () => S.list.length >= PAIRS,
    // Seconds from the first shot to the second. first: how long the first one is in the air.
    wait: first => Math.max(S.gap, first + CLEAR),
    begin(side) { S.half = 1; S.pair = { side, first: null, second: null, gap: 0 }; }, // side: where the first one comes from, -1 left or 1 right
    // off the post is no goal. Returns what to say.
    shot({ saved }) {
      S.shots++; if (saved) S.saves++; else S.goals++; const P = S.pair ??= { side: 1, first: null, second: null, gap: 0 };
      if (S.half < 2) { P.first = !!saved; S.half = 2; return saved ? 'Now the other side!' : 'Forget it: the other side!'; }
      P.second = !!saved; S.list.push(P); S.pair = null; S.half = 0; const both = P.first && P.second; S.points += both ? 3 : P.first || P.second ? 1 : 0; S.gap = Math.min(STEP.max, Math.max(STEP.min, S.gap * (both ? STEP.both : P.second ? 1 : STEP.second))); return both ? 'Both! 3 points' : P.second ? 'The second one: 1 point' : P.first ? 'The first one: 1 point' : 'None of them';
    },
    line: () => `${S.points} ${S.points === 1 ? 'point' : 'points'}`, hint: () => `Pair ${Math.min(PAIRS, S.list.length + 1)} of ${PAIRS}, ${S.gap.toFixed(1)} seconds between the shots`,
  });
}
const share = l => (l.length ? Math.round(100 * l.filter(Boolean).length / l.length) : null);
// right, left: how often you had the second one when you had to push to that side (the first came from the other).
export const sumJuggle = (list, gap) => ({ pairs: list.length, both: list.filter(p => p.first && p.second).length, points: list.reduce((s, p) => s + (p.first && p.second ? 3 : p.first || p.second ? 1 : 0), 0), first: share(list.map(p => p.first)), second: share(list.map(p => p.second)), right: share(list.filter(p => p.side < 0).map(p => p.second)), left: share(list.filter(p => p.side > 0).map(p => p.second)), gap });
// Kept: [minutes since 1970, points, both, pairs, first %, second %, the gap at the end in hundredths of a second, level]. Only ever add at the end.
export const roundOfJuggle = (list, gap, level, now = Date.now()) => { const o = sumJuggle(list, gap); return [Math.round(now / 60000), o.points, o.both, o.pairs, o.first, o.second, Math.round(gap * 100), level]; };
export const cleanJuggles = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 8 && r.every(v => Number.isInteger(v) && v >= 0) && r[3] > 0 && LEVELS[r[7]]).slice(-500) : []);
export const bestOf = (all, level) => all.filter(r => r[7] === level && r[3] === PAIRS).reduce((b, r) => (!b || r[1] > b[1] ? r : b), null);
