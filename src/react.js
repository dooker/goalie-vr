// The reaction trainer: lights go on round you, and you touch them with the catcher or the blocker. Pure. main.js moves the hands, lights.js draws.
export const REACT = 'goalie-trainer-react', LIGHTS = 20, SLOW = 2, SIZE = 0.17; // storage key; lights in a round; seconds until one goes out; how close is a touch (metres, from the middle)
// x: metres to the right, y: a share of your standing height. A Quest 2 shows about 45 degrees to each side: further out you would not see them go on.
export const AWAY = 0.52, SPOTS = [{ x: -0.26, y: 0.95 }, { x: 0.26, y: 0.95 }, { x: -0.5, y: 0.76 }, { x: 0.5, y: 0.76 }, { x: -0.53, y: 0.57 }, { x: 0.53, y: 0.57 }, { x: -0.32, y: 0.44 }, { x: 0.32, y: 0.44 }];
export const placesFor = (head, standY, flat) => SPOTS.map(s => ({ x: (flat ? 0 : head.x) + s.x, y: s.y * standY, z: flat ? -0.8 : head.z - AWAY }));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
// step(dt, hands): hands is [{ name: 'glove' | 'blocker', x, y, z }]. Returns what happened: { k: 'on' | 'hit' | 'miss' | 'done', ... }.
export function makeReact({ places, n = LIGHTS, wait = 2.5, rnd = Math.random }) {
  const R = { places, n, i: 0, now: null, t: 0, wait, list: [], last: -1, over: false }; let before = null;
  R.step = (dt, hands) => {
    const out = []; if (R.over) return out; const was = before; before = hands.map(h => ({ ...h }));
    if (R.now == null) { if ((R.wait -= dt) > 0) return out; // never the same one twice, and never one a hand is waiting at
      const free = places.map((_, i) => i).filter(i => i !== R.last && hands.every(h => dist(h, places[i]) > SIZE + 0.13)), l = free.length ? free : places.map((_, i) => i).filter(i => i !== R.last); R.now = R.last = l[Math.min(l.length - 1, Math.floor(rnd() * l.length))]; R.t = 0; out.push({ k: 'on', i: R.now }); return out; }
    const p = places[R.now]; let hit = null; hands.forEach((h, i) => { const d = dist(h, p); if (d > SIZE) return; const a = was?.[i] ? dist(was[i], p) : d, k = a > SIZE ? (a - SIZE) / (a - d || 1) : 0, t = R.t + dt * Math.min(1, k); if (!hit || t < hit.t) hit = { t, hand: h.name }; }); R.t += dt;
    if (!hit && R.t < SLOW) return out; const e = { spot: R.now, ms: hit ? Math.round(hit.t * 1000) : null, hand: hit?.hand ?? null }; R.list.push(e); out.push({ k: hit ? 'hit' : 'miss', i: R.now, ...e }); R.now = null; R.i++; R.wait = 0.5 + 1.1 * rnd(); if (R.i >= n) { R.over = true; out.push({ k: 'done' }); } return out;
  };
  return R;
}
const mean = l => (l.length ? Math.round(l.reduce((s, v) => s + v, 0) / l.length) : null);
export function sumOf(list) {
  const hits = list.filter(e => e.ms != null), of = f => mean(hits.filter(f).map(e => e.ms)), y = e => SPOTS[e.spot].y; return { hits: hits.length, missed: list.length - hits.length, mean: mean(hits.map(e => e.ms)), best: hits.length ? Math.min(...hits.map(e => e.ms)) : null, glove: of(e => e.hand === 'glove'), blocker: of(e => e.hand === 'blocker'), high: of(e => y(e) > 0.8), middle: of(e => y(e) <= 0.8 && y(e) > 0.5), low: of(e => y(e) <= 0.5), spots: SPOTS.map((_, i) => of(e => e.spot === i)) };
}
// A round that is kept: [minutes since 1970, mean, best, touched, missed, glove, blocker, 1 in the headset]. Only ever add at the end.
export const roundOf = (list, vr, now = Date.now()) => { const s = sumOf(list); return [Math.round(now / 60000), s.mean, s.best, s.hits, s.missed, s.glove, s.blocker, vr ? 1 : 0]; };
export const cleanReact = list => (Array.isArray(list) ? list.filter(r => Array.isArray(r) && [r[0], r[1], r[2], r[3]].every(Number.isFinite) && r[1] > 0).slice(-500) : []);
