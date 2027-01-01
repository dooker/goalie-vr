// The rink: ice, net, puck and light. The building around it is in arena.js.
import * as T from 'three';
import { GOAL_Z, PUCK_R, RINK } from './logic.js';
import { buildArena, dress } from './arena.js';
import { rng } from './dice.js';
import { crest } from './crests.js';
import { SUN, toSun } from './outdoors.js';
import { LIGHT, isOld } from './oldtime.js';
import { MARKS } from './ads.js';
import { addNet } from './net.js';
import { mirrorIce, sunk, under } from './mirror.js';

const mat = (color, o) => new T.MeshLambertMaterial({ color, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); return o; };

export function buildWorld(scene, renderer) {
  const sky = new T.HemisphereLight(0xffffff, 0xa8c4d8, 2.4); scene.add(sky);
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(4, 10, 6); scene.add(sun);
  buildArena(scene); const ice = addIce(scene, renderer), net = addNet(scene, sunk); under(scene);
  // The hall of a team, with its logo and its sponsors on the ice. guest: the team that comes to visit.
  return { net, home(club, guest, where = null) {
    const H = dress(club, guest, where), low = SUN[where]; sky.color.set(low ? 0xdfeaf8 : 0xffffff); sky.groundColor.set(low ? 0xc4d4e4 : 0xa8c4d8); sky.intensity = low ? 2.2 : 2.4; sun.color.set(low ? 0xffd2a0 : 0xffffff); sun.intensity = low ? 2.6 : 1.6; if (low) sun.position.copy(toSun(where, 12)).setY(5); else sun.position.set(4, 10, 6); if (isOld(where)) { sky.color.set(LIGHT.sky); sky.groundColor.set(LIGHT.ground); sky.intensity = LIGHT.much; sun.color.set(LIGHT.sun); sun.intensity = LIGHT.strong; } ice(H);
  } };
}

