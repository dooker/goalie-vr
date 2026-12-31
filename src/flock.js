// Many players at once, for the warm-up (warmup.js): thirty men in a handful of draw calls. The bodies of player.js are worked out bone by bone and cost
// too much for that. Here every way to stand (PICTURES) is put into one texture, once: a row of points and normals for each picture. The graphics chip mixes three
// of them for each man. Two instanced meshes, one for each team, each with its colours, and one picture with all its numbers.
import * as T from 'three';
import { PICTURES, ALL } from './warmup.js';
import { MID } from './match.js';
import { PUCK_R } from './logic.js';
import { movePlayer } from './player.js';

const WIDE = 2048, COLS = 4, ROWS = 4;
const HEAD = `attribute vec4 mixed; attribute vec3 also; uniform highp sampler2D book; uniform int points;
vec4 page(float f, int k) { int i = (int(f + 0.5) * points + gl_VertexID) * 2 + k; return texelFetch(book, ivec2(i % ${WIDE}, i / ${WIDE}), 0); }`;
const alive = (m, more = '') => { m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(page(mixed.x, 1).xyz, page(also.x, 1).xyz, also.y) + vec3(0.0, 1e-4, 0.0));').replace('#include <begin_vertex>', 'vec3 transformed = mix(mix(page(mixed.x, 0).xyz, page(mixed.y, 0).xyz, mixed.z), page(also.x, 0).xyz, also.y);').replace('#include <uv_vertex>', '#include <uv_vertex>\n' + more); }; return m; };

