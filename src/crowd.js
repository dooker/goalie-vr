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
// Wind over open ice: low noise that swells and dies down, and goes round for ever.
export const GUSTS = 8;
export function wind(rate) {
  const n = GUSTS * rate, more = rate, all = new Float32Array(n + more); [[140, 0.8, 1, 1, 0.5], [320, 2.4, 0.5, 2, 0.8], [610, 5, 0.16, 3, 0.9]].forEach(([f, q, loud, k, deep], j) => { const y = band(noise(n + more, 61 + j * 5), rate, f, q); for (let i = 0; i < y.length; i++) all[i] += y[i] * loud * (1 - deep * (0.5 + 0.5 * Math.sin(TAU * k * i / n + j * 2))); });
  const o = all.slice(0, n); for (let i = 0; i < more; i++) { const k = i / more; o[i] = all[i] * Math.sqrt(k) + all[n + i] * Math.sqrt(1 - k); } return even(o);
}
// up: a goal for the home side; otherwise a groan that sinks.
export function cheer(rate, up = true) {
  const n = Math.round(CHEER * (up ? 1 : 0.55) * rate), o = new Float32Array(n), x = noise(n, up ? 5 : 9); for (const [f, q, loud] of up ? [[520, 1.5, 1], [900, 1.8, 1], [1500, 2.2, 0.7], [2600, 2, 0.25]] : [[260, 2, 1], [420, 2.4, 0.9], [700, 2.4, 0.4]]) { const y = band(x, rate, f, q); for (let i = 0; i < n; i++) o[i] += y[i] * loud; }
  for (let i = 0; i < n; i++) { const t = i / n; o[i] *= Math.min(1, t / (up ? 0.09 : 0.16)) * (1 - t) ** (up ? 1.1 : 1.6) * (0.85 + 0.15 * Math.sin(TAU * 7 * i / rate)); } return even(o);
}
// A referee's whistle: two high tones close together, and the pea that makes them flutter.
export function whistle(rate) { const n = Math.round(0.55 * rate), x = band(noise(n, 3), rate, 3000, 3), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / rate, pea = 0.62 + 0.38 * Math.sin(TAU * 38 * t); o[i] = ((Math.sin(TAU * 2850 * t) + 0.7 * Math.sin(TAU * 3120 * t)) * pea + 0.25 * x[i]) * Math.min(1, t / 0.015) * Math.min(1, (n - i) / (0.06 * rate)); } return even(o); }
/* ---------- one voice of many ---------- */
// Many people on one vowel: a rough tone for each of them, then the shape of the mouth. down: how far it sinks (boo, ooh).
const MOUTH = { A: [750, 1150, 2500], E: [470, 1850, 2550], I: [300, 2200, 2900], O: [480, 850, 2450], U: [330, 700, 2300], Y: [300, 1750, 2300], Ä: [700, 1550, 2450], Ö: [450, 1450, 2350] };
export const VOWELS = Object.keys(MOUTH);
function voices(rate, long, vowel, { pitch = 150, many = 14, down = 0, wide = 0.09, breath = 0.35, seed = 21, slow = 0.05 }) {
  const n = Math.round(long * rate), x = new Float32Array(n), hiss = noise(n, seed), o = new Float32Array(n); let r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < many; k++) { const f = pitch * (k % 3 === 2 ? 1.5 : 1) * (1 + (rnd() - 0.5) * 2 * wide), wob = 3 + rnd() * 3, at = rnd() * slow * rate, g = 0.5 + rnd(); let ph = rnd(); for (let i = Math.floor(at); i < n; i++) { const t = i / n; ph += f * (1 - down * t) * (1 + 0.012 * Math.sin(TAU * wob * i / rate + k)) / rate; ph -= Math.floor(ph); x[i] += (ph * 2 - 1) * g; } }
  for (let i = 0; i < n; i++) x[i] = x[i] / many * 2 + hiss[i] * breath; MOUTH[vowel].forEach((f, j) => { const y = band(x, rate, Math.min(f, rate * 0.45), 5 + j * 2); for (let i = 0; i < n; i++) o[i] += y[i] * [1, 0.75, 0.3][j]; }); return o;
}
const shaped = (o, rate, on, off) => { const n = o.length; for (let i = 0; i < n; i++) o[i] *= Math.min(1, i / (on * rate)) * Math.min(1, (n - i) / (off * rate)); return even(o); };
export const sung = (rate, vowel) => shaped(voices(rate, 0.5, vowel, {}), rate, 0.025, 0.2);
export const boo = rate => shaped(voices(rate, 2.4, 'U', { pitch: 128, many: 26, down: 0.18, wide: 0.22, breath: 0.5, seed: 33, slow: 0.5 }), rate, 0.35, 1.1);
export const ooh = rate => shaped(voices(rate, 1.15, 'O', { pitch: 170, many: 24, down: 0.22, wide: 0.2, breath: 0.6, seed: 57, slow: 0.16 }), rate, 0.12, 0.75);
// Hands: one clap of a whole block together, or everybody for himself.
export function clap(rate) { const n = Math.round(0.16 * rate), x = band(noise(n, 71), rate, 1500, 0.9), o = new Float32Array(n); for (let k = 0; k < 9; k++) { const at = Math.floor(k * k * 0.00035 * rate); for (let i = at; i < n; i++) o[i] += x[i - at] * Math.exp(-(i - at) / (0.011 * rate)); } return even(o); }
export function applause(rate) { const n = Math.round(2.2 * rate), x = band(noise(n, 77), rate, 1700, 0.8), o = new Float32Array(n); let r = 99; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 420; k++) { const at = Math.floor(rnd() * n), g = 0.3 + rnd(), len = Math.min(n - at, Math.round(0.05 * rate)); for (let i = 0; i < len; i++) o[at + i] += x[(at * 3 + i) % n] * g * Math.exp(-i / (0.009 * rate)); } return shaped(o, rate, 0.15, 1.3); }
export function drum(rate) { const n = Math.round(0.34 * rate), x = band(noise(n, 81), rate, 900, 0.7), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / rate; ph += (62 + 70 * Math.exp(-t * 30)) / rate; o[i] = Math.sin(TAU * ph) * Math.exp(-t * 11) + 0.35 * x[i] * Math.exp(-t * 60); } return shaped(o, rate, 0.001, 0.05); }
