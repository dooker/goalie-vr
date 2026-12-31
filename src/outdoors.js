// A game under the open sky: a frozen lake between the woods, or a big stadium in the snow. The sky with its low sun, the ground,
// the woods, the masts with their lamps, the snow that falls and the breath in the air. In few pieces, like arena.js, which calls it.
// Nothing here changes the game itself. The snow and the breath move on the graphics chip: `weather` only tells them the time.
import * as T from 'three';
import { RINK } from './logic.js';
import { picture, sticks } from './arena.js';

const { x: X, near: N, far: F } = RINK, MID = (N + F) / 2, FAR = 72, LOW = -6, HIGH = 44; // the picture of the sky goes from LOW to HIGH degrees
// Where the sun is: degrees to the right of straight ahead, and above the ice.
export const SUN = { lake: { side: -31, up: 6.5 }, stadium: { side: -19, up: 15 } };
const rad = a => a * Math.PI / 180, some = (a, b) => a + Math.random() * (b - a);
export const toSun = (kind, far = 1) => { const { side, up } = SUN[kind]; return new T.Vector3(Math.sin(rad(side)) * Math.cos(rad(up)), Math.sin(rad(up)), -Math.cos(rad(side)) * Math.cos(rad(up))).multiplyScalar(far); };

let now = null; // what moves, while there is an open sky
// What stands around the rink besides the people. H: whose ice it is.
export function outside(kind, H, plain) {
  const sky = dome(kind), snow = flakes(), breath = puffs(); now = { sky, snow, breath, next: [], at: 0 };
  return [sky, ground(kind), ...(kind === 'lake' ? [woods(), shore(plain)] : []), portal(kind, plain), masts(kind), snow, breath];
}
export const inside = () => { now = null; };
export const isOut = () => !!now;

