// The show before a game, drawn: opening.js says what happens when, here it gets its tunnel, beams, picture on the ice, sparks and phones.
// Everything is made when the first show starts, and only while one runs does it cost anything. The hall is not lit but painted, so it is
// made dark by turning down the colour of every material in it, and put back exactly as it was at the end.
import * as T from 'three';
import * as O from './opening.js';
import { BAR } from './anthem.js';
import { RINK } from './logic.js';
import { SQUAD, REFS, movePlayer } from './player.js';
import { officialPose } from './show.js';
import { around, AROUND, picture } from './arena.js';
import { isOut } from './outdoors.js';
import { bright, ink, lookOf } from './clubs.js';
import { crest } from './crests.js';
import { hex, css } from './paint.js';

const FONT = 'system-ui, sans-serif', CELL = 512, CELLS = ['logo', 'us', 'them', 'vs', 'n0', 'n1', 'n2', 'n3', 'n4', 'you'], { long: LONG, wide: WIDE, high: HIGH, z: FAR } = O.TUNNEL;
const say = (g, s, x, y, size, color, wide = 480, weight = 900) => { g.font = `italic ${weight} ${size}px ${FONT}`; const k = Math.min(1, wide / g.measureText(s).width); g.font = `italic ${weight} ${size * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
const GLOW = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }, LAST = '\n#include <colorspace_fragment>\n';

export function buildIntro({ scene, hall, bodies, rig, camera, renderer, score }) {
  const stage = new T.Group(); stage.visible = false; scene.add(stage); let set = null, on = false, t = 0, info = null, xr = false, was = null, told = '', heard = []; const high = score.position.y;
  const v = new T.Vector3(), u = new T.Vector3(), q = new T.Quaternion(), M = new T.Matrix4(), c = new T.Color(), q2 = new T.Color(), UP = new T.Vector3(0, 1, 0), DOWN = new T.Vector3(0, -1, 0);
  // in front of the eyes: white or black
  const cover = new T.Mesh(new T.SphereGeometry(0.3, 12, 8), new T.MeshBasicMaterial({ side: T.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); cover.renderOrder = 99; cover.visible = false; cover.frustumCulled = false; camera.add(cover);
  const hint = new T.Mesh(new T.PlaneGeometry(0.62, 0.09), new T.MeshBasicMaterial({ transparent: true, depthTest: false, fog: false, map: picture(620, 90, (g, w, h) => { g.fillStyle = 'rgba(11,34,51,.8)'; g.beginPath(); g.roundRect(0, 0, w, h, 24); g.fill(); g.font = `600 42px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd447'; g.fillText('B or Y: skip the show', w / 2, h / 2 + 3); }) })); hint.position.set(0, -0.36, -1.2); hint.renderOrder = 98; hint.visible = false; camera.add(hint);

  function make() {
    const s = { tunnel: new T.Group(), rink: new T.Group() }; stage.add(s.tunnel, s.rink); s.tunnel.position.z = FAR;
    /* the tunnel: painted walls, and a mesh of plain colours for the rest */
    const quads = m => { const pos = [], uv = [], col = [], idx = []; return { add(p, color, k, w = [0, 0, 1, 1]) { const at = pos.length / 3; p.forEach((a, i) => { pos.push(...a); c.set(color).multiplyScalar(Array.isArray(k) ? k[i] : k).toArray(col, col.length); }); uv.push(w[0], w[1], w[2], w[1], w[2], w[3], w[0], w[3]); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }, done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const o = new T.Mesh(g, m); s.tunnel.add(o); return o; } }; };
    const X = WIDE / 2, H = HIGH, n = 13, d = LONG / n, lit = z => 0.2 + 0.18 * Math.abs(Math.cos(Math.PI * z / (2 * d))) + 0.75 * (z / LONG) ** 5; // a lamp every two pieces, and the light from the end
    s.wall = picture(2048, 512, () => {}); const walls = quads(new T.MeshBasicMaterial({ map: s.wall, vertexColors: true, side: T.DoubleSide, fog: false })), rest = quads(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })), leds = quads(s.led = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }));
    for (let i = -2; i < n; i++) { // from a little behind the eyes to the end
      const a = i * d, b = a + d, ka = lit(Math.max(0, a)), kb = lit(Math.max(0, b)), at = (((i % 4) + 4) % 4) / 4; walls.add([[-X, 0, -a], [-X, 0, -b], [-X, H, -b], [-X, H, -a]], 0xffffff, [ka, kb, kb * 0.8, ka * 0.8], [at, 0, at + 0.25, 1]); walls.add([[X, 0, -a], [X, 0, -b], [X, H, -b], [X, H, -a]], 0xffffff, [ka, kb, kb * 0.8, ka * 0.8], [1 - at, 0, 0.75 - at, 1]);
      rest.add([[-X, 0, -a], [X, 0, -a], [X, 0, -b], [-X, 0, -b]], 0x2a333b, [ka, ka, kb * 1.6, kb * 1.6]); rest.add([[-X, H, -a], [X, H, -a], [X, H, -b], [-X, H, -b]], 0x161c22, [ka, ka, kb, kb]); // rubber floor, ceiling
      if (i % 2 === 0) { for (const x of [-X + 0.12, X - 0.12]) rest.add([[x - 0.12, 0, -b], [x + 0.12, 0, -b], [x + 0.12, H, -b], [x - 0.12, H, -b]], 0x0b1016, 1); rest.add([[-X, H - 0.22, -b], [X, H - 0.22, -b], [X, H, -b], [-X, H, -b]], 0x0b1016, 1); for (const x of [-X + 0.25, X - 0.25]) leds.add([[x - 0.02, 0.1, -b + 0.01], [x + 0.02, 0.1, -b + 0.01], [x + 0.02, H - 0.24, -b + 0.01], [x - 0.02, H - 0.24, -b + 0.01]], 0xffffff, 1); leds.add([[-X + 0.25, H - 0.27, -b + 0.01], [X - 0.25, H - 0.27, -b + 0.01], [X - 0.25, H - 0.23, -b + 0.01], [-X + 0.25, H - 0.23, -b + 0.01]], 0xffffff, 1); }
      for (const x of [-X + 0.01, X - 0.01]) leds.add([[x, 0.03, -a], [x, 0.03, -b], [x, 0.08, -b], [x, 0.08, -a]], 0xffffff, 0.8);
    }
    for (const [x, y, r, k] of [[-0.9, H - 0.1, 0.07, 0.9], [-0.6, H - 0.07, 0.05, 1.3], [1, H - 0.12, 0.1, 0.8]]) rest.add([[x - r, y, 2 * d], [x + r, y, 2 * d], [x + r, y, -LONG], [x - r, y, -LONG]], 0x4a5966, [0.4 * k, 0.4 * k, k, k]); // pipes
    walls.done(); rest.done(); leds.done();
    const soft = picture(256, 256, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(225,240,255,.6)'); r.addColorStop(1, 'rgba(160,200,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    s.end = [[0.6, 9, 7, 1], [-0.4, 6.5, 5, 0.75], [-3.5, 5.2, 4.2, 0.3], [-7, 4.6, 3.6, 0.16]].map(([z, w, h, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ ...GLOW, map: soft, opacity: k, color: 0xdcebff })); m.position.set(0, 1.4, -LONG - z); m.userData.k = k; m.renderOrder = 3; s.tunnel.add(m); return m; });
    const white = new T.Mesh(new T.PlaneGeometry(16, 9), new T.MeshBasicMaterial({ color: 0x9fc4e6, fog: false })); white.position.set(0, 1.5, -LONG - 7); s.tunnel.add(white);
    /* beams from the roof, and where they meet the ice */
    const cone = new T.CylinderGeometry(0.1, 1, 1, 24, 1, true).translate(0, -0.5, 0); s.beams = new T.InstancedMesh(cone, new T.ShaderMaterial({ ...GLOW, side: T.DoubleSide, vertexShader: `varying float vK; varying float vY; varying vec3 vC; void main() { mat4 m = modelViewMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.0); vec3 side = normalize((m * vec4(normal.x, 0.0, normal.z, 0.0)).xyz); vK = dot(side, normalize(p.xyz)); vY = -position.y; vC = instanceColor; gl_Position = projectionMatrix * p; }`, fragmentShader: `varying float vK; varying float vY; varying vec3 vC; void main() { float k = pow(abs(vK), 1.6) * (0.36 - 0.3 * vY); gl_FragColor = vec4(vC * k, 1.0); ${LAST} }` }), 8);
    s.pools = new T.InstancedMesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...GLOW, map: picture(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.72, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }), 8);
    for (const m of [s.beams, s.pools]) { for (let i = 0; i < 8; i++) m.setColorAt(i, c.set(0)); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); s.rink.add(m); } s.pools.renderOrder = 2; s.beams.renderOrder = 5;
    /* the picture on the ice */
    const { x: RX, near: N, far: F, r: R } = RINK, flat = new T.Shape(); { const a = RX - R; flat.absarc(a, -(N - R), R, -Math.PI / 2, 0, false); flat.absarc(a, -(F + R), R, 0, Math.PI / 2, false); flat.absarc(-a, -(F + R), R, Math.PI / 2, Math.PI, false); flat.absarc(-a, -(N - R), R, Math.PI, Math.PI * 1.5, false); }
    s.atlas = picture(CELL * 4, CELL * 4, () => {}); s.atlas.generateMipmaps = true; s.uni = { map: { value: s.atlas }, cell: { value: new T.Vector2() }, box: { value: new T.Vector4(0, 0, 1, 1) }, k: { value: 0 }, look: { value: 0 }, t: { value: 0 }, beat: { value: 0 }, dim: { value: 1 }, a: { value: new T.Color() }, b: { value: new T.Color() } };
    s.floor = new T.Mesh(new T.ShapeGeometry(flat, 10).rotateX(-Math.PI / 2), new T.ShaderMaterial({ ...GLOW, uniforms: s.uni, vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `
      uniform sampler2D map; uniform vec2 cell; uniform vec4 box; uniform float k, look, t, beat, dim; uniform vec3 a, b; varying vec2 vP;
      void main() {
        vec2 p = vP - vec2(0.0, ${((N + F) / 2).toFixed(2)}); float r = length(p), w = atan(p.y, p.x); vec3 o;
        float ring = smoothstep(1.4, 0.0, abs(r - (1.0 - beat) * 26.0)) * beat;
        if (look < 0.5) o = mix(b, a, step(0.0, sin(w * 4.0 - t * 0.9))) * smoothstep(0.0, 0.25, abs(sin(w * 8.0 - t * 1.8))) * (0.10 + 0.22 * exp(-r * 0.09));
        else if (look < 1.5) { float s = fract((vP.y + abs(vP.x) * 0.8) / 5.0 + t * 0.55); o = mix(a, b, step(0.5, fract((vP.y + abs(vP.x) * 0.8) / 10.0 + t * 0.275))) * smoothstep(0.0, 0.06, s) * smoothstep(0.5, 0.44, s) * 0.32; }
        else { float e = p.y + sin(vP.x * 1.7 + t * 5.0) * 0.5 + sin(vP.x * 4.1 - t * 9.0) * 0.22; o = mix(b, a, step(0.0, e)) * (0.2 + 0.1 * sin(vP.x * 0.8 + vP.y * 0.8 * sign(e) - t * 3.0)); o += vec3(1.0) * smoothstep(0.42, 0.0, abs(e)); }
        o += mix(a, vec3(1.0), 0.5) * ring * 0.5; vec2 q = (vP - box.xy) / box.zw + 0.5;
        if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 m = texture2D(map, vec2((cell.x + q.x) * 0.25, 1.0 - (cell.y + q.y) * 0.25)); o = mix(o, m.rgb * (0.85 + 0.25 * beat), m.a * k); }
        gl_FragColor = vec4(o * dim, 1.0); ${LAST}
      }` })); s.floor.position.y = 0.012; s.floor.frustumCulled = false; s.floor.renderOrder = 1; s.rink.add(s.floor);
    /* phones in the stands, and sparks: points that a small program moves */
    const dots = (n, f, o) => { const g = new T.BufferGeometry(), a = [], b = []; for (let i = 0; i < n; i++) { const [p, k] = f(i); a.push(...p); b.push(...k); } g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('k', new T.Float32BufferAttribute(b, 4)); const m = new T.Points(g, new T.ShaderMaterial({ ...GLOW, ...o })); m.frustumCulled = false; m.renderOrder = 4; s.rink.add(m); return m; }, any = Math.random;
    s.phones = dots(420, () => { const row = Math.floor(any() * 11), p = around(any() * AROUND, 1.7 + (row + 0.3) * 0.85); return [[p.x, 0.7 + row * 0.42 + 1 + any() * 0.35, p.z], [any() * 7, 0.4 + any() * 1.6, 0.5 + any() * 0.5, 0]]; }, { uniforms: { t: { value: 0 }, dim: { value: 0 } }, vertexShader: 'attribute vec4 k; uniform float t, dim; varying float vL; void main() { vec4 p = modelViewMatrix * vec4(position + vec3(sin(t * k.y + k.x) * 0.12, 0.0, 0.0), 1.0); vL = dim * k.z * smoothstep(-0.5, 0.4, sin(t * k.y * 0.7 + k.x * 3.0)); gl_PointSize = clamp(projectionMatrix[1][1] * 95.0 / -p.z, 2.0, 11.0); gl_Position = projectionMatrix * p; }', fragmentShader: `varying float vL; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.85, 0.93, 1.0) * vL * smoothstep(0.5, 0.05, d), 1.0); ${LAST} }` });
    s.sparks = dots(360, i => [[i % 2, 0, 0], [(any() - 0.5) * 2.6, 6 + any() * 4.6, (any() - 0.5) * 2.6, any() * 0.75]], { uniforms: { t: { value: 9 }, p: { value: new T.Vector3() }, q: { value: new T.Vector3() } }, vertexShader: 'attribute vec4 k; uniform float t; uniform vec3 p, q; varying float vL; void main() { float s = t - k.w; vec3 a = position.x < 0.5 ? p : q; a += vec3(k.x * s, k.y * s - 4.9 * s * s, k.z * s); vL = s > 0.0 && a.y > 0.0 ? 1.0 - smoothstep(0.5, 1.7, s) : 0.0; vec4 m = modelViewMatrix * vec4(a, 1.0); gl_PointSize = vL > 0.0 ? clamp(projectionMatrix[1][1] * 60.0 / -m.z, 2.0, 14.0) : 0.0; gl_Position = projectionMatrix * m; }', fragmentShader: `varying float vL; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(mix(vec3(1.0, 0.55, 0.15), vec3(1.0, 0.95, 0.75), vL) * vL * smoothstep(0.5, 0.0, d) * 1.5, 1.0); ${LAST} }` });
    s.logo = new Image(); s.logo.src = './assets/logo.webp'; renderer.compile(stage, camera, scene); renderer.initTexture(s.atlas); return s; // now, not in the middle of the show
  }
  // The pictures for tonight: names, numbers and colours of these two teams.
  function draw({ clubs: [them, us], men, away }) {
    const badge = (c, x, y, s, to = g) => { const l = lookOf(c); crest(to, l.logo, x, y, s, l, c.name); };
    const g = set.atlas.image.getContext('2d'), Cu = bright(us.paint), Ct = bright(them.paint), at = (id, f) => { const i = CELLS.indexOf(id); g.save(); g.translate(i % 4 * CELL, Math.floor(i / 4) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); f(); g.restore(); }; g.clearRect(0, 0, CELL * 4, CELL * 4);
    const ring = color => { g.lineWidth = 14; g.strokeStyle = color; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.fillStyle = 'rgba(4,12,20,.82)'; g.beginPath(); g.arc(256, 256, 228, 0, 7); g.fill(); };
    at('logo', () => { if (set.logo.complete && set.logo.naturalWidth) g.drawImage(set.logo, 10, 10, CELL - 20, CELL - 20); else say(g, 'I GOOLI!', 256, 256, 110, '#fff'); });
    at('us', () => { ring(Cu); say(g, us.name, 256, 262, 120, '#fff', 410); badge(us, 256, 124, 150); say(g, '★ ★ ★', 256, 372, 50, Cu, 260); }); at('them', () => { ring(Ct); badge(them, 256, 124, 150); say(g, them.name, 256, 262, 120, '#fff', 410); });
    at('vs', () => { for (const [y, name, color] of [[92, them.name, Ct], [420, us.name, Cu]]) { g.fillStyle = 'rgba(4,12,20,.8)'; g.fillRect(16, y - 62, 480, 124); g.fillStyle = color; g.fillRect(16, y + (y < 256 ? 54 : -62), 480, 8); say(g, name, 256, y + 4, 104, '#fff', 440); } say(g, 'VS', 256, 260, 170, '#ffd447'); });
    men.forEach(([no, slot], i) => at('n' + i, () => { ring(Cu); say(g, no, 246, 240, 270, '#fff', 380); g.fillStyle = Cu; g.fillRect(96, 362, 320, 6); say(g, O.JOB[slot].toUpperCase(), 256, 402, 46, Cu, 270); })); at('you', () => { ring('#ffd447'); say(g, 'IN GOAL', 256, 140, 64, '#ffd447', 300); say(g, 'YOU', 252, 270, 210, '#fff', 400); say(g, us.name, 256, 398, 50, Cu, 260); }); set.atlas.needsUpdate = true;
    const w = set.wall.image.getContext('2d'), P = us.paint.map(p => css(hex(p))), W = 2048, H = 512, no = ink(us.paint); w.fillStyle = '#2b3640'; w.fillRect(0, 0, W, H); w.fillStyle = P[0]; w.fillRect(0, 150, W, 230); w.fillStyle = P[1]; w.fillRect(0, 138, W, 14); w.fillRect(0, 378, W, 14); w.strokeStyle = 'rgba(0,0,0,.25)'; w.lineWidth = 3; for (let y = 0; y < 138; y += 46) for (let x = y / 46 % 2 * 64; x < W; x += 128) { w.strokeRect(x, y, 128, 46); w.strokeRect(x, y + 392, 128, 46); }
    [us.name, away ? 'THEIR ICE, OUR GAME' : 'THIS IS OUR ICE', us.name, ''].forEach((s, i) => say(w, s, 256 + i * 512, 268, 104, no.fill, 440)); badge(us, 1792, 264, 200, w); set.wall.needsUpdate = true; set.ca = new T.Color(Cu); set.cb = new T.Color(Ct); set.led.color.copy(set.ca);
  }
  /* ---------- turning the hall down, and up again ---------- */
  function keep() { const list = new Map(), lights = []; for (const top of hall) top.traverse(o => { if (o.isLight) lights.push([o, o.intensity]); else if (o.material?.color && !list.has(o.material)) list.set(o.material, { m: o.material, color: o.material.color.clone(), mirror: o.material.reflectivity, name: o.name }); }); return { fog: scene.fog.color.clone(), air: scene.background?.clone?.(), open: isOut(), list: [...list.values()], lights, seen: hall.filter(o => !o.isLight).map(o => [o, o.visible]) }; }
  function light(k, players, beat) { if (was.open) { const dark = set.tunnel.visible ? 0.06 : k = 0.3 + 0.7 * k; scene.fog.color.copy(was.fog).multiplyScalar(dark); if (was.air) scene.background.copy(was.air).multiplyScalar(dark); } for (const { m, color, mirror, name } of was.list) { if (name === 'ribbons') { m.color.copy(color).multiplyScalar(k > 0.9 ? k : 0.18 + 0.5 * beat); if (k <= 0.9) m.color.lerp(set.ca, 0.35 * beat); } else m.color.copy(color).multiplyScalar(k); if (mirror != null) m.reflectivity = mirror * Math.min(1, k * 1.4); } for (const [l, i] of was.lights) l.intensity = i * players; }
  function back() { if (was.open) { scene.fog.color.copy(was.fog); if (was.air) scene.background.copy(was.air); } for (const { m, color, mirror } of was.list) { m.color.copy(color); if (mirror != null) m.reflectivity = mirror; } for (const [l, i] of was.lights) l.intensity = i; for (const [o, s] of was.seen) o.visible = s; was = null; }

  let low = false; // the ceremony (ceremony.js) only wants the lights
  const api = {
    // tint: a colour the hall gets on top of that, much: how much of it
    dim(k, tint = null, much = 0) { if (on) return; if (!was) { was = keep(); low = true; } for (const { m, color, mirror } of was.list) { m.color.copy(color).multiplyScalar(k); if (tint) { const g = (m.color.r + m.color.g + m.color.b) / 3, q = much; m.color.setRGB(m.color.r + (g * tint.r * 2.2 - m.color.r) * q, m.color.g + (g * tint.g * 2.2 - m.color.g) * q, m.color.b + (g * tint.b * 2.2 - m.color.b) * q); } if (mirror != null) m.reflectivity = mirror * Math.min(1, k * 1.4); } for (const [l, i] of was.lights) l.intensity = i * Math.max(0.45, k); }, undim() { if (low) { low = false; back(); } },
    get on() { return on; }, get t() { return t; }, get homing() { return O.bars(t) > O.AT.lights; }, get inNet() { return O.bars(t) >= O.AT.arena; }, // you stand in your goal: in the headset yourself, on a screen the cameras see you there
    // clubs: [the others, you]; men: [number, slot] of your five in the order they are called; nos: the numbers of all bodies; what: which game it is
    open(o) { if (on) api.close(); set ??= make(); info = o; xr = o.vr; on = true; told = ''; t = o.short ? O.SHORT * BAR : 0; heard = O.HEARD.filter(h => h.t >= t); draw(o); was = keep(); stage.visible = true; bodies.forEach(b => b.show(false)); o.nos.forEach((no, i) => bodies[i].wear(no)); if (!xr) camera.position.set(0, 0, 0); api.step(0); told = ''; },
    // Returns what is to be heard now; `done` when it is over.
    step(dt) {
      t += dt; const b = O.bars(t), inside = b < O.AT.arena, beat = O.beatOf(t), out = []; while (heard.length && heard[0].t <= t) out.push(heard.shift());
      set.tunnel.visible = inside; set.rink.visible = !inside; for (const [o, s] of was.seen) o.visible = s && !inside; score.visible = !inside; score.position.y = high + O.lift(t); const g = O.glow(t); light(g, O.shine(t), beat);
      // the eyes
      const [fx, fy, fz] = O.floor(t), k = O.crane(t); if (xr) rig.position.set(fx, fy, fz); else { rig.position.fromArray(k.eye); rig.quaternion.setFromRotationMatrix(M.lookAt(rig.position, v.fromArray(k.to), UP)); } rig.updateMatrixWorld(true); const eye = xr ? { x: fx, z: fz } : rig.position;
      const [much, shade] = O.veil(t); cover.visible = much > 0.003; cover.material.opacity = much; cover.material.color.setScalar(shade); hint.visible = xr && O.bars(t) < 3.5 && !info.short;
      // the players
      const off = inside ? FAR : 0, pose = (body, o, clock) => { body.show(o.on !== false); if (o.on === false) return; if (off) { o.z += off; o.puck.z += off; o.look = { ...o.look, z: o.look.z + off }; } body.near(Math.hypot(o.x - eye.x, o.z - eye.z)); movePlayer(body, o, clock); };
      O.ours(t).forEach((o, i) => pose(bodies[SQUAD + i], o, t + i * 1.3)); if (inside) { for (let i = 0; i < SQUAD; i++) bodies[i].show(false); bodies.slice(REFS).forEach(r => r.show(false)); } else { O.theirs(t).forEach((o, i) => pose(bodies[i], o, t + i * 1.7)); O.officials(t).forEach((r, i) => { const body = bodies[REFS + i]; body.show(true); body.near(Math.hypot(r.x - eye.x, r.z - eye.z)); r.look = { x: 0, y: 1.4, z: 0 }; movePlayer(body, officialPose(r), t + i); }); }
      if (inside) { set.led.color.copy(set.ca).multiplyScalar(0.55 + 0.75 * beat); for (const m of set.end) m.material.opacity = Math.min(1, m.userData.k * (0.75 + 0.35 * beat) * (0.6 + 0.6 * Math.min(1, b / 7))); }
      else {
        O.beams(t).forEach((l, i) => { v.set(...l.from); u.set(l.at.x, 0, l.at.z).sub(v); const long = u.length(); q.setFromUnitVectors(DOWN, u.divideScalar(long)); set.beams.setMatrixAt(i, M.compose(v, q, u.set(l.r, long, l.r))); c.copy(l.tone === 2 ? c.set(0xffffff) : l.tone ? set.ca : set.cb).multiplyScalar(l.k); set.beams.setColorAt(i, xr && Math.hypot(l.at.x, l.at.z) < 3 ? q2.copy(c).multiplyScalar(0.22) : c); set.pools.setMatrixAt(i, M.compose(v.set(l.at.x, 0.02 + i * 0.0015, l.at.z), q.identity(), u.set(l.r * 1.05, 1, l.r * 1.2))); set.pools.setColorAt(i, c.multiplyScalar(l.tone === 2 ? 0.34 : 0.45)); });
        for (const m of [set.beams, set.pools]) { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
        const p = O.picture(t, xr), i = CELLS.indexOf(p.cell), U = set.uni, fade = Math.max(0, 1 - (g - 0.07) * 2.2); U.cell.value.set(i % 4, Math.floor(i / 4)); U.box.value.set(p.x, p.z, Math.max(0.01, p.w), Math.max(0.01, p.h)); U.k.value = p.k; U.look.value = p.look; U.t.value = t; U.beat.value = beat; U.dim.value = Math.min(1, (b - O.AT.arena) * 3) * fade; U.a.value.copy(set.ca); U.b.value.copy(set.cb); set.floor.visible = fade > 0.01;
        set.phones.material.uniforms.t.value = t; set.phones.material.uniforms.dim.value = Math.max(0, 1 - g * 1.6); const f = O.SPARKS.findLast(s => s.t <= t), W = set.sparks.material.uniforms; W.t.value = f ? t - f.t : 9; if (f) { W.p.value.set(f.at[0][0], 0.05, f.at[0][1]); W.q.value.set(f.at[1][0], 0.05, f.at[1][1]); } set.sparks.visible = W.t.value < 2.6;
      }
      const w = O.words(t, info); if (w.join() !== told) { told = w.join(); out.push({ words: w }); } return { heard: out, done: t >= O.END };
    },
    // The same veil for other jumps of the view. k: how much of it, black.
    veil(k) { cover.visible = k > 0.003; cover.material.opacity = k; cover.material.color.setScalar(0); },
    // Everything as it was: the light, the eyes and the players.
    close() { if (!on) return; on = false; back(); stage.visible = cover.visible = hint.visible = false; score.visible = true; score.position.y = high; rig.position.set(0, 0, 0); rig.quaternion.identity(); if (!xr) { camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); } rig.updateMatrixWorld(true); bodies.forEach(b => b.show(false)); },
  };
  return api;
}
