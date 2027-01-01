// The building around the rink: boards, glass, stands full of people, light ribbons, roof and lamps.
// Made after photos of real Finnish arenas, but every name on the boards is made up. In few pieces: each function below is one draw call,
// and nothing here is lit, so its light and dark is painted in. Every team has its own hall (halls.js says which): `dress` builds it.
// The people move in the shader, all of them at once: `crowdMoves` only says how much (fans.js).
import * as T from 'three';
import { RINK } from './logic.js';
import { BENCH, BOX, TUNNEL } from './match.js';
import { CLUBS, ink, selfOf, coloursOf, lookOf } from './clubs.js';
import { crest } from './crests.js';
import { hallOf } from './halls.js';
import { hex, css } from './paint.js';
import { outside, inside } from './outdoors.js';
import { drawAd } from './ads.js';
import { tunnels, fittings, paintTunnels } from './tunnels.js';
import { COATS as OVERCOATS } from './oldtime.js';

const { x: X, near: N, far: F, r: R } = RINK, Q = R * Math.PI / 2, WIDE = 2 * (X - R), LONG = N - F - 2 * R;
const LINES = [[X - R, N, -1, 0, 0, 1, WIDE], [-X + R, N - R, 0], [-X, N - R, 0, -1, -1, 0, LONG], [-X + R, F + R, 1], [-X + R, F, 1, 0, 0, -1, WIDE], [X - R, F + R, 2], [X, F + R, 0, 1, 1, 0, LONG], [X - R, N - R, 3]];
export const AROUND = 2 * WIDE + 2 * LONG + 4 * Q;
// s metres along the boards (behind the goal towards the left, then all the way round), `off` metres outside them. n: which way is out.
export function around(s, off = 0) {
  s = ((s % AROUND) + AROUND) % AROUND;
  for (const l of LINES) {
    const long = l.length > 3 ? l[6] : Q; if (s > long) { s -= long; continue; }
    if (l.length > 3) return { x: l[0] + l[2] * s + l[4] * off, z: l[1] + l[3] * s + l[5] * off, nx: l[4], nz: l[5], k: 1 };
    const a = (l[2] + s / Q) * Math.PI / 2, nx = -Math.sin(a), nz = Math.cos(a); return { x: l[0] + nx * (R + off), z: l[1] + nz * (R + off), nx, nz, k: (R + off) / R };
  }
  return around(0, off);
}
const STOPS = []; { let s = 0; for (const l of LINES) { const n = l.length > 3 ? Math.ceil(l[6] / 9) : 10, long = l.length > 3 ? l[6] : Q; for (let i = 0; i < n; i++) STOPS.push(s + long * i / n); s += long; } STOPS.push(AROUND); }
// The benches are on the goalie's right (match.js says where): there is no glass in front of them. From and to, along the boards.
const RIGHT = 2 * WIDE + LONG + 3 * Q, OPEN = [BENCH.them, BENCH.us].map(z => [-0.5, 0.5].map(k => RIGHT + z + k * BENCH.long - (F + R))); const HOLES = [TUNNEL.them, TUNNEL.us].map(z => [-0.5, 0.5].map(k => RIGHT + z + k * TUNNEL.wide - (F + R))); /* where the tunnels go through the stand */ for (const o of [...OPEN, ...HOLES]) STOPS.push(...o); STOPS.sort((a, b) => a - b);

// A band all the way round. bands: [off, y] below, [off, y] above, colour, brightness below and above, and which part of the picture's height; holed: open where the tunnels are. per: metres for one picture.
export function sweep(bands, material, per = 1, skip = []) {
  const pos = [], uv = [], col = [], idx = [], c = new T.Color();
  for (const [lo, hi, color = 0xffffff, dark = 1, light = dark, v0 = 0, v1 = 1, slip = 0, holed = false] of bands) {
    const gaps = holed ? [...skip, ...HOLES] : skip;
    STOPS.forEach((s, i) => { // the last point is the first again
      const at = pos.length / 3; for (const [[off, y], v, k] of [[lo, v0, dark], [hi, v1, light]]) { const p = around(s === AROUND ? 0 : s, off); pos.push(p.x, y, p.z); uv.push(s / per + slip, v); c.set(color).multiplyScalar(k).toArray(col, col.length); }
      if (i && !gaps.some(([a, b]) => s > a + 0.01 && s < b + 0.01)) idx.push(at - 2, at, at + 1, at - 2, at + 1, at - 1);
    });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (material.vertexColors) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, material); m.frustumCulled = false; return m;
}
export function picture(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return Object.assign(t, o);
}
const FONT = 'system-ui, sans-serif', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8';
const say = (g, s, x, y, size, color, weight = 900, more = '') => { g.font = `${more} ${weight} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
// The kinds of hall. rows: of the lower stand; upper: a painted stand above it; top: how high the roof is; deep: how far behind the stand the wall is; air: the colour far away.
const KINDS = {
  big: { rows: 11, upper: true, top: 15.5, air: 0x050b12, step: 0x3a4d5b, lamp: [235, 245, 255] },
  barn: { rows: 6, top: 13.2, wall: 7.6, air: 0x140d07, step: 0x6b4a2c, lamp: [255, 226, 170] },
  small: { rows: 4, top: 11.4, wall: 6.6, air: 0x0d141a, step: 0x66747e, lamp: [240, 248, 255] },
  glass: { rows: 7, top: 15.5, wall: 11.5, air: 0x071018, step: 0x4a5a66, lamp: [225, 238, 255] },
  old: { rows: 5, top: 11.8, wall: 6.6, air: 0x1c140c, step: 0x5c4028, lamp: [255, 208, 138], far: [14, 88] }, // oldtime.js. far: smoke under the roof, so the light does not go as far
  // under the open sky (outdoors.js): people on a bank of snow, or a stadium around a field of it. front: how far from the boards they begin; lit: how much light there is
  lake: { open: true, rows: 3, front: 3.2, top: 15.5, air: 0xc9cdd2, step: 0xe3ebf1, lit: 1.35 },
  stadium: { open: true, rows: 6, front: 9.5, upper: true, top: 15.5, air: 0xb9c3cd, step: 0x8d9aa5, lit: 1.3 },
};
const RISE = 0.42, STEP = 0.85, FLOOR = 0.7, CUT = 5; // the lower stand, and how many of its rows a tunnel goes through
let FRONT = 1.7, K = KINDS.big, UP = 0, LOW = 0, TOP = 15.5, H = null; // the hall that is being built, where its lower stand ends, and whose it is
const mixed = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex();

const aged = () => H?.kind === 'old', wooden = () => aged() || H.kind === 'barn', SERIF = 'Rockwell, "Roboto Slab", Georgia, serif';
// An advertisement of the old days: one colour on white boards, painted by hand, and not yesterday.
function handPainted(g, [name, back, front], x, y, w, h) {
  const c = /^#[c-f]/.test(back) ? front : back; g.save(); g.fillStyle = '#e6dcc4'; g.fillRect(x, y, w, h); g.globalAlpha = 0.82; g.strokeStyle = g.fillStyle = c; g.lineWidth = h * 0.025; g.strokeRect(x + h * 0.14, y + h * 0.15, w - h * 0.28, h * 0.68); g.font = `700 ${h * 0.42}px ${SERIF}`; const k = Math.min(1, (w - h * 0.6) / g.measureText(name).width);
  g.font = `700 ${h * 0.42 * k}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + w / 2, y + h * 0.5); g.restore();
}
let place = null; const moves = { t: { value: 0 }, lift: { value: new T.Vector3(0, 0.06, 0) }, hop: { value: new T.Vector3() }, eager: { value: new T.Vector3(0.04, 1, 0.3) }, scarf: { value: new T.Vector3() }, claps: { value: new T.Vector3() }, jeer: { value: new T.Vector3() }, gone: { value: 0 } };
export function buildArena(scene) { place = new T.Group(); scene.add(place); scene.background = new T.Color(0x050b12); scene.fog = new T.Fog(0x050b12, 30, 125); place.userData.scene = scene; }
// The hall of a team. guest: the colours of those who came with the other team.
export function dress(club, guest, where = null) { // where: a place under the open sky
  ledge = round = null; hands2 = []; for (const o of [...place.children]) { place.remove(o); o.geometry.dispose(); for (const m of new Set([o.material].flat())) { m.map?.dispose(); m.dispose(); } o.dispose?.(); }
  H = hallOf(club, where); K = KINDS[H.kind]; FRONT = K.front ?? 1.7; UP = FRONT + K.rows * STEP; LOW = FLOOR + K.rows * RISE; TOP = K.top; const { scene } = place.userData; scene.background.set(K.air); scene.fog.color.set(K.air); [scene.fog.near, scene.fog.far] = K.far ?? (K.open ? [45, 210] : [30, 125]); inside(); let sky = null; if (K.open) try { sky = outside(H.kind, H, new T.MeshBasicMaterial({ vertexColors: true })); } catch (e) { console.warn('sky:', e.message); }
  const plain = new T.MeshBasicMaterial({ vertexColors: true }); place.add(boards(), kicks(plain), stands(plain), ...(K.upper ? [upper(), ribbons()] : K.open ? [] : [wall()]), ...(K.open ? sky ?? [] : [roof(plain), lamps(), banners()]), ...people(lookOf(guest)), ...(aged() ? [] : fanGear(lookOf(guest))), glass(), fittings(H, plain, { FRONT, FLOOR, STEP, RISE, rows: K.rows, AROUND, around, holes: HOLES })); benches(place); return H;
}
// F: from fans.js; t: seconds, for everything that sways.
export function crowdMoves(F, t) { moves.t.value = t % 1000; for (const k of ['lift', 'hop', 'eager', 'scarf', 'claps', 'jeer']) moves[k].value.fromArray(F[k]); moves.gone.value = F.gone; const busy = Math.max(...F.claps, ...F.jeer) > 0.03; for (const m of hands2) m.visible = busy; if (ledge && !K.open) ledge.material.map.offset.x = t * 0.006 % 1; } // the bands of light run slowly round the hall
const NONE = [0, 0, 0]; export const calmCrowd = () => crowdMoves({ lift: NONE, hop: NONE, eager: NONE, scarf: NONE, claps: NONE, jeer: NONE, gone: 0 }, 0); // nobody plays: they all sit
// The boards show other sponsors after a whistle, never while the puck is in play.
let round = null, ledge = null, hands2 = [], turned = 0; export function turnBoards() { if (round) round.material.map.offset.y = (turned = 1 - turned) / 2; }

