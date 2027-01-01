// The goal horn, worked out in code: three air horns blown together in a big hall. Pure, no Web Audio, so a test can hear it.
// An air horn is a steel plate slapping open and shut on compressed air: one sharp puff per swing. The trumpet then
// makes some tones louder. It starts rough and a little flat, holds, and sags when the air runs out.
export const BLAST = 0.95, LENGTH = 1.9; // seconds: the blow, and all of it with the echo
const HORNS = [{ f: 185, at: 0, level: 1 }, { f: 233.1, at: 0.018, level: 0.85 }, { f: 277.2, at: 0.035, level: 0.7 }];
const BELL = [[230, 1, 0.8], [520, 1.2, 1], [980, 1.6, 0.9], [2100, 1.6, 0.8], [3400, 1.8, 0.45]]; // Hz, sharpness, loudness

function band(x, rate, f, q) { // a band-pass filter
  const w = 2 * Math.PI * f / rate, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, y = new Float32Array(x.length);
  for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < x.length; i++) { const v = b * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
export function horn(rate) {
  const n = Math.round(rate * LENGTH), dry = new Float32Array(n); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (const h of HORNS) {
    let phase = 0, wobble = 0;
    for (let i = Math.round(h.at * rate); i < n; i++) {
      const t = i / rate - h.at, off = t - BLAST; if (off > 0.12) break;
      wobble += (rnd() - wobble) * 0.0004;
      const pitch = 1 - 0.09 * Math.exp(-t / 0.035) - (off > 0 ? off * 1.1 : 0) + wobble * 0.08;
      phase += 2 * Math.PI * h.f * pitch / rate;
      const open = Math.min(1, t / 0.03) * (off > 0 ? Math.max(0, 1 - off / 0.12) ** 2 : 1), sharp = 25 + 95 * Math.min(1, t / 0.1);
      const puff = Math.exp(-sharp * (1 - Math.cos(phase))); dry[i] += h.level * open * puff * (1 + rnd() * 0.08);
    }
  }
  const out = new Float32Array(n); for (const [f, q, loud] of BELL) { const y = band(dry, rate, f, q); for (let i = 0; i < n; i++) out[i] += y[i] * loud; }
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * 4);
  // the hall: six echoes that feed themselves, darker each time
  const wet = new Float32Array(n), soft = 1 - Math.exp(-2 * Math.PI * 3300 / rate);
  for (const s of [0.0437, 0.0531, 0.0617, 0.0713, 0.0797, 0.0893]) { const d = Math.round(s * rate), buf = new Float32Array(d), keep = 10 ** (-3 * s / 1.5); for (let i = 0, low = 0; i < n; i++) { const v = buf[i % d]; low += (v - low) * soft; buf[i % d] = out[i] + low * keep; wet[i] += v / 6; } }
  let top = 0; for (let i = 0; i < n; i++) { out[i] = (out[i] + wet[i] * 0.75) * Math.min(1, (n - i) / (rate * 0.3)); top = Math.max(top, Math.abs(out[i])); }
  for (let i = 0; i < n; i++) out[i] /= top;
  return out;
}
// The old days (oldtime.js): a siren that somebody turns by hand. It climbs, holds, and runs down.
export function siren(rate) {
  const long = 3.2, n = Math.round(rate * long), out = new Float32Array(n); let a = 0;
  for (let i = 0; i < n; i++) { const t = i / rate, up = Math.min(1, t / 0.9), down = Math.min(1, Math.max(0, (t - 1.9) / 1.3)), k = up * (2 - up) * (1 - 0.72 * down * down); a += 2 * Math.PI * (120 + 430 * k) / rate; out[i] = (Math.sin(a) + 0.5 * Math.sin(2 * a) + 0.3 * Math.sin(3 * a + 1) + 0.16 * Math.sin(5 * a)) * 0.48 * k * Math.min(1, t / 0.05) * Math.min(1, (long - t) / 0.4) * (0.93 + 0.07 * Math.sin(t * 46)); }
  return out;
}
