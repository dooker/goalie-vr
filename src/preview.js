// A picture of your gear on the menu page where you choose its colours: the real models, drawn again only when something changed.
import * as T from 'three';
import { PREVIEW } from './pages.js';

export function buildPreview(menu, gear, facing) {
  const size = menu.geometry.parameters.width, W = 1024, k = size / W, target = new T.WebGLRenderTarget(PREVIEW.w * 1.4, PREVIEW.h * 1.4, { colorSpace: T.SRGBColorSpace, samples: 4 });
  const plane = new T.Mesh(new T.PlaneGeometry(PREVIEW.w * k, PREVIEW.h * k), new T.MeshBasicMaterial({ map: target.texture, fog: false })); plane.position.set((PREVIEW.x + PREVIEW.w / 2 - W / 2) * k, (W / 2 - PREVIEW.y - PREVIEW.h / 2) * k, 0.004); plane.raycast = () => {}; plane.visible = false; menu.add(plane);
  const scene = new T.Scene(), eye = new T.PerspectiveCamera(20, PREVIEW.w / PREVIEW.h, 0.1, 20); scene.background = new T.Color(0x9fb4c2); scene.add(new T.HemisphereLight(0xffffff, 0xa8c4d8, 2.4)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 6, -5); scene.add(sun);
  eye.position.set(0, 0.55, -3.35); eye.lookAt(0, 0.55, 0); // from the shooters' side: x runs to the left
  const pads = gear.pads.map((p, i) => put(p, i ? 0.22 : -0.12, 0.48, 0)), glove = put(gear.glove, 0, 0.55, 0), back = put(gear.glove, 0, 0.55, 0), blocker = put(gear.blocker, 0.56, 0.5, 0), stick = put(gear.stick, 0, 0, 0); pads.forEach((p, i) => { p.rotation.y = i ? -0.18 : 0.18; });
  function put(o, x, y, z) { const c = o.clone(); c.visible = true; c.position.set(x, y, z); c.quaternion.identity(); scene.add(c); return c; } // clones share shapes and paint with the ones you wear
  const { jersey, upper, fore } = gear.own, chest = put(jersey, 1.22, 0.96, 0); chest.scale.set(1, 0.72, 1); const up = new T.Vector3(0, 1, 0), half = new T.Quaternion().setFromAxisAngle(up, Math.PI); // the catcher twice: its palm, and the back that you see yourself
  for (const s of [-1, 1]) for (const [mesh, a, b, r] of [[upper, 0.22, 0.4, 0.085], [fore, 0.4, 0.5, 0.075]]) { const m = new T.InstancedMesh(mesh.geometry, mesh.material, 1), from = new T.Vector3(1.22 + s * a, a === 0.22 ? 0.88 : 0.58, 0), to = new T.Vector3(1.22 + s * b, a === 0.22 ? 0.58 : 0.3, -0.03), d = to.clone().sub(from), l = d.length(); m.setMatrixAt(0, new T.Matrix4().compose(from, new T.Quaternion().setFromUnitVectors(up, d.normalize()), new T.Vector3(r, l, r))); m.frustumCulled = false; scene.add(m); }
  return {
    plane,
    // the frame loop calls this before the rink is drawn; in VR three.js has already set its own target, so that is put back
    draw(renderer, gloveLeft) {
      const s = gloveLeft ? 1 : -1; gear.hands(gloveLeft); const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
      glove.scale.x = back.scale.x = blocker.scale.x = s; glove.position.x = -0.44; back.position.x = s > 0 ? -0.88 : -0.94; glove.quaternion.copy(facing.glove[s]); back.quaternion.copy(half).multiply(glove.quaternion); blocker.quaternion.copy(facing.blocker[s]); stick.scale.set(0.62, 0.62, 0.62 * s); stick.position.set(s > 0 ? -1.42 : -1.4, 0.1, 0); stick.rotation.set(0, s > 0 ? Math.PI : 0, 0);
      try { renderer.xr.enabled = false; renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); } finally { renderer.xr.enabled = xr; renderer.setRenderTarget(was); }
    },
  };
}