// The ice in two pictures: the part around the net is close to the eyes, so it is drawn much finer. Lamps, ribbons and
// boards shine in it: `shine` is a small picture of the arena, taken once, all the way round.
const FINE = -10.5, ICE = '#e9f3f8', LINE = '#d8212f', BLUE = '#1d5fb8';
function addIce(scene, renderer) {
  const { x: X, near: N, far: F, r: R } = RINK, cut = X - R, low = FINE, y = z => -z; let hall = null; // the shapes lie flat: their y is -z
  const close = new T.Shape(); close.moveTo(-cut, y(N)); close.lineTo(cut, y(N)); close.lineTo(cut, y(low)); close.lineTo(-cut, y(low)); close.closePath();
  const rest = new T.Shape(); rest.moveTo(-cut, y(N)); rest.lineTo(-cut, y(low)); rest.lineTo(cut, y(low)); rest.lineTo(cut, y(N)); // round the fine part, then along the boards
  rest.absarc(cut, y(N - R), R, -Math.PI / 2, 0, false); rest.lineTo(X, y(F + R)); rest.absarc(cut, y(F + R), R, 0, Math.PI / 2, false); rest.lineTo(-cut, y(F)); rest.absarc(-cut, y(F + R), R, Math.PI / 2, Math.PI, false); rest.lineTo(-X, y(N - R)); rest.absarc(-cut, y(N - R), R, Math.PI, Math.PI * 1.5, false);
  const marks = Array.from({ length: 900 }, () => { const near = Math.random() < 0.5; return { x: (Math.random() - 0.5) * 2 * (near ? 9 : X), z: near ? N - Math.random() * 18 : F + Math.random() * (N - F), r: 0.8 + Math.random() * 4, a: Math.random() * 7, l: 0.2 + Math.random() * 0.7, w: 0.006 + Math.random() * 0.012, k: 0.15 + Math.random() * 0.4 }; });
  const pieces = [[close, 2048, 2048, -cut, cut, low, N], [rest, 2048, 4096, -X, X, F, N]].map(([shape, w, h, x0, x1, z0, z1]) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16;
    const geo = new T.ShapeGeometry(shape, 14), P = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) - x0) / (x1 - x0), 1 - (-P.getY(i) - z0) / (z1 - z0)); geo.rotateX(-Math.PI / 2);
    const draw = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = ICE; g.fillRect(0, 0, w, h); g.setTransform(w / (x1 - x0), 0, 0, h / (z1 - z0), -x0 * w / (x1 - x0), -z0 * h / (z1 - z0)); paint(g, marks, hall); tex.needsUpdate = true; }; draw();
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex })); scene.add(m); return { m, draw };
  });
  const mirror = shine(scene, renderer, pieces.map(p => p.m)); let was = false; return H => { hall = H; const out = !!SUN[H.kind]; for (const { m } of pieces) if (isOld(H.kind)) m.material.color.setRGB(...LIGHT.ice); else m.material.color.setScalar(1.12); if (out || was) pieces[0].draw(); was = out; pieces[1].draw(); mirror(); }; // logo and sponsors are all on the big piece
}
function paint(g, marks, hall) { // in metres, x to the right and z towards the goalie
  const { x: X, near: N, far: F } = RINK, G = GOAL_Z, H = N + F - G, ring = (x, z, r, w = 0.05, c = LINE) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, z, r, 0, 7); g.stroke(); }, dot = (x, z, r, c = LINE) => { g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
  const light = g.createRadialGradient(0, -14, 2, 0, -14, 34); light.addColorStop(0, 'rgba(255,255,255,.55)'); light.addColorStop(1, 'rgba(150,185,208,.28)'); g.fillStyle = light; g.fillRect(-X, F, 2 * X, N - F);
  const ad = (s, x, z, size, c) => { g.save(); g.translate(x, z); g.scale(size / 100, size / 100); g.font = 'italic 900 100px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); }; // in the middle of the rink only: the puck must stand out near the goal
  if (hall && !isOld(hall.kind)) { g.globalAlpha = 0.85; crest(g, hall.logo, 0, (N + F) / 2, 7.4, hall, hall.club); g.globalAlpha = 1; const css = c => '#' + c.toString(16).padStart(6, '0'), dark = ([, back, front]) => (/^#[c-f]/.test(back) ? front : back); g.globalAlpha = 0.75; [[-8.4, -21], [8.4, -21], [-8.4, -29.5]].forEach(([x, z], i) => { const a = hall.ads[i % hall.ads.length], c = dark(a), size = Math.min(1.7, 13 / a[0].length); ad(a[0], x, z, size, c); if (MARKS[a[3]] && size > 1.2) { g.save(); g.translate(x, z - size * 0.98); g.scale(size * 0.42, size * 0.42); g.fillStyle = g.strokeStyle = c; g.lineWidth = 0.17; g.lineCap = g.lineJoin = 'round'; MARKS[a[3]](g, c, ICE); g.restore(); } }); ad(hall.club, 8.4, -29.5, Math.min(1.7, 13 / hall.club.length), css(hall.main)); g.globalAlpha = 1; }
  for (const [z, s] of [[G, -1], [H, 1]]) { // both ends
    g.beginPath(); g.arc(0, z, 1.83, s < 0 ? Math.PI : 0, s < 0 ? 0 : Math.PI); g.fillStyle = '#93c9ec'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 0.05; g.stroke();
    g.fillStyle = LINE; g.fillRect(-X, z - 0.025, 2 * X, 0.05); g.fillStyle = BLUE; g.fillRect(-X, z + s * 17.5 - 0.15, 2 * X, 0.3);
    for (const x of [-6.7, 6.7]) { const c = z + s * 6.1; ring(x, c, 4.5); dot(x, c, 0.3); g.fillStyle = LINE; for (const i of [-1, 1]) { for (const j of [-1, 1]) { g.fillRect(x + i * 0.5 - (i < 0 ? 0.9 : 0), c + j * 0.42 - 0.025, 0.9, 0.05); g.fillRect(x + i * 0.5 - 0.025, c + j * 0.42 - (j < 0 ? 1.1 : 0), 0.05, 1.1); g.fillRect(x + i * 4.5 - (i < 0 ? 0.6 : 0), c + j * 0.85 - 0.025, 0.6, 0.05); } } dot(x, z + s * 19, 0.3); }
  }
  const mid = (N + F) / 2; g.fillStyle = LINE; g.fillRect(-X, mid - 0.15, 2 * X, 0.3); ring(0, mid, 4.5, 0.05, BLUE); dot(0, mid, 0.15, BLUE);
  hem(g); if (SUN[hall?.kind]) openIce(g, hall.kind); for (const m of marks) { g.strokeStyle = `rgba(150,182,202,${m.k})`; g.lineWidth = m.w; g.beginPath(); g.arc(m.x, m.z, m.r, m.a, m.a + m.l); g.stroke(); }
}
// Less light close to the boards, snow the skates have left there, and the shade of the net.
function hem(g) {
  const { x: X, near: N, far: F, r: R } = RINK, edge = d => { g.beginPath(); g.roundRect(-X + d, F + d, 2 * (X - d), N - F - 2 * d, R - d); }; g.save(); for (const [w, a] of [[1.7, 0.035], [1.1, 0.045], [0.6, 0.06], [0.28, 0.09], [0.1, 0.14]]) { g.strokeStyle = `rgba(52,84,108,${a})`; g.lineWidth = w * 2; edge(0); g.stroke(); }
  const dice = rng(11); for (let i = 0; i < 700; i++) { const t = dice() * 4, side = Math.floor(t), k = t - side, off = 0.1 + dice() * dice() * 0.9, x = side < 2 ? (side ? 1 : -1) * (X - off) : (X - R) * (2 * k - 1), z = side < 2 ? F + R + (N - F - 2 * R) * k : side === 2 ? F + off : N - off; g.fillStyle = `rgba(255,255,255,${0.12 + dice() * 0.3})`; g.beginPath(); g.ellipse(x, z, 0.03 + dice() * 0.16, 0.02 + dice() * 0.05, dice() * 3, 0, 7); g.fill(); }
  for (const [z, s] of [[GOAL_Z, 1], [N + F - GOAL_Z, -1]]) { const l = g.createRadialGradient(0, z + s * 0.42, 0.1, 0, z + s * 0.42, 1.25); l.addColorStop(0, 'rgba(40,72,98,.34)'); l.addColorStop(0.6, 'rgba(40,72,98,.2)'); l.addColorStop(1, 'rgba(40,72,98,0)'); g.fillStyle = l; g.fillRect(-1.4, z - 1.2, 2.8, 2.6); } g.restore();
}
// Ice under the open sky: the light of a low sun, snow the wind has left along the boards and, on a lake, cracks that go deep.
function openIce(g, kind) {
  const { x: X, near: N, far: F } = RINK, s = toSun(kind), deep = kind === 'lake', dice = rng(7); // the same on both pictures
  if (deep) { g.fillStyle = 'rgba(96,152,186,.2)'; g.fillRect(-X, F, 2 * X, N - F); }
  const l = g.createLinearGradient(s.x * 40, s.z * 60, -s.x * 10, N); l.addColorStop(0, 'rgba(255,206,150,.5)'); l.addColorStop(0.5, 'rgba(255,224,190,.16)'); l.addColorStop(1, 'rgba(255,224,190,0)'); g.fillStyle = l; g.fillRect(-X, F, 2 * X, N - F);
  if (deep) for (let i = 0; i < 26; i++) { let x = (dice() - 0.5) * 2 * X, z = F + dice() * (N - F), a = dice() * 7; g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const u = x + Math.cos(a) * 1.1, v = z + Math.sin(a) * 1.1; for (const [w, c] of [[0.13, 'rgba(235,246,252,.2)'], [0.025, 'rgba(250,254,255,.75)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, z); g.lineTo(u, v); g.stroke(); } x = u; z = v; a += (dice() - 0.5) * 1.1; } }
  for (let i = 0; i < 420; i++) { const t = dice() * 4, side = Math.floor(t), k = t - side, off = dice() * dice() * 1.6, x = side < 2 ? (side ? 1 : -1) * (X - off) : -X + 2 * X * k, z = side < 2 ? F + (N - F) * k : side === 2 ? F + off : N - off, r = 0.25 + dice() * 0.7; const o = g.createRadialGradient(x, z, 0, x, z, r); o.addColorStop(0, 'rgba(255,255,255,.5)'); o.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = o; g.fillRect(x - r, z - r, 2 * r, 2 * r); }
}
function shine(scene, renderer, ice) {
  if (!renderer) return () => {}; const at = new T.WebGLCubeRenderTarget(512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace }), cam = new T.CubeCamera(0.5, 120, at); cam.position.set(0, 0.4, -14);
  ice.forEach(m => { m.material.envMap = at.texture; m.material.color.setScalar(1.12); mirrorIce(m.material, cam.position); m.renderOrder = -5; }); return () => { const seen = ice.map(m => m.visible); ice.forEach(m => { m.visible = false; }); cam.update(renderer, scene); ice.forEach((m, i) => { m.visible = seen[i]; }); };
}

// How every puck looks: its colour, and a ring on the ice under it. For whoever finds the black one hard to see.
export const PUCK_LOOKS = { black: ['Black', 0x0a0a0a], orange: ['Orange', 0xff6a00], blue: ['Blue', 0x0a4dff], pink: ['Pink', 0xff1f8f] };
const rubber = mat(0x0a0a0a), hoop = new T.MeshBasicMaterial({ color: 0x0a0a0a, transparent: true, opacity: 0.85, depthWrite: false }), hoops = []; let ringed = false;
export function puckLook(look, ring) { const c = (PUCK_LOOKS[look] ?? PUCK_LOOKS.black)[1]; rubber.color.set(c); rubber.emissive.set(c).multiplyScalar(c === 0x0a0a0a ? 0 : 0.45); hoop.color.set(c); ringed = !!ring; hoops.forEach(f => f()); }
export function buildPuck(scene) {
  const puck = mesh(new T.CylinderGeometry(PUCK_R, PUCK_R, 0.03, 20), rubber), ring = mesh(new T.RingGeometry(0.15, 0.19, 32).rotateX(-Math.PI / 2), hoop); let on = true; ring.renderOrder = 1; scene.add(ring); const again = () => { ring.visible = on && ringed; }; hoops.push(again); again();
  const shadow = mesh(new T.CircleGeometry(0.07, 16), new T.MeshBasicMaterial({ color: 0x0b2233, transparent: true, opacity: 0.4, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(puck, shadow);
  return { puck, shadow, set(p) { puck.position.set(p.x, p.y, p.z); shadow.position.set(p.x, 0.012, p.z); ring.position.set(p.x, 0.013, p.z); }, show(v) { puck.visible = shadow.visible = on = v; again(); } };
}
