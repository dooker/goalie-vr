// Life on the benches: ten men and three coaches for each team, every one of them by himself. They follow the puck with their heads, talk, drink, bang their
// sticks on the boards, jump up for a goal and hang their heads after one against. Between two periods they walk through the tunnel to their dressing room,
// with those who come off the ice, and back in time for the next. Pure: bench.js draws them, main.js tells them what happens (the events of match.js).
import { BENCH, TUNNEL } from './match.js';
import { CARRY, build, clamp, smooth } from './play.js';

/* ---------- the ways to stand ---------- */
// arms: where the wrists are, stick: top, heel and toe, all in his own space: +z ahead, +x to his left. drop: how much lower he sits.
const P = (o, arms, stick, drop = 0) => { const s = build(1, { x: 0, z: 0 }, { yaw: 0, lean: 0, pitch: 0, stride: 0, phase: 0, ...o }, { ...CARRY, cr: 0.2 }); s.tall = o.tall ?? 0.85; s.look = o.look ?? { x: 0, y: 1.3, z: 8 }; s.arms = { L: { x: arms[0], y: arms[1], z: arms[2] }, R: { x: arms[3], y: arms[4], z: arms[5] } }; s.stick = stick ?? [[-0.3, 1.0, 0.1], [-0.34, 0.02, 0.75], [-0.1, 0.02, 0.85]]; s.drop = drop; return s; };
const UPRIGHT = [[0.06, 0.5, 0.36], [-0.36, 1.86, 0.5], [-0.12, 1.96, 0.54]], SIT = 0.13, STEPS = 8;
const LIST = {
  sit: P({ lean: 0.03 }, [0.1, 0.98, 0.38, -0.12, 1.1, 0.4], UPRIGHT, SIT), sit2: P({ lean: -0.09 }, [0.2, 0.86, 0.36, -0.14, 1.14, 0.41], UPRIGHT, SIT + 0.02),
  ahead: P({ pitch: 0.42, tall: 0.62 }, [0.26, 1.06, 0.5, -0.24, 1.06, 0.5], [[-0.3, 0.3, 0.4], [-0.36, 1.6, 0.52], [-0.1, 1.64, 0.54]], 0.12), low: P({ pitch: 0.35, tall: 0.6, look: { x: 0, y: -0.6, z: 0.9 } }, [0.16, 0.82, 0.42, -0.14, 0.82, 0.42], UPRIGHT, SIT),
  drink: P({ look: { x: 0, y: 3, z: 3 } }, [0.18, 0.86, 0.38, -0.05, 1.6, 0.26], UPRIGHT, SIT), stand: P({ tall: 1 }, [0.26, 0.95, 0.2, -0.24, 1.12, 0.34], [[-0.24, 0.42, 0.36], [-0.27, 1.76, 0.42], [-0.02, 1.8, 0.44]]),
  up: P({ tall: 1, look: { x: 0, y: 2.2, z: 6 } }, [0.42, 2.02, 0.06, -0.34, 2.0, 0.1], [[-0.72, 1.92, 0.14], [0.5, 2.2, 0.12], [0.5, 2.42, 0.2]]), up2: P({ tall: 0.8, look: { x: 0, y: 1.8, z: 6 } }, [0.5, 1.72, 0.2, -0.42, 1.7, 0.24], [[-0.78, 1.66, 0.28], [0.46, 1.84, 0.26], [0.48, 2.06, 0.32]]),
  bang: P({ tall: 0.9 }, [0.12, 1.12, 0.36, -0.1, 1.34, 0.42], [[0.16, 0.98, 0.3], [-0.26, 1.95, 0.74], [-0.08, 2.02, 0.86]]), bang2: P({ tall: 0.75, pitch: 0.15 }, [0.12, 1.1, 0.36, -0.08, 1.06, 0.5], [[0.2, 1.14, 0.26], [-0.32, 1.02, 0.98], [-0.1, 1.02, 1.08]]),
  what: P({ tall: 1, lean: 0.05 }, [0.6, 1.3, 0.26, -0.6, 1.28, 0.26], [[-0.62, 0.9, 0.24], [-0.6, 1.92, 0.4], [-0.36, 1.98, 0.42]]), clap: P({ tall: 1 }, [0.17, 1.32, 0.42, -0.17, 1.28, 0.42]), clap2: P({ tall: 1 }, [0.05, 1.3, 0.44, -0.05, 1.28, 0.44]),
  crossed: P({ tall: 1 }, [-0.1, 1.24, 0.27, 0.1, 1.19, 0.31]), point: P({ tall: 1, lean: -0.05 }, [0.24, 0.98, 0.12, -0.26, 1.5, 0.62]), shout: P({ tall: 1, pitch: 0.12 }, [0.11, 1.58, 0.26, -0.11, 1.58, 0.26]), hips: P({ tall: 1 }, [0.3, 1.04, -0.02, -0.3, 1.04, -0.02]), head: P({ tall: 1, look: { x: 0, y: 0.4, z: 3 } }, [0.17, 1.8, 0.02, -0.17, 1.8, 0.02]), write: P({ tall: 1, look: { x: 0, y: 0.7, z: 0.9 } }, [0.13, 1.14, 0.32, -0.03, 1.2, 0.36]),
};
for (let i = 0; i < STEPS; i++) { const a = i / STEPS * Math.PI * 2, s = Math.sin(a) * 0.16; LIST['walk' + i] = P({ tall: 0.95, stride: 0.34, phase: i / STEPS, look: { x: 0, y: 1.4, z: 9 } }, [0.3, 0.92, 0.12 - s, -0.29, 0.94, 0.16 + s], [[-0.34, 1.02, -0.42 + s], [-0.24, 0.86, 0.9 + s], [-0.02, 0.8, 0.98 + s]]); }
export const NAMES = Object.keys(LIST), BENCHED = Object.values(LIST); // one of these ways to stand, for somebody who is not on a bench (the goalie coach, main.js)
export const standing = name => LIST[name];
const no = Object.fromEntries(NAMES.map((n, i) => [n, i]));
// What they do: pictures, how many of them a second, and whether one flows into the next (a clap is quick).
const CLIPS = { sit: [['sit', 'sit2'], 0.16], ahead: [['ahead', 'sit'], 0.05], low: [['low', 'sit2'], 0.04], drink: [['drink'], 1], talk: [['sit2', 'sit'], 0.5], stand: [['stand', 'ahead'], 0.08], cheer: [['up', 'up2'], 4.6], bang: [['bang', 'bang2'], 6.4], what: [['what', 'stand'], 1.1], clap: [['clap', 'clap2'], 7], crossed: [['crossed', 'hips'], 0.03], hips: [['hips', 'crossed'], 0.03], point: [['point', 'stand'], 0.7], shout: [['shout'], 1], head: [['head', 'hips'], 0.1], write: [['write'], 1], coach: [['crossed'], 1], still: [['hips'], 1], fists: [['up', 'up2'], 3.4], walk: [Array.from({ length: STEPS }, (_, i) => 'walk' + i), 8.4] };
const COACH = new Set(['clap', 'crossed', 'hips', 'point', 'shout', 'head', 'write', 'coach', 'still', 'fists', 'walk']);