export function buildFlock(scene, bodies, renderer, camera) {
  const P = bodies.parts, group = new T.Group(); group.visible = false; scene.add(group); let set = null, wore = null, jobs = [];
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), NONE = new T.Matrix4().makeScale(0, 0, 0);
  function make() {
    // which points are needed, and where they are in the book
    const at = new Map(), list = [], of = i => { if (!at.has(i)) { at.set(i, list.length); list.push(i); } return at.get(i); }, few = P.few.map(of), fewer = P.fewer.map(of), marks = P.marks.map(of), skin = list.length;
    // the stick: a shaft with white tape at its end, and a blade
    const sticks = [[new T.BoxGeometry(0.022, 1, 0.032, 1, 7, 1).translate(0, 0.5, 0), 'shaft'], [new T.BoxGeometry(0.31, 0.075, 0.014, 3, 1, 1).translate(0.14, 0.03, 0), 'blade']], stick = []; let n = skin; for (const s of sticks) { s.push(n); for (const i of s[0].index.array) stick.push(n + i); n += s[0].attributes.position.count; }
    const high = Math.ceil(n * 2 * PICTURES.length / WIDE), data = new Uint16Array(WIDE * high * 4), book = new T.DataTexture(data, WIDE, high, T.RGBAFormat, T.HalfFloatType); book.minFilter = book.magFilter = T.NearestFilter; book.generateMipmaps = false; const uni = { book: { value: book }, points: { value: n } }, half = T.DataUtils.toHalfFloat;
    // One picture: the bones as player.js puts them, and every point that hangs on them.
    const body = bodies.at(-4), at4 = P.rest.map(() => new Float32Array(12)); function draw(f) {
      const o = PICTURES[f]; movePlayer(body, o, 0); body.bones.forEach((b, i) => { const m = b.matrix.elements, [x, y, z] = P.rest[i], a = at4[i]; for (let r = 0; r < 3; r++) { a[r * 4] = m[r]; a[r * 4 + 1] = m[r + 4]; a[r * 4 + 2] = m[r + 8]; a[r * 4 + 3] = m[r + 12] - m[r] * x - m[r + 4] * y - m[r + 8] * z; } });
      let w = f * n * 8; const put = (x, y, z) => { data[w++] = half(x); data[w++] = half(y); data[w++] = half(z); data[w++] = 0; };
      for (const i of list) { const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2], a = P.normal[i * 4], b = P.normal[i * 4 + 1], c = P.normal[i * 4 + 2], p = [0, 0, 0], d = [0, 0, 0]; for (let k = 0; k < 4; k++) { const g = P.weight[i * 4 + k] / 255; if (!g) continue; const m = at4[P.bone[i * 4 + k]]; for (let r = 0; r < 3; r++) { p[r] += g * (m[r * 4] * x + m[r * 4 + 1] * y + m[r * 4 + 2] * z + m[r * 4 + 3]); d[r] += g * (m[r * 4] * a + m[r * 4 + 1] * b + m[r * 4 + 2] * c); } } const l = Math.hypot(...d) || 1; put(...p); put(d[0] / l, d[1] / l, d[2] / l); }
      for (const [g, part] of sticks) { const s = body[part], N = g.attributes.normal; s.updateMatrix(); for (let i = 0; i < N.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(s.matrix); put(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyQuaternion(s.quaternion); put(v.x, v.y, v.z); } }
    }
    const uv = new Float32Array(n * 2); list.forEach((i, k) => { uv[k * 2] = P.uv[i * 2] / 65535; uv[k * 2 + 1] = P.uv[i * 2 + 1] / 65535; });
    const teams = [0, 1].map(team => {
      const g = new T.BufferGeometry(), flesh = [...(team ? few : fewer), ...stick], c = document.createElement('canvas'), W = team ? 512 : 256; c.width = COLS * W; c.height = ROWS * W / 2; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex([...flesh, ...marks]); g.addGroup(0, flesh.length, 0); g.addGroup(flesh.length, marks.length, 1);
      const mixed = new T.InstancedBufferAttribute(new Float32Array(ALL * 4), 4).setUsage(T.DynamicDrawUsage), also = new T.InstancedBufferAttribute(new Float32Array(ALL * 3), 3).setUsage(T.DynamicDrawUsage); g.setAttribute('mixed', mixed); g.setAttribute('also', also); for (let i = 0; i < ALL; i++) also.setZ(i, i);
      const a = new T.MeshLambertMaterial({ vertexColors: true }), b = new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: team ? -2 : -8, polygonOffsetUnits: team ? -2 : -8 }); a.userData.uni = b.userData.uni = uni; alive(a); alive(b, `vMapUv = (vMapUv + vec2(mod(also.z, ${COLS}.0), ${ROWS - 1}.0 - floor(also.z / ${COLS}.0))) / vec2(${COLS}.0, ${ROWS}.0);`); a.customProgramCacheKey = () => 'flock'; b.customProgramCacheKey = () => 'flock-marks';
      const mesh = new T.InstancedMesh(g, [a, b], ALL); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(mesh); return { mesh, g, map, W, mixed, also, c: c.getContext('2d') };
    });
    const shadow = new T.InstancedMesh(new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), P.soft, ALL * 2), pucks = new T.InstancedMesh(new T.CylinderGeometry(PUCK_R, PUCK_R, 0.03, 12), new T.MeshLambertMaterial({ color: 0x0a0a0a }), ALL * 2); for (const m of [shadow, pucks]) { m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(m); }
    const s = { teams, shadow, pucks, book, draw, list, skin, shaft: sticks[0], n, drawn: 0, wait: 0, built: false }; const done = () => { s.built = true; };
    try { group.visible = true; renderer.compileAsync(group, camera, scene).then(done, done); } catch { done(); } finally { group.visible = false; } return s; // the graphics chip gets its programs ready meanwhile
  }
  // Their colours and numbers. nos: [theirs, yours], fifteen each. The numbers are painted one a frame.
  function dress(clubs, nos) {
    clubs.forEach((club, t) => {
      const { g, c, map, W } = set.teams[t], C = g.attributes.color, own = bodies[t ? 6 : 0].colors; set.list.forEach((i, k) => C.setXYZ(k, own[i * 3], own[i * 3 + 1], own[i * 3 + 2]));
      const [box, , from] = set.shaft, col = new T.Color(); for (let i = set.skin; i < set.n; i++) { const blade = i >= from + box.attributes.position.count; col.set(blade ? 0xd8212f : box.attributes.position.getY(i - from) > 0.84 ? 0xe9edf0 : 0x23282d); C.setXYZ(i, col.r, col.g, col.b); } C.needsUpdate = true;
      c.clearRect(0, 0, c.canvas.width, c.canvas.height); nos[t].forEach((no, i) => jobs.push(() => { c.drawImage(P.print(no, club, W), i % COLS * W, Math.floor(i / COLS) * W / 2); if (i === nos[t].length - 1) map.needsUpdate = true; }));
    });
  }
  return {
    get ready() { return !!set && set.drawn === PICTURES.length && !jobs.length && (set.built || set.wait > 400); },
    // Before the warm-up, while everybody wears the colours of his team.
    open(clubs, nos) { set ??= make(); const key = JSON.stringify([clubs, nos]); if (wore !== key) { jobs = []; dress(clubs, nos); wore = key; } },
    // A little of the work in each frame, so that no picture comes late.
    work() { if (!set) return; for (let i = 0; i < 4 && set.drawn < PICTURES.length; i++) { set.draw(set.drawn++); if (set.drawn === PICTURES.length) { set.book.needsUpdate = true; renderer.initTexture(set.book); } } set.wait++; jobs.shift()?.(); },
    close() { group.visible = false; },
    step(men) {
      group.visible = this.ready; if (!group.visible) return;
      men.forEach((m, k) => {
        const T0 = set.teams[m.team], i = m.i, far = !m.team, x = far ? -m.x : m.x, z = far ? 2 * MID - m.z : m.z, F = m.frames; if (!m.on) { T0.mesh.setMatrixAt(i, NONE); set.shadow.setMatrixAt(k, NONE); set.pucks.setMatrixAt(k, NONE); return; }
        e.set(0, m.yaw + (far ? Math.PI : 0), m.roll); T0.mesh.setMatrixAt(i, M.compose(v.set(x, 0, z), q.setFromEuler(e), one)); T0.mixed.setXYZW(i, F[0], F[1], F[2], 0); T0.also.setXYZ(i, F[3], F[4], i); set.shadow.setMatrixAt(k, M.makeTranslation(x, 0.008, z));
        const p = m.puck; set.pucks.setMatrixAt(k, p.on ? M.makeTranslation(far ? -p.x : p.x, p.y, far ? 2 * MID - p.z : p.z) : NONE);
      });
      for (const t of set.teams) t.mesh.instanceMatrix.needsUpdate = t.mixed.needsUpdate = t.also.needsUpdate = true; set.shadow.instanceMatrix.needsUpdate = set.pucks.instanceMatrix.needsUpdate = true;
    },
  };
}
