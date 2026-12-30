// Chance that can be repeated: the same seed always throws the same. Pure.
export const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
// How often something happens that happens `mean` times on average.
export function some(mean, rnd) { let n = 0, p = Math.exp(-mean), s = p, u = rnd(); while (u > s && n < 80) { n++; p *= mean / n; s += p; } return n; }
