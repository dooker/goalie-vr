// A human shooter: one skinned mesh, one stick, one soft shadow.
import * as T from 'three';
import { makeRig, solve } from './pose.js';
import { CLUBS, ink, sameKit, lookOf } from './clubs.js';
import { crest } from './crests.js';
import { hex } from './paint.js';
import { sunk } from './mirror.js';
import { HAIR } from './oldtime.js';

// The shooters first, then the goalie's own defenders. Both wear the colours of their team (clubs.js): `kit` paints them anew.
// Six of each team can be on the ice in a game (the sixth when a goalie is out); the last three are the officials.
const NUMBERS = ['28', '29', '23', '14', '91', '88'], OWN = ['44', '55', '62', '77', '19', '88'], OFFICIALS = 3;
const SKINS = [0xffffff, 0xd9b08c, 0xf0d2b8]; // tints for three different faces

const JERSEY = 0xf1f4f7, WHITE = 0xf4f7fa, ORANGE = 0xf26a21, NAVY = 0x1a2747; // as painted by tools/bake-player.mjs
export const SQUAD = NUMBERS.length, REFS = SQUAD + OWN.length; // from this body on they are defenders, and from here the officials
const LOD = 9.5; // metres: from here on a simpler body is enough in a game (`near`)
// The same body with far fewer triangles: all points in a small cube become one. Shares everything but the list of triangles.
// fine: a smaller cube for the head, where a rough shape looks worst; low: a bigger one for the legs.
function coarse(pos, bone, index, wide, fine = wide, low = wide) {
  const rep = new Map(), to = new Uint16Array(pos.length / 3), out = [], seen = new Set(); for (let v = 0; v < to.length; v++) { const cell = pos[v * 3 + 1] > 1.52 && Math.abs(pos[v * 3]) < 0.17 ? fine : pos[v * 3 + 1] < 1 ? low : wide, k = [0, 1, 2].map(i => Math.round(pos[v * 3 + i] / cell)).join() + ':' + bone[v * 4]; if (!rep.has(k)) rep.set(k, v); to[v] = rep.get(k); }
  for (let i = 0; i < index.length; i += 3) { const a = to[index[i]], b = to[index[i + 1]], c = to[index[i + 2]]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); out.push(a, b, c); } return out;
}
export async function loadPlayers(scene) {
  const [info, data] = await Promise.all([fetch('./assets/player.json').then(r => r.json()), fetch('./assets/player.bin').then(r => r.arrayBuffer())]);
  const P = info.parts, get = (A, k) => new A(data, P[k][0], P[k][1]), names = Object.keys(info.joints);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(get(Float32Array, 'position'), 3));
  geo.setAttribute('normal', new T.BufferAttribute(get(Int8Array, 'normal'), 4, true));
  geo.setAttribute('skinIndex', new T.BufferAttribute(get(Uint8Array, 'skinIndex'), 4));
  geo.setAttribute('skinWeight', new T.BufferAttribute(get(Uint8Array, 'skinWeight'), 4, true));
  geo.setAttribute('uv', new T.BufferAttribute(get(Uint16Array, 'uv'), 2, true));
  geo.setIndex(new T.BufferAttribute(get(Uint16Array, 'index'), 1));
  const cloth = (info.triangles - info.marks) * 3; geo.addGroup(0, cloth, 0); geo.addGroup(cloth, info.marks * 3, 1); // body, then number and name
  const inked = map => new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), printed = [new Map(), new Map()], kits = [CLUBS[1], CLUBS[0]]; // numbers: made when somebody wears them, and kept until the team looks different
  const print = (own, no, size) => { const all = printed[+own]; if (!all.has(no)) { const { fill, rim } = ink(kits[+own].paint); all.set(no, inked(marksTexture(no, kits[+own], rim, fill, size))); } return all.get(no); };
  const marks = [...NUMBERS, ...OWN, ...Array(OFFICIALS).fill(null)], none = new T.MeshBasicMaterial({ visible: false });
  const P0 = get(Float32Array, 'position'), all = get(Uint16Array, 'index'), few = coarse(P0, get(Uint8Array, 'skinIndex'), all.subarray(0, cloth), 0.036);
  const body = new T.MeshLambertMaterial({ vertexColors: true }), striped = stripes(), wood = new T.MeshLambertMaterial({ vertexColors: true }), tape = new T.MeshLambertMaterial({ color: 0xd8212f }), white = new T.MeshLambertMaterial({ color: 0xe9edf0 });
  rimmed(body); rimmed(striped); const below = sunk(new T.MeshLambertMaterial({ vertexColors: true }));
  const soft = new T.MeshBasicMaterial({ map: blobTexture(), transparent: true, opacity: 0.5, depthWrite: false });
  const oldShaft = tapedShaft(0xc79a5b), shaftGeo = tapedShaft(), bladeGeo = curvedBlade(), blobGeo = new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2);

  // The body without its helmet: which points that is, and the triangles that are left, all of them and the simpler body for far away. The same for everybody, so made once.
  let cut = null; const bald = () => (cut ??= (() => {
    const col = get(Uint8Array, 'color'), off = []; for (let v = info.face[1]; v < info.vertices; v++) { const c = col[v * 4] << 16 | col[v * 4 + 1] << 8 | col[v * 4 + 2]; if (P0[v * 3 + 1] > 1.58 && (c === WHITE || c === 0x15191d)) off.push(v); } const gone = new Set(off), few = [], m = Array.from(all.subarray(cloth));
    for (let i = 0; i < cloth; i += 3) if (!gone.has(all[i]) && !gone.has(all[i + 1]) && !gone.has(all[i + 2])) few.push(all[i], all[i + 1], all[i + 2]); const of = l => ({ index: new T.BufferAttribute(new Uint16Array(l.concat(m)), 1), many: l.length, marks: m.length }); return { off, full: of(few), thin: of(coarse(P0, get(Uint8Array, 'skinIndex'), few, 0.036, 0.016)) };
  })());
  let golds = [null, null]; // the numbers with a golden helmet: [theirs, yours]
  const bodies = marks.map((usual, i) => {
    // same shape, own colours: only the face is tinted
    const g = geo.clone(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.groups = geo.groups;
    const col = new Uint8Array(get(Uint8Array, 'color')), tint = new T.Color().setHex(SKINS[i % 3], T.LinearSRGBColorSpace), lin = new T.Color();
    const out = new Float32Array(info.vertices * 3), own = i >= SQUAD, colors = new T.BufferAttribute(out, 3);
    const tone = () => { // the colours of his team

      const p = track ?? kits[+own].paint.map(hex), cloth = { [JERSEY]: p[0], [ORANGE]: p[1], [NAVY]: p[2], [WHITE]: p[3] };
      for (let v = 0; v < info.vertices; v++) {
        const paint = col[v * 4] << 16 | col[v * 4 + 1] << 8 | col[v * 4 + 2], swap = v >= info.face[1] && (i >= REFS ? official(paint, P0[v * 3 + 1], i === REFS) : cloth[paint]); if (swap) { lin.set(swap).toArray(out, v * 3); continue; }
        lin.setRGB(col[v * 4] / 255, col[v * 4 + 1] / 255, col[v * 4 + 2] / 255, T.SRGBColorSpace);
        if (v >= info.face[0] && v < info.face[1]) lin.multiply(tint);
        lin.toArray(out, v * 3);
      }
      colors.needsUpdate = true;
      gilt = false; if (gold && era == null) gild(true); const h = easy ?? era; if (h != null) hair(h); if (era != null) { lin.set(era); for (const v of bald().off) lin.toArray(out, v * 3); } // what is left of a helmet where nobody takes it off (the benches) looks like hair
    };
    // The star of the team wears a golden helmet, like the best scorer in Finland. Only its points get another colour.
    let track = null, easy = null, era = null; // the goalie coach (lesson.js) comes in a track suit: the colours of it, or null
    let gold = false, gilt = false; const helmet = []; for (let v = info.face[1]; v < info.vertices; v++) if (P0[v * 3 + 1] > 1.63 && (col[v * 4] << 16 | col[v * 4 + 1] << 8 | col[v * 4 + 2]) === WHITE) helmet.push(v);
    const gild = on => { gold = on; if (on === gilt || era != null) return; if (!on) { tone(); return; } gilt = true; lin.set(0xffb81c); for (const v of helmet) lin.toArray(out, v * 3); colors.needsUpdate = true; }; tone();
    g.setAttribute('color', colors); let no = usual; const mark = usual && print(own, usual, 1024);

    const group = new T.Group(), rig = makeRig(info.joints), bones = names.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; group.add(b); return b; });
    const inverse = names.map(n => new T.Matrix4().makeTranslation(-info.joints[n][0], -info.joints[n][1], -info.joints[n][2]));
    const mesh = new T.SkinnedMesh(g, [i >= REFS ? striped : body, mark ?? none]), bones2 = new T.Skeleton(bones, inverse); mesh.bindMode = T.DetachedBindMode; mesh.bind(bones2, new T.Matrix4()); mesh.frustumCulled = false;
    const thin = g.clone(); for (const k in g.attributes) thin.setAttribute(k, g.attributes[k]); thin.clearGroups(); { const m = Array.from(all.subarray(cloth)); thin.setIndex([...few, ...m]); thin.addGroup(0, few.length, 0); thin.addGroup(few.length, m.length, 1); } const full = g;
    const shaft = new T.Mesh(shaftGeo, wood), blade = new T.Mesh(bladeGeo, i < SQUAD ? tape : white), shadow = new T.Mesh(blobGeo, soft); shadow.position.y = 0.008;
    scene.add(mesh); group.add(shaft, blade, shadow); scene.add(group); if (i >= REFS) group.remove(shaft, blade);
    const down = new T.SkinnedMesh(thin, [below, none]); down.bindMode = T.DetachedBindMode; down.bind(bones2, new T.Matrix4()); down.frustumCulled = down.matrixAutoUpdate = false; down.matrix.makeScale(1, -1, 1); down.matrixWorldNeedsUpdate = true; down.visible = false; scene.add(down);
    // The goalie coach (suit): no helmet but a cap and short hair, and no pads under his clothes, so he is slimmer than a player.
    let bare = null, bald2 = null, cap = null, chin = null; const plain = () => {
      const B = bald(), made = ({ index, many, marks }) => { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(index); o.addGroup(0, many, 0); o.addGroup(many, marks, 1); return o; }; bare = made(B.full); bald2 = made(B.thin);
    }, hair = c => { lin.set(c); for (let v = info.face[0]; v < info.face[1]; v++) { const y = P0[v * 3 + 1], z = P0[v * 3 + 2]; if (y > 1.752 || y > 1.64 && z < -0.015 - (1.752 - y) * 0.25) lin.toArray(out, v * 3); } colors.needsUpdate = true; };
    const p = {
      echo(v) { down.visible = v && group.visible; }, // his mirror image in the ice (mirror.js)
      // how much of him is drawn: all of it near the eyes, less far away
      near(d) { if (chin) chin.visible = d < 16 && !track; if (track || easy != null) return; const all2 = era == null ? full : bare, want = d < LOD + (mesh.geometry === all2 ? 0.6 : 0) ? all2 : era == null ? thin : bald2; if (mesh.geometry !== want) mesh.geometry = want; },
      wear(n) { no = n ?? usual; gild(n != null && n === golds[+own]); mesh.material[1] = usual ? print(own, no, n == null ? 1024 : 512) : none; },
      suit(paint, hat = true) { if (track === paint) return; track = paint; if (chin) chin.visible = !paint; mesh.material[1] = paint ? none : usual ? print(own, no, 512) : none; easy = null; tone(); if (paint) { if (!bare) plain(); hair(0x4a4038); if (!cap) { cap = capOf(info.joints.head); group.add(cap); } } mesh.geometry = paint || era != null ? bare : full; if (cap) cap.visible = !!paint && hat; this.slim = paint ? SLIM : null; },
      // in the locker room: no helmet, no stick. hue: the colour of his hair, or null when he goes back on the ice
      rest(hue) { if (easy === hue) return; easy = hue; tone(); if (hue != null) { if (!bare) plain(); hair(hue); } mesh.geometry = hue != null || era != null ? bare : full; shaft.visible = blade.visible = hue == null; },
      // the old days (oldtime.js): no helmet and a wooden stick. hue: the colour of his hair, or null
      era(hue) { if (era === hue) return; era = hue; if (hue != null && !bare) plain(); tone(); if (!track && easy == null) mesh.geometry = hue != null ? bare : full; down.geometry = hue != null ? bald2 : thin; shaft.geometry = hue != null ? oldShaft : shaftGeo; },
      // n: how long the beard is, 0 to 4
      beard(n, hue = 0x3a2a1c) { if (!n) { if (chin) { group.remove(chin); chin = this.chin = null; } return; } if (!chin) { chin = this.chin = new T.Mesh(); chin.matrixAutoUpdate = false; chin.name = 'beard'; group.add(chin); } chin.geometry = beardOf(P0, get(Int8Array, 'normal'), all, info.face, info.joints.head, n); chin.material = chinOf(hue, n); chin.visible = !track; },
      // in a fight: no gloves, so the hands are bare and smaller
      fists(on) { if (!!this.bareHands === on) return; this.bareHands = on ? BARE : null; tone(); if (on) { const at = ['handL', 'handR'].map(n => names.indexOf(n)), I = get(Uint8Array, 'skinIndex'), W = get(Uint8Array, 'skinWeight'); lin.setHex(0xe3b191).multiply(tint); for (let v = info.face[1]; v < info.vertices; v++) if (at.includes(I[v * 4]) && W[v * 4] > 127) lin.toArray(out, v * 3); colors.needsUpdate = true; } },
      regild() { gild(no != null && no === golds[+own]); }, tone, again() { this.wear(no); },
      colors: out, group, mesh, rig, bones, shaft, blade, one: new T.Vector3(1, 1, 1), show(v) { group.visible = mesh.visible = v; if (!v) down.visible = false; } }; p.show(false); return p;
  });
  // The colours and names of both teams: [theirs, yours]. Does nothing for a team that looks like that already.
  // What flock.js needs to draw many of them at once. few and fewer: two simpler bodies; marks: the triangles with number and name; print: their picture.
  bodies.parts = { pos: P0, normal: get(Int8Array, 'normal'), bone: get(Uint8Array, 'skinIndex'), weight: get(Uint8Array, 'skinWeight'), uv: get(Uint16Array, 'uv'), few, fewer: coarse(P0, get(Uint8Array, 'skinIndex'), all.subarray(0, cloth), 0.055), least: coarse(P0, get(Uint8Array, 'skinIndex'), all.subarray(0, cloth), 0.075, 0.026, 0.12), face: info.face, marks: Array.from(all.subarray(cloth)), soft, names, rest: names.map(n => info.joints[n]), print(no, club, wide) { const { fill, rim } = ink(club.paint); return marksCanvas(no, club, rim, fill, wide); } };
  bodies.kit = list => list.forEach((c, t) => { if (sameKit(c, kits[t])) return; kits[t] = { ...c, paint: [...c.paint] }; const old = [...printed[t].values()]; printed[t].clear(); bodies.slice(t ? SQUAD : 0, t ? REFS : SQUAD).forEach(b => { b.tone(); b.again(); }); for (const m of old) { m.map.dispose(); m.dispose(); } });
  bodies.era = on => { bodies.aged = on; bodies.forEach((b, i) => b.era(on ? HAIR[i % HAIR.length] : null)); };
  bodies.stars = (list = [null, null]) => { golds = list; if (list[0] == null) bodies.forEach(b => b.regild()); };
  return bodies;
}

