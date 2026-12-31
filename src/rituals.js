// What a goalie does while nobody plays: tap both posts, rough up the crease, drink. Pure. main.js hands in where your gear is and plays the sounds; bottle.js draws the bottle and the scratches.
// What you did before a win is your lucky ritual: the scoreboard reminds you of it before the next game.
import { GOAL_Z, NET_W, NET_H, touches } from './logic.js';
export const RITUALS = 'goalie-trainer-rituals', KINDS = ['posts', 'crease', 'water'], NAME = { posts: 'your posts', crease: 'the crease', water: 'your bottle' };
export const BOTTLE = { x: 0.32, y: NET_H + 0.035, z: GOAL_Z + 0.2, high: 0.24 }, NEED = { posts: 15, crease: 4.5, water: 0.9 }; // where the bottle stands (on the side of the catcher); seconds between the two posts, metres of scraping, seconds of drinking
const WORDS = { posts: 'tapped your posts', crease: 'roughed up the crease', water: 'had a drink' }, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const list = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1));
export const remind = B => (B.lucky.length ? `Before your last win you ${list(B.lucky.map(k => WORDS[k]))}` : '');
export const cleanRituals = o => ({ lucky: Array.isArray(o?.lucky) ? [...new Set(o.lucky.filter(k => KINDS.includes(k)))] : [], run: Number.isInteger(o?.run) && o.run > 0 ? o.run : 0 });
const same = (a, b) => a.length === b.length && a.every(k => b.includes(k));
// A game is over: what you did in it is lucky when you won, and no longer when you lost. A game without any changes nothing.
export function afterGame(B, done, won) { if (!done.length) return B; return won ? { lucky: [...done], run: same(B.lucky, done) ? B.run + 1 : 1 } : same(B.lucky, done) ? { lucky: [], run: 0 } : B; }

