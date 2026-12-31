// Your teammates in the locker room, while the menu is open: four men on the benches who rest, talk to each other and look up when you turn to them. After a
// game they show how it went. Pure: main.js puts their bodies there and room.js leaves their places empty (SEATS).
import { CARRY, build } from './play.js';
// Where they sit: x, z of the feet, which way they look, and which place on the wall it is. Never where something from the shop can stand.
const IN = 0.69, WALL = 3.08; export const SEATS = [['left', 1, -0.48], ['right', 0, -1.0], ['left', 3, 1.36], ['right', 3, 1.76]].map(([wall, no, z]) => ({ wall, no, z, x: (wall === 'left' ? -1 : 1) * (WALL - IN), yaw: (wall === 'left' ? 1 : -1) * Math.PI / 2 }));
// bow: how far he leans forward; L, R: his wrists, in his own space (+z ahead, +x to his left; his knees are near 0)
const WAYS = {
  rest: { bow: 0.95, L: [0.13, 0.68, 0.1], R: [-0.1, 0.7, 0.12] }, up: { bow: 0.35, L: [0.2, 0.74, -0.06], R: [-0.2, 0.74, -0.06] }, talk: { bow: 0.45, L: [0.21, 0.74, -0.05], R: [-0.3, 0.98, 0.12] }, talk2: { bow: 0.5, L: [0.27, 0.96, 0.1], R: [-0.24, 0.9, 0.14] },
  drink: { bow: 0.25, L: [0.2, 0.74, -0.06], R: [-0.07, 1.17, -0.02] }, low: { bow: 1.3, L: [0.08, 0.66, 0.16], R: [-0.08, 0.66, 0.18] }, clap: { bow: 0.35, L: [0.13, 1.02, 0.08], R: [-0.13, 1.0, 0.08] }, clap2: { bow: 0.35, L: [0.05, 1.02, 0.1], R: [-0.05, 1.0, 0.1] }, fist: { bow: 0.2, L: [0.24, 0.9, 0], R: [-0.36, 1.42, 0.02] },
};
const USUAL = ['rest', 'rest', 'up', 'talk', 'talk', 'drink'], GLAD = ['clap', 'fist', 'talk', 'up'], SAD = ['low', 'low', 'rest'], PARTNER = [2, 3, 0, 1];
export function makeMates({ rnd = Math.random } = {}) {
  const pick = l => l[Math.floor(rnd() * l.length)], men = SEATS.map((s, i) => ({ ...s, i, way: i % 2 ? 'rest' : 'up', left: 1 + i, t: i * 2.1, now: null, look: { x: 0, y: 1.2, z: s.z } })); let mood = 0, last = 0;
  return {
    men,
    // won: 1 after a win, -1 after a loss, 0 for an ordinary day. It wears off after a while.
    mood(won) { mood = won; last = 25; men.forEach(m => { m.left = 0.2 + rnd() * 0.8; }); },
    // you: where your eyes are, and which way they look (x, z). Returns a pose for each of them, for pose.js.
    step(dt, you) {
      if (last > 0 && (last -= dt) <= 0) mood = 0; const near = men.map(m => { const x = m.x - you.x, z = m.z - you.z, d = Math.hypot(x, z) || 1; return (x * (you.dx ?? 0) + z * (you.dz ?? -1)) / d > 0.93; });
      return men.map((m, i) => {
        m.t += dt; if ((m.left -= dt) <= 0) { m.way = pick(mood > 0 ? GLAD : mood < 0 ? SAD : USUAL); m.left = m.way === 'drink' ? 2.2 : m.way === 'fist' ? 1.6 : 3 + rnd() * 5; }
        const way = m.way === 'talk' && Math.sin(m.t * 2.3) > 0.2 ? 'talk2' : m.way === 'clap' && Math.sin(m.t * 17) > 0 ? 'clap2' : m.way, W = WAYS[way], o = men[PARTNER[i]], speaks = /^talk/.test(way) || /^talk/.test(men[PARTNER[i]].way);
        const to = near[i] && mood >= 0 ? { x: you.x, y: you.y, z: you.z } : m.way === 'low' || m.way === 'rest' && !speaks ? { x: m.x * 0.7, y: 0.1, z: m.z } : speaks ? { x: o.x, y: 1.15, z: o.z } : { x: 0, y: 1.3, z: -1.6 };
        const k = 1 - Math.exp(-dt * (/^clap/.test(way) ? 22 : 5)), slow = 1 - Math.exp(-dt * 3); if (!m.now) { m.now = { bow: W.bow, L: [...W.L], R: [...W.R] }; m.look = { ...to }; }
        m.now.bow += (W.bow - m.now.bow) * slow; for (const h of ['L', 'R']) { const by = W[h].map((v, j) => (v - m.now[h][j]) * k), far = Math.hypot(...by), most = Math.min(1, 2.2 * dt / (far || 1)); by.forEach((v, j) => { m.now[h][j] += v * most; }); } /* no hand is faster than 2.2 m/s */
        for (const j of ['x', 'y', 'z']) m.look[j] += (to[j] - m.look[j]) * slow;
        const p = build(1, { x: m.x, z: m.z }, { yaw: m.yaw, lean: 0.02 * Math.sin(m.t * 0.4), pitch: m.now.bow, stride: 0, phase: 0 }, { ...CARRY, cr: 0.2 }), at = a => ({ x: a[0], y: a[1], z: a[2] });
        return { ...p, tall: 1, straight: 1, sit: 1, look: { ...m.look }, arms: { L: at(m.now.L), R: at(m.now.R) }, stick: null };
      });
    },
  };
}