/* ---------- where they are ---------- */
export const SEATS = 10, MORE = 6, COACHES = 3, EACH = SEATS + MORE + COACHES; // more: those who come off the ice between two periods
const PACE = 2.1, LANE = 1.18, SIDE = -Math.PI / 2, turned = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
export const benchOf = t => (t ? BENCH.us : BENCH.them), tunnelOf = t => (t ? TUNNEL.us : TUNNEL.them);
const high = (t, x, z) => { const over = Math.abs(z - benchOf(t)) - BENCH.long / 2; return x > BENCH.x + 1.62 ? 0 : BENCH.floor * clamp(1 - over / 0.3, 0, 1); };
// front: how far from the boards the stand begins, and with it the tunnel.
export function makeBenches({ rnd = Math.random, front = 1.7 } = {}) {
  const men = [], between = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)]; let phase = '', heat = 0, home = false;
  for (const t of [0, 1]) for (let i = 0; i < EACH; i++) {
    const coach = i >= SEATS + MORE, more = !coach && i >= SEATS, z0 = benchOf(t), k = coach ? i - SEATS - MORE : 0, z = coach ? z0 + [0.6, -2.6, 3.2][k] : more ? z0 + (i - SEATS - 2.5) * 0.5 : z0 + (i - 4.5) * 0.84, x = coach ? BENCH.x + 1.3 : more ? BENCH.x + 0.45 : BENCH.x + 0.6 + (i % 3) * 0.05;
    men.push({ t, i, coach, more, k, seat: { x, z }, x, y: 0, z, yaw: SIDE, on: !more, clip: coach ? 'coach' : 'sit', at: rnd() * 9, last: 0, w: 0, frames: [0, 0, 0, 0, 0], until: between(0, 5), next: null, turn: 0, way: null, gone: 0, wait: 0, lag: between(2.5, 6), size: between(0.96, 1.05) });
  }
  const play = (m, clip, long) => { if (m.clip === clip) { m.until = Math.max(m.until, long); return; } const [a, b, k] = m.frames; m.last = k < 0.5 ? a : b; m.w = 1; m.clip = clip; m.at = clip === 'walk' ? rnd() * STEPS : 0; m.until = long; };
  const soon = (m, wait, clip, long) => { if (m.on && !m.way && !m.gone) m.next = { wait, clip, long }; }, team = (t, f) => men.forEach(m => { if (m.t === t && !m.more) f(m); });
  const all = (t, share, clip, long, coach) => team(t, m => { if (m.coach) { if (coach && (m.k === 0 || rnd() < 0.5)) soon(m, between(0.1, 0.8), Array.isArray(coach) ? pick(coach) : coach, long * between(0.8, 1.3)); } else if (rnd() < share) soon(m, between(0.05, 0.55), clip, long * between(0.75, 1.25)); });
  const FEEL = {
    goal(e) { all(e.team, 1, 'cheer', e.solo ? 3 : 5.5, ['fists', 'clap']); all(1 - e.team, 1, 'low', 6, ['head', 'crossed', 'hips']); }, nogoal() { all(1, 0.7, 'bang', 1.6, 'clap'); all(0, 0.6, 'what', 3, 'shout'); },
    save(e) { const hard = (e.shot?.kmh ?? 50) > 65; all(1, hard ? 0.75 : 0.3, 'bang', hard ? 1.8 : 1, hard && 'clap'); if (hard) all(0, 0.35, 'low', 1.6); }, stop(e) { all(0, 0.35, 'bang', 1.2); }, post() { for (const t of [0, 1]) all(t, 0.6, 'stand', 1.6, 'head'); }, block(e) { all(e.team, 0.5, 'bang', 1.2, 'clap'); }, check(e) { if (e.team != null) all(e.team, 0.4, 'bang', 1); }, poke() { all(1, 0.4, 'bang', 1.1); },
    line() { for (const t of [0, 1]) all(t, 1, 'bang', 9, 'shout'); }, madgo() { for (const t of [0, 1]) all(t, 1, 'bang', 12, 'shout'); }, madend(e) { all(e.won === 'him' ? 0 : 1, 0.9, 'cheer', 3, 'clap'); }, slash() { all(0, 0.8, 'what', 2.6, 'shout'); },
    gloves() { for (const t of [0, 1]) all(t, 1, 'bang', 9, 'shout'); }, fightend(e) { all(e.team, 0.9, 'cheer', 3, 'clap'); }, dirty(e) { all(1 - e.team, 0.8, 'what', 2.6, 'shout'); },
    penalty(e) { if (e.quiet) return; all(e.team, 0.45, 'what', 2.6, 'shout'); all(1 - e.team, 0.5, 'bang', 1.4, 'clap'); }, solo(e) { for (const t of [0, 1]) all(t, 0.7, 'stand', 6, 'crossed'); }, tried(e) { all(e.in ? e.team : 1 - e.team, 0.8, e.in ? 'cheer' : 'bang', 2.4, 'clap'); },
    sixth(e) { all(e.team, 0.6, 'stand', 5, 'point'); }, face() { for (const t of [0, 1]) if (rnd() < 0.4) all(t, 0, '', 2.5, 'point'); }, horn() { for (const t of [0, 1]) all(t, 0.3, 'bang', 1, 'write'); }, ask() { all(0, 0.3, 'what', 2, 'shout'); }, review(e) { all(e.ok ? 1 : 0, 0.7, 'bang', 1.8, 'clap'); },
    over(e) { all(e.winner, 1, 'cheer', 90, 'fists'); all(1 - e.winner, 1, 'low', 90, ['head', 'crossed']); },
  };
  // the way out: behind the others to the tunnel, and in
  const route = m => { const T = tunnelOf(m.t), side = (m.i % 2 ? 0.45 : -0.45), lane = BENCH.x + LANE + (m.i % 3) * 0.08; return [[m.seat.x, m.seat.z], [lane, m.seat.z + Math.sign(T - m.seat.z) * 0.4], [lane, T + side * 0.6], [BENCH.x + front + 0.2, T + side], [BENCH.x + front + 5.4, T + side]]; };
  function walk(m, dt) { // along the way and, when it is time, back
    const W = m.way, step = PACE * dt * W.dir; W.s = clamp(W.s + step, 0, W.long); let s = W.s, i = 0; while (i < W.legs.length - 1 && s > W.legs[i]) s -= W.legs[i++]; const [a, b] = [W.list[i], W.list[i + 1]], k = s / W.legs[i]; m.x = a[0] + (b[0] - a[0]) * k; m.z = a[1] + (b[1] - a[1]) * k; const to = Math.atan2((b[0] - a[0]) * W.dir, (b[1] - a[1]) * W.dir); m.yaw += turned(m.yaw, to) * Math.min(1, dt * 7);
    if (W.dir > 0 && W.s >= W.long) { m.gone = 1; m.on = false; } if (W.dir < 0 && W.s <= 0) { m.way = null; m.gone = 0; m.clip === 'walk' && play(m, m.coach ? 'coach' : 'sit', between(1, 4)); }
  }
  function send(m, dir, wait) { if (!m.way) { const list = route(m), legs = list.slice(1).map((p, i) => Math.hypot(p[0] - list[i][0], p[1] - list[i][1])); m.way = { list, legs, long: legs.reduce((a, b) => a + b, 0), s: 0, dir, wait: 0 }; } m.way.dir = dir; m.way.wait = wait; m.next = null; }
  const F = { men, get home() { return home; }, set front(v) { front = v; },
    // S: { phase, period, puck, wait (seconds left of the break), so (a shootout comes), came: [how many of each team have come off the ice], sat: you sit there yourself, bare: everybody is on the ice, but the coaches }
    step(dt, events, S) {
      for (const e of events) FEEL[e.k]?.(e); const rest = S.phase === 'break' && S.period > 0 && !S.so, leave = rest && S.wait > 5.5, near = S.phase === 'live' ? clamp((Math.abs(S.puck.z - (BENCH.us + BENCH.them) / 2) - 9) / 14, 0, 1) : 0; heat += (near - heat) * Math.min(1, dt * 1.5);
      if (leave !== home) { home = leave; for (const t of [0, 1]) { const list = men.filter(m => m.t === t && !m.more && (leave ? m.on : m.way)).sort((a, b) => (Math.abs(a.seat.z - tunnelOf(t)) - Math.abs(b.seat.z - tunnelOf(t))) * (leave ? 1 : -1)); list.forEach((m, i) => send(m, leave ? 1 : -1, i * (leave ? 0.26 : 0.22) + (m.coach ? 0.8 : 0))); } }
      phase = S.phase; const some = [0, 0];
      for (const m of men) {
        if (m.more) { const here = rest && (S.came?.[m.t] ?? 0) > m.i - SEATS; if (here && !m.here) { Object.assign(m, { here: true, on: true, x: m.seat.x, z: m.seat.z, way: null, gone: 0, yaw: Math.PI / 2 }); send(m, 1, 0.3 + (m.i - SEATS) * 0.5); } else if (!here) { m.here = m.on = false; m.way = null; continue; } if (!home && m.way?.dir > 0) send(m, -1, 0.4 * (m.i - SEATS)); }
        else if (S.bare && !m.coach || S.sat && m.t && Math.abs(m.seat.z - (BENCH.us + 4.6)) < 0.7) { m.on = false; continue; } else if (!m.gone) m.on = true;
        if (m.way && (m.way.wait -= dt) <= 0) { m.on = true; if (m.gone && m.way.dir < 0) m.gone = 0; if (!m.gone) { const s = m.way.s; if (m.clip !== 'walk') play(m, 'walk', 999); walk(m, dt); if (!m.way) m.yaw += 0; else if (s === m.way.s) m.on = !m.gone; } else m.on = false; } else if (m.way && m.gone) m.on = false;
        if (!m.way) { // at his place: turned to the ice, and doing what he feels like
          if (m.coach) pace(m, dt); else { m.x += (m.seat.x - m.x) * Math.min(1, dt * 3); m.z += (m.seat.z - m.z) * Math.min(1, dt * 3); m.yaw += turned(m.yaw, SIDE + 0.12 * Math.sin(m.i * 2.3)) * Math.min(1, dt * 6); }
          if (m.next && (m.next.wait -= dt) <= 0) { play(m, m.next.clip, m.next.long); m.next = null; } if ((m.until -= dt) <= 0) idle(m, some);
        }
        m.y = high(m.t, m.x, m.z); const [names, rate] = CLIPS[m.clip], n = names.length; m.at += dt * rate * (m.clip === 'walk' ? 1 : 0.92 + 0.16 * (m.i * 7 % 5) / 4); const f = m.at % n, a = Math.floor(f); m.w = Math.max(0, m.w - dt * 4.5); m.frames[0] = no[names[a]]; m.frames[1] = no[names[(a + 1) % n]]; m.frames[2] = smooth(f - a); m.frames[3] = m.last; m.frames[4] = smooth(m.w);
        // heads turn to the puck, each a little later than the next; two who talk look at each other
        const chat = m.clip === 'talk' ? (m.i % 2 ? -1 : 1) * 0.95 : null, to = m.way || /^(low|head|write|drink)$/.test(m.clip) ? 0 : chat ?? clamp(turned(m.yaw, Math.atan2(S.puck.x - m.x, S.puck.z - m.z)), -1.15, 1.15); m.turn += (to - m.turn) * Math.min(1, dt * m.lag);
      }
    } };
  function pace(m, dt) { // a coach walks up and down when it gets exciting
    m.stroll ??= { z: m.seat.z, wait: between(3, 9) }; const W = m.stroll, d = W.z - m.z; if (Math.abs(d) > 0.05 && m.clip === 'walk') { m.z += clamp(d, -0.95 * dt, 0.95 * dt); m.yaw += turned(m.yaw, d > 0 ? 0 : Math.PI) * Math.min(1, dt * 5); if (Math.abs(W.z - m.z) <= 0.05) play(m, pick(['coach', 'point', 'still']), between(2, 5)); } else { if (m.clip === 'walk') play(m, 'coach', 2); m.x += (m.seat.x - m.x) * Math.min(1, dt * 3); m.yaw += turned(m.yaw, SIDE) * Math.min(1, dt * 5); if ((W.wait -= dt * (1 + 1.5 * heat)) <= 0 && !m.next && /^(coach|still|crossed|hips)$/.test(m.clip) && m.k !== 2) { W.wait = between(5, 14); W.z = m.seat.z + between(-1.3, 1.3); if (Math.abs(W.z - m.z) > 0.5) play(m, 'walk', 9); } }
  }
  function idle(m, some) {
    if (m.coach) return play(m, pick(heat > 0.5 ? ['point', 'shout', 'coach', 'clap', 'hips'] : ['coach', 'crossed', 'hips', 'still', 'write', 'point']), between(3, 8)); some[m.t]++;
    const r = rnd(); play(m, r < 0.5 * heat ? pick(['ahead', 'stand']) : r < 0.72 ? 'sit' : r < 0.8 ? 'drink' : r < 0.9 ? 'talk' : 'ahead', r >= 0.72 && r < 0.8 ? 1.6 : between(3, 9));
  }
  return F;
}
export const coachDoes = clip => COACH.has(clip);
