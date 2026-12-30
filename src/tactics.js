// How a team plays: what it does with the puck, how it wins it back, and where its men stand on a power play. Pure; match.js reads the numbers.
// Everything is counted from 1 as usual, so a number says how much more or less of it.
//   shoot, far: shots, and those from the blue line; pass, once: looking for the pass, and shooting it straight away; dump: getting rid of the puck
//   crash: a second man goes to the net for the rebound; chase: how many go after the puck in the other end; sit: metres the rest wait further back
//   hit, foul: how often they take it off you, and how often that is a penalty; long: a wing waits far up the ice for the long pass
const way = (id, name, about, pp, o = {}) => ({ id, name, about, pp, shoot: 1, far: 1, pass: 1, once: 1, dump: 1, crash: 0, chase: 1, sit: 0, hit: 1, foul: 1, long: 0, ...o });
export const TACTICS = [
  way('round', 'All-round', 'A bit of everything.', '131'),
  way('shoot', 'Shoot first', 'Shots from everywhere, questions later.', 'umbrella', { shoot: 1.7, far: 2.4, pass: 0.6, once: 1.2, dump: 0.8 }),
  way('pass', 'Puck control', 'Passes until somebody is free. Few shots, good ones.', 'overload', { shoot: 0.78, far: 0.5, pass: 1.7, once: 1.7, dump: 0.4, hit: 0.95, foul: 0.7 }),
  way('hard', 'Heavy', 'Two men on the puck, hits, and many penalties.', 'box', { chase: 2, hit: 1.4, foul: 1.6, dump: 1.5, pass: 0.85, shoot: 1.1 }),
  way('trap', 'Counter', 'Waits in the middle, then a long pass and off it goes.', '131', { chase: 0, sit: 3, long: 1, foul: 0.6, hit: 1.12, shoot: 1.1, pass: 1.1 }),
  way('crash', 'Crash the net', 'Two men in front of you, looking for the rebound.', 'two', { crash: 1, shoot: 1.35, far: 1.5, pass: 0.8, foul: 1.2 }),
];
export const tacticOf = id => TACTICS.find(t => t.id === id) ?? TACTICS[0];
// Power plays. Each gives [u, l] for a role: metres up the ice, and to the left. s: the side the puck is on (1 left), w and v: slow drifting, -1 to 1.
export const POWER = {
  131: { name: '1-3-1', C: (s, w, v) => [18.3 + w, 1.4 * v], LW: (s, w, v) => [18.5 + 1.5 * w, 7.5 + v], RW: (s, w, v) => [18.5 + 1.5 * w, -7.5 + v], LD: (s, w, v) => [23.2, s * -0.9 + 0.5 * v], RD: (s, w, v) => [10.8 + w * 0.5, 2.5 * v] },
  umbrella: { name: 'Umbrella', C: (s, w, v) => [20.5 + w, s * -2.5 + v], LW: (s, w, v) => [13.8 + w, 8.2 + v], RW: (s, w, v) => [13.8 + w, -8.2 + v], LD: (s, w, v) => [23.2, s * -0.7 + 0.5 * v], RD: (s, w, v) => [10.7 + 0.5 * w, 1.6 * v] },
  overload: { name: 'Overload', C: (s, w, v) => [22.8, s * 6.5 + v], LW: (s, w, v) => (s > 0 ? [17 + 1.3 * w, 10 + 0.8 * v] : [16 + w, 4.5 + v]), RW: (s, w, v) => (s < 0 ? [17 + 1.3 * w, -10 + 0.8 * v] : [16 + w, -4.5 + v]), LD: (s, w, v) => [23.1, s * -0.9 + 0.5 * v], RD: (s, w, v) => [10.9 + 0.5 * w, s * 3.5 + v] },
  two: { name: 'Two in front', C: (s, w, v) => [22.6, 1.7 + 0.5 * v], LW: (s, w, v) => [15.5 + 1.3 * w, 8.5 + v], RW: (s, w, v) => [15.5 + 1.3 * w, -8.5 + v], LD: (s, w, v) => [22.6, -1.7 + 0.5 * v], RD: (s, w, v) => [10.8 + 0.5 * w, 2.5 * v] },
  box: { name: 'Box and one', C: (s, w, v) => [17.3 + w, 1.6 * v], LW: (s, w, v) => [21.2 + w, 7 + v], RW: (s, w, v) => [21.2 + w, -7 + v], LD: (s, w, v) => [11.3 + w, 5.6 + v], RD: (s, w, v) => [11.3 + w, -5.6 + v] },
};
