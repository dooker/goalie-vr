// Many bodies in one draw call: every way to stand is worked out once, bone by bone, and put into one texture, a row of points and normals for each picture.
// The graphics chip mixes three of them for each man. For the warm-up (flock.js) and the benches (bench.js).
import * as T from 'three';
import { movePlayer } from './player.js';

const WIDE = 2048;
// Each man brings: mixed (picture a, picture b, how much of b), also (picture c, how much of it, his place). nod: where his neck is and how far his head turns.
const HEAD = `attribute vec4 mixed; attribute vec3 also; uniform highp sampler2D book; uniform int points;
vec4 page(float f, int k) { int i = (int(f + 0.5) * points + gl_VertexID) * 2 + k; return texelFetch(book, ivec2(i % ${WIDE}, i / ${WIDE}), 0); }`;
const NOD = 'attribute vec3 nod; mat2 turnOf(float w) { float a = nod.z * w, c = cos(a), s = sin(a); return mat2(c, -s, s, c); }';
export function alive(m, uni, key, { more = '', nods = false } = {}) {
  const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => {
    was?.call(m, s, r); Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD + (nods ? '\n' + NOD : ''))
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(page(mixed.x, 1).xyz, page(also.x, 1).xyz, also.y) + vec3(0.0, 1e-4, 0.0));' + (nods ? ' float headed = page(mixed.x, 0).w; objectNormal.xz = turnOf(headed) * objectNormal.xz;' : ''))
      .replace('#include <begin_vertex>', 'vec3 transformed = mix(mix(page(mixed.x, 0).xyz, page(mixed.y, 0).xyz, mixed.z), page(also.x, 0).xyz, also.y);' + (nods ? ' transformed.xz = turnOf(page(mixed.x, 0).w) * (transformed.xz - nod.xy) + nod.xy;' : '')).replace('#include <uv_vertex>', '#include <uv_vertex>\n' + more);
  }; m.customProgramCacheKey = () => key; return m;
}
// pictures: what movePlayer wants. A picture may have a stick of its own (top, heel and toe, in the player's space) and a drop: how much lower he sits.
// lists: triangles, by the points of the big body. They come back by the points of this book, with the stick as a list of its own.
export function makeBook(bodies, pictures, lists) {
  const P = bodies.parts, at = new Map(), list = [], of = i => { if (!at.has(i)) { at.set(i, list.length); list.push(i); } return at.get(i); }, own = lists.map(l => l.map(of)), skin = list.length, v = new T.Vector3(), up = new T.Vector3(0, 1, 0), M = new T.Matrix4(), X = new T.Vector3(), Z = new T.Vector3();
  // the stick: a shaft with white tape at its end, and a blade
  const sticks = [[new T.BoxGeometry(0.022, 1, 0.032, 1, 7, 1).translate(0, 0.5, 0), 'shaft'], [new T.BoxGeometry(0.31, 0.075, 0.014, 3, 1, 1).translate(0.14, 0.03, 0), 'blade']], stick = []; let n = skin; for (const s of sticks) { s.push(n); for (const i of s[0].index.array) stick.push(n + i); n += s[0].attributes.position.count; }
  const high = Math.ceil(n * 2 * pictures.length / WIDE), data = new Uint16Array(WIDE * high * 4), book = new T.DataTexture(data, WIDE, high, T.RGBAFormat, T.HalfFloatType); book.minFilter = book.magFilter = T.NearestFilter; book.generateMipmaps = false; const half = T.DataUtils.toHalfFloat, skull = P.names.indexOf('head'), neck = P.names.indexOf('neck'), necks = [];
  const body = bodies.at(-4), at4 = P.rest.map(() => new Float32Array(12)); function draw(f) { // one picture: the bones as player.js puts them, and every point that hangs on them
    const o = pictures[f], low = o.drop ?? 0; movePlayer(body, o, 0); body.bones.forEach((b, i) => { const m = b.matrix.elements, [x, y, z] = P.rest[i], a = at4[i]; if (i === neck) necks[f] = [m[12], m[14]]; for (let r = 0; r < 3; r++) { a[r * 4] = m[r]; a[r * 4 + 1] = m[r + 4]; a[r * 4 + 2] = m[r + 8]; a[r * 4 + 3] = m[r + 12] - m[r] * x - m[r + 4] * y - m[r + 8] * z; } });
    if (o.stick) { const [top, heel, toe] = o.stick.map(p => new T.Vector3(...p)); v.copy(top).sub(heel); body.shaft.position.copy(heel); body.shaft.scale.y = v.length(); body.shaft.quaternion.setFromUnitVectors(up, v.normalize()); X.copy(toe).sub(heel).addScaledVector(v, -v.dot(X)).normalize(); Z.crossVectors(X, v).normalize(); M.makeBasis(X, v, Z); body.blade.position.copy(heel); body.blade.quaternion.setFromRotationMatrix(M); }
    let w = f * n * 8; const put = (x, y, z, a = 0) => { data[w++] = half(x); data[w++] = half(y); data[w++] = half(z); data[w++] = half(a); };
    for (const i of list) { const x = P.pos[i * 3], y = P.pos[i * 3 + 1], z = P.pos[i * 3 + 2], a = P.normal[i * 4], b = P.normal[i * 4 + 1], c = P.normal[i * 4 + 2], p = [0, 0, 0], d = [0, 0, 0]; let h = 0; for (let k = 0; k < 4; k++) { const g = P.weight[i * 4 + k] / 255; if (!g) continue; const j = P.bone[i * 4 + k], m = at4[j]; if (j === skull) h += g; else if (j === neck) h += g * 0.5; for (let r = 0; r < 3; r++) { p[r] += g * (m[r * 4] * x + m[r * 4 + 1] * y + m[r * 4 + 2] * z + m[r * 4 + 3]); d[r] += g * (m[r * 4] * a + m[r * 4 + 1] * b + m[r * 4 + 2] * c); } } const l = Math.hypot(...d) || 1; put(p[0], p[1] - low, p[2], h); put(d[0] / l, d[1] / l, d[2] / l); }
    for (const [g, part] of sticks) { const s = body[part], N = g.attributes.normal; s.updateMatrix(); for (let i = 0; i < N.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(s.matrix); put(v.x, v.y - low, v.z); v.fromBufferAttribute(N, i).applyQuaternion(s.quaternion); put(v.x, v.y, v.z); } }
  }
  // What a man wears: the colours of the whole body, and those of the stick.
  function colour(C, from) { list.forEach((i, k) => C.setXYZ(k, from[i * 3], from[i * 3 + 1], from[i * 3 + 2])); const [box, , at0] = sticks[0], c = new T.Color(); for (let i = skin; i < n; i++) { const blade = i >= at0 + box.attributes.position.count; c.set(blade ? 0xd8212f : box.attributes.position.getY(i - at0) > 0.84 ? 0xe9edf0 : bodies.aged ? 0xc79a5b : 0x23282d); C.setXYZ(i, c.r, c.g, c.b); } C.needsUpdate = true; }
  return { book, uni: { book: { value: book }, points: { value: n } }, lists: own, stick, list, skin, n, draw, colour, necks };
}
// The geometry of one team: nothing in it but places, colours and what each man brings.
export function manyOf(n, many, index, nods = false) {
  const g = new T.BufferGeometry(), brings = size => new T.InstancedBufferAttribute(new Float32Array(many * size), size).setUsage(T.DynamicDrawUsage), mixed = brings(4), also = brings(3), nod = nods ? brings(3) : null; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(index); g.setAttribute('mixed', mixed); g.setAttribute('also', also); if (nod) g.setAttribute('nod', nod); for (let i = 0; i < many; i++) also.setZ(i, i); return { g, mixed, also, nod };
}
