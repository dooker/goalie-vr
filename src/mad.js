// Goalie against goalie: theirs skates the whole length of the ice to you and drops his gloves. Drop yours too (both triggers), and it goes on with your own hands. Pure.
// match.js lets him come and takes care of the penalties, main.js tells where your head and hands are, show.js draws him. Nobody bleeds, and nothing ever moves your view.
// run: metres a second on his way; ask: seconds he waits for your gloves; long: seconds of fighting at most; off: how far from your head he stands; wind, hit, back: how long he draws back, strikes and needs to come back;
// fast: how fast your hand has to be (m/s); head, chest: how close; slip: how far you must move your head; near: how close to your face your own hand keeps his away; stop: his fist never comes closer to your eyes; to: points that end it.
export const MAD = { run: 8.5, ask: 7, long: 16, off: 0.92, wind: 0.62, hit: 0.15, back: 0.42, fast: 1.5, head: 0.25, chest: 0.3, slip: 0.19, near: 0.28, stop: 0.3, to: 12, rest: 0.28, over: 2.6 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, far3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
// from: where he is, { x, z }; home: where he goes back to. Everything in the coordinates of the rink; you look towards -z.
export function makeMad({ from, home, no = '1', rnd = Math.random }) {
  const G = { state: 'come', t: 0, x: from.x, z: from.z, y: 1.6, bare: false, down: 0, no, guard: 1, blow: null, next: 1.3, hurt: 0, open: 0, points: [0, 0], counts: { hits: 0, blocked: 0, taken: 0, kept: 0, missed: 0 }, won: null, hands: { glove: { x: from.x, y: 1, z: from.z }, blocker: { x: from.x, y: 1, z: from.z } }, last: [-9, -9], lost: false };
  let out = []; const tell = (k, o = {}) => out.push({ k, ...o }), to = s => { G.state = s; G.t = 0; };
  // His left hand ('glove') is on your right: he looks at you. a: how far that hand is drawn back or out.
  const at = (n, k) => { const s = n === 'glove' ? 1 : -1, g = G.guard, up = G.bare ? 1 : 0, rest = { x: G.x + s * lerp(0.45, 0.17, up * g), y: lerp(0.9, G.y - lerp(0.3, 0.1, g), up), z: G.z + lerp(0.38, 0.34, up) }; if (!k) return rest; const B = G.blow; if (!B || B.hand !== n) return rest; const back = { x: G.x + s * 0.55, y: G.y - 0.1, z: G.z - 0.12 } /* wide, so that you see it coming */; return B.t < MAD.wind ? mix(rest, back, ease(B.t / (MAD.wind * 0.7))) : B.t < MAD.wind + MAD.hit ? mix(back, B.to, ease((B.t - MAD.wind) / MAD.hit)) : mix(B.to, rest, ease((B.t - MAD.wind - MAD.hit) / MAD.back)); }, mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }), ease = k => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c); };
  G.open2 = () => G.guard < 0.5 || !!G.blow; // now a blow to his head counts
  const gain = (who, n) => { G.points[who] += n; if (G.points[who] >= MAD.to && !G.won) end(); };
  function end() { const [a, b] = G.points; G.won = a === b ? 'nobody' : a > b ? 'you' : 'him'; G.blow = null; to('over'); tell('madend', { won: G.won, points: [...G.points], counts: { ...G.counts } }); }
  // You strike: part 0 your left, 1 your right, or whichever a press on a screen stands for.
  function struck(i, where, v) { if (G.t - G.last[i] < MAD.rest) return false; G.last[i] = G.t; const p = { x: G.x, y: where === 'head' ? G.y : G.y - 0.5, z: G.z + 0.1 }; if (where === 'head' && !G.open2()) { G.counts.blocked++; tell('madhit', { how: 'guard', i, at: p, v }); return true; } G.counts.hits++; G.hurt = 1; if (where === 'chest') G.open = 0.75; if (G.blow && G.blow.t < MAD.wind) { G.blow = null; G.next = 0.5 + rnd() * 0.6; } /* you were faster */ tell('madhit', { how: where, i, at: p, v }); gain(0, where === 'head' ? 2 : 1); return true; }
  // For a flat screen: a press is a blow. Your hands are up while you have not struck for a moment.
  G.press = () => { if (G.state !== 'fight' || G.t - Math.max(...G.last) < 0.4) return false; G.flat = true; const i = G.turn = G.turn ? 0 : 1; return struck(i, rnd() < 0.7 || G.open2() ? 'head' : 'chest', 3); };
  // you: { head: {x,y,z}, hands: [{x,y,z,vx,vy,vz}] or [], drop: both triggers are pulled }. Returns what happened.
  G.step = (dt, you) => {
    out = []; G.t += dt; const H = you.head, goal = { x: clamp(H.x, -1.6, 1.6), z: Math.min(H.z - MAD.off, 0.2) }, d = Math.hypot(goal.x - G.x, goal.z - G.z), e = 1 - Math.exp(-dt * 8);
    if (/come|ask|fight|over/.test(G.state)) { const n = Math.hypot(G.x - H.x, G.z - H.z), v = G.state === 'come' ? Math.min(MAD.run, 0.8 + G.t * 5, 0.5 + d * 2.2) : Math.min(0.9, d * 3), k = d > 1e-4 ? Math.min(1, v * dt / d) : 0; G.x += (goal.x - G.x) * k; G.z += (goal.z - G.z) * k; if (G.state !== 'come' && n < 0.62 && G.z < H.z) G.z -= (0.62 - n) * Math.min(1, dt * 6); }
    G.y += (clamp(H.y, 1.3, 1.72) - 0.55 * G.down - G.y) * (1 - Math.exp(-dt * 4)); G.hurt = Math.max(0, G.hurt - dt * 3.2); G.open = Math.max(0, G.open - dt);
    if (G.state === 'come') { if (d < 0.25 || G.t > 14) { to('ask'); tell('madask', { no }); } }
    else if (G.state === 'ask') { if (G.t > 0.7 && !G.bare) { G.bare = true; tell('maddrop', { who: 'him', at: { x: G.x, z: G.z } }); } if (G.t > 0.4 && you.drop) { G.bare = true; G.mine = true; to('fight'); tell('maddrop', { who: 'you', at: { x: H.x, z: H.z } }); tell('madgo', { no }); } else if (G.t > MAD.ask) { G.lost = true; to('home'); tell('madno', { no }); } }
    else if (G.state === 'fight') {
      const B = G.blow; if (!B) { G.next -= dt; if (G.next <= 0 && G.t > 0.9) { G.blow = { hand: rnd() < 0.5 ? 'glove' : 'blocker', t: 0, from: { ...H }, to: null, done: false }; tell('madwind', { hand: G.blow.hand }); } }
      else {
        const was = B.t; B.t += dt; if (B.t >= MAD.wind * 0.8 && !B.aim) B.aim = { ...H }; /* from here on he does not follow you any more */ if (!B.to && B.aim) { const a = B.aim, l = far3(a, G) || 1, k = Math.max(0, l - MAD.stop) / l; B.to = { x: G.x + (a.x - G.x) * k, y: G.y + (a.y - 0.06 - G.y) * k, z: G.z + (a.z - G.z) * k }; }
        if (!B.done && B.t >= MAD.wind + MAD.hit * 0.9) { B.done = true; const moved = Math.hypot(H.x - B.aim.x, (H.y - B.aim.y) * 0.9, Math.max(0, H.z - B.aim.z)), face = { x: H.x, y: H.y - 0.05, z: H.z - 0.2 }, kept = you.hands.length ? you.hands.some(h => far3(h, face) < MAD.near) : G.t - Math.max(...G.last) > 0.75, how = moved > MAD.slip ? 'miss' : kept ? 'kept' : 'hit', p = { ...B.to }; G.counts[how === 'miss' ? 'missed' : how === 'kept' ? 'kept' : 'taken']++; tell('madblow', { how, hand: B.hand, at: p }); if (how === 'hit') gain(1, 2); else if (how === 'miss') G.open = Math.max(G.open, 0.5); }
        if (G.blow && B.t > MAD.wind + MAD.hit + MAD.back) { G.blow = null; G.next = 0.45 + rnd() * 1.1; }
      }
      if (G.state === 'fight') { you.hands.forEach((h, i) => { const v = Math.hypot(h.vx, h.vy, h.vz); if (!(v > MAD.fast) || v > 25) return; const head = { x: G.x, y: G.y, z: G.z + 0.05 }, chest = { x: G.x, y: G.y - 0.5, z: G.z + 0.05 }, a = far3(h, head), b = far3(h, chest), p = a < MAD.head ? head : b < MAD.chest ? chest : null; if (p && ((p.x - h.x) * h.vx + (p.y - h.y) * h.vy + (p.z - h.z) * h.vz) / (v * (far3(h, p) || 1e-3)) > -0.2 && h.vz < 0.6) struck(i, p === head ? 'head' : 'chest', v); }); if (G.state === 'fight' && G.t > MAD.long) end(); }
    } else if (G.state === 'over') { G.down += ((G.won === 'you' ? 1 : 0) - G.down) * e * 0.5; if (G.t > MAD.over) { to('home'); tell('madhome', { won: G.won }); } }
    else if (G.state === 'home') { G.down += (0 - G.down) * e; const x = home.x - G.x, z = home.z - G.z, l = Math.hypot(x, z), v = Math.min(MAD.run, G.t * 4, 0.6 + l * 1.5) * dt; if (l < 1.2) to('done'); else { G.x += x / l * v; G.z += z / l * v; } }
    G.guard += ((G.state === 'fight' && !(G.open > 0) ? 1 : 0.25) - G.guard) * (1 - Math.exp(-dt * 10)); for (const n of ['glove', 'blocker']) { const p = at(n, true), h = G.hands[n], q = 1 - Math.exp(-dt * (G.blow?.hand === n ? 40 : 12)); for (const c of ['x', 'y', 'z']) h[c] += (p[c] - h[c]) * q; } return out;
  };
  G.busy = () => G.state !== 'done' && !(G.state === 'home' && Math.hypot(home.x - G.x, home.z - G.z) < 20); // the faceoff waits for him
  return G;
}
