// The menu, results and scoreboard: drawn on canvases that hang in the rink.
import * as T from 'three';
import { DRILLS, SHOTS, clampShots, PLACES, OPEN_NET, NET_W, NET_H } from './logic.js';
import { LEVELS, STYLES, SPEEDS } from './play.js';
import { buildPages } from './pages.js';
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

// as large as fits in w
function fit(g, s, x, y, size, w, color = '#dbe8f0', weight = 400) { g.font = `${weight} ${size}px ${FONT}`; text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'center', weight); }

export function buildMenu(scene) {
  const W = 1024, H = 1024, p = panel(1.5, 1.5, W, H); p.mesh.position.set(0, 1.4, -2.1); scene.add(p.mesh); hangLogo(p.mesh, 0.84, 1.18);
  const BAR = { x: 250, w: 560, y: 792 }; // the shots slider
  let buttons = [], hover = null, last = null;
  const button = (id, x, y, w, h, on, fill) => {
    const { g } = p; buttons.push({ id, x, y, w, h });
    g.fillStyle = fill || (on ? '#1d5fb8' : '#17384f'); g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
    if (hover === id || on) { g.lineWidth = hover === id ? 7 : 3; g.strokeStyle = hover === id ? YEL : '#fff'; g.stroke(); }
  };
  function draw(state) {
    last = state; buttons = []; const { g } = p;
    g.fillStyle = NAVY; g.fillRect(0, 0, W, H); g.fillStyle = RED; g.fillRect(0, 0, W, 14);
    const page = { settings, speeds, cast, ...pages }[state.page]; state.space ? space(g, state) : state.result ? results(g, state) : page && state.page !== 'spot' ? page(g, state) : menu(g, state);
    api.covered = !!(state.space || state.result); p.tex.needsUpdate = true;
  }
  function menu(g, s) {
    if (s.update) { button('update', 50, 24, 924, 80, false, YEL); text(g, `${s.update} is ready: press to get it`, 512, 65, 42, NAVY, 'center'); }
    else { text(g, 'I Gooli!', 50, 66, 56); if (s.version) text(g, s.version, 974, 66, 26, '#dbe8f0', 'right', 400); }
    DRILLS.forEach((d, i) => { // three columns; the note of the chosen one, or the one you point at, is below
      const x = 50 + i % 3 * 312, y = 106 + Math.floor(i / 3) * 67, saved = s.tally(d.id, s.level).percent; button('drill:' + d.id, x, y, 300, 60, s.drill === d.id);
      text(g, d.name, x + 16, y + 32, 30); const room = saved == null ? 270 : 206, wide = g.measureText(d.name).width; // long names shrink to fit
      if (wide > room) { button('drill:' + d.id, x, y, 300, 60, s.drill === d.id); buttons.pop(); text(g, d.name, x + 16, y + 32, 30 * room / wide); }
      if (saved != null) text(g, saved + '%', x + 288, y + 32, 26, YEL, 'right');
    });
    const about = DRILLS.find(d => hover === 'drill:' + d.id) ?? DRILLS.find(d => d.id === s.drill), note = s.notes?.[about.id] ?? about.note; fit(g, note, 512, 468, 32, 924);
    LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, 500, 146, 66, s.level === i); fit(g, l.name, 123 + i * 155.6, 534, 30, 130, '#fff', 600); });
    button('less:speed', 50, 582, 84, 66); text(g, '−', 92, 615, 54, '#fff', 'center');
    button('more:speed', 432, 582, 84, 66); text(g, '+', 474, 615, 54, '#fff', 'center');
    button('page:speeds', 146, 582, 274, 66); fit(g, `average ${s.speed} km/h`, 283, 616, 34, 254, '#fff', 600);
    button('page:stats', 546, 582, 206, 66); text(g, 'Stats', 649, 616, 36, '#fff', 'center'); button('page:settings', 768, 582, 206, 66); text(g, 'Settings', 871, 616, 36, '#fff', 'center');
    button('page:team', 50, 664, 924, 72); const F = s.forms.find(f => f.id === s.form), all = new Set(s.men.map(m => m.style)); // one line says what is set
    fit(g, `Formation and players: ${F ? F.name + ', ' : ''}${all.size > 1 ? 'each his own way' : STYLES.find(x => x.id === [...all][0]).name.toLowerCase()}`, 512, 701, 34, 880, '#fff', 600);
    // slider: press or drag anywhere on the row
    const at = BAR.x + BAR.w * (s.shots - SHOTS.min) / (SHOTS.max - SHOTS.min), on = hover === 'shots';
    buttons.push({ id: 'shots', x: 200, y: BAR.y - 41, w: 660, h: 82 }); text(g, 'Shots', 50, BAR.y, 32, '#dbe8f0', 'left', 400);
    g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, BAR.w + 20, 20, 10); g.fill();
    g.fillStyle = '#1d5fb8'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, at - BAR.x + 20, 20, 10); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(at, BAR.y, 27, 0, 7); g.fill(); if (on) { g.lineWidth = 7; g.strokeStyle = YEL; g.stroke(); }
    text(g, s.shots, 974, BAR.y, 48, '#fff', 'right');
    button('start', 50, 846, 924, 140, false, RED); text(g, `Start ${s.shots} shots`, 512, 918, 52, '#fff', 'center');
  }
  const back = (g, to = 'page:main', name = 'Back') => { button(to, 50, 880, 924, 106); text(g, name, 512, 935, 46, '#fff', 'center'); };
  const row = (g, title, y, list, h = 70) => { text(g, title, 50, y + h / 2, 32, '#dbe8f0', 'left', 400); const w = (730 - 14 * (list.length - 1)) / list.length; list.forEach(([id, t, on], i) => { button(id, 244 + i * (w + 14), y, w, h, on); fit(g, t, 244 + i * (w + 14) + w / 2, y + h / 2 + 1, 34, w - 24, '#fff', 600); }); };
  function settings(g, s) {
    text(g, 'Settings', 50, 72, 56);
    row(g, 'Glove on', 112, [['hand:left', 'Left hand', s.gloveLeft], ['hand:right', 'Right hand', !s.gloveLeft]]);
    row(g, 'Go down', 192, [['hold', 'Hold the trigger', !s.tapDown], ['tap', 'Tap the trigger', !!s.tapDown]]); text(g, 'Stick hand: down. Catcher: close it on the puck to catch.', 244, 284, 28, '#dbe8f0', 'left', 400);
    row(g, 'Sounds', 316, [['sounds:real', 'Real hockey', s.sounds !== 'few'], ['sounds:few', 'Only shots and saves', s.sounds === 'few']]);
    text(g, 'Real hockey adds skates, passes and the posts.', 244, 408, 28, '#dbe8f0', 'left', 400);
    row(g, 'Goal replay', 440, [['replay:off', 'Off', s.replay === 'off'], ['replay:once', 'Once', s.replay === 'once'], ['replay:loop', 'Until I stop it', s.replay === 'loop']]);
    row(g, 'Save replay', 520, [['review:off', 'Off', s.review === 'off'], ['review:on', 'When I press B or Y', s.review !== 'off']]); fit(g, 'In slow motion, each time from another side. B or Y also stops it.', 609, 612, 28, 730);
    [['page:speeds', 'Speeds'], ['page:gear', 'Your gear'], ['page:cast', 'Show on another screen'], ['page:notes', 'Feedback']].forEach(([id, t], i) => { const x = 50 + i % 2 * 468, y = 650 + Math.floor(i / 2) * 104; button(id, x, y, 456, 92); fit(g, t, x + 228, y + 48, 38, 420, '#fff', 600); }); back(g);
  }
  // How fast everything goes. A league sets all three; + and - change one.
  function speeds(g, s) {
    const L = LEVELS[s.level]; text(g, 'Speeds', 50, 72, 56);
    [['speed', 'Shots', 'The average: some are harder, some softer.'], ['skate', 'Skating', 'The average on a rush. Hands get quicker too.'], ['pass', 'Passes', 'From stick to stick.']].forEach(([id, name, about], i) => {
      const y = 150 + i * 190, { min, max } = SPEEDS[id], v = s[id]; text(g, name, 50, y + 48, 44); button('less:' + id, 330, y, 110, 96); text(g, '−', 385, y + 48, 64, '#fff', 'center'); button('more:' + id, 864, y, 110, 96); text(g, '+', 919, y + 48, 64, '#fff', 'center');
      text(g, `${v} km/h`, 652, y + 34, 50, '#fff', 'center'); g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(470, y + 74, 364, 14, 7); g.fill(); g.fillStyle = '#1d5fb8'; g.beginPath(); g.roundRect(470, y + 74, Math.max(14, 364 * (v - min) / (max - min)), 14, 7); g.fill(); text(g, about, 330, y + 126, 28, '#dbe8f0', 'left', 400);
    });
    const same = Object.keys(SPEEDS).every(id => s[id] === L[SPEEDS[id].of]); if (same) fit(g, `This is how fast ${L.name} plays. Another league brings its own speeds.`, 512, 790, 30, 924); else { button('league', 50, 744, 924, 92); text(g, `Back to how fast ${L.name} plays`, 512, 792, 38, '#fff', 'center'); }
    back(g, 'page:' + (s.from ?? 'main'));
  }
  // Only the headset itself can start casting; a web page has no way to. So: the steps.
  function cast(g) {
    text(g, 'Show the game on another screen', 50, 72, 50);
    ['Computer: open horizon.meta.com/casting in Chrome or Edge.', 'Sign in with the headset\u2019s account, on the same Wi-Fi.', 'Headset: press the Meta button on the right controller.', 'Open the quick controls (the clock), then Cast.', 'Choose Computer, then Next. Come back to the game.'].forEach((s, i) => { g.fillStyle = '#1d5fb8'; g.beginPath(); g.arc(84, 190 + i * 104, 32, 0, 7); g.fill(); text(g, i + 1, 84, 192 + i * 104, 36, '#fff', 'center'); text(g, s, 140, 192 + i * 104, 31, '#fff', 'left', 400); });
    fit(g, 'Big TV: put the computer on the TV. A phone works too: Meta Horizon app, Cast.', 512, 740, 30, 924); fit(g, 'A TV with Google Cast shows up in the list by itself.', 512, 790, 30, 924); back(g, 'page:settings');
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
  // The goal sheet: how many went in where, as you see the net. The more, the redder.
  function goals(g, n, gloveLeft) {
    const most = Math.max(1, ...PLACES.map(([id]) => n[id] ?? 0)), w = [280, 364, 280], h = 160;
    PLACES.forEach(([id, name], i) => {
      const col = gloveLeft ? i % 3 : 2 - i % 3, x = 50 + w.slice(0, col).reduce((a, b) => a + b, 0), y = 292 + Math.floor(i / 3) * h, count = n[id] ?? 0, k = count / most;
      g.fillStyle = '#dbe8f0'; g.fillRect(x, y, w[col], 44); fit(g, name, x + w[col] / 2, y + 24, 28, w[col] - 20, '#33495a', 600);
      g.fillStyle = count ? `rgb(${Math.round(247 - 39 * k)},${Math.round(226 - 124 * k)},${Math.round(226 - 122 * k)})` : '#fff'; g.fillRect(x, y + 44, w[col], h - 44); text(g, count, x + w[col] / 2, y + 104, 64, '#0b1720', 'center', 700);
      g.lineWidth = 3; g.strokeStyle = '#8da0ad'; g.strokeRect(x, y, w[col], h);
    });
    text(g, 'Out of position (open net)', 50, 812, 34, '#fff', 'left', 400); text(g, n[OPEN_NET] ?? 0, 974, 812, 44, '#fff', 'right');
  }
  function map(g, r) { // every shot, as you see the net facing the ice
    const k = 380, x0 = 512 - NET_W * k / 2, y0 = 300; // net map, as you see it facing the ice
    g.fillStyle = '#17384f'; g.fillRect(x0, y0, NET_W * k, NET_H * k);
    g.lineWidth = 14; g.strokeStyle = RED; g.beginPath(); g.moveTo(x0, y0 + NET_H * k); g.lineTo(x0, y0); g.lineTo(x0 + NET_W * k, y0); g.lineTo(x0 + NET_W * k, y0 + NET_H * k); g.stroke();
    const m = Math.min(1, Math.sqrt(20 / r.log.length)); // smaller marks in long rounds
    for (const e of r.log) {
      const x = 512 + e.x * k, y = y0 + (NET_H - e.y) * k;
      g.lineWidth = 10 * m; g.strokeStyle = e.post ? '#dbe8f0' : e.saved ? '#5fd38a' : '#ff6b74'; g.beginPath();
      const d = 16 * m; if (e.saved) g.arc(x, y, 17 * m, 0, 7); else { g.moveTo(x - d, y - d); g.lineTo(x + d, y + d); g.moveTo(x + d, y - d); g.lineTo(x - d, y + d); }
      g.stroke();
    }
    text(g, r.gloveLeft ? 'Glove side' : 'Blocker side', x0, 806, 32); text(g, r.gloveLeft ? 'Blocker side' : 'Glove side', x0 + NET_W * k, 806, 32, '#fff', 'right');
    text(g, '○ save   × goal', 512, 806, 32, '#dbe8f0', 'center', 400);
  }
  function results(g, s) {
    const r = s.result, posts = r.log.filter(e => e.post).length, on = r.log.length - posts, pct = on ? Math.round(100 * r.saves / on) : 0; // off the post is not a shot on goal
    if (s.update) { button('update', 594, 44, 380, 90, false, YEL); text(g, `Get ${s.update}`, 784, 90, s.update.length > 8 ? 32 : 40, NAVY, 'center'); }
    text(g, `${pct}% saved`, 50, 95, 84); text(g, `${r.saves} of ${on}${posts ? `, ${posts} off the post` : ''}, average ${r.speed} km/h, ${r.level}`, 50, 175, 36, '#dbe8f0', 'left', 400);
    const page = s.page === 'map' || s.page === 'all' ? s.page : 'main'; [['main', 'Where goals go in'], ['all', 'All my rounds'], ['map', 'Shot map']].forEach(([id, t], i) => { button('page:' + id, 50 + i * 312, 210, 300, 62, page === id); fit(g, t, 200 + i * 312, 242, 30, 272, '#fff', 600); });
    page === 'map' ? map(g, r) : goals(g, page === 'all' ? s.places : r.log.reduce((n, e) => { if (e.place) n[e.place] = (n[e.place] ?? 0) + 1; return n; }, {}), r.gloveLeft);
    button('start', 50, 850, 450, 126, false, RED); text(g, 'Again', 275, 914, 48, '#fff', 'center');
    button('menu', 524, 850, 450, 126); text(g, 'Drills', 749, 914, 48, '#fff', 'center');
  }
  const pages = buildPages({ text, fit, button, area: (id, x, y, w, h) => buttons.push({ id, x, y, w, h }), row, back, goals, hovered: () => hover });
  const api = {
    covered: false, // something else hides the page that was asked for
    mesh: p.mesh, draw,
    spot(uv) { return uv ? pages.spot(uv.x * W, (1 - uv.y) * H) : null; }, // where on the drawn ice, in metres
    at(uv) { if (!uv) return null; const x = uv.x * W, y = (1 - uv.y) * H; return buttons.findLast(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id ?? null; },
    slide(uv) { return uv ? clampShots(SHOTS.min + (uv.x * W - BAR.x) / BAR.w * (SHOTS.max - SHOTS.min)) : null; },
    hover(id) { if (id !== hover) { hover = id; if (last) draw(last); } },
  };
  return api;
}

export function buildScoreboard(scene) {
  const p = panel(6, 2.4, 1024, 410); p.mesh.position.set(0, 4.4, -15); scene.add(p.mesh); hangLogo(p.mesh, 2.8, 2.6);
  let hint = '', last = ['', ''];
  return { mesh: p.mesh, hint(s, now = false) { hint = s; if (now) this.draw(...last); }, draw(...what) { // hint: a line that stays below the score; now: do not wait for the next score
    const [big, small, color = '#fff'] = last = what;
    const { g } = p; g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 410); g.fillStyle = RED; g.fillRect(0, 0, 1024, 12);
    text(g, big, 512, 128, 116, '#fff', 'center'); g.font = `600 66px ${FONT}`; text(g, small, 512, hint ? 236 : 262, Math.min(66, 66 * 980 / g.measureText(small).width), color, 'center'); if (hint) { g.font = `600 58px ${FONT}`; text(g, hint, 512, 346, Math.min(58, 58 * 980 / g.measureText(hint).width), YEL, 'center'); } p.tex.needsUpdate = true;
  } };
}
