// Snow from the blades: when somebody stops or turns hard, it flies off his skates. One draw call for all of it.
import * as T from 'three';
import { QUICK, digs } from './picture.js';
const MANY = 220, LIFE = 0.55;
export function buildSpray(scene) {
  const pos = new Float32Array(MANY * 3).fill(-9), go = new Float32Array(MANY * 3), age = new Float32Array(MANY).fill(9), g = new T.BufferGeometry(), size = new Float32Array(MANY), was = new WeakMap(); let frame = 0; g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('big', new T.BufferAttribute(size, 1).setUsage(T.DynamicDrawUsage));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { high: { value: 900 } }, vertexShader: 'attribute float big; uniform float high; varying float a; void main() { a = big; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = big > 0.0 ? clamp((0.045 + 0.13 * (1.0 - big)) * high * 0.5 * projectionMatrix[1][1] / -p.z, 1.0, 64.0) : 0.0; }', fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(vec3(0.78, 0.87, 0.95), vec3(1.0), smoothstep(0.9, 0.3, d)), min(1.0, a * 1.5) * 0.8 * smoothstep(1.0, 0.35, d)); }' }), points = new T.Points(g, m); points.frustumCulled = false; points.renderOrder = 3; points.visible = false; scene.add(points); let next = 0, alive = 0;
  const some = w => (Math.random() - 0.5) * w; function throwOne(o, a) {
    const i = next, j = i * 3, s = Math.random() * 0.5 + 0.5, v = Math.hypot(a.vx, a.vz) || 1; next = (next + 1) % MANY; age[i] = 0; pos[j] = o.x + some(0.4) + a.vx / v * 0.2; pos[j + 1] = 0.03; pos[j + 2] = o.z + some(0.4) + a.vz / v * 0.2; go[j] = a.vx * 0.55 * s + some(1.2); go[j + 1] = (0.9 + Math.random() * 2.1) * s; go[j + 2] = a.vz * 0.55 * s + some(1.2);
  }
  return {
    points,
    // men: [{ key, x, z }], the key is the same object from one picture to the next; much: 0 to 1; high: how many points high the picture is
    step(dt, men, much, high) {
      m.uniforms.high.value = high; frame++; if (dt > 0) for (const o of men) {
        const a = was.get(o.key), v = a && { vx: (o.x - a.x) / dt, vz: (o.z - a.z) / dt }; if (!a || a.n !== frame - 1 || Math.hypot(v.vx, v.vz) > 14) { was.set(o.key, { x: o.x, z: o.z, vx: 0, vz: 0, n: frame, owed: 0 }); continue; } // new here, or put somewhere else
        a.owed = Math.min(9, a.owed + digs(a, v) * much * dt * 260); while (a.owed >= 1) { a.owed--; throwOne(o, a); } const e = Math.min(1, dt * QUICK); a.vx += (v.vx - a.vx) * e; a.vz += (v.vz - a.vz) * e; a.x = o.x; a.z = o.z; a.n = frame;
      }
      alive = 0; for (let i = 0; i < MANY; i++) { if (age[i] >= LIFE) { size[i] = 0; continue; } age[i] += dt; alive++; const j = i * 3; go[j + 1] -= 6.5 * dt; go[j] *= 1 - 1.8 * dt; go[j + 2] *= 1 - 1.8 * dt; pos[j] += go[j] * dt; pos[j + 1] = Math.max(0.02, pos[j + 1] + go[j + 1] * dt); pos[j + 2] += go[j + 2] * dt; size[i] = Math.max(0, 1 - age[i] / LIFE); }
      points.visible = alive > 0; if (alive) g.attributes.position.needsUpdate = g.attributes.big.needsUpdate = true; return alive;
    },
  };
}