function boards() { // sixteen of them round the rink, twice: the team itself, its three big sponsors and the others. The picture has four rows, two for each half of the rink
  const own = [H.club, css(H.main), H.ink, 1], [a, b, c = a, d = b] = H.ads, m = H.more, sets = [[own, a, m[0], b, m[1], c, m[2], a, own, m[3], b, m[4], c, m[5], d, m[6]], [a, m[7], own, m[8], c, b, m[9], d, m[1], own, m[5], a, m[3], c, m[0], b]], half = AROUND / 2, old = aged();
  const map = picture(8192, 512, (g, w, h) => {
    const one = w / 8, tall = h / 4; sets.forEach((list, set) => list.forEach((ad, i) => {
      const x = i % 8 * one, y = (set * 2 + Math.floor(i / 8)) * tall, [name, back, front, mine] = ad; if (old) { if (i % 4 === 1) handPainted(g, ad, x, y, one, tall); else { g.fillStyle = '#e6dcc4'; g.fillRect(x, y, one, tall); } for (const k of [0.25, 0.5, 0.75]) { g.fillStyle = 'rgba(70,50,28,.28)'; g.fillRect(x + one * k, y, 2, tall); } } else if (mine !== 1) drawAd(g, ad, x, y, one, tall); else { g.fillStyle = back; g.fillRect(x, y, one, tall); g.fillStyle = css(H.other); g.fillRect(x, y + tall * 0.86, one, tall * 0.05); say(g, name, x + one / 2 + 50, y + tall * 0.5, 86, front, 900, 'italic'); crest(g, H.logo, x + one / 2 - g.measureText(name).width / 2 - 24, y + tall * 0.46, 104, H, H.club); }
      g.fillStyle = 'rgba(11,34,51,.45)'; g.fillRect(x, y, 3, tall); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, y, 2, tall); g.fillStyle = 'rgba(11,34,51,.12)'; g.fillRect(x + one / 2, y, 1, tall);
    })); // light from above, grey near the ice, and what pucks have left on them
    for (let y = 0; y < h; y += tall) { const shade = g.createLinearGradient(0, y, 0, y + tall); shade.addColorStop(0, 'rgba(255,255,255,.2)'); shade.addColorStop(0.1, 'rgba(255,255,255,.04)'); shade.addColorStop(0.6, 'rgba(11,34,51,0)'); shade.addColorStop(1, 'rgba(11,34,51,.26)'); g.fillStyle = shade; g.fillRect(0, y, w, tall); }
    g.lineCap = 'round'; for (let i = 0; i < (old ? 1500 : 520); i++) { const x = Math.random() * w, y = Math.floor(Math.random() * 4) * tall + tall * (0.35 + 0.6 * Math.random()), l = 4 + Math.random() * 26; g.strokeStyle = `rgba(16,22,28,${0.05 + Math.random() * 0.2})`; g.lineWidth = 1 + Math.random() * 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (Math.random() - 0.5) * 7); g.stroke(); }
  }, { wrapT: T.RepeatWrapping, anisotropy: 16 }), at = [[0, half], [half, AROUND]].map(([p, q], i) => { const one = sweep([[[0, 0.2], [0, 1.08], 0xffffff, 1, 1, 0.75 - i / 4, 1 - i / 4]], new T.MeshBasicMaterial(), half, [[0, p], [q, AROUND]].filter(([x, y]) => y - x > 1)); return one.geometry; });
  turned = 0; const o = new T.Mesh(joined(at), new T.MeshBasicMaterial({ map })); o.frustumCulled = false; at.forEach(g => g.dispose()); return (round = o);
}
// What stands behind the benches: a wall with the name of the team, and the doors.
// What the walls behind the benches say: [the others, you].
export const topNow = () => TOP; // how high the roof of this hall hangs
export const frontNow = () => FRONT; // how far from the boards the stand of this hall begins
export const walls = { worn: [CLUBS[1], CLUBS[0]], paint: () => {} };
export function benches(scene) { // and the tunnels, in the same mesh: one picture has it all, the upper half for these walls
  const g = new T.BufferGeometry(), pos = [], uv = [], col = [], idx = []; [[BENCH.us, 1, BENCH.long], [BENCH.them, 1, BENCH.long], [BOX.us, -1, 4], [BOX.them, -1, 4]].forEach(([z, side, long], i) => { const x = side * (X + 1.62), a = z - side * long / 2, b = z + side * long / 2, at = pos.length / 3; pos.push(x, 0, a, x, 0, b, x, 2.15, b, x, 2.15, a); const wide = long === 4 ? 1 / 3 : 1, v = 1 - (i % 2 + 1) / 4; uv.push(0, v, wide, v, wide, v + 0.25, 0, v + 0.25); for (const k of [0.55, 0.55, 1, 1]) col.push(k, k, k); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); });
  tunnels({ pos, uv, col, idx }, { x: X, FRONT, FLOOR, STEP, rows: K.rows, open: K.open, kind: H.kind });
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const draw = (c, w, h, clubs = walls.worn) => { [clubs[1], clubs[0]].forEach((club, i) => { const { name, paint } = club, ink2 = ink(paint), q = h / 4; c.fillStyle = css(hex(paint[0])); c.fillRect(0, i * q, w, q); c.fillStyle = css(hex(paint[1])); c.fillRect(0, (i + 0.48) * q, w, q * 0.03); for (const k of [0.17, 0.5, 0.83]) { say(c, name, w * k + 30, (i + 0.26) * q, name.length > 7 ? 38 : 52, ink2.fill, 900, 'italic'); crest(c, selfOf(club).logo, w * k - 118, (i + 0.25) * q, 88, coloursOf(club), name); } }); paintTunnels(c, w, h, clubs); };
  const map = picture(1024, 1024, draw), m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true, map })); m.frustumCulled = false; scene.add(m); walls.paint = clubs => { walls.worn = clubs; draw(map.image.getContext('2d'), 1024, 1024, clubs); map.needsUpdate = true; }; return m;
}
function kicks(m) { // the yellow plate at the ice, the rail in the team's colour on top
  if (aged()) return sweep([[[-0.02, 0], [-0.02, 0.2], 0xb9953c, 0.7, 1], [[-0.02, 0.2], [0, 0.2], 0xb9953c, 1], [[-0.03, 1.08], [-0.03, 1.16], 0x6e4526, 0.9, 1], [[-0.03, 1.16], [0.14, 1.16], 0x8a5a34, 1.1]], m);
  return sweep([[[-0.02, 0], [-0.02, 0.2], 0xffd447, 0.8, 1], [[-0.02, 0.2], [0, 0.2], 0xffd447, 1], [[-0.03, 1.08], [-0.03, 1.16], H.main, 0.9, 1], [[-0.03, 1.16], [0.14, 1.16], H.main, 1.25]], m);
}
function glass() { // hardly there: a little white, a post every 2.4 metres and the light along the top
  const per = AROUND / 60;
  if (aged()) { // no glass yet: wire netting between iron posts
    const net = sweep([[[0.05, 1.16], [0.05, 2.95]]], new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(512, 384, (g, w, h) => { const d = w / 20; g.strokeStyle = 'rgba(176,170,156,.55)'; g.lineWidth = 1.6; g.beginPath(); for (let x = -h; x < w + h; x += d) { g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x, h); g.lineTo(x + h, 0); } g.stroke(); g.fillStyle = 'rgba(92,80,64,.95)'; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h); g.fillRect(0, 0, w, 9); }) }), per, OPEN); net.renderOrder = -1; return net;
  }
  const m = sweep([[[0.05, 1.16], [0.05, 2.95]]], new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(256, 256, (g, w, h) => {
    const veil = g.createLinearGradient(0, 0, w, h); veil.addColorStop(0, 'rgba(205,228,242,.05)'); veil.addColorStop(0.45, 'rgba(225,240,250,.13)'); veil.addColorStop(0.55, 'rgba(205,228,242,.05)'); veil.addColorStop(1, 'rgba(205,228,242,.07)'); g.fillStyle = veil; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(190,208,220,.75)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); g.fillStyle = 'rgba(230,242,250,.6)'; g.fillRect(0, 0, w, 4);
  }) }), per, OPEN); m.renderOrder = -1; return m; // before the puck's shadow and the signs, which are nearer
}
function stands(m) { // steps with seats in the team's colour, and what is behind them, all the way up
  if (H.kind === 'lake') { const bands = [[[0.14, 1.12], [0.14, 0], 0x6b4a2c, 1], [[0, 0.01], [1.9, 0.01], 0xd6e2ea, 1], [[1.9, 0.01], [2.5, 0.5], 0xc3d3df, 1, 1.05, 0, 1, 0, true], [[2.5, 0.5], [FRONT, FLOOR], 0xdde8ef, 1, 1, 0, 1, 0, true]]; for (let r = 0; r < K.rows; r++) { const a = FRONT + r * STEP, y = FLOOR + r * RISE; bands.push([[a, y], [a + STEP, y], K.step, 1, 1, 0, 1, 0, true], [[a + STEP, y], [a + STEP, y + (r < K.rows - 1 ? RISE : 0.25)], 0xc6d5e0, 1, 1, 0, 1, 0, true]); } return sweep([...bands, [[UP, LOW - RISE + 0.25], [UP + 2.5, 0.5], 0xd9e4ec, 1, 0.95], [[UP + 2.5, 0.5], [UP + 5, 0], 0xd3e0ea, 1]], m); }
  const bands = [[[0.14, 1.12], [0.14, 0], 0x101c27, 1], [[0, 0], [FRONT, 0], 0x16232f, 1], [[FRONT, 0], [FRONT, FLOOR], mixed(0x22333f, K.step, 0.3), 1, 1, 0, 1, 0, true]], seats = aged() ? 0x3c2716 : mixed(H.main, 0x10202c, 0.45);
  for (let r = 0; r < K.rows; r++) { const a = FRONT + r * STEP, y = FLOOR + r * RISE, k = K.open ? 1.15 - 0.2 * r / K.rows : 1 - 0.55 * r / K.rows; const holed = r < CUT; bands.push([[a, y], [a + STEP, y], K.step, k, k, 0, 1, 0, holed], [[a + STEP, y], [a + STEP, y + RISE], seats, k * 0.75, k, 0, 1, 0, holed]); }
  if (K.open) bands.push([[0, 0.012], [FRONT, 0.012], 0xdde7ee, 1], [[UP, LOW], [UP, LOW + 1.2], 0x5c6b78, 1], [[UP, LOW + 1.9], [UP, LOW + 3.5], 0x4a5864, 1], [[UP + 4.2, LOW + 10.6], [UP + 4.2, LOW + 12], H.main, 0.9, 1], [[UP + 4.2, LOW + 12], [UP + 5, LOW + 12], 0xeef3f7, 1]);
  else if (K.upper) bands.push([[UP, LOW], [UP, LOW + 1.2], 0x0d1822, 1], [[UP, LOW + 1.9], [UP + 0.6, LOW + 1.9], 0x0a141d, 1], [[UP + 0.6, LOW + 1.9], [UP + 0.6, LOW + 3.5], 0x0c1620, 1], [[UP + 0.6, LOW + 3.5], [UP - 0.2, LOW + 3.5], 0x060d14, 1], [[UP + 4.2, LOW + 10.5], [UP + 4.2, 18.5], 0x070e15, 1], [[UP + 4.2, 18.5], [UP - 9, 19.5], 0x070e15, 1]);
  else { const c = { barn: 0x3a2716, old: 0x2c1d10, small: 0x9aa7af, glass: 0x18242e }[H.kind], out = UP + 2.2; bands.push([[UP, LOW], [out, LOW], mixed(c, 0x101820, 0.5), 0.7], [[out + 0.05, K.wall], [out + 0.05, TOP + 0.4], c, 0.55, 0.3]); }
  return sweep(bands, m);
}
// What closes a hall without an upper stand: planks with old boards, a white wall with windows, or glass with the night behind it.
function wall() {
  const out = UP + 2.2, per = AROUND / (H.kind === 'glass' ? 2 : 3), W = 4096;
  return sweep([[[out, LOW], [out, K.wall]]], new T.MeshBasicMaterial({ fog: H.kind !== 'glass', map: picture(W, 512, (g, w, h) => {
    if (H.kind === 'glass') {
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#050d24'); sky.addColorStop(0.65, '#12305a'); sky.addColorStop(1, '#2d5a7e'); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.2 + Math.random() * 0.7; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 2, 2); }
      for (let x = 0; x < w; x += 5) { const a = x / w * Math.PI * 2, y = h * (0.36 + 0.13 * Math.sin(a * 3) + 0.05 * Math.sin(a * 8 + 1)), l = h * (0.24 + 0.09 * Math.sin(a * 5 + 2)), k = 0.32 + 0.24 * Math.sin(a * 7) * Math.sin(a * 2), n = g.createLinearGradient(0, y - l, 0, y); n.addColorStop(0, 'rgba(150,90,220,0)'); n.addColorStop(0.45, `rgba(90,150,210,${k * 0.5})`); n.addColorStop(0.9, `rgba(70,240,160,${k})`); n.addColorStop(1, 'rgba(70,240,160,0)'); g.globalAlpha = 1; g.fillStyle = n; g.fillRect(x, y - l, 5, l); } // northern lights
      g.globalAlpha = 1; g.fillStyle = '#060d14'; let x = 0; while (x < w) { const town = Math.sin(x / w * Math.PI * 4) > 0; if (town) { const b = 40 + Math.random() * 90, t = 40 + Math.random() * 120; g.fillStyle = '#0a141e'; g.fillRect(x, h - t, b, t); g.fillStyle = '#ffd98a'; for (let i = 0; i < b * t / 700; i++) g.fillRect(x + 6 + Math.floor(Math.random() * (b - 12) / 10) * 10, h - t + 8 + Math.floor(Math.random() * (t - 14) / 12) * 12, 4, 6); x += b + 4; } else { const t = 36 + Math.random() * 60; g.fillStyle = '#060e12'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 13, h - t); g.lineTo(x + 26, h); g.fill(); x += 15; } } // town and forest
      g.fillStyle = '#c9d5dc'; for (let i = 0; i < 40; i++) g.fillRect(i * w / 40, 0, 6, h); for (const y of [0, h * 0.42, h * 0.78]) g.fillRect(0, y, w, 5); return;
    }
    const barn = wooden(), back = g.createLinearGradient(0, 0, 0, h); back.addColorStop(0, barn ? '#4a3018' : '#8d9aa3'); back.addColorStop(1, barn ? '#85592f' : '#c3cdd3'); g.fillStyle = back; g.fillRect(0, 0, w, h);
    if (barn) for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,10,0' : '255,210,150'},${Math.random() * 0.13})`; g.fillRect(x, 0, 32, h); g.fillStyle = 'rgba(20,10,0,.45)'; g.fillRect(x, 0, 2, h); }
    else for (let i = 0; i < 16; i++) { g.fillStyle = '#0c1f33'; g.fillRect(i * w / 16 + 20, 40, w / 16 - 40, 120); g.fillStyle = 'rgba(150,190,220,.35)'; g.fillRect(i * w / 16 + 26, 46, (w / 16 - 60) / 2, 108); g.fillStyle = 'rgba(40,55,66,.35)'; g.fillRect(i * w / 16, 0, 2, h); }
    const y0 = barn ? 150 : 210, tall = barn ? 220 : 190, mine = [H.name, css(H.main), H.ink, 1], [a, b, c] = H.ads, signs = [mine, a, H.more[0], b, H.more[1], c, H.more[2], H.more[3]]; signs.forEach((sign, i) => { const [name, bg, fg] = sign, own = sign === mine, x = i * w / 8 + 34, wide = w / 8 - 68; if (own) { g.fillStyle = bg; g.fillRect(x, y0, wide, tall); crest(g, H.logo, x + wide / 2, y0 + tall * 0.36, tall * 0.56, H, H.club); g.font = `900 54px ${FONT}`; say(g, name, x + wide / 2, y0 + tall * 0.82, Math.min(54, 54 * (wide - 40) / g.measureText(name).width), fg); } else if (aged()) { if (i % 2) return; handPainted(g, sign, x, y0, wide, tall); } else { drawAd(g, [sign[0], sign[1], sign[2]], x, y0, wide, tall); } g.lineWidth = 7; g.strokeStyle = barn ? '#2c1b0c' : '#e8eef1'; g.strokeRect(x, y0, wide, tall); });
  }) }), per);
}
function ribbons() { // two bands of light
  const m = sweep([[LOW + 1.2, LOW + 1.9, UP - 0.05], [LOW + 3.5, LOW + 4.2, UP - 0.25]].map(([a, b, off]) => [[off, a], [off, b]]), new T.MeshBasicMaterial({ fog: false, map: picture(3072, 64, (g, w, h) => {
    const one = css(H.main), two = css(mixed(H.main, 0x000000, 0.55)), back = g.createLinearGradient(0, 0, w, 0); for (const [at, c] of [[0, two], [0.25, one], [0.5, two], [0.75, one], [1, two]]) back.addColorStop(at, c); g.fillStyle = back; g.fillRect(0, 0, w, h);
    [H.club, H.ads[0], H.name, H.more[0], H.ads[1], 'I GOOLI!', H.more[4], H.ads.at(-1)].forEach((o, i) => { const s = Array.isArray(o) ? o[0] : o, x = (i + 0.5) * w / 8; g.font = `900 44px ${FONT}`; say(g, s, x, h * 0.54, Math.min(44, 44 * 290 / g.measureText(s).width), i % 2 ? '#dfeaf2' : '#fff'); g.fillStyle = 'rgba(255,255,255,.55)'; for (const d of [-176, 176]) g.fillRect(x + d - 7, h / 2 - 3, 14, 6); });
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); // the lamps it is made of
  }) }), AROUND / 4); m.name = 'ribbons'; ledge = m; return m; // the show before a game lets them beat with the music
}

