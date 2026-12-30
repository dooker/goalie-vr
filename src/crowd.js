// The hall in a game, worked out in code like the other sounds: people murmuring (a loop), their cheer and their sigh. Pure.
const TAU = Math.PI * 2;
function noise(n, seed) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1; return o; }
function band(x, rate, f, q) { const w = TAU * f / rate, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length); for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < x.length; i++) { const v = b * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const even = o => { let top = 1e-6; for (const v of o) top = Math.max(top, Math.abs(v)); return o.map(v => v / top); };
export const LOOP = 5, CHEER = 3.6; // seconds
// Many voices that each come and go. The end runs over into the start, so it can go round for ever.
export function murmur(rate) {
  const n = LOOP * rate, more = Math.round(rate * 0.6), all = new Float32Array(n + more); [[330, 1.6, 1, 3], [620, 2, 0.8, 4], [1050, 2.4, 0.45, 5], [190, 1.4, 0.6, 2]].forEach(([f, q, loud, k], j) => { const y = band(noise(n + more, 11 + j * 7), rate, f, q); for (let i = 0; i < y.length; i++) all[i] += y[i] * loud * (0.7 + 0.3 * Math.sin(TAU * k * i / n + j)); });
  const o = all.slice(0, n); for (let i = 0; i < more; i++) { const k = i / more; o[i] = all[i] * Math.sqrt(k) + all[n + i] * Math.sqrt(1 - k); } return even(o);
}
// up: a goal for the home side; otherwise a groan that sinks.
export function cheer(rate, up = true) {
  const n = Math.round(CHEER * (up ? 1 : 0.55) * rate), o = new Float32Array(n), x = noise(n, up ? 5 : 9); for (const [f, q, loud] of up ? [[520, 1.5, 1], [900, 1.8, 1], [1500, 2.2, 0.7], [2600, 2, 0.25]] : [[260, 2, 1], [420, 2.4, 0.9], [700, 2.4, 0.4]]) { const y = band(x, rate, f, q); for (let i = 0; i < n; i++) o[i] += y[i] * loud; }
  for (let i = 0; i < n; i++) { const t = i / n; o[i] *= Math.min(1, t / (up ? 0.09 : 0.16)) * (1 - t) ** (up ? 1.1 : 1.6) * (0.85 + 0.15 * Math.sin(TAU * 7 * i / rate)); } return even(o);
}
// A referee's whistle: two high tones close together, and the pea that makes them flutter.
export function whistle(rate) { const n = Math.round(0.55 * rate), x = band(noise(n, 3), rate, 3000, 3), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / rate, pea = 0.62 + 0.38 * Math.sin(TAU * 38 * t); o[i] = ((Math.sin(TAU * 2850 * t) + 0.7 * Math.sin(TAU * 3120 * t)) * pea + 0.25 * x[i]) * Math.min(1, t / 0.015) * Math.min(1, (n - i) / (0.06 * rate)); } return even(o); }