function dome(kind) {
  const g = new T.SphereGeometry(FAR, 48, 24, 0, Math.PI * 2, 0, rad(90 - LOW)), P = g.attributes.position, U = g.attributes.uv; // the middle of the picture is straight ahead
  for (let i = 0; i < P.count; i++) { const up = Math.asin(P.getY(i) / FAR) * 180 / Math.PI; U.setXY(i, 1 - U.getX(i) + 0.25, Math.min(0.998, (up - LOW) / (HIGH - LOW))); }
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: picture(4096, 1024, (c, w, h) => paintSky(c, w, h, kind)) })); m.frustumCulled = false; m.renderOrder = -10; return m;
}
function paintSky(g, w, h, kind) {
  const y = up => h * (1 - (up - LOW) / (HIGH - LOW)), x = side => w * (0.5 + side / 360), { side, up } = SUN[kind], sx = x(side), sy = y(up), px = w / 360;
  const sky = g.createLinearGradient(0, 0, 0, y(0)); for (const [at, c] of [[0, '#3f6fa8'], [0.35, '#6f9cc6'], [0.62, '#a9c2d6'], [0.82, '#e6cfb4'], [0.94, '#f6c795'], [1, '#f3b888']]) sky.addColorStop(at, c); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (const [r, k] of [[70, 0.42], [26, 0.5], [9, 0.75]]) { g.save(); g.translate(sx, sy); g.scale(1, h / (HIGH - LOW) / px); const l = g.createRadialGradient(0, 0, 0, 0, 0, r * px); l.addColorStop(0, `rgba(255,232,190,${k})`); l.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = l; g.fillRect(-r * px, -r * px, 2 * r * px, 2 * r * px); g.restore(); }
  for (let i = 0; i < 46; i++) { const cx = Math.random() * w, a = some(7, 38), cy = y(a), long = some(90, 420), lit = Math.max(0, 1 - Math.abs(cx - sx) / (w * 0.28)); // long thin clouds, pink underneath near the sun
    for (let k = 0; k < 9; k++) { const u = cx + some(-0.5, 0.5) * long, v = cy + some(-7, 7), r = some(20, 70), o = g.createRadialGradient(0, 0, 0, 0, 0, r); o.addColorStop(0, lit > 0.3 ? 'rgba(255,222,196,.17)' : 'rgba(236,241,247,.13)'); o.addColorStop(1, 'rgba(236,241,247,0)'); for (const off of [0, -w, w]) { g.save(); g.translate(u + off, v); g.scale(2.6, 0.32); g.fillStyle = o; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } } }
  const wave = (a, seed) => Math.sin(a * 3 + seed) + 0.5 * Math.sin(a * 7 + seed * 2) + 0.25 * Math.sin(a * 17 + seed * 3);
  if (kind === 'lake') for (const [base, high, color, seed] of [[2.6, 1.3, '#9fb3c6', 1], [1.7, 0.8, '#6f889c', 4]]) { g.fillStyle = color; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w; i += 4) g.lineTo(i, y(base + high * 0.6 * wave(i / w * Math.PI * 2, seed))); g.lineTo(w, h); g.fill(); } // hills
  for (const [tall, color, step] of kind === 'lake' ? [[1.7, '#3f5866', 7], [1.25, '#22353e', 9]] : [[0.8, '#5d7382', 9]]) for (let i = 0; i < w; i += step) { const t = y(tall * some(0.55, 1.15)), b = some(4, 8); g.fillStyle = color; g.beginPath(); g.moveTo(i - b, y(-0.6)); g.lineTo(i, t); g.lineTo(i + b, y(-0.6)); g.fill(); } // woods
  g.fillStyle = '#dfe6ec'; g.fillRect(0, y(-0.35), w, h);
}
function ground(kind) { // snow all the way to the woods, with a warm light on it towards the sun
  const g = new T.CircleGeometry(88, 40).rotateX(-Math.PI / 2).translate(0, -0.03, MID), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: picture(1024, 1024, (c, w) => {
    c.fillStyle = kind === 'lake' ? '#d3e0ea' : '#d9e2e9'; c.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const r = some(5, 60); c.save(); c.translate(Math.random() * w, Math.random() * w); c.scale(3, 0.5); c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(140,168,192,.07)'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); }
    const s = toSun(kind), l = c.createRadialGradient(w / 2 + s.x * w * 0.45, w / 2 + s.z * w * 0.45, 0, w / 2 + s.x * w * 0.45, w / 2 + s.z * w * 0.45, w * 0.55); l.addColorStop(0, 'rgba(255,206,150,.6)'); l.addColorStop(1, 'rgba(255,214,170,0)'); c.fillStyle = l; c.fillRect(0, 0, w, w);
  }) })); m.renderOrder = -9; m.frustumCulled = false; return m;
}
const CABIN = 1.2; // which way it is from the middle of the rink
function woods() { // spruces on the shore, snow on their branches. One draw call
  const pos = [], col = [], idx = [], c = new T.Color(); for (const [y, r, top] of [[0.6, 1.5, 3], [2, 1.15, 4.5], [3.5, 0.75, 6.2]]) { const at = pos.length / 3; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); c.set(i % 2 ? 0xc4d3dd : 0x2a4340).toArray(col, col.length); } pos.push(0, top, 0); c.set(0x47625f).toArray(col, col.length); for (let i = 0; i < 7; i++) idx.push(at + i, at + 7, at + (i + 1) % 7); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const many = 130, m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), many), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3(), gap = rad(SUN.lake.side);
  for (let i = 0; i < many; i++) { let a; do { a = Math.random() * Math.PI * 2; } while ([[gap, 0.13], [CABIN, 0.3]].some(([b, w]) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < w)); const far = some(50, 70), big = some(0.7, 1.5); m.setMatrixAt(i, M.compose(v.set(Math.sin(a) * far * 0.85, -0.1, MID - Math.cos(a) * far), q.setFromAxisAngle(up, a * 9), s.set(big, big * some(0.9, 1.3), big))); m.setColorAt(i, c.setScalar(some(0.75, 1.1))); }
  m.frustumCulled = false; return m;
}
function shore(plain) { // a cabin on a hill, with light in its windows
  const WOOD = 0x7a3b2a, DARK = 0x4a2c20, SNOW = 0xeaf1f6, WARM = 0xffc868, list = [], box = (x, y, z, w, h, color, k = 1) => list.push([[x - w / 2, y, z], [x + w / 2, y, z], h, k, color]);
  const cx = 45, cz = -50, up = 5; box(cx, 1.5, cz, 7, 3, WOOD); box(cx, 3.3, cz, 6, 1.4, WOOD); box(cx, 4, cz, 4, 1, WOOD, 0.9); for (const s of [-1, 1]) list.push([[cx + s * 4.2, 2.9, cz], [cx, 5.2, cz], 3.4, 1, SNOW]); for (const x of [-2, 2]) box(cx + x, 1.7, cz + 1.56, 1.1, 0.06, DARK), list.push([[cx + x, 1.15, cz + 1.6], [cx + x, 2.25, cz + 1.6], 0.9, 1, WARM]); list.push([[cx, 0, cz + 1.6], [cx, 2, cz + 1.6], 0.9, 1, DARK]); list.push([[cx + 2.4, 4, cz], [cx + 2.4, 5.8, cz], 0.6, 1, 0x8d8f92]);
  for (const [a, b] of list) { a[1] += up; b[1] += up; } // it stands on a hill, or the people would hide it
  const g = sticks(list), pos = [...g.attributes.position.array], col = [...g.attributes.color.array], idx = [...g.index.array], at = pos.length / 3, c = new T.Color(), n = 18; for (const [r, y, k] of [[18, -0.1, 0.82], [13, 2.6, 0.93], [7.5, up + 0.02, 1.02], [0.01, up + 0.1, 1.04]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pos.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r * 0.8); c.set(0xe2ebf2).multiplyScalar(k * (0.94 + 0.08 * Math.cos(a + 2.4))).toArray(col, col.length); } for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const p = at + j * n + i, q = at + j * n + (i + 1) % n; idx.push(p, p + n, q, q, p + n, q + n); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = new T.Mesh(g, Object.assign(plain.clone(), { side: T.DoubleSide })); m.frustumCulled = false; return m;
}
// Steel over the middle of the rink: the scoreboard hangs from it. And the masts of the lamps.
const POLES = { lake: [[-X - 3.4, N - 4], [X + 3.4, N - 4], [-X - 3.4, -28], [X + 3.4, -28], [-X - 3.4, F + 2], [X + 3.4, F + 2]].map(([x, z]) => [x, 8.2, z]), stadium: [[-34, 24, N + 10], [34, 24, N + 10], [-34, 24, F - 10], [34, 24, F - 10]] };
function portal(kind, plain) {
  const list = [], Y = 15.5, side = X + 2.6, GREY = 0x6d7c88, z = F + 4, d = z - 0.9, NET = 0xb9c6cf, RED = 0xd8212f; for (const at of [-15.5, -18.5]) { list.push([[-side, Y, at], [side, Y, at], 0.2, 1, GREY], [[-side, Y + 1.2, at], [side, Y + 1.2, at], 0.2, 0.8, GREY]); for (let i = 0; i < 16; i++) { const a = -side + i * side / 8; list.push([[a, i % 2 ? Y : Y + 1.2, at], [a + side / 8, i % 2 ? Y + 1.2 : Y, at], 0.09, 0.9, GREY]); } for (const s of [-1, 1]) list.push([[s * side, 0, at], [s * side, Y + 1.2, at], 0.24, 1, GREY]); }
  for (const s of [-1, 1]) for (let y = 0; y < 14; y += 3) list.push([[s * side, y, -15.5], [s * side, y + 3, -18.5], 0.09, 0.9, GREY]);
  for (const [x, y, z] of POLES[kind]) list.push([[x, 0, z], [x, y, z], kind === 'lake' ? 0.18 : 0.8, 1, kind === 'lake' ? 0x6b4a2c : GREY]);
  if (kind === 'lake') for (const s of [0, 1]) for (const [a, b] of [[0, 2], [2, 4]]) { const p = POLES.lake[a + s], q = POLES.lake[b + s]; let was = null; for (let i = 0; i <= 10; i++) { const k = i / 10, o = [p[0], p[1] - 1.6 * 4 * k * (1 - k), p[2] + (q[2] - p[2]) * k]; if (was) list.push([was, o, 0.03, 0.4, 0x202830]); was = o; } }
  // the net at the other end
  for (const x of [-0.94, 0.94]) list.push([[x, 0, z], [x, 1.25, z], 0.07, 1, RED], [[x, 0, z], [x, 0, d], 0.06, 1, RED], [[x, 1.25, z], [x, 0.9, d], 0.04, 1, NET]); list.push([[-0.97, 1.25, z], [0.97, 1.25, z], 0.07, 1.5, RED], [[-0.94, 0, d], [0.94, 0, d], 0.06, 1, RED]);
  for (let i = -4; i <= 4; i++) list.push([[i * 0.2, 0, d], [i * 0.2, 0.9, d], 0.02, 1, NET], [[i * 0.2, 0.9, d], [i * 0.2, 1.22, z], 0.02, 1, NET]); for (let y = 0.2; y < 1; y += 0.2) list.push([[-0.94, y, d], [0.94, y, d], 0.02, 1, NET]);
  const m = new T.Mesh(sticks(list), Object.assign(plain.clone(), { side: T.DoubleSide })); m.frustumCulled = false; return m;
}
function masts(kind) { // the glow of every lamp, turned to whoever stands in the goal
  const lamps = kind === 'lake' ? POLES.lake.map(p => [...p, 1.7]) : POLES.stadium.flatMap(([x, y, z]) => [-1.9, 0, 1.9].flatMap(k => [0, 1.9].map(u => [x + k, y + u, z, 2.4])));
  if (kind === 'lake') for (const s of [0, 1]) for (const [a, b] of [[0, 2], [2, 4]]) { const p = POLES.lake[a + s], q = POLES.lake[b + s]; for (let i = 1; i < 10; i++) { const k = i / 10; lamps.push([p[0], p[1] - 0.12 - 6.4 * k * (1 - k), p[2] + (q[2] - p[2]) * k, 0.42]); } }
  const sun = toSun(kind, 78); lamps.push([sun.x, sun.y, sun.z, 8.5]);
  const pos = [], uv = [], idx = [], u = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3();
  for (const [x, y, z, s] of lamps) { d.set(-x, 1.6 - y, -z).normalize(); u.set(0, 1, 0).cross(d).normalize().multiplyScalar(s); v.crossVectors(d, u).normalize().multiplyScalar(s); const at = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + u.x * i + v.x * j, y + u.y * i + v.y * j, z + u.z * i + v.z * j); uv.push((i + 1) / 2, (j + 1) / 2); } idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const tint = kind === 'lake' ? '255,214,140' : '240,246,255';
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, map: picture(128, 128, (c, w) => { const o = w / 2, r = c.createRadialGradient(o, o, 2, o, o, o); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, `rgba(${tint},.85)`); r.addColorStop(0.34, `rgba(${tint},.24)`); r.addColorStop(1, `rgba(${tint},0)`); c.fillStyle = r; c.fillRect(0, 0, w, w); }) })); m.frustumCulled = false; m.renderOrder = -2; return m;
}

