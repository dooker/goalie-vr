// Where you paint your own mask: a big helmet floats in front of the menu, and you draw on it with your controller (or the mouse). brushes.js keeps the strokes.
import * as T from 'three';
import { buildHead } from './head.js';
import { paintMask } from './masks.js';
import { BIG as LARGE, SIZES, line, paintArt, stamp, upFrom } from './brushes.js';
import { tints, hex } from './paint.js';
const BIG = 1.74, MID = [0, -0.03, 0.082]; // how much bigger than a real one; the middle of the helmet, which it turns round
export const VIEWS = { front: [0, 0], right: [1.35, 0], left: [-1.35, 0], back: [Math.PI, 0.1], top: [0, 1.25] }; // right: the goalie's right side
export function buildEasel(scene, menu) {
  let made = null; const hit = new T.Vector3(), out = new T.Vector3();
  const make = () => {
    const group = new T.Group(), turn = new T.Group(), H = buildHead(turn, true, 2); H.head.visible = true; H.head.position.set(-MID[0], -MID[1], -MID[2]); group.add(turn); group.scale.setScalar(BIG); group.position.set(menu.position.x, menu.position.y + 0.262, menu.position.z + 0.36); group.visible = false; scene.add(group);
    const tip = new T.Mesh(new T.RingGeometry(0.86, 1, 28), new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: 0.9, depthTest: false, fog: false })); tip.raycast = () => {}; tip.renderOrder = 9; tip.visible = false; scene.add(tip); const mark = new T.Mesh(new T.RingGeometry(0.93, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.95, fog: false })); mark.raycast = () => {}; mark.renderOrder = 8; mark.visible = false; turn.add(mark); return { mark, group, turn, H, tip, yaw: 0, pitch: 0, to: [0, 0], gear: null };
  };
  const E = {
    get open() { return !!made?.group.visible; },
    show(on, gear) { if (!on) { if (made) made.group.visible = made.tip.visible = false; return; } made ??= make(); if (!made.group.visible || made.gear !== gear) { made.group.visible = true; made.gear = gear; made.H.cage(gear.cage); E.all(); } },
    all() { if (!made?.gear) return; const { g, c, tex } = made.H, t = tints('jersey', made.gear.jersey); paintMask(g, c.width, c.height, 'own', t[0], t[1]); tex.needsUpdate = true; },
    // what makeArt returned: only the new bit is painted
    add(d) { if (!d) return; if (d === 'all') return E.all(); const { g, c, tex } = made.H; line(g, c.width, c.height, ...d); tex.needsUpdate = true; },
    // While you move a shape: everything else is drawn once and kept.
    hold(list, sel) { const { g, c } = made.H; E.all(); if (!sel) { made.under = null; return; } made.under ??= document.createElement('canvas'); made.under.width = c.width; made.under.height = c.height; const u = made.under.getContext('2d'), t = tints('jersey', made.gear.jersey); paintMask(u, c.width, c.height, 'usual', t[0], t[1]); paintArt(u, c.width, c.height, list.filter(o => o !== sel), id => { u.save(); paintMask(u, c.width, c.height, id, t[0], t[1]); u.restore(); }); },
    held(sel) { const { g, c, tex } = made.H; if (!made.under) return E.all(); g.drawImage(made.under, 0, 0); stamp(g, c.width, c.height, sel); tex.needsUpdate = true; },
    // the white ring round the chosen shape; at the last place a ray met the helmet, plus what is between that place and its middle
    ring(e) { if (!made) return; const { mark, turn } = made; mark.visible = !!e; if (!e) return; const p = E.point(e.p[0] / 1000, e.p[1] / 1000); mark.position.copy(p.at).addScaledVector(p.out, 0.004); mark.lookAt(mark.parent.localToWorld(p.at.clone().addScaledVector(p.out, 1))); mark.scale.setScalar(LARGE[e.z] * (e.k === 8 ? 2 : 1.12) + 0.004); },
    // the place on the helmet for a place on its map, in the space of what turns
    point(u, v) { const g = made.H.shell.geometry, p = g.attributes.position, n = g.attributes.normal, N = 48, M = 18, x = Math.min(N - 0.001, u * N), y = Math.min(M - 0.001, v * M), j = Math.floor(x), i = Math.floor(y), a = new T.Vector3(), out = new T.Vector3(), q = new T.Vector3(); for (const [I, J, w] of [[i, j, (1 - y + i) * (1 - x + j)], [i, j + 1, (1 - y + i) * (x - j)], [i + 1, j, (y - i) * (1 - x + j)], [i + 1, j + 1, (y - i) * (x - j)]]) { const k = I * (N + 1) + J; a.addScaledVector(q.fromBufferAttribute(p, k), w); out.addScaledVector(q.fromBufferAttribute(n, k), w); } a.add(made.H.head.position); out.normalize(); if (out.dot(a) < 0) out.negate(); return { at: a, out }; },
    // which way looks up where a ray met the helmet, in degrees for a shape
    up(ray, at) { const from = hit.clone(), r = new T.Raycaster(ray.ray.origin.clone(), new T.Vector3()), look = k => { r.ray.direction.copy(from).setY(from.y + k).sub(ray.ray.origin).normalize(); const h = r.intersectObject(made.H.shell)[0]; return h?.uv ? [h.uv.x * 1000, h.uv.y * 1000] : null; }, a = look(0.03), b = a ? null : look(-0.03), here = [at.u, at.v]; return a ? upFrom(here, a) : b ? upFrom(b, here) : 0; },
    // a free place in the middle of what you see: { u, v, up }
    middle(eye, free) { const r = new T.Raycaster(eye.clone(), new T.Vector3()); made.group.updateMatrixWorld(true); let first = null; for (const [x, y] of [[0, 0.02], [0.1, 0.02], [-0.1, 0.02], [0, 0.12], [0, -0.09], [0, 0.17], [0.1, 0.12], [-0.1, 0.12], [0.1, -0.08], [-0.1, -0.08], [0, 0.2]]) { r.ray.direction.copy(made.group.position).add(out.set(x, y, 0)).sub(eye).normalize(); const at = E.at(r); if (!at) continue; const o = { ...at, up: E.up(r, at) }; first ??= o; if (free(at.u, at.v)) return o; } return first; },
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
