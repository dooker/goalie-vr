// Where you paint your own mask: a big helmet floats in front of the menu, and you draw on it with your controller (or the mouse). brushes.js keeps the strokes.
import * as T from 'three';
import { buildHead } from './head.js';
import { paintMask } from './masks.js';
import { SIZES, line } from './brushes.js';
import { tints, hex } from './paint.js';
const BIG = 1.74, MID = [0, -0.03, 0.082]; // how much bigger than a real one; the middle of the helmet, which it turns round
export const VIEWS = { front: [0, 0], right: [1.35, 0], left: [-1.35, 0], back: [Math.PI, 0.1], top: [0, 1.25] }; // right: the goalie's right side
export function buildEasel(scene, menu) {
  let made = null; const hit = new T.Vector3(), out = new T.Vector3();
  const make = () => {
    const group = new T.Group(), turn = new T.Group(), H = buildHead(turn, true, 2); H.head.visible = true; H.head.position.set(-MID[0], -MID[1], -MID[2]); group.add(turn); group.scale.setScalar(BIG); group.position.set(menu.position.x, menu.position.y + 0.262, menu.position.z + 0.36); group.visible = false; scene.add(group);
    const tip = new T.Mesh(new T.RingGeometry(0.86, 1, 28), new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.9, depthTest: false, fog: false })); tip.raycast = () => {}; tip.renderOrder = 9; tip.visible = false; scene.add(tip); return { group, turn, H, tip, yaw: 0, pitch: 0, to: [0, 0], gear: null };
  };
  const E = {
    get open() { return !!made?.group.visible; },
    show(on, gear) { if (!on) { if (made) made.group.visible = made.tip.visible = false; return; } made ??= make(); if (!made.group.visible || made.gear !== gear) { made.group.visible = true; made.gear = gear; made.H.cage(gear.cage); E.all(); } },
    all() { if (!made?.gear) return; const { g, c, tex } = made.H, t = tints('jersey', made.gear.jersey); paintMask(g, c.width, c.height, 'own', t[0], t[1]); tex.needsUpdate = true; },
    // what makeArt returned: only the new bit is painted
    add(d) { if (!d) return; if (d === 'all') return E.all(); const { g, c, tex } = made.H; line(g, c.width, c.height, ...d); tex.needsUpdate = true; },
    // where a ray meets the outside of the helmet: { u, v } in thousandths, or null
    at(ray) { if (!E.open) return null; made.group.updateMatrixWorld(true); const h = ray.intersectObject(made.H.shell)[0]; if (!h?.uv) return null; out.copy(h.point).sub(made.group.position); hit.copy(h.point); return out.dot(ray.ray.direction) < 0 ? { u: h.uv.x * 1000, v: h.uv.y * 1000 } : null; },
    // the ring that shows where the brush is; after at()
    tip(on, size = 0, color = 0) { if (!made) return; const { tip } = made; tip.visible = !!on; if (!on) return; tip.position.copy(hit).addScaledVector(out.normalize(), 0.004); tip.lookAt(tip.position.x + out.x, tip.position.y + out.y, tip.position.z + out.z); tip.scale.setScalar(Math.max(0.012, SIZES[size] * BIG * 1.05)); tip.material.color.setHex(hex(color)).lerp(WHITE, 0.25); },
    view(id) { if (made && VIEWS[id]) { const [y, p] = VIEWS[id]; made.to = [made.yaw + Math.atan2(Math.sin(y - made.yaw), Math.cos(y - made.yaw)), p]; } },
    turn(dx, dy) { if (made) made.to = [made.to[0] + dx, T.MathUtils.clamp(made.to[1] + dy, -1.3, 1.4)]; },
    step(dt) { if (!E.open) return; const k = 1 - Math.exp(-dt * 12); made.yaw += (made.to[0] - made.yaw) * k; made.pitch += (made.to[1] - made.pitch) * k; made.turn.rotation.set(made.pitch, Math.PI + made.yaw, 0, 'XYZ'); },
  };
  return E;
}
const WHITE = new T.Color(0xffffff);
