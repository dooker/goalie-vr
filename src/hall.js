// The hall of draft day, out on the dark ice: a carpet, a stage with a big screen, a desk, rows of people in suits, and the jersey. draft.js says what happens. Six draw calls, made when they are needed.
import * as T from 'three';
import { cans } from './cans.js';
import { css, hex } from './paint.js';
import { bright, ink } from './clubs.js';
export const SEAT = { x: 0, z: 0 }, STAGE = { x: 0, z: -7.6 }, DESK = { x: -2.1, z: -8.2 }, GIVER = { x: 0.35, z: -8.5 }; // you, where you stand on the stage, the desk, and who gives you the jersey
const W = 1024, H = 512, SUITS = [0x26303a, 0x1c2733, 0x3a3f46, 0x2b2430, 0x38404c, 0x4a3a34, 0x203a3a, 0x5a2b34], SKIN = [0xe0b08c, 0xc68f68, 0x8d5a3c, 0xf0c8a8, 0xa87250], HAIRS = [0x2a1c12, 0x14110f, 0xb98a4a, 0x6b3d22, 0x9a9a9a];
export function buildHall(scene) {
  let made = null, last = '', foot = 'DRAFT DAY'; const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0), paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; return { c, g: c.getContext('2d'), map }; };
  function make() {
    const g = new T.Group(), L = c => new T.MeshLambertMaterial({ color: c }), box = (w, h, d, x, y, z, c) => [new T.BoxGeometry(w, h, d).translate(x, y, z), c], add = m => { m.frustumCulled = false; g.add(m); return m; };
    add(new T.Mesh(cans([box(26, 0.02, 24, 0, 0.012, -3, 0x161d26), box(11, 0.03, 4.4, 0, 0.02, -8.6, 0x7a1b26), box(26, 9, 0.1, 0, 4.5, -11, 0x1a2530), box(0.1, 9, 24, -13, 4.5, -1, 0x0d1218), box(0.1, 9, 24, 13, 4.5, -1, 0x0d1218), box(26, 9, 0.1, 0, 4.5, 9, 0x0d1218), box(26, 0.1, 24, 0, 8.6, -1, 0x080b0f), box(1.1, 1.08, 0.5, DESK.x, 0.56, DESK.z, 0x3a2418), box(1.24, 0.05, 0.62, DESK.x, 1.12, DESK.z, 0x5a3a26), box(7.7, 4, 0.08, 0, 4.1, -10.8, 0x2a3440)]), new T.MeshLambertMaterial({ vertexColors: true })));
    const s = paper(W, H), screen = add(new T.Mesh(new T.PlaneGeometry(7.4, 3.7).translate(0, 4.1, -10.74), new T.MeshBasicMaterial({ map: s.map, fog: false })));
    // the people: a chair, a body and a head, each in a colour of its own
    const rows = []; for (const [z, from] of [[-1.7, 1.1], [-2.7, 1.1], [-3.7, 1.1], [0, 0.85], [1.2, 0], [2.3, 0], [3.4, 0]]) for (let x = from; x < 7.6; x += 0.8) for (const q of x ? [-1, 1] : [1]) rows.push({ x: q * x, z }); const n = rows.length;
    const body = new T.InstancedMesh(cans([new T.CylinderGeometry(0.17, 0.2, 0.52, 9).scale(1.15, 1, 0.75).translate(0, 0.78, 0), new T.BoxGeometry(0.4, 0.15, 0.46).translate(0, 0.5, -0.2), new T.BoxGeometry(0.36, 0.42, 0.13).translate(0, 0.24, -0.4)]), L(0xffffff), n), head = new T.InstancedMesh(new T.SphereGeometry(0.105, 10, 8).scale(0.9, 1.12, 1), L(0xffffff), n), hair = new T.InstancedMesh(new T.SphereGeometry(0.115, 10, 6, 0, 7, 0, 1.75).scale(0.92, 1.1, 1.02), L(0xffffff), n), C = new T.Color();
    rows.forEach((r, i) => { body.setColorAt(i, C.set(SUITS[i * 5 % SUITS.length])); head.setColorAt(i, C.set(SKIN[i * 7 % SKIN.length])); hair.setColorAt(i, C.set(HAIRS[i * 3 % HAIRS.length])); }); [body, head, hair].forEach(add);
    const j = paper(512, 512), shirt = new T.Mesh(new T.PlaneGeometry(0.78, 0.78), new T.MeshBasicMaterial({ map: j.map, side: T.DoubleSide, alphaTest: 0.5, transparent: false, fog: false })); shirt.visible = false; g.add(shirt); /* and the prize of awards night */ const L2 = pts => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 24), prize = new T.Mesh(cans([[L2([[0, 0], [0.085, 0], [0.085, 0.07], [0, 0.07]]), 0x2a1a10], [L2([[0.06, 0.07], [0.03, 0.1], [0.018, 0.15], [0.02, 0.2], [0.055, 0.24], [0.085, 0.31], [0.09, 0.4], [0.082, 0.4], [0.07, 0.31], [0, 0.26]]), 0xf0bd3a], ...[-1, 1].map(s => [new T.TorusGeometry(0.045, 0.008, 6, 14, Math.PI).rotateZ(-s * Math.PI / 2).translate(s * 0.085, 0.335, 0), 0xf0bd3a])]), new T.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x8a7440, side: T.DoubleSide, fog: false })); prize.visible = false; g.add(prize); g.visible = false; scene.add(g);
    return { g, s, screen, rows, body, head, hair, j, shirt, prize };
  }
  const word = (g, t, x, y, size, w, color = '#fff', weight = 800) => { g.font = `${weight} ${size}px system-ui, sans-serif`; const l = g.measureText(t).width; if (l > w) g.font = `${weight} ${size * w / l}px system-ui, sans-serif`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  function jersey(g, k, { paint }, no, name) { // its back, k: pixels wide
    const P = paint.map(c => css(hex(c))), u = k / 100, shape = (l, c) => { g.fillStyle = c; g.beginPath(); l.forEach(([a, b]) => g.lineTo(a * u, b * u)); g.closePath(); g.fill(); }; shape([[33, 6], [67, 6], [88, 16], [99, 62], [84, 66], [77, 40], [77, 96], [23, 96], [23, 40], [16, 66], [1, 62], [12, 16]], P[0]); shape([[33, 6], [67, 6], [60, 11], [40, 11]], P[1]);
    shape([[23, 80], [77, 80], [77, 87], [23, 87]], P[1]); shape([[3.5, 52], [18.5, 56], [17, 62], [2, 58]], P[1]); shape([[96.5, 52], [81.5, 56], [83, 62], [98, 58]], P[1]); const I = ink(paint).fill; word(g, name, 50 * u, 21 * u, 9 * u, 46 * u, I); word(g, String(no), 50 * u, 52 * u, 42 * u, 50 * u, I);
  }
  return {
    get group() { return made?.g ?? null; },
    open(line) { foot = line; made ??= make(); made.g.visible = true; made.shirt.visible = made.prize.visible = false; last = ''; }, close() { if (made) made.g.visible = false; },
    // What the screen says. club: whose colours; big, small: the lines; top: the line above.
    say(top, big, small = '', club = null) {
      const key = [top, big, small, club?.name].join('|'); if (!made || key === last) return; last = key; const { g, map } = made.s, a = club ? css(hex(club.paint[0])) : '#0b2233', b = club ? css(hex(club.paint[1])) : '#1d5fb8', I = club ? ink(club.paint).fill : '#fff'; g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.fillRect(0, H - 74, W, 18); g.fillRect(0, 86, W, 8); word(g, top, W / 2, 46, 44, W - 80, I, 700); word(g, big, W / 2, small ? 220 : 256, 150, W - 90, I); if (small) word(g, small, W / 2, 352, 62, W - 90, I, 700); word(g, foot, W / 2, H - 28, 30, 900, I, 700); map.needsUpdate = true;
    },
    // The photo of you in your new jersey.
    photo(club, no, line) { const { g, map } = made.s; last = 'photo'; g.fillStyle = '#0b2233'; g.fillRect(0, 0, W, H); g.fillStyle = bright(club.paint); g.fillRect(0, H - 74, W, 74); g.save(); g.translate(70, 24); jersey(g, 390, club, no, 'YOU'); g.restore(); word(g, club.name, 720, 130, 92, 520); word(g, line, 720, 226, 50, 520, '#ffd447'); word(g, 'Welcome!', 720, 318, 56, 520, '#fff', 600); word(g, 'DRAFT DAY', W / 2, H - 36, 36, 700, '#0b2233'); map.needsUpdate = true; },
    dress(club, no) { const { g, map, c } = made.j; g.clearRect(0, 0, c.width, c.height); jersey(g, 512, club, no, 'YOU'); map.needsUpdate = true; },
    shirt(at, yaw = 0) { const m = made.shirt; m.visible = !!at; if (at) { m.position.set(at.x, at.y, at.z); m.rotation.y = yaw; } },
    prize(at, yaw = 0) { const m = made.prize; m.visible = !!at; if (at) { m.position.set(at.x, at.y - 0.2, at.z); m.rotation.y = yaw; } },
    // The three names of a prize. shown: how many of them are there already; won: which one it is, or null.
    three(title, list, shown, won, clubs) {
      const key = [title, shown, won].join('|'); if (!made || key === last) return; last = key; const { g, map } = made.s; g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e2bd55'; g.fillRect(0, 82, W, 5); g.fillRect(0, H - 62, W, 5); word(g, title, W / 2, 42, 52, W - 80, '#ffd447');
      list.slice(0, shown).forEach((p, i) => { const y = 104 + i * 114, on = won === i, c = clubs[p.team]; g.globalAlpha = won == null || on ? 1 : 0.35; g.fillStyle = on ? '#e2bd55' : '#17384f'; g.fillRect(60, y, W - 120, 104); g.fillStyle = css(hex(c.paint[0])); g.fillRect(60, y, 26, 104); g.fillStyle = css(hex(c.paint[1])); g.fillRect(86, y, 10, 104); word(g, p.name, W / 2 + 20, y + 38, 52, W - 220, on ? '#0b2233' : '#fff'); word(g, p.line, W / 2 + 20, y + 80, 31, W - 220, on ? '#0b2233' : '#dbe8f0', 600); g.globalAlpha = 1; }); word(g, foot, W / 2, H - 28, 30, 900, '#dbe8f0', 600); map.needsUpdate = true;
    },
    // The people sit; joy: 0 to 1, how much they clap and get up. to: where they look.
    step(t, joy = 0) { const { rows, body, head, hair } = made; rows.forEach((r, i) => { const p = i * 1.7, up = joy > 0.6 && i % 3 ? 0.36 * joy : 0, bob = (0.008 + 0.03 * joy) * Math.sin(t * (1.1 + 7 * joy) + p), y = up + bob, turn = Math.atan2(-(STAGE.x - r.x), -(STAGE.z - r.z)) + 0.12 * Math.sin(t * 0.4 + p); body.setMatrixAt(i, M.compose(V.set(r.x, y, r.z), Q.setFromAxisAngle(UP, turn), S.set(1, 1, 1))); head.setMatrixAt(i, M.compose(V.set(r.x, 1.17 + y, r.z), Q, S)); hair.setMatrixAt(i, M.compose(V.set(r.x + 0.02 * Math.sin(turn), 1.19 + y, r.z + 0.02 * Math.cos(turn)), Q, S)); }); for (const m of [body, head, hair]) m.instanceMatrix.needsUpdate = true; },
  };
}
