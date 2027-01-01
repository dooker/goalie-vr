// The cup you win with a title: silver, with two handles and a dark foot with the names on it. lift.js says where it is. Two draw calls, made when it is needed.
import * as T from 'three';
import { SIZE } from './lift.js';
import { cans } from './cans.js';
export function buildChalice(scene) {
  let made = null; const E = new T.Euler();
  function make() {
    const g = new T.Group(), p = (l) => l.map(([x, y]) => new T.Vector2(x, y)), bowl = new T.LatheGeometry(p([[0.05, 0.15], [0.036, 0.19], [0.034, 0.22], [0.07, 0.25], [0.12, 0.3], [0.148, 0.38], [0.152, 0.47], [0.17, 0.55], [0.182, SIZE.high], [0.172, SIZE.high], [0.158, 0.55], [0.138, 0.46], [0.11, 0.34], [0, 0.29]]), 28);
    const ear = s => { const c = new T.CatmullRomCurve3([[0.14, 0.31], [0.21, 0.32], [SIZE.grip + 0.02, SIZE.at + 0.02], [0.24, 0.46], [0.2, 0.52], [0.16, 0.5]].map(([x, y]) => new T.Vector3(s * x, y, 0))); return new T.TubeGeometry(c, 18, 0.013, 8); };
    const lid = new T.TorusGeometry(0.177, 0.007, 6, 30).rotateX(Math.PI / 2).translate(0, SIZE.high, 0), ring = new T.TorusGeometry(0.153, 0.006, 6, 30).rotateX(Math.PI / 2).translate(0, 0.44, 0), silver = cans([bowl, ear(1), ear(-1), lid, ring]);
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const foot = new T.Mesh(new T.CylinderGeometry(0.105, 0.125, 0.15, 28, 1).translate(0, 0.075, 0), [new T.MeshLambertMaterial({ map }), new T.MeshLambertMaterial({ color: 0x2b1c12 }), new T.MeshLambertMaterial({ color: 0x2b1c12 })]);
    const cup = new T.Mesh(silver, new T.MeshPhongMaterial({ color: 0xc3ccd6, specular: 0xffffff, shininess: 70, emissive: 0x2a2f36, side: T.DoubleSide })); g.add(cup, foot); g.visible = false; scene.add(g); return { g, c, map };
  }
  return {
    get group() { return made?.g ?? null; },
    // names: the winners, the newest first
    show(names = []) { made ??= make(); const g = made.c.getContext('2d'); g.fillStyle = '#2b1c12'; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 4; i++) { g.fillStyle = '#d9b354'; g.fillRect(i * 128 + 8, 20, 112, 88); g.fillStyle = '#2b1c12'; g.font = '800 20px system-ui, sans-serif'; g.textAlign = 'center'; const [a = 'CHAMPIONS', b = ''] = names[i % Math.max(1, names.length)] ?? []; g.fillText(a, i * 128 + 64, 58, 104); g.font = '600 18px system-ui, sans-serif'; g.fillText(b, i * 128 + 64, 88, 104); } made.map.needsUpdate = true; made.g.visible = true; },
    put({ at, yaw, roll }) { if (!made) return; made.g.position.set(at.x, at.y, at.z); made.g.quaternion.setFromEuler(E.set(0, yaw, roll, 'YXZ')); },
    hide() { if (made) made.g.visible = false; },
  };
}
