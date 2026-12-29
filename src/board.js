// The menu, results and scoreboard: drawn on canvases that hang in the rink.
import * as T from 'three';
import { DRILLS, SHOTS, clampShots, bestKey, NET_W, NET_H, MIN_SPEED, MAX_SPEED } from './logic.js';
import { LEVELS } from './play.js';
const FONT = 'system-ui, sans-serif', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447';

function panel(w, h, px, py) {
  const c = document.createElement('canvas'); c.width = px; c.height = py;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, fog: false }));
  return { c, g: c.getContext('2d'), tex, mesh };
}
// The logo hangs above the menu and on top of the scoreboard. It is only there to be seen: the pointer goes through it.
let logoTex = null;
function hangLogo(mesh, size, y) {
  const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }), logo = new T.Mesh(new T.PlaneGeometry(size, size), m); logo.position.set(0, y, 0.01); logo.raycast = () => {}; logo.visible = false; mesh.add(logo);
  logoTex ??= new T.TextureLoader().loadAsync('./assets/logo.webp').then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; });
  logoTex.then(t => { m.map = t; m.needsUpdate = true; logo.visible = true; }).catch(() => {}); // without it the game plays the same
}
function text(g, s, x, y, size, color = '#fff', align = 'left', weight = 600) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}

export function buildMenu(scene) {
  const W = 1024, H = 1024, p = panel(1.5, 1.5, W, H); p.mesh.position.set(0, 1.4, -2.1); scene.add(p.mesh); hangLogo(p.mesh, 0.84, 1.18);
  const BAR = { x: 250, w: 560, y: 779 }; // the shots slider
  let buttons = [], hover = null, last = null;
  const button = (id, x, y, w, h, on, fill) => {
    const { g } = p; buttons.push({ id, x, y, w, h });
    g.fillStyle = fill || (on ? '#1d5fb8' : '#17384f'); g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
    if (hover === id || on) { g.lineWidth = hover === id ? 7 : 3; g.strokeStyle = hover === id ? YEL : '#fff'; g.stroke(); }
  };
  function draw(state) {
    last = state; buttons = []; const { g } = p;
    g.fillStyle = NAVY; g.fillRect(0, 0, W, H); g.fillStyle = RED; g.fillRect(0, 0, W, 14);
    state.space ? space(g, state) : state.result ? results(g, state) : menu(g, state);
    p.tex.needsUpdate = true;
  }
  function menu(g, s) {
    if (s.update) { button('update', 50, 24, 924, 80, false, YEL); text(g, `${s.update} is ready: press to get it`, 512, 65, 42, NAVY, 'center'); }
    else { text(g, 'I Gooli!', 50, 66, 56); if (s.version) text(g, s.version, 974, 66, 26, '#dbe8f0', 'right', 400); }
    DRILLS.forEach((d, i) => { // three columns; the note of the chosen one, or the one you point at, is below
      const x = 50 + i % 3 * 312, y = 106 + Math.floor(i / 3) * 67, best = s.best[bestKey({ ...s, drill: d.id })]; button('drill:' + d.id, x, y, 300, 60, s.drill === d.id);
      text(g, d.name, x + 16, y + 32, 30); const room = best == null ? 270 : 206, wide = g.measureText(d.name).width; // long names shrink to fit
      if (wide > room) { button('drill:' + d.id, x, y, 300, 60, s.drill === d.id); buttons.pop(); text(g, d.name, x + 16, y + 32, 30 * room / wide); }
      if (best != null) text(g, best + '%', x + 288, y + 32, 26, YEL, 'right');
    });
    const note = (DRILLS.find(d => hover === 'drill:' + d.id) ?? DRILLS.find(d => d.id === s.drill)).note; g.font = `400 32px ${FONT}`; text(g, note, 512, 471, Math.min(32, 32 * 924 / g.measureText(note).width), '#dbe8f0', 'center', 400);
    text(g, 'Shooters', 50, 538, 32, '#dbe8f0', 'left', 400);
    LEVELS.forEach((l, i) => { button('level:' + i, 220 + i * 256, 505, 242, 66, s.level === i); text(g, l.name, 341 + i * 256, 539, 36, '#fff', 'center'); });
    button('slower', 50, 582, 84, 66); text(g, '−', 92, 615, 54, '#fff', 'center');
    button('faster', 432, 582, 84, 66); text(g, '+', 474, 615, 54, '#fff', 'center');
    text(g, `up to ${s.speed} km/h`, 283, 615, 36, '#fff', 'center');
    button('hand', 546, 582, 428, 66); text(g, 'Glove: ' + (s.gloveLeft ? 'left' : 'right') + ' hand', 760, 616, 36, '#fff', 'center');
    text(g, 'Go down', 50, 692, 32, '#dbe8f0', 'left', 400); // on the pads, with the trigger of the stick hand
    [['hold', 'Hold stick trigger', !s.tapDown], ['tap', 'Tap stick trigger', !!s.tapDown]].forEach(([id, t, on], i) => { button(id, 220 + i * 384, 659, 370, 66, on); text(g, t, 405 + i * 384, 693, 34, '#fff', 'center'); });
    // slider: press or drag anywhere on the row
    const at = BAR.x + BAR.w * (s.shots - SHOTS.min) / (SHOTS.max - SHOTS.min), on = hover === 'shots';
    buttons.push({ id: 'shots', x: 200, y: 738, w: 660, h: 82 }); text(g, 'Shots', 50, BAR.y, 32, '#dbe8f0', 'left', 400);
    g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, BAR.w + 20, 20, 10); g.fill();
    g.fillStyle = '#1d5fb8'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, at - BAR.x + 20, 20, 10); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(at, BAR.y, 27, 0, 7); g.fill(); if (on) { g.lineWidth = 7; g.strokeStyle = YEL; g.stroke(); }
    text(g, s.shots, 974, BAR.y, 48, '#fff', 'right');
    button('start', 50, 836, 924, 146, false, RED); text(g, `Start ${s.shots} shots`, 512, 911, 52, '#fff', 'center');
  }
  function space(g, s) { // the headset's play area is too small, or unknown
    const line = (t, y, color = '#fff', x = 50) => text(g, t, x, y, 36, color, 'left', 400), z = s.space.size;
    text(g, z ? 'Play area too small' : 'Check your play area', 50, 90, 66);
    line(z ? `Yours is ${z.w.toFixed(1)} × ${z.l.toFixed(1)} m. A goalie needs 2 × 2 m or more.` : 'A goalie needs 2 × 2 m or more, free of furniture.', 190, YEL);
    line('Outside the area the headset turns the picture off.', 250);
    text(g, 'Make it bigger', 50, 360, 44);
    ['Press the Meta button on the right controller.', 'Open the quick settings and choose Boundary.', 'Switch to Roomscale and draw the free floor.', 'Come back here and stand in the middle.'].forEach((t, i) => { text(g, i + 1 + '.', 50, 440 + i * 74, 36, YEL); line(t, 440 + i * 74, '#fff', 100); });
    button('space', 50, 850, 924, 126); text(g, 'Play anyway', 512, 914, 48, '#fff', 'center');
  }
  function results(g, s) {
    const r = s.result, pct = Math.round(100 * r.saves / r.log.length);
    if (s.update) { button('update', 594, 44, 380, 90, false, YEL); text(g, `Get ${s.update}`, 784, 90, s.update.length > 8 ? 32 : 40, NAVY, 'center'); }
    text(g, `${pct}% saved`, 50, 95, 84); text(g, `${r.saves} of ${r.log.length}, up to ${r.speed} km/h, shooters: ${r.level}`, 50, 175, 38, '#dbe8f0', 'left', 400);
    const k = 420, x0 = 512 - NET_W * k / 2, y0 = 250; // net map, as you see it facing the ice
    g.fillStyle = '#17384f'; g.fillRect(x0, y0, NET_W * k, NET_H * k);
    g.lineWidth = 14; g.strokeStyle = RED; g.beginPath(); g.moveTo(x0, y0 + NET_H * k); g.lineTo(x0, y0); g.lineTo(x0 + NET_W * k, y0); g.lineTo(x0 + NET_W * k, y0 + NET_H * k); g.stroke();
    const m = Math.min(1, Math.sqrt(20 / r.log.length)); // smaller marks in long rounds
    for (const e of r.log) {
      const x = 512 + e.x * k, y = y0 + (NET_H - e.y) * k;
      g.lineWidth = 10 * m; g.strokeStyle = e.saved ? '#5fd38a' : '#ff6b74'; g.beginPath();
      const d = 16 * m; if (e.saved) g.arc(x, y, 17 * m, 0, 7); else { g.moveTo(x - d, y - d); g.lineTo(x + d, y + d); g.moveTo(x + d, y - d); g.lineTo(x - d, y + d); }
      g.stroke();
    }
    text(g, r.gloveLeft ? 'Glove side' : 'Blocker side', x0, 800, 32); text(g, r.gloveLeft ? 'Blocker side' : 'Glove side', x0 + NET_W * k, 800, 32, '#fff', 'right');
    text(g, '○ save   × goal', 512, 800, 32, '#dbe8f0', 'center', 400);
    button('start', 50, 850, 450, 126, false, RED); text(g, 'Again', 275, 914, 48, '#fff', 'center');
    button('menu', 524, 850, 450, 126); text(g, 'Drills', 749, 914, 48, '#fff', 'center');
  }
  return {
    mesh: p.mesh, draw,
    at(uv) { if (!uv) return null; const x = uv.x * W, y = (1 - uv.y) * H; return buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id ?? null; },
    slide(uv) { return uv ? clampShots(SHOTS.min + (uv.x * W - BAR.x) / BAR.w * (SHOTS.max - SHOTS.min)) : null; },
    hover(id) { if (id !== hover) { hover = id; if (last) draw(last); } },
  };
}

export function buildScoreboard(scene) {
  const p = panel(6, 2.4, 1024, 410); p.mesh.position.set(0, 4.4, -15); scene.add(p.mesh); hangLogo(p.mesh, 2.8, 2.6);
  let hint = '';
  return { mesh: p.mesh, hint(s) { hint = s; }, draw(big, small, color = '#fff') { // hint: a line that stays below the score
    const { g } = p; g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 410); g.fillStyle = RED; g.fillRect(0, 0, 1024, 12);
    text(g, big, 512, 128, 116, '#fff', 'center'); g.font = `600 66px ${FONT}`; text(g, small, 512, hint ? 236 : 262, Math.min(66, 66 * 980 / g.measureText(small).width), color, 'center'); if (hint) text(g, hint, 512, 346, 58, YEL, 'center'); p.tex.needsUpdate = true;
  } };
}
export const clampSpeed = v => Math.min(MAX_SPEED, Math.max(MIN_SPEED, v));
