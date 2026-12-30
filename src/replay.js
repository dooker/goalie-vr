// A goal or a save once more, in slow motion, on a big screen that hangs in the rink. The goalie's own view never moves: that would make you sick.
// main.js puts the players, the gear and the puck where they were (tape.js); here is the screen, the cameras and the puck's trail. The goalie's head: head.js.
import * as T from 'three';
import { buildHead } from './head.js';
import { ON_ANGLE, GOAL_Z } from './logic.js';

// Where the camera can hang. from: where the shot left. Left and right are the goalie's. top: the shooters at the top of the picture, so left is your left.
const near = (v, k) => Math.max(-k, Math.min(k, v)), across = from => (from.x > 0 ? -1 : 1); // across: the side the shot did not come from
export const VIEWS = {
  front: { name: 'from the front', fov: 38, at: from => [near(from.x * 0.3, 1.4), 2.4, -4.6], look: [0, 0.6, -0.1] },
  left: { name: 'from the left', fov: 36, at: () => [-4.3, 1.5, -2.7], look: [0, 0.75, 0] },
  right: { name: 'from the right', fov: 36, at: () => [4.3, 1.5, -2.7], look: [0, 0.75, 0] },
  top: { name: 'from above', fov: 46, at: () => [0, 5.4, -0.8], look: [0, 0, -0.8], up: [0, 0, -1] },
  net: { name: 'from behind the net', fov: 50, at: from => [across(from) * 0.9, 2.5, 3.7], look: [0, 0.75, -1.4] },
  line: { name: 'along the goal line', fov: 34, at: from => [across(from) * 4.2, 1.15, 0.75], look: [0, 0.7, 0.1] },
  ice: { name: 'low on the ice', fov: 40, at: from => [across(from) * 1.7, 0.22, -3.7], look: [0, 0.8, 0.1] },
  close: { name: 'close up', fov: 44, at: from => [across(from) * 1.2, 1.75, -2.5], look: [0, 0.95, 0] },
  shooter: { name: 'over the shooter', fov: from => 2 * Math.atan(1.7 / (Math.hypot(from.x, from.z) + 2.4)) * 180 / Math.PI, at: from => { const l = Math.hypot(from.x, from.z) || 1, x = from.x / l, z = from.z / l; return [from.x + x * 2.4 + z * 0.9, 2.3, from.z + z * 2.4 - x * 0.9]; }, look: [0, 0.75, 0] },
};
// Does a player stand between this camera and the goalie? men: where they are at the moments that count.
export function hidden(id, from, men) {
  const V = VIEWS[id], [cx, cy, cz] = V.at(from), [lx, , lz] = V.look, dx = lx - cx, dz = lz - cz, l = Math.hypot(dx, dz) || 1;
  if (id === 'top') return false; return men.some(m => { const k = ((m.x - cx) * dx + (m.z - cz) * dz) / (l * l); return k > -0.1 && k < 0.9 && Math.hypot(m.x - cx - dx * k, m.z - cz - dz * k) < 0.6 && cy + (0.7 - cy) * k < 1.95; });
}
const BAND = 2 * ON_ANGLE; // the angle, as wide as what counts as being on it
const DOTS = 90, W = 960, H = 540, WIDE = 4.2;
export function buildReplay(scene) {
  const target = new T.WebGLRenderTarget(W, H, { colorSpace: T.SRGBColorSpace, samples: 4 }), eye = new T.PerspectiveCamera(40, W / H, 0.1, 60), wall = new T.Group(), high = WIDE * H / W;
  const plane = (w, h, m, y, z = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(0, y, z); wall.add(o); return o; };
  const c = document.createElement('canvas'); c.width = 1024; c.height = 100; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  plane(WIDE + 0.12, high + 0.56, new T.MeshBasicMaterial({ color: 0x06141f, fog: false }), -0.2, -0.02); plane(WIDE, high, new T.MeshBasicMaterial({ map: target.texture, fog: false }), 0);
  const skip = plane(WIDE, WIDE * 100 / 1024, new T.MeshBasicMaterial({ map: tex, fog: false }), -high / 2 - 0.23); wall.position.set(0, 3.55, -6); wall.rotation.x = 0.2; wall.visible = false; scene.add(wall);
  const trail = new T.InstancedMesh(new T.SphereGeometry(0.026, 8, 6), new T.MeshBasicMaterial({ color: 0xffd447, fog: false }), DOTS); trail.frustumCulled = false; trail.visible = false; scene.add(trail);
  const band = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1d8cff, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); band.visible = false; scene.add(band);
  const M = new T.Matrix4(), head = buildHead(scene); let said = null, dots = 0;
  const say = (what, stop, more) => { // what is shown, and the button that ends it
    if (said === what + stop + more) return; said = what + stop + more; const g = c.getContext('2d'), fit = (s, x, w, y = 52, size = 42) => { g.font = `600 ${size}px system-ui, sans-serif`; const k = Math.min(1, w / g.measureText(s).width); g.font = `600 ${size * k}px system-ui, sans-serif`; g.fillText(s, x, y); };
    g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 100); g.fillStyle = '#d8212f'; g.beginPath(); g.roundRect(582, 8, 434, 84, 16); g.fill(); g.textBaseline = 'middle'; g.fillStyle = '#dbe8f0'; g.textAlign = 'left'; fit(what, 14, 550, more ? 28 : 52, more ? 36 : 42); if (more) { g.fillStyle = '#6db8ff'; fit(more, 14, 550, 74, 34); } g.fillStyle = '#fff'; g.textAlign = 'center'; fit(stop, 799, 400); tex.needsUpdate = true;
  };
  return {
    wall, skip, head, trail, band, eye, view: null,
    open(path, from = null) { // where the puck was, from the release to the end. from: draw the angle on the ice, from there to the middle of the net
      band.visible = !!from; if (from) { const z = GOAL_Z - from.z; band.position.set(from.x / 2, 0.014, from.z + z / 2); band.rotation.y = Math.atan2(-from.x, z); band.scale.set(BAND, 1, Math.hypot(from.x, z)); }
      dots = Math.min(DOTS, path.length); for (let i = 0; i < dots; i++) trail.setMatrixAt(i, M.makeTranslation(path[i].x, path[i].y, path[i].z)); trail.instanceMatrix.needsUpdate = true; trail.count = 0; trail.visible = wall.visible = true;
    },
    turn(view, from, what, stop, more = '') { // to another camera
      const V = VIEWS[this.view = view]; eye.fov = typeof V.fov === 'function' ? V.fov(from) : V.fov; eye.up.set(...V.up ?? [0, 1, 0]); eye.position.set(...V.at(from)); eye.lookAt(...V.look); eye.updateProjectionMatrix(); eye.updateMatrixWorld(); say(`${what}, ${V.name}`, stop, more);
    },
    along(k) { trail.count = Math.round(dots * Math.min(1, Math.max(0, k))); }, // how much of the trail is there: 0..1
    close() { wall.visible = trail.visible = band.visible = false; },
    // The frame loop calls this before the rink is drawn, with the gear where it was. The screen itself is not in the picture: it cannot show itself.
    draw(renderer) {
      const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
      try { wall.visible = false; head.show(true); renderer.xr.enabled = false; renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); } finally { wall.visible = true; head.show(false); renderer.xr.enabled = xr; renderer.setRenderTarget(was); }
    },
  };
}