const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion();
export function movePlayer(p, S, clock) {
  const r = solve(p.rig, S, clock), K = r.stick;
  p.group.position.set(S.x, 0, S.z); p.group.rotation.y = S.yaw;
  r.names.forEach((n, i) => { const b = p.bones[i]; b.matrix.compose(r.pos[n], r.rot[n], p.slim?.[n] ?? p.bareHands?.[n] ?? p.one); b.matrixWorldNeedsUpdate = true; });
  if (p.chin) { p.chin.matrix.copy(p.bones[r.names.indexOf('head')].matrix); p.chin.matrixWorldNeedsUpdate = true; }
  if (p.slim) p.group.children.find(o => o.name === 'cap')?.matrix.copy(p.bones[r.names.indexOf('head')].matrix);
  // shaft: thin side forwards; blade: heel at the shaft, toe along K.toe, tilted open by the loft
  v.copy(K.top).sub(K.heel); p.shaft.position.copy(K.heel); p.shaft.scale.y = v.length(); p.shaft.quaternion.setFromUnitVectors(up, v.normalize());
  X.copy(K.toe); Y.copy(up); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); p.blade.position.copy(K.heel); p.blade.quaternion.setFromRotationMatrix(M).multiply(Q.setFromAxisAngle(v.set(1, 0, 0), K.loft));
}

