// The menu, results and scoreboard: drawn on canvases that hang in the rink.
import * as T from 'three';
import { DRILLS, SHOTS, NET_W, NET_H, MIN_SPEED, MAX_SPEED } from './logic.js';
const FONT = 'system-ui, sans-serif', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447';

function panel(w, h, px, py) {
  const c = document.createElement('canvas'); c.width = px; c.height = py;
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, fog: false }));
  return { c, g: c.getContext('2d'), tex, mesh };
}
function text(g, s, x, y, size, color = '#fff', align = 'left', weight = 600) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}

export function buildMenu(scene) {
  const W = 1024, H = 1024, p = panel(1.5, 1.5, W, H); p.mesh.position.set(0, 1.4, -2.1); scene.add(p.mesh);
  let buttons = [], hover = null, last = null;
  const button = (id, x, y, w, h, on, fill) => {
    const { g } = p; buttons.push({ id, x, y, w, h });
    g.fillStyle = fill || (on ? '#1d5fb8' : '#17384f'); g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
    if (hover === id || on) { g.lineWidth = hover === id ? 7 : 3; g.strokeStyle = hover === id ? YEL : '#fff'; g.stroke(); }
  };
  function draw(state) {
    last = state; buttons = []; const { g } = p;
    g.fillStyle = NAVY; g.fillRect(0, 0, W, H); g.fillStyle = RED; g.fillRect(0, 0, W, 14);
    state.result ? results(g, state) : menu(g, state);
    p.tex.needsUpdate = true;
  }
  function menu(g, s) {
    text(g, 'Choose a drill', 50, 78, 54);
    DRILLS.forEach((d, i) => {
      const y = 130 + i * 112; button('drill:' + d.id, 50, y, 924, 98, s.drill === d.id);
      text(g, d.name, 80, y + 50, 40); text(g, d.note, 390, y + 50, 30, '#dbe8f0', 'left', 400);
      const best = s.best[d.id]; if (best != null) text(g, best + '%', 945, y + 50, 32, YEL, 'right');
    });
    button('slower', 50, 712, 96, 96); text(g, '−', 98, 760, 60, '#fff', 'center');
    button('faster', 420, 712, 96, 96); text(g, '+', 468, 760, 60, '#fff', 'center');
    text(g, s.speed + ' km/h', 283, 760, 44, '#fff', 'center');
    button('hand', 546, 712, 428, 96); text(g, 'Glove: ' + (s.gloveLeft ? 'left' : 'right') + ' hand', 760, 760, 38, '#fff', 'center');
    button('start', 50, 846, 924, 130, false, RED); text(g, `Start ${SHOTS} shots`, 512, 912, 54, '#fff', 'center');
  }
  function results(g, s) {
    const r = s.result, pct = Math.round(100 * r.saves / r.log.length);
    text(g, `${pct}% saved`, 50, 95, 84); text(g, `${r.saves} of ${r.log.length} at ${r.speed} km/h`, 50, 175, 38, '#dbe8f0', 'left', 400);
    const k = 420, x0 = 512 - NET_W * k / 2, y0 = 250; // net map, as you see it facing the ice
    g.fillStyle = '#17384f'; g.fillRect(x0, y0, NET_W * k, NET_H * k);
    g.lineWidth = 14; g.strokeStyle = RED; g.beginPath(); g.moveTo(x0, y0 + NET_H * k); g.lineTo(x0, y0); g.lineTo(x0 + NET_W * k, y0); g.lineTo(x0 + NET_W * k, y0 + NET_H * k); g.stroke();
    for (const e of r.log) {
      const x = 512 + e.x * k, y = y0 + (NET_H - e.y) * k;
      g.lineWidth = 10; g.strokeStyle = e.saved ? '#5fd38a' : '#ff6b74'; g.beginPath();
      if (e.saved) g.arc(x, y, 17, 0, 7); else { g.moveTo(x - 16, y - 16); g.lineTo(x + 16, y + 16); g.moveTo(x + 16, y - 16); g.lineTo(x - 16, y + 16); }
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
    hover(id) { if (id !== hover) { hover = id; if (last) draw(last); } },
  };
}

export function buildScoreboard(scene) {
  const p = panel(6, 1.9, 1024, 324); p.mesh.position.set(0, 4.4, -15); scene.add(p.mesh);
  return { mesh: p.mesh, draw(big, small, color = '#fff') {
    const { g } = p; g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 324); g.fillStyle = RED; g.fillRect(0, 0, 1024, 12);
    text(g, big, 512, 128, 116, '#fff', 'center'); text(g, small, 512, 248, 66, color, 'center'); p.tex.needsUpdate = true;
  } };
}
export const clampSpeed = v => Math.min(MAX_SPEED, Math.max(MIN_SPEED, v));
