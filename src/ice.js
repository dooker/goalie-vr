// The sounds of the ice, worked out in code: no recordings. Pure, like horn.js. Each is a short wave between -1 and 1.
const TAU = Math.PI * 2;
function make(rate, seconds, f) { // f(t, noise) -> value; faded out at the end, as loud as it can be
  const n = Math.round(rate * seconds), out = new Float32Array(n); let seed = 23, top = 1e-6; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (let i = 0; i < n; i++) { out[i] = f(i / rate, rnd()) * Math.min(1, (n - i) / (rate * 0.02)); top = Math.max(top, Math.abs(out[i])); }
  return out.map(v => v / top);
}
const low = (hz, rate) => { let y = 0; const k = 1 - Math.exp(-TAU * hz / rate); return x => (y += (x - y) * k); }; // lets the deep part through
const ring = (t, parts) => { let v = 0; for (const [hz, loud, stay] of parts) v += loud * Math.sin(TAU * hz * t) * Math.exp(-t / stay); return v; };

export const ICE = {
  // steel pipe: a hard tick, then a bell whose high tones die first
  post(rate) { return make(rate, 0.9, (t, x) => 0.7 * x * Math.exp(-t / 0.0015) + ring(t, [[1180, 1, 0.24], [1192, 0.5, 0.2], [2710, 0.7, 0.13], [4630, 0.45, 0.07], [6900, 0.25, 0.035], [420, 0.4, 0.05]])); },
  // blade on ice and puck at once: a crack with a thump under it
  slap(rate) { const a = low(5200, rate), b = low(700, rate); return make(rate, 0.28, (t, x) => 1.3 * (a(x) - b(x)) * Math.exp(-t / 0.011) + ring(t, [[150, 0.8, 0.045], [610, 0.5, 0.018], [1450, 0.35, 0.01]])); },
  // the puck is dragged along the blade, then snapped off
  wrist(rate) { const a = low(4200, rate), b = low(1200, rate); return make(rate, 0.24, (t, x) => (a(x) - b(x)) * (0.28 * Math.min(1, t / 0.05) * (t < 0.07 ? 1 : 0) + (t >= 0.07 ? Math.exp(-(t - 0.07) / 0.009) : 0)) + (t >= 0.07 ? ring(t - 0.07, [[820, 0.5, 0.014], [240, 0.4, 0.03]]) : 0)); },
  pass(rate) { const a = low(2600, rate); return make(rate, 0.12, (t, x) => 0.6 * a(x) * Math.exp(-t / 0.006) + ring(t, [[540, 0.8, 0.018], [1150, 0.3, 0.01]])); },
  // foam and leather: deep and dead
  pad(rate) { const a = low(900, rate); return make(rate, 0.26, (t, x) => 1.6 * a(x) * Math.exp(-t / 0.014) + ring(t, [[96, 1, 0.055], [185, 0.6, 0.03]])); },
  blocker(rate) { const a = low(2200, rate); return make(rate, 0.2, (t, x) => 0.9 * a(x) * Math.exp(-t / 0.008) + ring(t, [[265, 1, 0.032], [520, 0.5, 0.018], [130, 0.4, 0.04]])); },
  stick(rate) { const a = low(5000, rate); return make(rate, 0.18, (t, x) => 0.5 * a(x) * Math.exp(-t / 0.004) + ring(t, [[930, 1, 0.022], [1760, 0.55, 0.013], [370, 0.4, 0.028]])); },
  // carbon and wood that gives way: two dry cracks right after each other, and a hollow ring
  snap(rate) { const a = low(7000, rate), b = low(900, rate); return make(rate, 0.3, (t, x) => 1.4 * (a(x) - b(x)) * (Math.exp(-t / 0.005) + (t > 0.018 ? 0.9 * Math.exp(-(t - 0.018) / 0.009) : 0)) + ring(t, [[1320, 0.9, 0.03], [2150, 0.6, 0.02], [610, 0.5, 0.04]])); },
  body(rate) { const a = low(480, rate); return make(rate, 0.24, (t, x) => 2.2 * a(x) * Math.exp(-t / 0.022) + ring(t, [[74, 0.9, 0.05]])); },
  mask(rate) { const a = low(5000, rate); return make(rate, 0.35, (t, x) => 0.6 * a(x) * Math.exp(-t / 0.004) + ring(t, [[1540, 0.8, 0.05], [2380, 0.5, 0.035], [690, 0.6, 0.04]])); },
  glove(rate) { const a = low(3400, rate); return make(rate, 0.2, (t, x) => 1.5 * a(x) * Math.exp(-t / 0.01) + ring(t, [[165, 0.8, 0.03], [330, 0.3, 0.018]])); },
  // a stick blade that roughs up the crease, and water out of a squeezed bottle
  scrape(rate) { const a = low(5200, rate), b = low(900, rate); return make(rate, 0.42, (t, x) => (a(x) - b(x)) * Math.min(1, t / 0.08) * Math.max(0, 1 - t / 0.42) * (0.6 + 0.4 * Math.sin(TAU * 31 * t))); },
  squirt(rate) { const a = low(6500, rate), b = low(2600, rate); return make(rate, 0.26, (t, x) => (a(x) - b(x)) * Math.min(1, t / 0.02) * Math.max(0, 1 - t / 0.25) ** 0.6 + 0.12 * Math.sin(TAU * (700 + 900 * t) * t) * Math.exp(-t / 0.05)); },
  // one push of a skate: the edge bites, scrapes and lets go
  skate(rate) { const a = low(7500, rate), b = low(2100, rate); return make(rate, 0.36, (t, x) => (a(x) - b(x)) * Math.min(1, t / 0.05) * Math.max(0, 1 - t / 0.34) ** 1.5 * (0.72 + 0.28 * Math.sin(TAU * (54 - 50 * t) * t))); },
};
// which sound a piece of gear makes
export const hitSound = part => (part.endsWith('pad') ? 'pad' : part === 'arm' ? 'body' : ICE[part] ? part : 'pad');
