// The cup after a title: your captain holds it out, you take it with both hands and lift it over your head. Pure. chalice.js draws it, match.js brings the captain, main.js puts them together.
export const SIZE = { high: 0.62, grip: 0.23, at: 0.36 }; // metres: how high it is, how far each handle is from the middle, and how high up they are
export const LIFT = { reach: 0.34, patient: 5, over: 0.12, off: 0.95, long: 14, most: 45, alone: 9 }; // how close a hand must come to a handle; after so many seconds one hand is enough; how far over your eyes it has to be; how far apart your hands may go; seconds after the first lift, at most, and on a flat screen
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }), near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// xr: with hands. Without, it goes up by itself.
export function makeLift(xr = true) {
  let ready = 0; const C = { at: { x: 0, y: 1.3, z: -3 }, yaw: 0, roll: 0, state: 'come', t: 0, up: false, ups: 0, since: 0 };
  const handles = () => [-1, 1].map(s => ({ x: C.at.x + s * SIZE.grip * Math.cos(C.yaw), y: C.at.y + SIZE.at, z: C.at.z - s * SIZE.grip * Math.sin(C.yaw) }));
  // from: where the captain holds its foot; here: he stands in front of you; hands: [your left, your right], eye: your eyes. Returns what happened.
  C.step = (dt, { from = null, here = false, hands = null, eye }) => {
    const out = [], soon = 1 - Math.exp(-dt * 14); C.t += dt; if (C.state === 'done') return out;
    if (C.state === 'come') {
      if (from) C.at = { ...from }; if (!here) return out; ready += dt; if (!xr) { if (ready > 0.9) { C.state = 'yours'; C.t = 0; C.off = { ...C.at }; out.push('take'); } return out; }
      const H = handles(), on = hands ? hands.map(h => Math.min(...H.map(p => near(h, p))) < LIFT.reach * (ready > LIFT.patient ? 1.5 : 1)) : [false, false]; if (on[0] && on[1] || ready > LIFT.patient && (on[0] || on[1])) { C.state = 'yours'; C.t = 0; out.push('take'); } return out;
    }
    let to, yaw = 0, roll = 0; if (!xr) { const k = smooth((C.t - 0.6) / 2.2); to = mix(C.off, { x: eye.x, y: eye.y + 0.1 + 0.05 * Math.sin(C.t * 3), z: eye.z - 1.25 }, k); }
    else { const [a, b] = hands, one = Math.hypot(a.x - b.x, a.z - b.z) > LIFT.off, m = one ? (a.y > b.y ? a : b) : mix(a, b, 0.5); to = { x: m.x, y: m.y - SIZE.at, z: m.z }; if (!one && Math.hypot(b.x - a.x, b.z - a.z) > 0.15) { yaw = Math.max(-0.9, Math.min(0.9, Math.atan2(a.z - b.z, b.x - a.x))); roll = Math.max(-0.9, Math.min(0.9, Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)))); } }
    const k = xr ? 1 - Math.exp(-dt * 22) : soon; C.at = mix(C.at, to, k); C.yaw = lerp(C.yaw, yaw, k); C.roll = lerp(C.roll, roll, k); const high = C.at.y + SIZE.at > eye.y + LIFT.over; if (high !== C.up && (high || C.at.y + SIZE.at < eye.y - 0.1)) { C.up = high; if (high) { C.ups++; out.push(C.ups === 1 ? 'up' : 'again'); } }
    if (C.ups) C.since += dt; if (C.since > (xr ? LIFT.long : LIFT.alone) || C.t > LIFT.most) { C.state = 'done'; out.push('done'); } return out;
  };
  C.end = () => { C.state = 'done'; }; return C;
}
// Is there a cup to win tonight, or a series that ends? stage, won, need: next() of season.js. champion: your team wins it all with this game.
export const gloryOf = ({ N = null, champion = false, gold = false, moment = '' }) => ({ cup: champion || gold || /^(seven|shoot)$/.test(moment), hands: !!(N?.need && N.won[0] + 1 >= N.need) || gold || /^(seven|shoot)$/.test(moment) });
