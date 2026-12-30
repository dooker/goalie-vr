// The music before a game: arena rock worked out in code, like the other sounds. Pure. `voice` makes one short sound of each instrument,
// `song` says when to play which, how high and how loud; main.js hands them to the browser one by one, so that nothing long has to be made.
export const BPM = 126, BEAT = 60 / BPM, BAR = 4 * BEAT, BARS = 24; // seconds
const TAU = Math.PI * 2;
function noise(n, seed) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1; return o; }
function low(x, rate, f) { const k = 1 - Math.exp(-TAU * f / rate), o = new Float32Array(x.length); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += (x[i] - a) * k; b += (a - b) * k; o[i] = b; } return o; } // takes the shrill part away
function high(x, rate, f) { const l = low(x, rate, f); return x.map((v, i) => v - l[i]); }
const saw = p => 2 * (p % 1) - 1, make = (long, rate, f) => { const n = Math.round(long * rate), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = f(i / rate, i); return o; };
function finish(o, rate, tail = 0.02) { let top = 1e-6; for (const v of o) top = Math.max(top, Math.abs(v)); const n = o.length, e = tail * rate; for (let i = 0; i < n; i++) o[i] = o[i] / top * Math.min(1, (n - i) / e); return o; }
export const E1 = 41.2, E2 = 82.41, E3 = 164.81, E4 = 329.63; // the pitch of bass, chord, brass and organ at step 0
const VOICES = {
  kick: r => { const x = noise(Math.round(0.4 * r), 5); let p = 0; return make(0.4, r, (t, i) => { p += (46 + 120 * Math.exp(-t / 0.022)) / r; return Math.tanh(2.2 * Math.sin(TAU * p) * Math.exp(-t / 0.13)) + 0.25 * x[i] * Math.exp(-t / 0.004); }); },
  snare: r => { const x = high(noise(Math.round(0.35 * r), 7), r, 900); return make(0.35, r, (t, i) => 0.9 * x[i] * Math.exp(-t / 0.075) + 0.7 * Math.sin(TAU * (185 + 60 * Math.exp(-t / 0.02)) * t) * Math.exp(-t / 0.06)); },
  clap: r => { const x = high(noise(Math.round(0.4 * r), 13), r, 700); return make(0.4, r, (t, i) => x[i] * [0, 0.011, 0.023, 0.034].reduce((s, at, k) => s + (t >= at ? Math.exp(-(t - at) / (k === 3 ? 0.09 : 0.006)) : 0), 0)); },
  hat: r => { const x = high(noise(Math.round(0.08 * r), 3), r, 5000); return make(0.08, r, (t, i) => x[i] * Math.exp(-t / 0.018)); },
  crash: r => { const x = high(noise(Math.round(2 * r), 17), r, 2600); return make(2, r, (t, i) => x[i] * Math.exp(-t / 0.55) * (0.8 + 0.2 * Math.sin(TAU * 11 * t))); },
  boom: r => { const x = low(noise(Math.round(2.4 * r), 19), r, 240); let p = 0; return make(2.4, r, (t, i) => { p += (30 + 52 * Math.exp(-t / 0.12)) / r; return Math.tanh(1.8 * Math.sin(TAU * p) * Math.exp(-t / 0.7)) + 2.4 * x[i] * Math.exp(-t / 0.28); }); },
  // the air going up before something big
  rise: r => { const n = Math.round(2 * BAR * r), x = noise(n, 23), o = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const k = i / n, f = 1 - Math.exp(-TAU * (300 + 5200 * k * k) / r); a += (x[i] - a) * f; b += (a - b) * f * 0.5; o[i] = (a - b) * k * k; } return o; },
  bass: r => low(make(0.42, r, t => Math.tanh(1.6 * (saw(E1 * 2 * t) * 0.6 + Math.sin(TAU * E1 * 2 * t))) * Math.exp(-t / 0.3) * Math.min(1, t / 0.004)), r, 700),
  // a guitar through a loud amplifier: root, fifth and octave, a little out of tune with each other
  chord: r => high(low(make(1.9, r, t => Math.tanh(3.4 * (saw(E2 * t) + saw(E2 * 1.003 * t + 0.3) + 0.9 * saw(E2 * 1.498 * t + 0.1) + 0.7 * saw(E2 * 2.004 * t + 0.6))) * Math.exp(-t / 1.1) * Math.min(1, t / 0.005)), r, 2600), r, 90),
  stab: r => high(low(make(0.2, r, t => Math.tanh(3.4 * (saw(E2 * t) + saw(E2 * 1.003 * t + 0.3) + 0.9 * saw(E2 * 1.498 * t + 0.1))) * Math.exp(-t / 0.07) * Math.min(1, t / 0.004)), r, 1700), r, 90), // the same with the hand on the strings
  brass: r => low(make(0.62, r, t => { const f = E3 * (1 + 0.004 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.25)); return (saw(f * t) + saw(f * 1.005 * t + 0.4) + 0.5 * saw(f * 2 * t + 0.2)) * Math.min(1, t / 0.02) * Math.exp(-t / 0.36); }), r, 2300),
  organ: r => make(0.5, r, t => [[0.5, 0.5], [1, 1], [2, 0.6], [3, 0.35], [4, 0.25], [8, 0.08]].reduce((s, [m, l]) => s + l * Math.sin(TAU * E4 * m * t * (1 + 0.0004 * Math.sin(TAU * 6.5 * t))), 0) * Math.min(1, t / 0.008) * (t > 0.36 ? Math.exp(-(t - 0.36) / 0.035) : 1)),
};
export const INSTRUMENTS = Object.keys(VOICES);
export const voice = (name, rate) => finish(VOICES[name](rate), rate);
/* ---------- the notes ---------- */
// The show it goes with is in opening.js: the tunnel (bars 0 to 7), out on the ice (8 to 12), the players one by one (13 to 18), both teams (19 to 21), the lights (22 on).
const ROOT = [0, -4, 3, -2], RIFF = [[0, 0], [0.75, 3], [1.5, 5], [2, 7], [3, 5], [3.5, 3]], ANSWER = [[0, 7], [0.75, 10], [1.5, 7], [2, 5], [3, 3], [3.5, -2]];
export function song() {
  const list = [], put = (bar, beat, what, step = 0, loud = 1) => list.push({ at: (bar * 4 + beat) * BEAT, what, step, loud }); // step: half tones up or down
  for (let b = 0; b < BARS; b++) {
    const root = ROOT[b % 4], drop = b >= 8 && b < 13, meet = b >= 13 && b < 19, build = b >= 19 && b < 22;
    if (b < 8) { // a heartbeat, and more of it every two bars
      put(b, 0, 'kick', 0, 0.9); put(b, 0.5, 'kick', -2, 0.55); put(b, 2, 'kick', 0, 0.8); put(b, 2.5, 'kick', -2, 0.45); if (b % 2 === 0) put(b, 0, 'boom', 0, 0.5 + b * 0.04);
      if (b >= 2) for (let i = 0; i < 8; i++) put(b, i / 2, 'bass', root, 0.45 + 0.03 * b); if (b >= 4) { for (let i = 0; i < 8; i++) put(b, i / 2, 'hat', 0, i % 2 ? 0.22 : 0.34); for (const i of [0, 0.75, 1.5, 2.5, 3.25]) put(b, i, 'stab', root, 0.34 + 0.04 * (b - 4)); put(b, 1, 'clap', 0, 0.4); put(b, 3, 'clap', 0, 0.45); }
      if (b === 6) put(b, 0, 'rise', 0, 0.75); if (b === 7) for (let i = 0; i < 16; i++) put(b, i / 4, 'snare', 0, 0.12 + 0.036 * i);
    } else if (drop || build) {
      if (b === 8 || b === 19) { put(b, 0, 'boom', 0, 1); put(b, 0, 'crash', 0, 0.6); } for (const i of [0, 1.5, 2]) put(b, i, 'kick', 0, 1); for (const i of [1, 3]) { put(b, i, 'snare', 0, 0.85); put(b, i, 'clap', 0, 0.4); } for (let i = 0; i < 8; i++) { put(b, i / 2, 'hat', 0, i % 2 ? 0.26 : 0.4); put(b, i / 2, 'bass', root, 0.75); }
      put(b, 0, 'chord', root, 0.62); put(b, 1.5, 'stab', root, 0.5); put(b, 2.5, 'chord', root, 0.42); if (drop) for (const [i, s] of b % 2 ? ANSWER : RIFF) put(b, i, 'brass', s, 0.5); else [0, 3, 7, 10, 12, 15, 19, 22].forEach((s, i) => put(b, i / 2, 'organ', s - 12 + (b - 19) * 2, 0.26 + 0.03 * i));
      if (b === 20) put(b, 0, 'rise', 0, 0.8); if (b === 21) for (let i = 0; i < 16; i++) put(b, i / 4, 'snare', 0, 0.16 + 0.04 * i);
    } else if (meet) { // a blow for each player, then stamping and clapping
      put(b, 0, 'boom', 0, 1); put(b, 0, 'chord', root, 0.7); put(b, 0, 'crash', 0, 0.38); for (const i of [0, 1, 2.5]) put(b, i, 'kick', 0, 1); put(b, 2, 'snare', 0, 0.8); put(b, 2, 'clap', 0, 0.8); put(b, 3.5, 'clap', 0, 0.5); for (let i = 2; i < 8; i++) put(b, i / 2, 'bass', root, 0.6);
      for (const [i, s] of [[2, 0], [2.5, 3], [3, 7]]) put(b, i, 'brass', s + (b - 13 > 2 ? 2 : 0), 0.42); if (b === 18) for (let i = 8; i < 16; i++) put(b, i / 4, 'snare', 0, 0.1 + 0.045 * i);
    }
  }
  // the lights: one blow for each row of lamps, and a last chord that rings on
  for (const [bar, beat, s] of [[22, 0, 0], [22, 1.5, 3], [22, 3, 5], [23, 0, 0]]) { put(bar, beat, 'boom', 0, bar === 23 ? 1 : 0.8); put(bar, beat, 'chord', s, 0.75); put(bar, beat, 'crash', 0, bar === 23 ? 0.7 : 0.45); put(bar, beat, 'kick', 0, 1); put(bar, beat, 'snare', 0, 0.7); put(bar, beat, 'bass', s, 0.8); put(bar, beat, 'brass', s + (bar === 23 ? 12 : 7), 0.5); }
  return list.sort((a, b) => a.at - b.at);
}
// All of it in one piece: for a test, and to listen to it without the game.
export function mix(rate, from = 0, long = (BARS + 1) * BAR) {
  const out = new Float32Array(Math.round(long * rate)), made = {}; for (const n of song()) { const w = made[n.what] ??= voice(n.what, rate), k = 2 ** (n.step / 12), at = Math.round((n.at - from) * rate); for (let i = Math.max(0, -at); i * k < w.length - 1 && at + i < out.length; i++) { const j = Math.floor(i * k), f = i * k - j; out[at + i] += (w[j] + (w[j + 1] - w[j]) * f) * n.loud * LEVEL[n.what]; } }
  return out.map(v => Math.tanh(v * 0.75));
}
export const LEVEL = { kick: 0.95, snare: 0.55, clap: 0.42, hat: 0.3, crash: 0.42, boom: 0.95, rise: 0.4, bass: 0.6, chord: 0.5, stab: 0.5, brass: 0.36, organ: 0.4 }; // how loud each is among the others