/* ---------- snow and breath: soft dots ---------- */
const TALL = 'uniform float t, high; float dot2(float metres, float far) { return metres * projectionMatrix[1][1] * high * 0.5 / max(0.05, far); }';
const dots = (g, vertex, fragment) => { const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, high: { value: 1000 } }, vertexShader: vertex, fragmentShader: fragment })); m.frustumCulled = false; m.onBeforeRender = r => { m.material.uniforms.high.value = r.getRenderTarget()?.height ?? r.domElement.height; }; return m; };
const FLAKES = 1700, BOX = [22, 11, 26]; // a box of falling snow that goes where the eyes go: a flake that leaves it below comes in again above
function flakes() {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: FLAKES * 3 }, (_, i) => Math.random() * BOX[i % 3]), 3)); g.setAttribute('own', new T.Float32BufferAttribute(Array.from({ length: FLAKES }, Math.random), 1));
  const m = dots(g, `attribute float own; varying float a; ${TALL} void main() { vec3 box = vec3(${BOX.map(n => n.toFixed(1)).join()}), at = position + vec3(0.55 * t + 0.5 * sin(t * 0.7 + own * 40.0), -(0.75 + 0.5 * own) * t, 0.2 * t + 0.4 * cos(t * 0.6 + own * 25.0)); vec3 from = cameraPosition - box * vec3(0.5, 0.35, 0.5); at = from + mod(at - from, box); vec4 p = viewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * p; float far = -p.z; gl_PointSize = clamp(dot2(0.03 + 0.022 * own, far), 2.2, 22.0); a = at.y < 0.0 ? 0.0 : smoothstep(0.7, 1.6, far) * (0.95 - 0.35 * smoothstep(5.0, 13.0, far)); }`, 'varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(1.0, 1.0, 1.0, a * (1.0 - smoothstep(0.35, 1.0, d))); }');
  m.renderOrder = 3; return m;
}
const PUFFS = 48, LONG = 1.7;
function puffs() {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('way', new T.Float32BufferAttribute(new Float32Array(PUFFS * 3), 3)); g.setAttribute('born', new T.Float32BufferAttribute(new Float32Array(PUFFS).fill(-99), 1)); g.setAttribute('big', new T.Float32BufferAttribute(new Float32Array(PUFFS).fill(1), 1));
  const m = dots(g, `attribute vec3 way; attribute float born, big; varying float a; ${TALL} void main() { float k = (t - born) / ${LONG}; vec3 at = position + way * (1.0 - exp(-2.2 * k)) + vec3(0.12, 0.3, 0.05) * k; vec4 p = viewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = k < 0.0 || k > 1.0 ? 0.0 : min(260.0, dot2((0.14 + 0.5 * sqrt(max(k, 0.0))) * big, -p.z)); a = k < 0.0 || k > 1.0 ? 0.0 : min(0.9, big) * smoothstep(0.0, 0.12, k) * (1.0 - k) * smoothstep(0.12, 0.3, -p.z); }`, 'varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (a <= 0.0) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, a * (1.0 - smoothstep(0.2, 1.0, d))); }');
  m.renderOrder = 4; return m;
}
function puff(x, y, z, wx, wy, wz, t, big) { const g = now.breath.geometry.attributes, i = now.at++ % PUFFS; g.position.setXYZ(i, x, y, z); g.way.setXYZ(i, wx, wy, wz); g.born.setX(i, t); g.big.setX(i, big); for (const k of ['position', 'way', 'born', 'big']) g[k].needsUpdate = true; }
// Every frame. eye: where you look from, and gaze: which way; men: { x, z, yaw, hard, up } of everybody on the ice (hard: 0..1, how fast he skates; up: he stands upright, like a referee).
export function weather(t, eye, gaze, men = []) {
  if (!now) return; const { sky, snow, breath, next } = now; sky.position.set(eye.x, 0, eye.z); snow.material.uniforms.t.value = t % 3600; breath.material.uniforms.t.value = t;
  men.forEach((m, i) => { if (next[i] == null || next[i] > t + 9) next[i] = t + Math.random() * 3; if (t < next[i]) return; next[i] = t + 1.5 + 1.6 * Math.random() * (1.3 - (m.hard ?? 0)); if (Math.hypot(m.x - eye.x, m.z - eye.z) > 26) return; const s = Math.sin(m.yaw), c = Math.cos(m.yaw), out = m.up ? 0.2 : 0.5; puff(m.x + s * out, m.up ? 1.56 : 1.12, m.z + c * out, s * 0.45 + 0.7 * (m.vx ?? 0), 0.06, c * 0.45 + 0.7 * (m.vz ?? 0), t, 1); });
  if (gaze && !(now.own > t && now.own < t + 9)) { now.own = t + 3.4; puff(eye.x + gaze.x * 0.2, eye.y - 0.13 + gaze.y * 0.2, eye.z + gaze.z * 0.2, gaze.x * 0.55, gaze.y * 0.4 - 0.12, gaze.z * 0.55, t, 0.5); }
}
