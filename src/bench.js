// The men on the benches, drawn: sitters.js says who does what. Three draw calls for all of them: each team in its colours, and the coaches in their suits.
import * as T from 'three';
import { alive, makeBook, manyOf } from './book.js';
import { BENCHED, EACH, SEATS, MORE, COACHES } from './sitters.js';
import { coloursOf } from './clubs.js';
import { rimmed } from './player.js';

export function buildBench(group, bodies, renderer) {
  const P = bodies.parts, B = makeBook(bodies, BENCHED, [P.least]), { n, lists: [body], stick } = B; for (let f = 0; f < BENCHED.length; f++) B.draw(f); B.book.needsUpdate = true; try { renderer.initTexture(B.book); } catch {}
  const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), one = new T.Vector3(), NONE = new T.Matrix4().makeScale(0, 0, 0), cloth = alive(rimmed(new T.MeshLambertMaterial({ vertexColors: true })), B.uni, 'bench', { nods: true });
  const mesh = (many, index) => { const o = manyOf(n, many, index, true), m = new T.InstancedMesh(o.g, cloth, many); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); group.add(m); return Object.assign(o, { m }); };
  const men = [0, 1].map(() => mesh(SEATS + MORE, [...body, ...stick])), staff = mesh(COACHES * 2, body), SUITS = [0xffffff, 0xb9c4d2, 0xd8cdbf], c = new T.Color();
  // A suit, a white shirt with a tie in the colour of the team, and hair for a helmet.
  function suits(clubs) {
    const C = staff.g.attributes.color, from = bodies[0].colors; B.list.forEach((i, k) => { const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2], skin = i >= P.face[0] && i < P.face[1]; if (skin) return C.setXYZ(k, from[i * 3], from[i * 3 + 1], from[i * 3 + 2]); c.set(y > 1.56 ? 0x2c2320 : y < 0.16 ? 0x15110f : z > 0.06 && Math.abs(x) < 0.05 && y > 1.12 && y < 1.5 ? 0xf2f4f6 : y < 0.98 ? 0x232a33 : 0x2b3440); C.setXYZ(k, c.r, c.g, c.b); }); C.needsUpdate = true;
    for (let t = 0; t < 2; t++) for (let k = 0; k < COACHES; k++) staff.m.setColorAt(t * COACHES + k, k === 2 ? c.set(coloursOf(clubs[t]).main).lerp(one2, 0.35).multiplyScalar(1.7) : c.set(SUITS[(k + t) % 3])); staff.m.instanceColor.needsUpdate = true; // the third wears the jacket of the team
  } const one2 = new T.Color(1, 1, 1);
  const set = (o, i, m) => {
    if (!m.on) return o.m.setMatrixAt(i, NONE); const F = m.frames, N = B.necks, s = m.size; o.m.setMatrixAt(i, M.compose(v.set(m.x, m.y, m.z), q.setFromAxisAngle(up, m.yaw), one.set(s, s, s))); o.mixed.setXYZW(i, F[0], F[1], F[2], 0); o.also.setXYZ(i, F[3], F[4], i);
    const at = j => { const a = N[F[0]][j], b = N[F[1]][j], d = N[F[3]][j], x = a + (b - a) * F[2]; return x + (d - x) * F[4]; }; o.nod.setXYZ(i, at(0), at(1), m.turn);
  };
  return {
    // clubs: [the others, yours], after bodies.kit has given them their colours
    dress(clubs) { men.forEach((o, t) => B.colour(o.g.attributes.color, bodies[t ? 6 : 0].colors)); suits(clubs); },
    put(list) { for (const m of list) { const k = m.i - SEATS - MORE; if (m.coach) set(staff, m.t * COACHES + k, m); else set(men[m.t], m.i, m); } for (const [t, o] of men.entries()) { const of = list.filter(m => !m.coach && m.on && m.t === t); o.m.count = of.some(m => m.more) ? SEATS + MORE : of.length ? SEATS : 0; } for (const o of [...men, staff]) o.m.instanceMatrix.needsUpdate = o.mixed.needsUpdate = o.also.needsUpdate = o.nod.needsUpdate = true; },
    each: EACH, triangles: (body.length + stick.length) / 3,
  };
}