const COATS = [0x1b2b3a, 0x22384b, 0x141d27, 0x2b3742, 0x3b2a26, 0x1d5fb8, 0xb61d2a, 0xd9e2e8, 0xc9a93a, 0x4a5966, 0x173a63, 0x7b2430], SKIN = [0xe2b391, 0xd6a27e, 0xc08a66, 0x8a5a3c, 0xeac3a5];
const some = a => a[Math.floor(Math.random() * a.length)];
// Which part of the stand belongs to whom, along the boards: 1 the ultras, straight behind the other net, 2 those who came with the visitors, 0 everybody else.
const ZONES = { ultras: [WIDE * 1.5 + 2 * Q + LONG, 7.5], guests: [WIDE + Q + LONG * 0.78, 5.5] };
const zoneOf = (s, r) => (!aged() && Math.abs(s - ZONES.ultras[0]) < ZONES.ultras[1] ? 1 : Math.abs(s - ZONES.guests[0]) < ZONES.guests[1] && r > 0 ? 2 : 0);
// The lower stand: a body and a head for everyone, two draw calls. Darker towards the back.
function people(guest) {
  const list = [], home = [H.main, H.main, H.other], theirs = [guest.main, guest.main, guest.other];
  for (let r = 0; r < K.rows; r++) { const off = FRONT + (r + 0.42) * STEP; for (let s = 0.3; s < AROUND;) { const p = around(s, off), who = zoneOf(s, r); s += (who === 1 ? 0.52 : 0.62) / p.k; if (s % 11.5 < 1.3 || r < CUT + 1 && HOLES.some(([a, b]) => s > a - 0.5 && s < b + 0.75) || Math.random() < (who ? 0.02 : 0.13)) continue; const k = (K.open ? K.lit : 1 - 0.6 * r / 11) * (0.8 + Math.random() * 0.3); list.push({ p, r, who, y: FLOOR + r * RISE, up: who === 1 ? 0.3 : Math.random() < 0.06 ? 0.3 : Math.random() * 0.06, k, coat: who === 1 ? some([H.main, H.main, H.main, H.other]) : who === 2 ? some(theirs) : Math.random() < 0.3 ? some(home) : some(aged() ? OVERCOATS : COATS) }); } }
  const body = shape([[0.25, 0, 0.17], [0.27, 0.62, 0.13], [0.13, 0.76, 0.08]], [0.35, 0.95, 1.15]), head = shape([[0.06, -0.14, 0.09], [0.11, 0.02, 0.12], [0.115, 0.03, 0.13], [0.04, 0.15, 0.04]], [0.8, 1.1, 0.24, 0.2]);
  const plainBody = shape([[0.25, 0, 0.17], [0.24, 0.74, 0.1]], [0.45, 1.05]), plainHead = shape([[0.09, -0.14, 0.09], [0.115, 0.04, 0.13], [0.05, 0.15, 0.04]], [1, 0.75, 0.2]), part = (a, b) => list.filter(({ p }) => p.z > a && p.z <= b);
  if (aged()) { const hat = shape([[0.06, -0.14, 0.09], [0.11, 0.02, 0.12], [0.17, 0.05, 0.19], [0.1, 0.06, 0.12], [0.085, 0.19, 0.1], [0.03, 0.2, 0.03]], [0.8, 1.1, 0.34, 0.2, 0.3, 0.26]), half = k => part(-20, 99).filter((_, i) => i % 2 === k); return [seat(half(0), body, hat), seat(half(1), body, head), seat(part(-99, -20), plainBody, plainHead)].flat(); } // every second one in a hat
  return [seat(part(0, 99), body, head), seat(part(-20, 0), body, head), seat(part(-99, -20), plainBody, plainHead)].flat(); // behind the goalie, near and far: what nobody looks at costs nothing, and the far ones are simpler
}
// Everybody moves by himself, worked out by the graphics chip. who: x the group, y his own rhythm, z how easily he gets up.
const LIVELY = `attribute vec3 who; uniform float t, gone; uniform vec3 lift, hop, eager;
float here() { return who.x < 0.5 && fract(who.y * 7.13) < gone ? 0.0 : 1.0; }
float pickOf(vec3 v) { return who.x < 0.5 ? v.x : who.x < 1.5 ? v.y : v.z; }
float rise() { float up = smoothstep(who.z - 0.02, who.z + 0.02, pickOf(eager)); return up * (pickOf(lift) + pickOf(hop) * abs(sin(t * 6.545 + (who.x > 0.5 && who.x < 1.5 ? who.y * 0.7 : who.y * 6.28)))); }`; // 6.545: one jump for each beat of the drum
function lively(m, more = 'transformed.y += rise(); transformed *= here();', head = '') { m.onBeforeCompile = s => { Object.assign(s.uniforms, moves); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + LIVELY + head).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + more); }; m.customProgramCacheKey = () => more; return m; }
const whoOf = list => new T.InstancedBufferAttribute(new Float32Array(list.flatMap(o => [o.who, Math.random(), Math.random() * 0.96 + 0.02])), 3);
function seat(list, body, head) {
  body = body.clone(); head = head.clone(); const w = whoOf(list); body.setAttribute('who', w); head.setAttribute('who', w); const m = lively(new T.MeshBasicMaterial({ vertexColors: true })), A = new T.InstancedMesh(body, m, list.length), B = new T.InstancedMesh(head, m, list.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(), c = new T.Color();
  list.forEach(({ p, y, up: stands, k, coat }, i) => {
    const big = 0.92 + Math.random() * 0.16; q.setFromAxisAngle(up, Math.atan2(-p.nx, -p.nz) + (Math.random() - 0.5) * 0.5);
    A.setMatrixAt(i, M.compose(v.set(p.x, y + 0.32 + stands, p.z), q, one.set(big, big, big))); A.setColorAt(i, c.set(coat).multiplyScalar(k));
    B.setMatrixAt(i, M.compose(v.set(p.x - p.nx * 0.04, y + 0.32 + stands + 0.9 * big, p.z - p.nz * 0.04), q, one.set(big * 0.9, big * 1.12, big))); B.setColorAt(i, c.set(some(SKIN)).multiplyScalar(k * 0.9));
  });
  // their arms: only to be seen while somebody claps, or boos through his hands. The same `who` as his body, so they go where he goes.
  const arms = new T.BufferGeometry(); { const P = [], C = [], I = []; for (const s of [-1, 1]) { const at = P.length / 3; P.push(s * 0.27, 0.3, 0.1, s * 0.2, 0.26, 0.16, s * 0.02, 1, 0, s * 0.1, 1, 0); for (const k of [0.55, 0.7, 1.05, 0.95]) C.push(k, k, k); I.push(at, at + 1, at + 2, at, at + 2, at + 3); } arms.setAttribute('position', new T.Float32BufferAttribute(P, 3)); arms.setAttribute('color', new T.Float32BufferAttribute(C, 3)); arms.setIndex(I); arms.setAttribute('who', w); }
  const H2 = new T.InstancedMesh(arms, lively(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), `float w2 = fract(who.y * 3.7 + who.z), a2 = step(w2, pickOf(claps) - 0.01), b2 = (1.0 - a2) * step(w2, pickOf(jeer) - 0.01), beat2 = 0.5 + 0.5 * sin(t * (13.0 + 5.0 * who.y) + who.y * 40.0), side2 = sign(transformed.x);
    if (transformed.y > 0.9) transformed = transformed.x * side2 < 0.05 ? vec3(side2 * mix(0.015 + 0.13 * beat2, 0.05, b2), mix(0.66 + 0.2 * w2, 0.92, b2), mix(0.36, 0.19, b2)) : vec3(side2 * mix(0.1 + 0.13 * beat2, 0.13, b2), mix(0.62 + 0.2 * w2, 0.84, b2), mix(0.33, 0.2, b2)); transformed.y += rise(); transformed *= max(a2, b2) * here();`, '\nuniform vec3 claps, jeer;'), list.length); H2.count = A.count; list.forEach((o, i) => { A.getMatrixAt(i, M); H2.setMatrixAt(i, M); B.getColorAt(i, c); H2.setColorAt(i, c); });
  hands2.push(H2); H2.visible = false; return [A, B, H2];
}
// What the ultras and the visitors bring: scarves held up while they sing, flags on poles, and a banner. Three draw calls.
function fanGear(guest) {
  const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), c = new T.Color(), put = (mesh, i, p, y, off, big = 1) => mesh.setMatrixAt(i, M.compose(v.set(p.x - p.nx * off, y, p.z - p.nz * off), q.setFromAxisAngle(up, Math.atan2(-p.nx, -p.nz)), one.set(big, big, big)));
  const spots = [[1, ZONES.ultras], [2, ZONES.guests]].flatMap(([who, [mid, wide]]) => Array.from({ length: K.rows }, (_, r) => r).filter(r => who === 1 || r > 0).flatMap(r => Array.from({ length: Math.floor(wide * 2 / 1.25) }, (_, i) => ({ who, r, p: around(mid - wide + 0.7 + i * 1.25 + (r % 2) * 0.6, FRONT + (r + 0.42) * STEP) }))));
  const strip = new T.PlaneGeometry(1.05, 0.2, 6, 1), scarf = new T.InstancedMesh(strip, lively(new T.MeshBasicMaterial({ side: T.DoubleSide }), 'float up2 = pickOf(vec3(0.0, scarf.yz)); transformed *= up2; transformed.y += rise() + 1.12 * up2 + 0.05 * sin(t * 6.545 + position.x * 4.0 + who.y * 6.28); transformed.x += 0.12 * sin(t * 3.27 + who.y);', '\nuniform vec3 scarf;'), spots.length); strip.setAttribute('who', whoOf(spots)); strip.attributes.who.array.forEach((_, i, a) => { if (i % 3 === 2) a[i] = 0; });
  spots.forEach(({ who, r, p }, i) => { put(scarf, i, p, FLOOR + r * RISE + 0.62, 0.12); const l = who === 1 ? H : guest; scarf.setColorAt(i, c.set((i + r) % 2 ? l.main : l.other).multiplyScalar(1 - 0.4 * r / 11)); });
  // flags: four patterns in one picture, three of the ultras' and one of the visitors'
  const cloth = new T.PlaneGeometry(2.7, 1.8, 10, 3).translate(1.38, 2.5, 0), pole = new T.PlaneGeometry(0.05, 3.5).translate(0, 1.7, 0.01); pole.attributes.uv.array.fill(0.001); const flagGeo = joined([cloth, pole]), marks = [1, 1, 1, 1, 1, 1, 1, 2, 2], F = new T.InstancedMesh(flagGeo, lively(new T.MeshBasicMaterial({ side: T.DoubleSide, map: picture(1024, 172, (g, w, h) => {
    [H, H, H, guest].forEach((l, i) => { const x = i * 256, a = css(l.main), b = css(l.other); g.save(); g.beginPath(); g.rect(x, 0, 256, h); g.clip(); g.fillStyle = i === 1 ? b : a; g.fillRect(x, 0, 256, h); g.fillStyle = b; if (i === 1) { g.fillStyle = a; for (const y of [0, 2]) g.fillRect(x, y * h / 3, 256, h / 3); } else if (i === 2) { g.fillRect(x + 80, 0, 34, h); g.fillRect(x, h / 2 - 17, 256, 34); } else { g.fillRect(x, 0, 256, 12); g.fillRect(x, h - 12, 256, 12); } if (i !== 2) crest(g, i < 3 ? H.logo : guest.logo, x + 128, h / 2, 116, l, i < 3 ? H.club : guest.name); g.restore(); }); g.fillStyle = '#3a2c1e'; g.fillRect(0, h - 3, 3, 3);
  }) }), `float a = pickOf(vec3(0.0, 0.35 + 0.65 * scarf.y, 0.2 + 0.8 * scarf.z)), w = position.x / 2.7, s = (0.32 * sin(t * 1.9 + who.y * 6.28) + 0.18 * sin(t * 3.1 + who.y * 9.0)) * a + who.y * 0.3 - 0.35; transformed.z += w * (0.22 * sin(t * 6.0 - position.x * 2.6 + who.y * 6.28)); transformed.y -= w * w * 0.25 * (1.0 - a); transformed.xy = mat2(cos(s), sin(s), -sin(s), cos(s)) * transformed.xy; transformed.y += -1.2 * (1.0 - a) + rise() * 0.5; if (uv.x > 0.002) vMapUv.x += floor(who.x > 1.5 ? 3.0 : who.y * 2.99) * 0.25;`, '\nuniform vec3 scarf;'), marks.length); { const U = flagGeo.attributes.uv; for (let i = 0; i < U.count; i++) if (U.getX(i) > 0.002 || U.getY(i) > 0.002) U.setX(i, 0.004 + U.getX(i) * 0.242); }
  flagGeo.setAttribute('who', whoOf(marks.map(who => ({ who })))); let n = [0, 0, 0]; marks.forEach((who, i) => { const [mid, wide] = who === 1 ? ZONES.ultras : ZONES.guests, many = marks.filter(x => x === who).length, r = 1 + (n[who] * 2) % (K.rows - 1), p = around(mid - wide + (n[who]++ + 0.3) * 2 * wide / many, FRONT + (r + 0.42) * STEP); put(F, i, p, FLOOR + r * RISE + 0.7, 0.2); });
  const [mid, wide] = ZONES.ultras, back = around(mid, UP - 0.35), sheet = new T.Mesh(new T.PlaneGeometry(wide * 1.7, 1.15), new T.MeshBasicMaterial({ map: picture(1536, 122, (g, w, h) => { g.fillStyle = css(H.main); g.fillRect(0, 0, w, h); g.fillStyle = css(H.other); g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); say(g, `${H.club} ULTRAS`, w / 2, h * 0.54, 84, H.ink); for (const x of [90, w - 90]) crest(g, H.logo, x, h / 2, 98, H, H.club); }) })); sheet.position.set(back.x, LOW + 1.75, back.z); sheet.rotation.y = Math.atan2(-back.nx, -back.nz);
  for (const m of [scarf, F]) m.frustumCulled = false; return [scarf, F, sheet];
}
function joined(list) { const pos = [], uv = [], idx = []; for (const g of list) { const at = pos.length / 3; pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); idx.push(...[...g.index.array].map(i => i + at)); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setIndex(idx); return o; }
// An upper body as seen from the ice: front, sides and shoulders. rings: half width, height, half depth. The back is never seen.
function shape(rings, light) {
  const pos = [], col = [], idx = []; rings.forEach(([w, y, d], i) => { for (const [x, z, k] of [[-w, -d, 0.6], [-w * 0.8, d, 0.9], [w * 0.8, d, 1], [w, -d, 0.6]]) { pos.push(x, y, z); col.push(k * light[i], k * light[i], k * light[i]); } });
  for (let r = 0; r + 1 < rings.length; r++) for (let i = 0; i < 3; i++) { const a = r * 4 + i; idx.push(a, a + 1, a + 5, a, a + 5, a + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// The upper stand is far away: a painted crowd on a slope.
function upper() {
  // steeper than a real one: from the ice you would only see hats
  const rows = 10, rise = 0.64, bands = Array.from({ length: rows }, (_, r) => [[UP + r * 0.42, LOW + 4.2 + r * rise], [UP + r * 0.42, LOW + 4.2 + (r + 1) * rise], 0xffffff, (K.open ? 1.35 : 1.1) - 0.05 * r, (K.open ? 1.35 : 1.1) - 0.05 * r, r / rows, (r + 1) / rows, 0]);
  return sweep(bands, new T.MeshBasicMaterial({ vertexColors: true, map: picture(2048, 512, (g, w, h) => {
    g.fillStyle = K.open ? '#33404c' : '#070d13'; g.fillRect(0, 0, w, h); const css = (hex, k) => { const c = new T.Color(hex); return `rgb(${[c.r, c.g, c.b].map(v => Math.round(255 * Math.sqrt(v) * k)).join()})`; };
    for (let r = 0; r < rows; r++) { const y = r * h / rows, k = K.open ? 0.72 : 0.55; g.save(); g.beginPath(); g.rect(0, y, w, h / rows); g.clip(); g.fillStyle = K.open ? '#5b6b79' : '#0d1f30'; g.fillRect(0, y + 22, w, 40); // one row of people, seen down to the chest
      for (let x = 24; x < w - 24; x += 48) { if (x % 1024 < 90 || Math.random() < 0.14) continue; const a = x + (Math.random() - 0.5) * 10, d = Math.random() * 5; g.fillStyle = css(some(COATS), k); g.beginPath(); g.roundRect(a - 21, y + 24 + d, 42, 50, 13); g.fill(); g.fillStyle = css(some(SKIN), k * 0.9); g.beginPath(); g.ellipse(a, y + 15 + d, 9, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(14,11,10,.85)'; g.beginPath(); g.ellipse(a, y + 9 + d, 9.6, 7, 0, 0, 7); g.fill(); if (Math.random() < 0.02) { g.fillStyle = '#dfeaf2'; g.fillRect(a + 12, y + 28, 5, 8); } }
      g.restore(); }
  }) }), AROUND / 8);
}

export function sticks(list, color = 0x1c2831) { // thin beams from a to b in one mesh. list: [a, b, thickness, brightness, colour]
  const pos = [], col = [], idx = [], c = new T.Color(), u = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), side = new T.Vector3(1, 0, 0);
  for (const [a, b, w = 0.1, k = 1, own = color] of list) {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); u.crossVectors(d, Math.abs(d.y) > 0.9 ? side : up).normalize().multiplyScalar(w / 2); v.crossVectors(u, d).normalize().multiplyScalar(w / 2);
    const at = pos.length / 3; for (const p of [a, b]) for (const [i, j, l] of [[-1, -1, 1], [1, -1, 1], [1, 1, 0.55], [-1, 1, 0.55]]) { pos.push(p[0] + u.x * i + v.x * j, p[1] + u.y * i + v.y * j, p[2] + u.z * i + v.z * j); c.set(own).multiplyScalar(k * l).toArray(col, col.length); }
    for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; idx.push(at + i, at + 4 + i, at + 4 + n, at + i, at + 4 + n, at + n); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
function roof(m) { // steel under the roof, arches of wood, or a low ceiling; and the net at the other end
  const list = [], D = 1.7, W = 23, side = X + UP + 2.4, [z0, z1] = [N + UP + 2.4, F - UP - 2.4];
  if (wooden()) { const WOOD = aged() ? 0x74502c : 0xa06a36; if (aged()) for (const [x, y, z] of lampsAt()) list.push([[x, y + 0.5, z], [x, TOP + 0.9, z], 0.03, 0.6, 0x221a12], [[x, y + 0.34, z], [x, y + 0.5, z], 0.9, 1, 0x5d6a5a]); for (let z = N + 11; z > F - 9; z -= 6.4) { let was = null; for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, p = [-Math.cos(a) * side, K.wall - 1.5 + Math.sin(a) * (TOP - K.wall + 1.1), z]; if (was) list.push([was, p, 0.5, 0.95, WOOD]); was = p; } } for (const x of [-15, -8, 0, 8, 15]) { const y = K.wall - 1.3 + Math.sqrt(1 - (x / side) ** 2) * (TOP - K.wall + 1.1); list.push([[x, y, z0], [x, y, z1], 0.24, 0.8, WOOD]); } list.push([[0, TOP + 1.2 + side, z0], [0, TOP + 1.2 + side, z1], 2 * side, 0.6, 0x3d2814]); }
  else if (H.kind === 'small') { list.push([[0, TOP + side, z0], [0, TOP + side, z1], 2 * side, 0.5, 0xaab6bd]); for (let z = N + 9; z > F - 7; z -= 5.2) list.push([[-side, TOP - 0.25, z], [side, TOP - 0.25, z], 0.3, 1, 0x8b99a2]); for (const x of [-9.7, 9.7]) list.push([[x, TOP - 0.8, z0], [x, TOP - 0.8, z1], 0.7, 1, 0xc7d0d5]); } // beams, and the pipes of the air
  else { const c = H.kind === 'glass' ? 0x9fb0bb : undefined; for (let z = N + 11; z > F - 4; z -= 7.5) { list.push([[-W, TOP, z], [W, TOP, z], 0.22, 1, c], [[-W, TOP + D, z], [W, TOP + D, z], 0.22, 0.7, c]); for (let i = 0; i < 14; i++) { const x = -W + i * W / 7, y = i % 2 ? TOP + D : TOP; list.push([[x, y, z], [x + W / 7, i % 2 ? TOP : TOP + D, z], 0.11, 0.9, c]); } } for (const x of [-13, -6.5, 6.5, 13]) list.push([[x, TOP - 0.1, N + 12], [x, TOP - 0.1, F - 5], 0.26, 1.2, c]); }
  const z = F + 4, d = z - 0.9, NET = 0xb9c6cf, RED = 0xd8212f; for (const x of [-0.94, 0.94]) list.push([[x, 0, z], [x, 1.25, z], 0.07, 1, RED], [[x, 0, z], [x, 0, d], 0.06, 1, RED], [[x, 1.25, z], [x, 0.9, d], 0.04, 1, NET]); list.push([[-0.97, 1.25, z], [0.97, 1.25, z], 0.07, 1.5, RED], [[-0.94, 0, d], [0.94, 0, d], 0.06, 1, RED]);
  for (let i = -4; i <= 4; i++) list.push([[i * 0.2, 0, d], [i * 0.2, 0.9, d], 0.02, 1, NET], [[i * 0.2, 0.9, d], [i * 0.2, 1.22, z], 0.02, 1, NET]); for (let y = 0.2; y < 1; y += 0.2) list.push([[-0.94, y, d], [0.94, y, d], 0.02, 1, NET]);
  const o = new T.Mesh(sticks(list), Object.assign(m.clone(), { side: T.DoubleSide })); o.frustumCulled = false; return o;
}
function lampsAt() { const out = [], [xs, gap] = { barn: [[-8, 0, 8], 6.4], old: [[-7, 7], 8.2], small: [[-10.5, -3.5, 3.5, 10.5], 5.2] }[H.kind] ?? [[-13, -6.5, 6.5, 13], 5.2]; for (const x of xs) for (let z = N + (aged() ? 2 : 6.4); z > F + 2; z -= gap) out.push([x, TOP - (aged() ? 3 : H.kind === 'barn' ? 1.6 : 0.5), z]); return out; }
// Lamps in long rows, each with its glow; turned to whoever stands in the goal.
function lamps() {
  const LAMPS = lampsAt(), big = { barn: 1.9, small: 1.7, old: 1.45 }[H.kind] ?? 1.5, tint = K.lamp.join();
  const pos = [], uv = [], idx = [], u = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3();
  for (const p of LAMPS) { const s = big; d.set(-p[0], 1.6 - p[1], 6 - p[2]).normalize(); u.set(0, 1, 0).cross(d).normalize().multiplyScalar(s); v.crossVectors(d, u).normalize().multiplyScalar(s); const at = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(p[0] + u.x * i + v.x * j, p[1] + u.y * i + v.y * j, p[2] + u.z * i + v.z * j); uv.push((i + 1) / 2, (j + 1) / 2); } idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const o = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, map: picture(128, 128, (g, w) => {
    const c = w / 2, r = g.createRadialGradient(c, c, 2, c, c, c); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.16, `rgba(${tint},.9)`); r.addColorStop(0.26, `rgba(${tint},.26)`); r.addColorStop(0.55, `rgba(${tint},.06)`); r.addColorStop(1, `rgba(${tint},0)`); g.fillStyle = r; g.fillRect(0, 0, w, w);
  }) })); o.frustumCulled = false; o.renderOrder = -2; return o;
}
function banners() { // under the roof at the other end
  const pos = [], uv = [], idx = [], n = 6, b = TOP - (wooden() ? 6 : 4.3); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 3 + (i < n / 2 ? -9 : 9), at = i * 4, z = F + 6; pos.push(x - 1.1, b, z, x + 1.1, b, z, x + 1.1, b + 3.7, z, x - 1.1, b + 3.7, z); uv.push(i / n, 0, (i + 1) / n, 0, (i + 1) / n, 1, i / n, 1); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new T.Mesh(g, new T.MeshBasicMaterial({ fog: false, map: picture(1536, 432, (g, w, h) => { for (let i = 0; i < n; i++) { const o = w / n, x = i * o, back = css(i % 2 ? mixed(H.other, 0x101820, 0.25) : mixed(H.main, 0x101820, 0.25)); g.fillStyle = back; g.fillRect(x, 0, o, h); g.strokeStyle = '#a8904a'; g.lineWidth = 8; g.strokeRect(x + 10, 10, o - 20, h - 20); const dark = new T.Color(i % 2 ? H.other : H.main).getHSL({}).l > 0.55, fg = dark ? '#14202b' : '#e6edf1'; g.font = `italic 900 46px ${FONT}`; say(g, H.club, x + o / 2, 76, Math.min(46, 46 * 210 / g.measureText(H.club).width), fg, 900, 'italic'); crest(g, H.logo, x + o / 2, 208, 158, H, H.club); say(g, ['CHAMPIONS', 'CUP', 'CHAMPIONS', 'FINAL', 'CUP', 'CHAMPIONS'][i], x + o / 2, 330, 32, fg); say(g, String(aged() ? 1947 + (H.club.length * 7 + i * 5) % 26 : 1971 + (H.club.length * 7 + i * 9) % 50), x + o / 2, 376, 48, dark ? '#7a5a10' : '#e2bd55'); } }) }));
}