const BARE = { handL: new T.Vector3(0.74, 0.7, 0.74), handR: new T.Vector3(0.74, 0.7, 0.74) }, SLIM = {}; { const w = (x, y, z) => new T.Vector3(x, y, z); Object.assign(SLIM, { hips: w(0.86, 1, 0.84), spine1: w(0.84, 1, 0.8), spine2: w(0.84, 1, 0.78), spine3: w(0.86, 1, 0.8) }); for (const n of ['L', 'R']) Object.assign(SLIM, { ['clav' + n]: w(1, 0.84, 0.82), ['arm' + n]: w(1, 0.74, 0.74), ['fore' + n]: w(1, 0.8, 0.8), ['hand' + n]: w(0.9, 0.82, 0.82), ['thigh' + n]: w(0.74, 1, 0.74), ['shin' + n]: w(0.8, 1, 0.8) }); }
// A cap: a dome that sits on the head, and its peak. In the space of the head's bone.
function capOf(j) {
  const dome = new T.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.54).scale(0.101, 0.098, 0.125).translate(0, 1.747, -0.002), peak = new T.CylinderGeometry(0.088, 0.088, 0.008, 20, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.95).rotateX(0.16).translate(0, 1.742, 0.1), g = new T.BufferGeometry(), pos = [], nor = [], col = [], c = new T.Color();
  for (const [o, paint] of [[dome, 0xd8212f], [peak, 0x18222d]]) { const n = o.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); c.set(paint); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.translate(-j[0], -j[1], -j[2]);
  const m = new T.Mesh(g, rimmed(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))); m.name = 'cap'; m.matrixAutoUpdate = false; return m;
}
// A beard: the lower part of his own face once more, a little further out. n: how long he has not shaved (beards.js). In the space of the head's bone.
const LONG = [0, 0.0014, 0.005, 0.011, 0.018], HANG = [0, 0, 0.004, 0.015, 0.034], beards = [], chins = new Map();
function beardOf(pos, nor, idx, [f0, f1], j, n) {
  return beards[n] ??= (() => {
    const edge = v => { const x = Math.abs(pos[v * 3]), y = pos[v * 3 + 1], z = pos[v * 3 + 2]; if (v < f0 || v >= f1 || z < 0 || y < 1.566) return 0; if (z > 0.08 && x < 0.037 && y > 1.6265 && y < 1.642) return 0.4; const top = 1.607 + Math.max(0, x - 0.026) * 1.35; return y < top && y < 1.672 ? Math.min(1, 0.3 + (top - y) / 0.016) : 0; };
    const out = [], way = [], at = v => { const e = edge(v), l = LONG[n] * (0.35 + 0.65 * e), y = pos[v * 3 + 1], z = pos[v * 3 + 2], low = y < 1.612 && z > 0.03 ? HANG[n] * Math.min(1, (1.612 - y) / 0.02) * Math.min(1, z / 0.07) : 0; out.push(pos[v * 3] + nor[v * 4] / 127 * l - j[0], y + nor[v * 4 + 1] / 127 * l - low - j[1], z + nor[v * 4 + 2] / 127 * l + low * 0.12 - j[2]); way.push(nor[v * 4], nor[v * 4 + 1], nor[v * 4 + 2]); };
    for (let i = 0; i < idx.length; i += 3) { const t = [idx[i], idx[i + 1], idx[i + 2]]; if (t.every(v => edge(v) > 0)) t.forEach(at); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(way.map(v => v / 127), 3)); return g;
  })();
}
const chinOf = (hue, n) => { const k = hue + ':' + (n === 1); if (!chins.has(k)) chins.set(k, rimmed(new T.MeshLambertMaterial({ color: hue, side: T.DoubleSide, ...(n === 1 ? { transparent: true, opacity: 0.55, depthWrite: false } : {}) }))); return chins.get(k); };
function tapedShaft(wood = 0x23282d) { // 0 at the blade, 1 at the butt end: white tape under and just below the top hand
  const g = new T.BoxGeometry(0.02, 1, 0.03, 1, 40, 1).translate(0, 0.5, 0).toNonIndexed(), p = g.attributes.position, col = [], c = new T.Color();
  for (let i = 0; i < p.count; i += 3) { const k = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; c.set(k > 0.85 ? 0xe9edf0 : wood); for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
function curvedBlade() { // heel at x = 0, toe at x = 0.29
  const g = new T.BoxGeometry(0.31, 0.075, 0.012, 10, 1, 1).translate(0.14, 0.03, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = Math.max(0, p.getX(i)); if (p.getY(i) > 0) p.setY(i, p.getY(i) - Math.max(0, x - 0.22) * 0.35); }
  g.computeVertexNormals(); return g;
}
// Number and name as block letters drawn from lines, so they look the same on every device.
// Each stroke is a string of points on a grid: column 0-4, row 0-8 from the top.
const GLYPH = {
  0: ['10 30 41 47 38 18 07 01 10'], 1: ['12 20 28', '08 48'], 2: ['02 01 10 30 41 43 07 08 48'], 3: ['01 10 30 41 43 34 14', '34 45 47 38 18 07'], 4: ['38 30 05 45'],
  5: ['40 00 04 34 45 47 38 18 07'], 6: ['41 30 10 01 07 18 38 47 45 34 04'], 7: ['00 40 41 18'], 8: ['14 03 01 10 30 41 43 34 14 05 07 18 38 47 45 34'], 9: ['07 18 38 47 41 30 10 01 03 14 44'],
  A: ['08 20 48', '15 35'], B: ['04 34 45 47 38 08 00 30 41 43 34'], C: ['41 30 10 01 07 18 38 47'], D: ['00 30 41 47 38 08 00'], E: ['40 00 08 48', '04 34'], F: ['40 00 08', '04 34'], G: ['41 30 10 01 07 18 38 47 44 24'], H: ['00 08', '40 48', '04 44'], I: ['20 28'],
  J: ['40 47 38 18 07 05'], K: ['00 08', '40 04 48'], L: ['00 08 48'], M: ['08 00 25 40 48'], N: ['08 00 48 40'], O: ['10 30 41 47 38 18 07 01 10'], P: ['08 00 30 41 44 35 05'], Q: ['10 30 41 47 38 18 07 01 10', '26 48'], R: ['08 00 30 41 43 34 04', '24 48'],
  S: ['41 30 10 01 03 14 34 45 47 38 18 07'], T: ['00 40', '20 28'], U: ['00 07 18 38 47 40'], V: ['00 28 40'], W: ['00 08 23 48 40'], X: ['00 48', '40 08'], Y: ['00 24 40', '24 28'], Z: ['00 40 08 48'],
  Å: ['08 22 48', '16 36', '20 21'], Ä: ['08 22 48', '16 36', '10 11', '30 31'], Ö: ['13 33 44 47 38 18 07 04 13', '10 11', '30 31'], '-': ['14 34'], '.': ['27 28'], ',': ['27 18'], '!': ['20 25', '27 28'], '?': ['01 10 30 41 43 24 25', '27 28'],
};
// A little light along the edges, from the lamps behind him: he stands out against the ice and the crowd.
export function rimmed(m) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? ''; m.onBeforeCompile = (s, r) => { was?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float edge2 = 1.0 - abs(dot(normalize(vViewPosition), normal)); outgoingLight += (vec3(0.05) + 0.5 * diffuseColor.rgb) * edge2 * edge2 * edge2 * smoothstep(-0.2, 0.7, (vec4(normal, 0.0) * viewMatrix).y);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key + 'rim'; return m;
}
// Black and white stripes for the officials. They are worked out for each pixel, from where it is on the resting body: the points are too far apart to paint them.
function stripes() {
  const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRest;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vColor.g > 0.8 && vRest.y > 0.8 && vRest.y < 1.56) { float w = fwidth(vRest.x) * 11.0, f = abs(fract(vRest.x * 11.0) - 0.5) * 2.0; diffuseColor.rgb *= mix(0.035, 1.0, smoothstep(0.5 - w, 0.5 + w, f)); }');
  }; return m;
}
// What an official wears instead: black helmet, trousers and socks, a white jersey for the stripes. The referee has orange bands on the sleeves.
function official(paint, y, head) { if (paint === JERSEY) return y < 0.8 ? 0x15191d : 0xffffff; if (paint === WHITE) return y > 1.5 || y < 0.8 ? 0x15191d : 0xffffff; if (paint === ORANGE) return y < 1.2 ? 0x15191d : head ? ORANGE : 0xffffff; return paint === NAVY ? 0x15191d : 0; }
function marksTexture(...a) { const t = new T.CanvasTexture(marksCanvas(...a)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function marksCanvas(number, club, rim, fill, wide = 1024) { // left half: the number; right half, middle quarter: the name, and below it the logo
  const { name } = club;
  const c = document.createElement('canvas'); c.width = wide; c.height = wide / 2; const g = c.getContext('2d'); g.scale(wide / 1024, wide / 1024); g.lineJoin = 'miter'; g.miterLimit = 3; g.lineCap = 'butt';
  const word = (text, x, y, w, h, thick, edge) => { // x, y, w, h: box for the middle of the strokes
    const cell = Math.min(w / (text.length * 4 + (text.length - 1) * 2.4), h / 3.2); x += (w - cell * (text.length * 4 + (text.length - 1) * 2.4)) / 2;
    for (const [color, width] of [[rim, thick + edge * 2], [fill, thick]]) {
      g.strokeStyle = color; g.lineWidth = width;
      [...text].forEach((ch, i) => (GLYPH[ch] ?? []).forEach(s => { const P = s.split(' ').map(p => [x + (i * 6.4 + +p[0]) * cell, y + +p[1] / 8 * h]); g.beginPath(); P.forEach(p => g.lineTo(...p)); if (s.slice(0, 2) === s.slice(-2)) g.closePath(); g.stroke(); }));
    }
  };
  word(number, 62, 62, 388, 388, 58, 13); if (name) word(name.toUpperCase(), 540, 212, 456, 88, name.length > 7 ? 14 : 17, 5); const look = lookOf(club); crest(g, look.logo, 608, 416, 164, look, name); return c;
}
function blobTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  r.addColorStop(0, 'rgba(11,34,51,.9)'); r.addColorStop(0.5, 'rgba(11,34,51,.45)'); r.addColorStop(1, 'rgba(11,34,51,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
