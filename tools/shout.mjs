// Turns a calm recording into a shout: higher, with a wider melody, longer vowels and a rasp, while it stays the same person. For tools/bake-voice.mjs.
// The way: cut the sound into its single pulses of the vocal cords (each with what the mouth makes of it) and lay them out again closer together, some of them twice (PSOLA).
// How high the voice is, every 5 ms; 0 where it only hisses or is silent.
export function heights(a, rate, low = 75, high = 420) {
  const hop = Math.round(rate * 0.005), win = Math.round(rate * 0.028), from = Math.floor(rate / high), to = Math.ceil(rate / low), out = [];
  for (let at = 0; at + win + to < a.length; at += hop) {
    let e0 = 0; for (let i = 0; i < win; i += 2) e0 += a[at + i] ** 2; if (e0 / (win / 2) < 2e-5) { out.push(0); continue; } const r = new Float32Array(to + 1); let best = 0;
    for (let l = from; l <= to; l++) { let s = 0, e = 0; for (let i = 0; i < win; i += 2) { const v = a[at + i + l]; s += a[at + i] * v; e += v * v; } r[l] = s / Math.sqrt(e0 * e + 1e-12); if (r[l] > best) best = r[l]; }
    if (best < 0.55) { out.push(0); continue; } let l = from; while (l < to && !(r[l] > 0.88 * best && r[l] >= r[l - 1] && r[l] >= r[l + 1])) l++; out.push(rate / l); // the first good one: not an octave too low
  }
  const mid = out.map((v, i) => { const w = out.slice(Math.max(0, i - 3), i + 4).filter(Boolean).sort((x, y) => x - y); return v && w.length > 2 ? w[w.length >> 1] : 0; }); return { f: mid, hop };
}
export const middle = f => { const v = f.filter(Boolean).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : 0; };
// up: times higher; range: how much wider the melody is; long: how much longer the longest vowels; slow: everything; rasp: 0 to 0.4
export function shout(a, rate, { up = 1, range = 1, long = 1, slow = 1, rasp = 0, top = 460 } = {}) {
  const { f, hop } = heights(a, rate), base = middle(f); if (!base) return a; const at = i => f[Math.min(f.length - 1, Math.floor(i / hop))] || 0;
  const marks = []; for (let i = Math.round(rate / base); i < a.length - 1;) { const h = at(i), p = Math.round(rate / (h || 200)); let m = i; if (h) { const w = Math.round(p * 0.22), last = marks.at(-1); if (last?.h) { let best = -1e9; for (let k = i - w; k <= i + w; k++) { let s = 0; for (let j = -(p >> 1); j < p >> 1; j += 3) s += (a[k + j] ?? 0) * (a[last.i + j] ?? 0); if (s > best) { best = s; m = k; } } } else { let best = -1; for (let k = i; k < i + p; k++) if (Math.abs(a[k] ?? 0) > best) { best = Math.abs(a[k] ?? 0); m = k; } } } marks.push({ i: m, p, h }); i = m + p; }
  // the vowels: stretches with a voice, the longer the more they are drawn out
  const runs = []; f.forEach((v, i) => { if (v) { const r = runs.at(-1); if (r && r.to === i - 1) r.to = i; else runs.push({ from: i, to: i }); } }); const longest = Math.max(...runs.map(r => r.to - r.from)), loud = i => { let s = 0; for (let k = -hop; k < hop; k += 4) s += (a[i * hop + k] ?? 0) ** 2; return Math.sqrt(s); };
  const peak = Math.max(...f.map((v, i) => (v ? loud(i) : 0))), stretch = new Float32Array(f.length).fill(slow); for (const r of runs) { const share = (r.to - r.from) / longest; for (let i = r.from + 2; i <= r.to - 2; i++) stretch[i] = slow * (1 + (long - 1) * share ** 1.5 * Math.min(1, (loud(i) / peak * 1.4) ** 2)); }
  for (let k = 0; k < 6; k++) for (let i = 1; i < stretch.length - 1; i++) stretch[i] = (stretch[i - 1] + 2 * stretch[i] + stretch[i + 1]) / 4;
  let total = 0; const when = new Float64Array(f.length + 1); stretch.forEach((s, i) => { when[i] = total; total += s * hop; }); when[f.length] = total; const out = new Float32Array(Math.ceil(total + rate * 0.1)), sum = new Float32Array(out.length); let m = 0, j = 0, odd = 0;
  for (let t = marks[0]?.p ?? 200; t < total;) {
    while (j < f.length - 1 && when[j + 1] <= t) j++; const src = (j + (t - when[j]) / Math.max(1e-6, when[j + 1] - when[j])) * hop; while (m < marks.length - 1 && Math.abs(marks[m + 1].i - src) <= Math.abs(marks[m].i - src)) m++; const { i, p, h } = marks[m];
    const goal = h ? Math.min(top, base * up * (h / base) ** range) : 0, step = h ? rate / goal : p, w = h ? Math.min(p, Math.round(step * 1.5)) : p, k = h && rasp ? ((odd ^= 1) ? 1 - rasp : 1) * (1 - rasp * 0.3 * Math.random()) : 1, T = Math.round(t);
    for (let q = -w; q <= w; q++) { const g = 0.5 + 0.5 * Math.cos(Math.PI * q / w), v = a[i + q]; if (v === undefined || T + q < 0 || T + q >= out.length) continue; out[T + q] += v * g * k; sum[T + q] += g; } t += step;
  }
  for (let i = 0; i < out.length; i++) if (sum[i] > 0.6) out[i] /= Math.sqrt(sum[i]) * 0.5 + sum[i] * 0.5; let end = out.length; while (end > 1 && Math.abs(out[end - 1]) < 1e-4) end--; return out.slice(0, end);
}
// More of what makes a loud voice loud at the same strength: it bites. drive: 0 to 3
export const bite = (a, drive) => { if (!drive) return a; let last = 0; return a.map(v => { const w = Math.tanh((v + 0.35 * (v - last)) * (1 + drive) * 2) / Math.tanh(2 + 2 * drive); last = v; return w; }); };
