// Every shot of a round as a line in the air: green for a save, red for a goal, white for the post. You can walk round it. Which lines, and from where: arcs.js. Two draw calls.
import * as T from 'three';
import { cans } from './cans.js';
import { arcOf, COLOR } from './arcs.js';
const V = p => new T.Vector3(p.x, p.y, p.z);
// A thin pipe along the line, with a ball where it ends and a ring on the ice where it began.
function one(line, color, r) { const end = line.at(-1), from = line[0]; return [[new T.TubeGeometry(new T.CatmullRomCurve3(line.map(V)), line.length - 1, r, 4), color], [new T.SphereGeometry(r * 3.4, 10, 7).translate(end.x, end.y, end.z), color], [new T.TorusGeometry(r * 6, r * 0.9, 4, 14).rotateX(Math.PI / 2).translate(from.x, 0.015, from.z), color]]; }
export function buildShotMap(scene) {
  let all = null, big = null, lines = [], len = 0, t = 0, on = -1; const drop = m => { if (m) { scene.remove(m); m.geometry.dispose(); } }, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const point = i => { if (i === on) return false; on = i; drop(big); big = null; if (i >= 0) { big = new T.Mesh(cans(one(lines[i], 0xffd447, 0.026)), mat); big.frustumCulled = false; scene.add(big); } return true; };
  return {
    show(list) { point(-1); drop(all); all = null; lines = list.map(e => arcOf(e)); if (!list.length) return; all = new T.Mesh(cans(list.flatMap((e, i) => one(lines[i], COLOR(e), e.saved ? 0.011 : 0.017))), mat); all.frustumCulled = false; len = all.geometry.index.count; t = 0; all.geometry.setDrawRange(0, 0); scene.add(all); },
    step(dt) { if (!all || t >= 1) return; t = Math.min(1, t + dt / Math.min(3, 0.6 + lines.length * 0.08)); all.geometry.setDrawRange(0, Math.floor(len * t / 3) * 3); }, // they appear one after the other, in the order they came
    point, hide() { point(-1); drop(all); all = null; lines = []; }, get lines() { return lines; }, get on() { return on; },
  };
}