export function makeRituals({ lucky = [], left = true } = {}) {
  const home = { x: (left ? -1 : 1) * BOTTLE.x, y: BOTTLE.y, z: BOTTLE.z }, on = { L: false, R: false }, last = { L: -99, R: -99 }; let was = null, wasShut = true, rub = 0, mark = 0, next = 0, squirt = 0, said = false;
  const R = { done: [], t: 0, home, bottle: { ...home, vx: 0, vy: 0, vz: 0, tilt: 0, at: 'net', t: 0 }, drunk: 0, show: null }, B = R.bottle;
  const finish = (k, out) => { if (R.done.includes(k)) return; R.done.push(k); out.push({ k: 'done', kind: k, left: KINDS.filter(o => !R.done.includes(o)) }); if (!said && lucky.length && lucky.every(o => R.done.includes(o))) { said = true; out.push({ k: 'lucky' }); } };
  // The puck went in high: the bottle jumps off the net.
  R.pop = () => { if (B.at === 'net') Object.assign(B, { at: 'air', t: 0, vx: (B.x > 0 ? 1 : -1) * 0.6, vy: 3.4, vz: 1.5 }); };
  // On a screen your hands cannot get there: this does the next one for you.
  R.next = () => { if (R.show) return false; const kind = KINDS.find(k => !R.done.includes(k)) ?? KINDS[Math.floor(R.t) % 3]; R.show = { kind, t: 0, i: 0 }; return true; };
  function show(dt, out) {
    const S = R.show, a = S.t; S.t += dt; const at = s => a < s && S.t >= s, side = S.i;
    if (S.kind === 'posts') { [0.1, 0.55].forEach((s, i) => { if (at(s)) out.push({ k: 'post', side: i ? 1 : -1, at: { x: (i ? 1 : -1) * NET_W / 2, y: 0.8, z: GOAL_Z } }); }); if (S.t > 0.9) { finish('posts', out); R.show = null; } }
    else if (S.kind === 'crease') { while (S.i < S.t / 0.03 && S.i < 48) { const k = S.i++, x = ((k % 16) / 16 - 0.5) * 1.5 * (Math.floor(k / 16) % 2 ? -1 : 1); out.push({ k: 'mark', x, z: -0.25 - 0.3 * Math.floor(k / 16), yaw: Math.PI / 2 + 0.3 * Math.sin(side) }); } for (const s of [0.05, 0.5, 0.95]) if (at(s)) out.push({ k: 'scrape', at: { x: 0, y: 0, z: -0.4 } }); if (S.t > 1.6) { finish('crease', out); R.show = null; } }
    else { if (at(0.05)) out.push({ k: 'take' }); for (const s of [0.5, 0.8, 1.1]) if (at(s)) out.push({ k: 'squirt', at: null }); if (at(1.6)) { finish('water', out); out.push({ k: 'put' }); R.show = null; } }
  }
  // free: nobody plays. G: { shapes: your gear, blade: the middle of the blade, palm: the pocket of the catcher, shut: the catcher is closed, mouth }. Returns what happened.
  R.step = (dt, free, G = {}) => {
    const out = []; R.t += dt; if (R.show) show(dt, out); const { shapes = [], blade = null, palm = null, shut = false, mouth = null } = G;
    if (free) {
      const gear = shapes.filter(s => /glove|blocker|stick/.test(s.name)); for (const [n, s] of [['L', -1], ['R', 1]]) { const p = [0.1, 0.35, 0.6, 0.85, 1.1].map(y => ({ x: s * NET_W / 2, y, z: GOAL_Z })).find(p => gear.some(o => touches(p, o))); if (p && !on[n] && R.t - last[n] > 0.25) { last[n] = R.t; out.push({ k: 'post', side: s, at: p }); if (Math.abs(last.L - last.R) < NEED.posts) finish('posts', out); } on[n] = !!p; }
      if (blade && was && dt > 0) { const d = Math.hypot(blade.x - was.x, blade.z - was.z), v = d / dt; if (blade.y < 0.14 && v > 0.9 && v < 12 && Math.abs(blade.x) < 1.9 && blade.z > -1.6 && blade.z < GOAL_Z) { rub += d; mark += d; if (mark > 0.09) { mark = 0; out.push({ k: 'mark', x: blade.x, z: blade.z, yaw: Math.atan2(blade.x - was.x, blade.z - was.z) }); } if (R.t > next) { next = R.t + 0.3; out.push({ k: 'scrape', at: { ...blade } }); } if (rub > NEED.crease) finish('crease', out); } }
      if (palm && shut && !wasShut && /net|home/.test(B.at) && far(palm, { x: B.x, y: B.y + BOTTLE.high / 2, z: B.z }) < 0.28) { B.at = 'hand'; B.t = 0; out.push({ k: 'take' }); }
    }
    rub = Math.max(0, rub - dt * 0.5); was = blade ? { ...blade } : null; wasShut = shut;
    if (B.at === 'hand') {
      if (!palm || !shut || !free) { B.at = 'home'; out.push({ k: 'put' }); }
      else { const near = mouth && far(palm, mouth) < 0.42, k = 1 - Math.exp(-dt * 25); B.x += (palm.x - B.x) * k; B.y += (palm.y - 0.1 - B.y) * k; B.z += (palm.z - B.z) * k; B.tilt += ((near ? 1 : 0) - B.tilt) * (1 - Math.exp(-dt * 12)); if (near) { R.drunk += dt; if (R.t > squirt) { squirt = R.t + 0.3; out.push({ k: 'squirt', at: { ...mouth } }); } if (R.drunk > NEED.water) finish('water', out); } }
    } else if (B.at === 'home') { const d = far(B, home), k = Math.min(1, 3.5 * dt / (d || 1)); for (const c of ['x', 'y', 'z']) B[c] += (home[c] - B[c]) * k; B.tilt -= B.tilt * Math.min(1, dt * 8); if (d < 0.01) Object.assign(B, home, { at: 'net', tilt: 0 }); }
    else if (B.at === 'air') { B.t += dt; B.vy -= 9.8 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; B.tilt = Math.min(1.57, B.tilt + dt * 5); if (B.y < 0.04) { B.y = 0.04; if (B.vy < -1.5) { B.vy *= -0.3; B.vx *= 0.5; B.vz *= 0.5; } else B.at = 'ice'; } }
    else if (B.at === 'ice') { B.t += dt; if (free && B.t > 6) B.at = 'home'; } // the linesman puts it back
    return out;
  };
  return R;
}
