// A really nice glove save: the smack of leather, then three quick notes up on an arena organ. Pure, like horn.js.
export const NOTES = [[0.09, 523.25], [0.19, 659.26], [0.29, 783.99]], LENGTH = 1; // seconds, Hz: C, E, G
export function flourish(rate) {
  const n = Math.round(rate * LENGTH), out = new Float32Array(n); let seed = 11, low = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (let i = 0; i < n; i++) {
    const t = i / rate; low += (rnd() - low) * 0.45; let v = 0;
    if (t < 0.12) v = 1.5 * low * Math.exp(-t / 0.012) + 0.9 * Math.sin(2 * Math.PI * (150 - 400 * t) * t) * Math.exp(-t / 0.03); // leather, and the hand behind it
    NOTES.forEach(([at, f], k) => {
      const s = t - at, last = k === NOTES.length - 1, end = last ? 0.3 : 0.1; if (s < 0) return;
      const loud = Math.min(1, s / 0.006) * (s > end ? Math.exp(-(s - end) / (last ? 0.09 : 0.03)) : 1), shake = 1 + 0.003 * Math.sin(2 * Math.PI * 6.5 * t); let tone = 0;
      for (const [m, l] of [[0.5, 0.5], [1, 1], [2, 0.6], [3, 0.35], [4, 0.25], [8, 0.08]]) tone += l * Math.sin(2 * Math.PI * f * m * shake * s); // drawbars
      v += 0.17 * loud * tone;
    });
    out[i] = v * Math.min(1, (n - i) / (rate * 0.1));
  }
  let top = 0; for (const v of out) top = Math.max(top, Math.abs(v)); return out.map(v => v / top);
}
// Nice: caught far from the body or up high, and hard. shot: what was shot, p: where it was caught, head: the eyes.
export const isNice = (kmh, p, head, fastest) => kmh >= 0.75 * fastest && (Math.abs(p.x - head.x) > 0.5 || p.y > 0.95 && Math.abs(p.x - head.x) > 0.3);
