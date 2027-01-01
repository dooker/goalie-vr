// Signature saves: the ones people talk about. The game sees from your hands and your head how you did it, names it, and keeps a card for each in an album. Pure.
// main.js hands in the last second of the tape (tape.js); funpages.js draws the album.
import { SLOTS as AT } from './tape.js';
import { turn } from './logic.js';
export const ALBUM = 'goalie-trainer-album', WAIT = 0.42; // WAIT: seconds after the save before it gets a name: a big swing goes on after the catch, and a late catch is a catch
// The rarest first: a save that is two of them is called by the first. vr: only the headset can see it.
export const SAVES = [
  { id: 'windmill', name: 'Windmill', how: 'Catch it with one big swing of the arm, all the way round', vr: true },
  { id: 'nolook', name: 'No-look save', how: 'Turn your head away and still stop it', vr: true },
  { id: 'robbery', name: 'Robbery', how: 'Two stops within two seconds' },
  { id: 'cross', name: 'Across the body', how: 'Catch a puck on your blocker side' },
  { id: 'dive', name: 'Desperation', how: 'Stop one almost a metre from where your head was', vr: true },
  { id: 'paddle', name: 'Paddle down', how: 'Lay the stick flat on the ice and stop it with that' },
  { id: 'slide', name: 'Butterfly slide', how: 'Go down, slide half a metre, and be there', vr: true },
  { id: 'tip', name: 'Off the tip', how: 'Stop a shot that somebody tipped on the way' },
  { id: 'flash', name: 'Flash the leather', how: 'Catch a high one in a third of a second' },
  { id: 'mask', name: 'Off the mask', how: 'Stop one with your head' },
  { id: 'toe', name: 'Toe save', how: 'A pad right at the foot of the post' },
  { id: 'five', name: 'Door closed', how: 'Shut the 5-hole just in time' },
];
export const nameOf = id => SAVES.find(s => s.id === id)?.name ?? '';
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), at = (n, i) => ({ x: n[i], y: n[i + 1], z: n[i + 2] });
// How far something went round, in degrees, seen from the front, and how long the way was. pts: { x, y }
export function swing(pts) {
  let long = 0, round = 0, was = null; for (let i = 1; i < pts.length; i++) { const x = pts[i].x - pts[i - 1].x, y = pts[i].y - pts[i - 1].y, l = Math.hypot(x, y); long += l; if (l < 0.012) continue; const a = Math.atan2(y, x); if (was != null) round += Math.atan2(Math.sin(a - was), Math.cos(a - was)); was = a; }
  return { long, round: Math.abs(round) * 180 / Math.PI };
}
// o: { look: t => the 29 numbers of that moment or null, shot, saved: when it left the blade and when it was stopped, e: the shot as it is in the log, left: catcher on the left hand, tall, tip, since: seconds since the save before, vr }
export function judge({ look, shot, saved, e, left = true, tall = 1.62, tip = false, since = 99, vr = true }) {
  if (!e?.saved || e.post || !e.part || e.part === 'post') return []; const out = new Set(), part = e.part, caught = part === 'glove', N = look?.(saved), F = look?.(shot);
  if (since <= 2) out.add('robbery'); if (tip) out.add('tip'); if (part === 'mask') out.add('mask'); if (part.endsWith('pad') && Math.abs(e.x) >= 0.7 && e.y <= 0.25) out.add('toe'); if (e.aim === '5H' && (part.endsWith('pad') || part === 'stick')) out.add('five');
  if (N && F) {
    const head = at(N, AT.head), first = at(F, AT.head), puck = at(N, AT.puck), side = (puck.x - head.x) * (left ? 1 : -1);
    if (caught && side > 0.15) out.add('cross'); if (caught && saved - shot <= 0.36 && e.y >= 0.65 && Math.abs(puck.x - head.x) > 0.25) out.add('flash'); if (part === 'stick' && N[AT.blocker + 1] < 0.34) out.add('paddle');
    if (vr) {
      if (Math.abs(puck.x - first.x) >= 0.85) out.add('dive'); const before = look(shot - 0.7); if (before && flat(at(before, AT.head), head) >= 0.5 && (N[AT.down] > 0.5 || head.y < tall * 0.8)) out.add('slide');
      const q = { x: N[AT.headQ], y: N[AT.headQ + 1], z: N[AT.headQ + 2], w: N[AT.headQ + 3] }, f = turn({ x: 0, y: 0, z: -1 }, q), c = at(F, AT.puck), to = { x: c.x - head.x, z: c.z - head.z }, l = Math.hypot(f.x, f.z) * Math.hypot(to.x, to.z); if (l > 1e-3 && (f.x * to.x + f.z * to.z) / l < Math.cos(55 * Math.PI / 180)) out.add('nolook');
      if (caught) { const pts = []; for (let t = saved - 0.4; t <= saved + WAIT; t += 1 / 40) { const n = look(t); if (n) pts.push({ x: n[AT.glove] - n[AT.head], y: n[AT.glove + 1] - n[AT.head + 1] }); } const s = swing(pts); if (s.long >= 1.3 && s.round >= 210) out.add('windmill'); }
    }
  }
  return SAVES.filter(s => out.has(s.id)).map(s => s.id);
}
// The album: { id: [how many, the hardest in km/h, when the first one was] }
export const cleanAlbum = o => Object.fromEntries(SAVES.map(s => [s.id, o?.[s.id]]).filter(([, v]) => Array.isArray(v) && v.length >= 3 && v.every(Number.isFinite) && v[0] > 0));
export function put(album, ids, kmh, now = Date.now()) { const o = { ...album }, fresh = []; for (const id of ids) { const w = o[id]; if (!w) fresh.push(id); o[id] = w ? [w[0] + 1, Math.max(w[1], Math.round(kmh)), w[2]] : [1, Math.round(kmh), now]; } return { album: o, fresh }; }
// What to say of it: the new ones first.
export const sayOf = (ids, fresh) => (!ids.length ? null : fresh.length ? { text: `New card: ${nameOf(fresh[0])}!`, fresh: true } : { text: `${nameOf(ids[0])}!`, fresh: false });
