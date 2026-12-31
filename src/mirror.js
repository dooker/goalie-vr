// Ice that mirrors. The hall comes from a small picture taken once, all the way round (world.js), but looked up where the ray really hits the stands, so
// lamps and boards stand still in the ice when you move. The nearest players, the net and the puck are drawn a second time, upside down below the ice,
// and the ice lets a little of them through: more the flatter you look at it, like the real thing.
import * as T from 'three';
import { RINK } from './logic.js';

const N = 'normalize(vIce - cameraPosition)';
// at: where the picture of the hall was taken. The hall is taken for a box: as wide as the boards and a bit, and as high as the roof.
export function mirrorIce(m, at) {
  const lo = `vec3(${(-RINK.x - 1.8).toFixed(2)}, 0.0, ${(RINK.far - 1.8).toFixed(2)})`, hi = `vec3(${(RINK.x + 1.8).toFixed(2)}, 14.5, ${(RINK.near + 1.8).toFixed(2)})`;
  m.transparent = true; m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIce = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce;').replace('#include <envmap_fragment>', `
      vec3 look = ${N}; float flat2 = 1.0 - abs(look.y), glance = flat2 * flat2 * flat2; vec3 back = vec3(look.x, max(0.02, -look.y), look.z);
      float rough = (diffuseColor.g - 0.86) * 0.35; back.xz += rough * vec2(0.35, 0.6);
      vec3 far3 = max((${lo} - vIce) / back, (${hi} - vIce) / back); vec3 hit = vIce + back * min(min(far3.x, far3.y), far3.z) - vec3(${at.x.toFixed(2)}, ${at.y.toFixed(2)}, ${at.z.toFixed(2)});
      vec3 seen = textureCube(envMap, envMapRotation * hit, 0.8).rgb; outgoingLight = mix(outgoingLight, seen, 0.05 + 0.42 * glance);`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 1.0 - (0.07 + 0.25 * glance);');
  }; m.customProgramCacheKey = () => 'ice' + at.z; return m;
}
// Upside down below the ice. It fades with the depth: a helmet is a long way down.
const FADE = 0xd4e2ea; export function sunk(m) {
  const c = new T.Color(FADE); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <project_vertex>', '#include <project_vertex>\nvDeep = -(modelMatrix * vec4(transformed, 1.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)}), smoothstep(0.1, 1.9, vDeep) * 0.85);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'sunk'; return m;
}
// What is always there under the ice, so that where nobody stands it lets nothing dark through. Wide, because you look at it at a slant.
export function under(scene) { const m = new T.Mesh(new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: FADE, fog: false })); m.position.set(0, -2.1, (RINK.near + RINK.far) / 2); scene.add(m); return m; }
// Of these bodies the nearest few get a mirror image. many: how many, 0 for none.
export function reflect(bodies, eye, many) {
  const list = bodies.filter(b => b.group.visible).map(b => ({ b, d: Math.hypot(b.group.position.x - eye.x, b.group.position.z - eye.z) })).filter(o => o.d < 17).sort((a, b) => a.d - b.d).slice(0, many), on = new Set(list.map(o => o.b)); for (const b of bodies) b.echo(on.has(b));
}
