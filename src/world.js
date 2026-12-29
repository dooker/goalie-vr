// The rink: ice, boards, crowd, net and puck.
import * as T from 'three';
import { GOAL_Z, NET_W, NET_H, PUCK_R } from './logic.js';

const mat = (color, o) => new T.MeshLambertMaterial({ color, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);

export function buildWorld(scene) {
  scene.background = new T.Color(0x0b2233);
  scene.fog = new T.Fog(0x0b2233, 25, 60);
  scene.add(new T.HemisphereLight(0xffffff, 0xa8c4d8, 2.4));
  const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(4, 10, 6); scene.add(sun);
  addIce(scene); addBoards(scene); addNet(scene);
}

function addIce(scene) {
  const W = 30, D = 48, S = 2048, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), zTop = GOAL_Z + 4 - D;
  g.fillStyle = '#eaf4f9'; g.fillRect(0, 0, S, S);
  g.setTransform(S / W, 0, 0, S / D, S / 2, -zTop * S / D); // now draw in metres
  g.strokeStyle = '#cfe2ec'; g.lineWidth = 0.02;
  for (let i = 0; i < 260; i++) { // skate marks
    const x = (Math.random() - 0.5) * W, z = zTop + Math.random() * D, a = Math.random() * 6;
    g.beginPath(); g.arc(x, z, 1 + Math.random() * 3, a, a + 0.6); g.stroke();
  }
  g.fillStyle = '#d8212f'; g.fillRect(-W / 2, GOAL_Z - 0.025, W, 0.05); g.fillRect(-W / 2, GOAL_Z - 26, W, 0.3);
  g.fillStyle = '#1d5fb8'; g.fillRect(-W / 2, GOAL_Z - 17.5, W, 0.3);
  g.beginPath(); g.arc(0, GOAL_Z, 1.83, Math.PI, 0); g.fillStyle = '#9fd0ee'; g.fill();
  g.strokeStyle = '#d8212f'; g.lineWidth = 0.05; g.stroke();
  for (const x of [-6.7, 6.7]) {
    g.beginPath(); g.arc(x, GOAL_Z - 6.1, 4.5, 0, 7); g.stroke();
    g.beginPath(); g.arc(x, GOAL_Z - 6.1, 0.3, 0, 7); g.fillStyle = '#d8212f'; g.fill();
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const ice = mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map: tex }), 0, 0, zTop + D / 2);
  ice.rotation.x = -Math.PI / 2; scene.add(ice);
}

function addBoards(scene) {
  const white = mat(0xffffff), kick = mat(0xffd447), far = GOAL_Z + 4 - 48, mid = far + 24;
  for (const [w, d, x, z] of [[30, 0.2, 0, far], [30, 0.2, 0, far + 48], [0.2, 48, -15, mid], [0.2, 48, 15, mid]]) {
    scene.add(box(w, 1.1, d, white, x, 0.55, z), box(w + 0.02, 0.2, d + 0.02, kick, x, 0.1, z));
  }
  // crowd: one instanced mesh, so it costs a single draw call
  const spots = [];
  for (let r = 0; r < 7; r++) {
    for (let x = -15; x <= 15; x += 0.9) spots.push([x, 1.8 + r * 0.8, far - 1.5 - r]);
    for (const s of [-1, 1]) for (let z = far; z < 4; z += 0.9) spots.push([s * (16.5 + r), 1.8 + r * 0.8, z]);
  }
  const crowd = new T.InstancedMesh(new T.BoxGeometry(0.5, 0.75, 0.3), mat(0xffffff), spots.length);
  const m = new T.Matrix4(), cols = [0x1d5fb8, 0xd8212f, 0xe8eef2, 0x27506b, 0x18384f, 0xffd447].map(h => new T.Color(h));
  spots.forEach((p, i) => {
    m.makeTranslation(p[0] + (Math.random() - 0.5) * 0.3, p[1], p[2]);
    crowd.setMatrixAt(i, m); crowd.setColorAt(i, cols[Math.floor(Math.random() * cols.length)]);
  });
  crowd.frustumCulled = false; scene.add(crowd);
}

function addNet(scene) {
  const red = mat(0xd8212f), r = 0.03, w = NET_W / 2 + r, post = new T.CylinderGeometry(r, r, NET_H + r, 10);
  scene.add(mesh(post, red, -w, NET_H / 2, GOAL_Z), mesh(post, red, w, NET_H / 2, GOAL_Z));
  const bar = mesh(new T.CylinderGeometry(r, r, NET_W + 4 * r, 10), red, 0, NET_H + r, GOAL_Z); bar.rotation.z = Math.PI / 2; scene.add(bar);
  const pts = [], P = (...a) => pts.push(...a), D = 0.9;
  for (let x = -w; x <= w + 0.01; x += 0.1) P(x, 0, GOAL_Z + D, x, NET_H, GOAL_Z + D, x, NET_H, GOAL_Z, x, NET_H, GOAL_Z + D);
  for (let y = 0; y <= NET_H; y += 0.1) P(-w, y, GOAL_Z + D, w, y, GOAL_Z + D, -w, y, GOAL_Z, -w, y, GOAL_Z + D, w, y, GOAL_Z, w, y, GOAL_Z + D);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  scene.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xffffff })));
}

export function buildPuck(scene) {
  const puck = mesh(new T.CylinderGeometry(PUCK_R, PUCK_R, 0.03, 20), mat(0x0a0a0a));
  const shadow = mesh(new T.CircleGeometry(0.07, 16), new T.MeshBasicMaterial({ color: 0x0b2233, transparent: true, opacity: 0.4, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(puck, shadow);
  return { puck, shadow, set(p) { puck.position.set(p.x, p.y, p.z); shadow.position.set(p.x, 0.012, p.z); }, show(v) { puck.visible = shadow.visible = v; } };
}
