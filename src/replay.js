// A goal once more, in slow motion, on a big screen that hangs in the rink. The goalie's own view never moves: that would make you sick.
// main.js puts the players, the gear and the puck where they were (tape.js); here is the screen, the camera, the puck's trail and a mask.
import * as T from 'three';

// Where the camera hangs. front: from the shooters' side, a little to the side the shot came from and above a player who stands in the way.
// top: straight above the crease, the shooters at the top of the picture, so left is your left.
export const VIEWS = {
  front: { fov: 38, at: from => [Math.max(-1.4, Math.min(1.4, from.x * 0.3)), 2.4, -4.6], look: [0, 0.5, -0.1], up: [0, 1, 0] },
  top: { fov: 46, at: () => [0, 5.4, -0.8], look: [0, 0, -0.8], up: [0, 0, -1] },
};
// Your own body has no head in the game: you would look into it. From outside it needs one. The origin is between the eyes, -z is ahead.
function buildMask() {
  const g = new T.Group(), white = new T.MeshLambertMaterial({ color: 0xf1f4f7 }), dark = new T.MeshLambertMaterial({ color: 0x20262c }), steel = new T.MeshLambertMaterial({ color: 0xb9c4cb });
  const add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new T.SphereGeometry(0.15, 24, 18), white, 0, -0.01, 0.08).scale.set(0.86, 1.08, 1); add(new T.SphereGeometry(0.1, 20, 14), dark, 0, -0.015, -0.005).scale.set(0.98, 0.92, 0.72);
  for (const y of [-0.075, -0.035, 0.005, 0.045]) { const o = add(new T.TorusGeometry(0.092, 0.0035, 5, 18, Math.PI), steel, 0, y, 0); o.rotation.x = -Math.PI / 2; }
  for (const x of [-0.045, 0, 0.045]) add(new T.CylinderGeometry(0.0035, 0.0035, 0.15, 5), steel, x, -0.015, -Math.sqrt(0.092 ** 2 - x * x));
  return g;
}
const DOTS = 90, W = 960, H = 540, WIDE = 4.2;
export function buildReplay(scene) {
  const target = new T.WebGLRenderTarget(W, H, { colorSpace: T.SRGBColorSpace, samples: 4 }), eye = new T.PerspectiveCamera(40, W / H, 0.1, 60), wall = new T.Group(), high = WIDE * H / W;
  const plane = (w, h, m, y, z = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(0, y, z); wall.add(o); return o; };
  const c = document.createElement('canvas'); c.width = 1024; c.height = 100; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  plane(WIDE + 0.12, high + 0.56, new T.MeshBasicMaterial({ color: 0x06141f, fog: false }), -0.2, -0.02); plane(WIDE, high, new T.MeshBasicMaterial({ map: target.texture, fog: false }), 0);
  const skip = plane(WIDE, WIDE * 100 / 1024, new T.MeshBasicMaterial({ map: tex, fog: false }), -high / 2 - 0.23); wall.position.set(0, 3.55, -6); wall.rotation.x = 0.2; wall.visible = false; scene.add(wall);
  const trail = new T.InstancedMesh(new T.SphereGeometry(0.026, 8, 6), new T.MeshBasicMaterial({ color: 0xffd447, fog: false }), DOTS); trail.frustumCulled = false; trail.visible = false; scene.add(trail);
  const mask = buildMask(); mask.visible = false; scene.add(mask);
  const M = new T.Matrix4(); let said = null, dots = 0;
  const say = s => { if (s === said) return; said = s; const g = c.getContext('2d'); g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 100); g.fillStyle = '#d8212f'; g.beginPath(); g.roundRect(532, 8, 484, 84, 16); g.fill(); g.font = '600 42px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#dbe8f0'; g.textAlign = 'left'; g.fillText('The goal, in slow motion', 14, 52); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(s, 774, 52, 450); tex.needsUpdate = true; };
  return {
    wall, skip, mask, trail, eye,
    // view: a name from VIEWS, from: where the shot left, path: where the puck was, from the release to the goal
    open(view, from, path, text) {
      const V = VIEWS[view]; eye.fov = V.fov; eye.up.set(...V.up); eye.position.set(...V.at(from)); eye.lookAt(...V.look); eye.updateProjectionMatrix(); eye.updateMatrixWorld();
      dots = Math.min(DOTS, path.length); for (let i = 0; i < dots; i++) trail.setMatrixAt(i, M.makeTranslation(path[i].x, path[i].y, path[i].z)); trail.instanceMatrix.needsUpdate = true; trail.count = 0; trail.visible = wall.visible = true; say(text);
    },
    along(k) { trail.count = Math.round(dots * Math.min(1, Math.max(0, k))); }, // how much of the trail is there: 0..1
    close() { wall.visible = trail.visible = false; },
    // The frame loop calls this before the rink is drawn, with the gear where it was. The screen itself is not in the picture: it cannot show itself.
    draw(renderer) {
      const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
      try { wall.visible = false; mask.visible = true; renderer.xr.enabled = false; renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); } finally { wall.visible = true; mask.visible = false; renderer.xr.enabled = xr; renderer.setRenderTarget(was); }
    },
  };
}
