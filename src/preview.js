// A picture of your gear on the menu page where you choose it: the real models, drawn again only when something changed. All of it side by
// side, or one piece up close from more than one side, so that every area you can paint is in the picture.
import * as T from 'three';
import { PREVIEW } from './pages.js';
import { ARM } from './body.js';
import { buildHead } from './head.js';

// where the camera looks and how much it sees from top to bottom (metres). x runs to the left: this is the shooters' side.
const VIEW = { all: [0, 0.55, 1.18], pads: [0, 0.48, 0.98], glove: [0, 0.57, 0.6], blocker: [0, 0.5, 0.52], stick: [0, 0, 0.56], jersey: [0, 0.6, 1.02], mask: [0, 0.41, 0.46] };
export function buildPreview(menu, gear, facing) {
  const size = menu.geometry.parameters.width, W = 1024, k = size / W, target = new T.WebGLRenderTarget(PREVIEW.w * 1.4, PREVIEW.h * 1.4, { colorSpace: T.SRGBColorSpace, samples: 4 });
  const plane = new T.Mesh(new T.PlaneGeometry(PREVIEW.w * k, PREVIEW.h * k), new T.MeshBasicMaterial({ map: target.texture, fog: false })); plane.position.set((PREVIEW.x + PREVIEW.w / 2 - W / 2) * k, (W / 2 - PREVIEW.y - PREVIEW.h / 2) * k, 0.004); plane.raycast = () => {}; plane.visible = false; menu.add(plane);
  const scene = new T.Scene(), eye = new T.PerspectiveCamera(20, PREVIEW.w / PREVIEW.h, 0.1, 20), stage = new T.Group(), up = new T.Vector3(0, 1, 0), half = new T.Quaternion().setFromAxisAngle(up, Math.PI); scene.background = new T.Color(0x9fb4c2); scene.add(stage, new T.HemisphereLight(0xffffff, 0xa8c4d8, 2.4)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 6, -5); scene.add(sun);
  // Clones share shapes and paint with the ones you wear. They are made anew for each picture: another brand is another shape.
  const put = (o, x, y, q, back = false) => { const c = o.clone(); c.visible = true; c.position.set(x, y, 0); c.quaternion.identity(); if (q) c.quaternion.copy(q); if (back) c.quaternion.premultiply(half); stage.add(c); c.traverse(m => { if (m.morphTargetInfluences) m.morphTargetInfluences[0] = 0; }); return c; };
  // The jersey with its sleeves, and the top of the pants: kept, because all brands share the cut.
  const { jersey, upper, fore, thigh } = gear.own, suits = [0, Math.PI].map(turn => {
    const g = new T.Group(), chest = jersey.clone(false), badge = jersey.children[0]; chest.visible = true; chest.scale.set(1, 0.72, 1); chest.position.set(0, 0.96, 0); chest.quaternion.identity(); chest.name = 'chest'; g.add(chest); g.userData.badge = badge;
    const limb = (mesh, a, b, r) => { const m = new T.InstancedMesh(mesh.geometry, mesh.material, 1), d = b.clone().sub(a), l = d.length(); m.setMatrixAt(0, new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(up, d.normalize()), new T.Vector3(r, l, r))); m.frustumCulled = false; g.add(m); };
    for (const s of [-1, 1]) { const V = (x, y, z) => new T.Vector3(s * x, y, z); limb(upper, V(0.22, 0.88, 0), V(0.4, 0.58, 0), ARM.r + 0.005); limb(fore, V(0.4, 0.58, 0), V(0.5, 0.3, -0.03), ARM.r - 0.005); limb(thigh, V(0.12, 0.48, 0), V(0.15, 0.13, 0), 0.115); }
    g.rotation.y = turn; return g;
  });
  const suit = (i, x) => { const g = suits[i], chest = g.children[0], { badge } = g.userData; chest.clear(); if (badge.visible) chest.add(badge.clone()); g.position.x = x; stage.add(g); };
  // The mask three times: from the front, from the side and from above. heads: made when you look for the first time.
  let heads = null; function masks(wear, mask) {
    heads ??= [[0.44, 0, 0.15], [0, 1, 0.12], [-0.44, -2.1, 0.3]].map(([x, turn, nod]) => { const g = new T.Group(), H = buildHead(g); H.show(true); g.children.slice(1).forEach(o => { o.visible = false; }); H.head.position.z = -0.082; g.position.set(x, 0.45, 0); g.rotation.set(nod, turn, 0, 'XYZ'); g.userData.H = H; return g; }); // turned about the middle of the helmet
    heads.forEach(g => { g.userData.H.wear(wear, mask); stage.add(g); });
  }
  function arrange(part, s, wear, mask) {
    stage.clear(); const { glove: G, blocker: B } = { glove: facing.glove[s], blocker: facing.blocker[s] }, turned = (o, y) => { o.rotation.y = y; return o; };
    const stick = (x, y, size, tip = 0) => { const o = put(gear.stick, x, y); o.scale.set(size, size, size * s); o.rotation.set(0, s > 0 ? Math.PI : 0, tip); };
    if (part === 'mask') masks(wear, mask); else if (part === 'pads') { gear.pads.forEach((p, i) => { turned(put(p, i ? 0.72 : 0.36, 0.48), i ? -0.12 : 0.12); turned(put(p, i ? -0.72 : -0.36, 0.48), Math.PI + (i ? 0.5 : -0.5)); }); }
    else if (part === 'glove') { put(gear.glove, 0.4, 0.54, G); put(gear.glove, -0.4, 0.54, G, true); }
    else if (part === 'blocker') { put(gear.blocker, 0.36, 0.46, B); put(gear.blocker, -0.36, 0.46, B, true); }
    else if (part === 'stick') stick(-s * 0.62, -0.17, 1, 1.1); // lying down, or it would be too small
    else if (part === 'jersey') { suit(0, 0.68); suit(1, -0.68); }
    else { // the catcher twice: its palm, and the back that you see yourself
      gear.pads.forEach((p, i) => turned(put(p, i ? 0.22 : -0.12, 0.48), i ? -0.18 : 0.18)); put(gear.glove, -0.44, 0.55, G); put(gear.glove, s > 0 ? -0.88 : -0.94, 0.55, G, true); put(gear.blocker, 0.56, 0.5, B); suit(0, 1.22); stick(s > 0 ? -1.42 : -1.4, 0.1, 0.62);
    }
    const [x, y, high] = VIEW[part]; eye.position.set(x, y, -high / 2 / Math.tan(Math.PI / 18)); eye.lookAt(x, y, 0);
  }
  return {
    plane,
    // the frame loop calls this before the rink is drawn; in VR three.js has already set its own target, so that is put back
    draw(renderer, gloveLeft, part = 'all', wear = null, mask = 'usual') { // wear, mask: for the picture of the masks
      gear.hands(gloveLeft); arrange(part, gloveLeft ? 1 : -1, wear, mask); const was = renderer.getRenderTarget(), xr = renderer.xr.enabled;
      try { renderer.xr.enabled = false; renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); } finally { renderer.xr.enabled = xr; renderer.setRenderTarget(was); }
    },
  };
}