// The cube the scoreboard is the front of, hanging from the roof. One mesh; w, h: the size of the board.
export function hangCube(w, h, y) {
  const TOP = 15.5, deep = 4, a = w / 2 + 0.16, b = h / 2 + 0.16, z = -0.03, list = []; for (const x of [-a + 0.4, a - 0.4]) for (const d of [-0.5, -deep + 0.5]) list.push([[x, b, d], [x * 1.25, TOP - y, d], 0.05, 1.6]);
  const g = sticks(list), pos = [...g.attributes.position.array], col = [...g.attributes.color.array], idx = [...g.index.array], c = new T.Color();
  const face = (p, color, k = 1) => { const at = pos.length / 3; p.forEach(q => { pos.push(...q); c.set(color).multiplyScalar(k).toArray(col, col.length); }); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
  const D = z - deep, e = b - 0.3; face([[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]], 0x1a242d); face([[a, -b, z], [a, -b, D], [a, b, D], [a, b, z]], 0x0d1720); face([[-a, -b, D], [-a, -b, z], [-a, b, z], [-a, b, D]], 0x0d1720); face([[a, -b, D], [-a, -b, D], [-a, b, D], [a, b, D]], 0x0d1720); face([[-a, -b, D], [a, -b, D], [a, -b, z], [-a, -b, z]], 0x060c12);
  for (const s of [-1, 1]) face(s > 0 ? [[a + 0.01, -e, z - 0.3], [a + 0.01, -e, D + 0.3], [a + 0.01, e, D + 0.3], [a + 0.01, e, z - 0.3]] : [[-a - 0.01, -e, D + 0.3], [-a - 0.01, -e, z - 0.3], [-a - 0.01, e, z - 0.3], [-a - 0.01, e, D + 0.3]], 0x1d5fb8, 0.8); // its other screens
  face([[a - 0.3, -e, D - 0.01], [-a + 0.3, -e, D - 0.01], [-a + 0.3, e, D - 0.01], [a - 0.3, e, D - 0.01]], 0x1d5fb8, 0.8);
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('color', new T.Float32BufferAttribute(col, 3)); o.setIndex(idx);
  return new T.Mesh(o, new T.MeshBasicMaterial({ vertexColors: true }));
}
