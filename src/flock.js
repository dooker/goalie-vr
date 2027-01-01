// Many players at once, for the warm-up (warmup.js): thirty men in a handful of draw calls. The bodies of player.js are worked out bone by bone and cost
// too much for that; here all ways to stand are in one book (book.js). Two instanced meshes, one for each team, each with its colours, and one picture with all its numbers.
import * as T from 'three';
import { PICTURES, ALL } from './warmup.js';
import { MID } from './match.js';
import { PUCK_R } from './logic.js';
import { alive, makeBook, manyOf } from './book.js';

const COLS = 4, ROWS = 4;

export function buildFlock(scene, bodies, renderer, camera) {
  const P = bodies.parts, group = new T.Group(); group.visible = false; scene.add(group); let set = null, wore = null, jobs = [];
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), NONE = new T.Matrix4().makeScale(0, 0, 0);
  function make() {
    const B = makeBook(bodies, PICTURES, [P.few, P.fewer, P.marks]), { n, list, stick, lists: [few, fewer, marks] } = B;
    const uv = new Float32Array(n * 2); list.forEach((i, k) => { uv[k * 2] = P.uv[i * 2] / 65535; uv[k * 2 + 1] = P.uv[i * 2 + 1] / 65535; });
    const teams = [0, 1].map(team => {
      const flesh = [...(team ? few : fewer), ...stick], { g, mixed, also } = manyOf(n, ALL, [...flesh, ...marks]), c = document.createElement('canvas'), W = team ? 512 : 256; c.width = COLS * W; c.height = ROWS * W / 2; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.addGroup(0, flesh.length, 0); g.addGroup(flesh.length, marks.length, 1);
      const a = alive(new T.MeshLambertMaterial({ vertexColors: true }), B.uni, 'flock'), b = alive(new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: team ? -2 : -8, polygonOffsetUnits: team ? -2 : -8 }), B.uni, 'flock-marks', { more: `vMapUv = (vMapUv + vec2(mod(also.z, ${COLS}.0), ${ROWS - 1}.0 - floor(also.z / ${COLS}.0))) / vec2(${COLS}.0, ${ROWS}.0);` });
      const mesh = new T.InstancedMesh(g, [a, b], ALL); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(mesh); return { mesh, g, map, W, mixed, also, c: c.getContext('2d') };
    });
    const shadow = new T.InstancedMesh(new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), P.soft, ALL * 2), pucks = new T.InstancedMesh(new T.CylinderGeometry(PUCK_R, PUCK_R, 0.03, 12), new T.MeshLambertMaterial({ color: 0x0a0a0a }), ALL * 2); for (const m of [shadow, pucks]) { m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(m); }
    const s = { ...B, teams, shadow, pucks, drawn: 0, wait: 0, built: false }; const done = () => { s.built = true; };
    try { group.visible = true; renderer.compileAsync(group, camera, scene).then(done, done); } catch { done(); } finally { group.visible = false; } return s; // the graphics chip gets its programs ready meanwhile
  }
  // Their colours and numbers. nos: [theirs, yours], fifteen each. The numbers are painted one a frame.
  function dress(clubs, nos) {
    clubs.forEach((club, t) => {
      const { g, c, map, W } = set.teams[t]; set.colour(g.attributes.color, bodies[t ? 6 : 0].colors);
      c.clearRect(0, 0, c.canvas.width, c.canvas.height); nos[t].forEach((no, i) => jobs.push(() => { c.drawImage(P.print(no, club, W), i % COLS * W, Math.floor(i / COLS) * W / 2); if (i === nos[t].length - 1) map.needsUpdate = true; }));
    });
  }
  return {
    get ready() { return !!set && set.drawn === PICTURES.length && !jobs.length && (set.built || set.wait > 400); },
    // Before the warm-up, while everybody wears the colours of his team.
    open(clubs, nos) { set ??= make(); const key = JSON.stringify([clubs, nos, !!bodies.aged]); if (wore !== key) { jobs = []; dress(clubs, nos); wore = key; } },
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
