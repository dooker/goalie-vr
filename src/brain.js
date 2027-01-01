// How a player thinks in a game: is that pass safe, where is there room to skate, where do I have to stand to get the puck, and what is this place worth. Pure; match.js asks.
// Places are { u, l }: metres up the ice for his own team, and to their left (match.js). Better leagues look further ahead and choose better: WIT.
import { clamp, smooth } from './play.js';
export const WIT = [0.1, 0.28, 0.45, 0.6, 0.8, 1]; // for each league, U16 to SM-liiga
const NET = 26, LINE = 8.5; // about where the net and the blue line are, up the ice (a test compares them with match.js)
// The chance of a shot from here, with a goalie who stands right.
export const chanceAt = (u, l) => { const du = NET - u, d = Math.hypot(du, l); return du < 0.3 ? 0.004 : (d < 3 ? 0.2 : d < 6.5 ? 0.2 - 0.05 * (d - 3) / 3.5 : d < 10 ? 0.15 - 0.055 * (d - 6.5) / 3.5 : d < 14 ? 0.095 - 0.045 * (d - 10) / 4 : 0.028) * (0.35 + 0.65 * du / d); };
// What it is worth to have the puck here: a little more with every metre, much more in front of the net.
export const worth = (u, l) => 0.03 + 0.0011 * (u + NET) + (u > LINE ? 0.022 + 0.62 * chanceAt(Math.min(u, NET + 2), l) : 0) - (Math.abs(l) > 11 ? 0.008 : 0);
// What a pass is for, on top of what the new place is worth. Forwards is good. Backwards needs a reason: in their end a better chance, or a free man at the blue line who can shoot (lane);
// before that only a man in trouble (tight: metres to the nearest of theirs) who finds somebody really free (gap), and hardly ever back into his own end.
export function purpose(me, at, tight, gap, lane = false) {
  const du = at.u - me.u; if (me.u > LINE) { const gain = chanceAt(at.u, at.l) - chanceAt(me.u, me.l); return gain > 0.012 || du > -1.5 ? 0.006 : lane && gap > 2.4 ? (tight < 2 ? 0.002 : -0.006) : -0.028 + 0.0012 * du; }
  return du >= 0 ? Math.min(0.022, 0.004 + 0.0016 * du) : (0.0022 * du - 0.012) * (tight < 1.8 && gap > 3.5 ? 0.55 : 1) - (me.u > -LINE && at.u < -LINE ? 0.02 : 0);
}
// How safe a pass from a to b is, 0 to 1. foes: with where they are and how fast they skate. A clever one sees where they will be when the puck comes by.
export function safe(a, b, speed, foes, wit) {
  const du = b.u - a.u, dl = b.l - a.l, L = du * du + dl * dl || 1e-6, long = Math.sqrt(L); let s = 1;
  for (const o of foes) { const k = clamp(((o.u - a.u) * du + (o.l - a.l) * dl) / L, 0, 1); if (k < 0.04) continue; const t = Math.min(0.9, k * long / speed) * wit, d = Math.hypot(o.u + o.vu * t - a.u - du * k, o.l + o.vl * t - a.l - dl * k) - (0.2 + 0.4 * wit) * t; if (d < 2) s *= 0.12 + 0.88 * smooth((d - 0.7) / 1.3); }
  return s;
}
export const gapAt = (p, foes, t = 0) => { let d = 99; for (const o of foes) d = Math.min(d, Math.hypot(o.u + o.vu * t - p.u, o.l + o.vl * t - p.l)); return d; };
// Where the one with the puck goes: he looks in eleven directions. was: the one he took last, so that he does not change his mind all the time.
const WAYS = [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25, 1.8, -1.8, 2.5, -2.5];
export function carryWay(me, foes, wit, was = 0, slow = false) {
  let best = 0, most = -1e9; for (const w of WAYS) {
    const c = Math.cos(w), s = Math.sin(w); let v = 0; for (const [R, t, k] of [[2.6, 0.35, 1], [5.2, 0.75, 0.55 + 0.3 * wit]]) { const p = { u: me.u + c * R, l: me.l + s * R }; const d = gapAt(p, foes, t * (0.3 + 0.7 * wit)); v -= k * Math.max(0, 3 - d) * 0.42; if (Math.abs(p.l) > 12.4) v -= (Math.abs(p.l) - 12.4) * 0.5; if (p.u > NET - 1.2) v -= (p.u - NET + 1.2) * 0.45; if (me.u > LINE + 0.3 && p.u < LINE + 0.6) v -= 0.5; if (p.u < -NET + 1.5) v -= (-NET + 1.5 - p.u) * 0.5; v += (me.u > LINE ? 7 : 5) * k * (worth(p.u, p.l) - worth(me.u, me.l)); }
    v += (slow ? -0.2 : me.u > 20 ? 0.05 : me.u > 14 ? 0.18 : 0.46) * c - 0.12 * Math.abs(Math.atan2(Math.sin(w - was), Math.cos(w - was))); if (v > most) { most = v; best = w; }
  } return { w: best, u: me.u + Math.cos(best) * 5, l: clamp(me.l + Math.sin(best) * 5, -13, 13), room: most };
}
// Where to stand to get the puck: somewhere round his place in the formation (base) that a pass can reach, away from their men and from his own.
const ROUND = [[0, 0], [1.8, 0], [-1.8, 0], [0, 2], [0, -2], [1.6, 1.8], [1.6, -1.8], [-1.6, 1.8], [-1.6, -1.8], [0, 3.6], [0, -3.6], [3.4, 0], [-3.4, 0]];
export function getOpen(base, puck, foes, mates, speed, wit, was = null, top = 99) {
  let best = base, most = -1e9; for (const [a, b] of ROUND) {
    const p = { u: Math.min(top, base.u + a), l: base.l + b }; if (Math.abs(p.l) > 13 || p.u > NET - 0.9 && Math.abs(p.l) < 2.2 || Math.abs(p.u) > NET + 1.5) continue; let v = 1.1 * safe(puck, p, speed, foes, wit) + 0.2 * Math.min(3.5, gapAt(p, foes, 0.4 * wit)) + (p.u > LINE ? 2.6 * chanceAt(p.u, p.l) : 0) - 0.1 * Math.hypot(a, b);
    for (const m of mates) { const d = Math.hypot(m.u - p.u, m.l - p.l); if (d < 3.4) v -= (3.4 - d) * 0.35; } if (was) v -= 0.1 * Math.min(3, Math.hypot(p.u - was.u, p.l - was.l)); if (v > most) { most = v; best = p; }
  } return best;
}
// One defender against two or three: he takes the pass away and leaves the shooter to the goalie, but not all the way to the net. Everything seen from the attackers.
export function between(shooter, other) { const k = 0.42, u = shooter.u + (other.u - shooter.u) * k, l = shooter.l + (other.l - shooter.l) * k; return { u: Math.min(NET - 2.4, Math.max(u, Math.min(shooter.u, other.u)) + 1.6), l: l * 0.85 }; }
// Where a goalie who does not stand on the line to the puck leaves room: -1 or 1 (the side of x), and how much, 0 to 1. from, eye: on the ice in front of our own net; goal: its line.
export function gapSide(from, eye, goal) { const dx = -from.x, dz = goal - from.z, l = Math.hypot(dx, dz) || 1, k = ((eye.x - from.x) * dx + (eye.z - from.z) * dz) / (l * l), off = eye.x - from.x - dx * k; return { side: off > 0 ? -1 : 1, much: k > 0.15 && k < 1.1 ? smooth((Math.abs(off) - 0.16) / 0.42) : 0 }; }
// How a team plays now: behind and late it takes risks, ahead and late it is careful. left: seconds, lead: goals.
export function mood(W, lead, left) { if (left > 240 || !lead) return W; const k = 1 - left / 300; return lead < 0 ? { ...W, chase: Math.max(W.chase, left < 150 ? 2 : 1), sit: 0, shoot: W.shoot * (1 + 0.35 * k), hit: W.hit * (1 + 0.1 * k), brave: 1 } : { ...W, sit: W.sit + 1.5 * k, dump: W.dump * (1 + 0.6 * k), pass: W.pass * 0.95 }; }
