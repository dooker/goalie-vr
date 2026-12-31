// The banners with the numbers of your careers that are over: they hang in the roof of your own hall, and on the evening of the farewell the newest one rises
// from the ice in a beam of light, while paper falls from the roof. fame.js says when; intro.js makes the hall dark.
import * as T from 'three';
import { MOST, SPOT, hangAt } from './fame.js';
import { crest } from './crests.js';
import { bright, ink, lookOf } from './clubs.js';
import { css, hex } from './paint.js';
const W = 256, H = 432, BITS = 260, FONT = 'system-ui, sans-serif';
function banner(g, x, L) { // one of them, in the picture they share
  const [a, b] = L.club.paint.map(hex), I = ink(L.club.paint), look = lookOf(L.club), say = (s, y, size, color, wide = 216, style = '900') => { g.font = `${style} ${size}px ${FONT}`; const k = Math.min(1, wide / g.measureText(s).width); g.font = `${style} ${size * k}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x + W / 2, y); };
  g.fillStyle = css(a); g.fillRect(x, 0, W, H); g.strokeStyle = '#e2bd55'; g.lineWidth = 9; g.strokeRect(x + 9, 9, W - 18, H - 18); g.fillStyle = css(b); g.fillRect(x + 14, 96, W - 28, 7); g.fillRect(x + 14, 336, W - 28, 7); say(L.name || L.club.name, 58, 42, I.fill, 216, 'italic 900');
  g.font = `900 190px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = I.rim; g.strokeText(L.no, x + W / 2, 226); g.fillStyle = I.fill; g.fillText(L.no, x + W / 2, 226); crest(g, look.logo, x + 58, 382, 62, look, L.club.name); g.font = `700 25px ${FONT}`; g.fillStyle = I.fill; g.textAlign = 'left'; g.fillText(`${L.games} games`, x + 100, 368); g.fillText(L.percent == null ? '' : `${L.percent}% saved`, x + 100, 398);
}
export function buildCeremony(scene) {
  let made = null, was = ''; const M = new T.Matrix4(), V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), ONE = new T.Vector3(1, 1, 1);
  function make() {
    const c = document.createElement('canvas'); c.width = W * MOST; c.height = H; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const mat = new T.MeshBasicMaterial({ map, side: T.DoubleSide, fog: false });
    const cloth = Array.from({ length: MOST }, (_, i) => { const g = new T.PlaneGeometry(2.3, 3.88), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / MOST); const m = new T.Mesh(g, mat); m.visible = false; scene.add(m); return m; });
    const night = new T.Group(); night.visible = false; scene.add(night); const glow = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide };
    const beam = new T.Mesh(new T.CylinderGeometry(0.25, 2.1, 1, 32, 1, true).translate(0, -0.5, 0), new T.ShaderMaterial({ ...glow, uniforms: { k: { value: 0 } }, vertexShader: 'varying float vY; varying float vK; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vK = abs(dot(normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)), normalize(p.xyz))); vY = -position.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float k; varying float vY; varying float vK; void main() { gl_FragColor = vec4(vec3(1.0, 0.96, 0.85) * k * pow(vK, 1.5) * (0.32 - 0.22 * vY), 1.0); }' })); beam.position.set(SPOT.x, 15, SPOT.z); beam.scale.y = 15;
    const pool = new T.Mesh(new T.CircleGeometry(2.4, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...glow, color: 0xfff4d8, opacity: 0 })); pool.position.set(SPOT.x, 0.02, SPOT.z); const ropes = new T.Mesh(new T.BoxGeometry(0.02, 1, 0.02), new T.MeshBasicMaterial({ color: 0xb9c4cb })), ropes2 = ropes.clone();
    const bits = new T.InstancedMesh(new T.PlaneGeometry(0.07, 0.045), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), BITS); bits.frustumCulled = false; bits.count = 0; night.add(beam, pool, ropes, ropes2, bits); return { c, map, cloth, night, beam, pool, ropes, ropes2, bits, fall: [] };
  }
  const api = {
    get on() { return !!made?.night.visible; }, get cloth() { return made?.cloth ?? []; },
    // list: fame.js, the newest first; home: it is your hall
    hang(list, home, top = 15.5) {
      if (!list.length && !made) return; made ??= make(); const key = JSON.stringify(list); if (key !== was) { was = key; const g = made.c.getContext('2d'); g.clearRect(0, 0, W * MOST, H); list.forEach((L, i) => banner(g, i * W, L)); made.map.needsUpdate = true; }
      made.cloth.forEach((m, i) => { m.visible = home && i < list.length; const { x, y, z } = hangAt(i); m.position.set(x, Math.min(y, top - 4), z); m.rotation.set(0, 0, 0); m.scale.setScalar(1); });
    },
    // The evening. N: fame.js, nightAt; club: whose colours fall from the roof
    begin(club) { const R = made, a = [css(hex(club.paint[0])), css(hex(club.paint[1])), bright(club.paint), '#ffd447', '#ffffff'].map(c => new T.Color(c)); R.night.visible = true; R.fall = Array.from({ length: BITS }, (_, i) => { R.bits.setColorAt(i, a[i % a.length]); return { x: (Math.random() - 0.5) * 13, y: 9 + Math.random() * 11, z: -11.5 + Math.random() * 11, v: 1.1 + Math.random() * 0.9, w: 2 + Math.random() * 5, p: Math.random() * 7 }; }); R.bits.count = 0; R.bits.instanceColor.needsUpdate = true; },
    step(dt, t, N) {
      const R = made, m = R.cloth[0], { rise: k, beam } = N, y = 2.15 + 5.6 * k; m.visible = true; m.position.set(SPOT.x, y, SPOT.z); m.rotation.y = 0.05 * Math.sin(t * 0.9) * (1 - k * 0.6); R.beam.material.uniforms.k.value = beam; R.pool.material.opacity = 0.3 * beam; for (const [o, x] of [[R.ropes, -1], [R.ropes2, 1]]) { const long = 15.5 - y - 1.94; o.scale.y = long; o.position.set(SPOT.x + x, y + 1.94 + long / 2, SPOT.z); }
      if (N.rain) { R.bits.count = BITS; R.fall.forEach((b, i) => { b.y -= b.v * dt; b.p += b.w * dt; if (b.y < 0.02) b.y = 0.02; const lies = b.y <= 0.02; R.bits.setMatrixAt(i, M.compose(V.set(b.x + (lies ? 0 : 0.25 * Math.sin(b.p * 0.5)), b.y, b.z), Q.setFromEuler(lies ? E.set(Math.PI / 2, 0, i) : E.set(b.p, b.p * 0.7, i)), ONE)); }); R.bits.instanceMatrix.needsUpdate = true; }
    },
    end() { if (made) made.night.visible = false; },
  };
  return api;
}
