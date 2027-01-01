// The menu, results and scoreboard: drawn on canvases that hang in the rink.
import * as T from 'three';
import { PUCK_LOOKS } from './world.js';
import { DRILLS, FOLDERS, inFolder, SHOTS, clampShots, PLACES, OPEN_NET, NET_W, NET_H, LANES, ON_ANGLE } from './logic.js';
import { byPlace, byAngle, SOME } from './stats.js';
import { LEVELS, STYLES, SPEEDS } from './play.js';
import { PICTURES, pictureOf, smoothWord } from './picture.js';
import { buildPages } from './pages.js';
import { buildExtraPages, volumeAt } from './extrapages.js';
import { buildFunPages } from './funpages.js';
import { buildAlbumPage, buildSongPage } from './albumpage.js';
import { buildPlayPages } from './playpages.js';
import { buildCoachPages, pauseAt } from './coachpages.js';
import { buildPaintPage } from './paintpage.js';
import { buildCoursePage } from './coursepages.js';
import { meanOf } from './gaze.js';
import { buildMoneyPage } from './moneypage.js';
import { textOf } from './resume.js';
import { hangCube } from './arena.js';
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
    const page = { settings, speeds, picture, cast, ...pages }[state.page]; state.space ? space(g, state) : state.result ? state.result.fun ? pages.funend(g, state) : state.page === 'press' && state.result.match?.press ? pages.press(g, state) : state.page === 'paper' && state.result.match?.paper ? pages.paper(g, state) : results(g, state) : page && state.page !== 'spot' ? page(g, state) : menu(g, state);
    api.covered = !!(state.space || state.result); p.tex.needsUpdate = true;
  }
  function menu(g, s) {
    if (s.getting) { g.fillStyle = YEL; g.fillRect(50, 24, 924, 80); fit(g, `${s.getting}. This takes up to 30 seconds`, 512, 65, 42, 890, NAVY, 600); } else if (s.update) { button('update', 50, 24, 924, 80, false, YEL); fit(g, s.halfway ? `Not all of ${s.update} is online yet: try again` : `${s.update} is ready: press to get it`, 512, 65, 42, 890, NAVY, 600); }
    else if (s.lost) { button('page:backup', 50, 24, 924, 80, false, YEL); text(g, 'Some progress is missing: press to get it back', 512, 65, 38, NAVY, 'center'); } else if (s.full) { button('page:keeps', 50, 24, 924, 80, false, RED); text(g, 'Not saved: the browser is full. Delete some saves', 512, 65, 38, '#fff', 'center'); }
    else { text(g, 'I Gooli!', 50, 66, 56); if (s.version) text(g, s.version, 974, 66, 26, '#dbe8f0', 'right', 400); }
    const now = DRILLS.find(d => d.id === s.drill), open = FOLDERS.find(f => f.id === s.folder); open ? drills(g, s, open) : folders(g, s, now);
    const about = FOLDERS.find(f => hover === 'folder:' + f.id) ?? DRILLS.find(d => hover === 'drill:' + d.id) ?? now, note = s.notes?.[about.id] ?? about.note; fit(g, about === now && !(open && now.in === open.id) ? `${now.name}: ${note}` : note, 512, 473, 32, 924);
    LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, 500, 146, 66, s.level === i); fit(g, l.name, 123 + i * 155.6, 534, 30, 130, '#fff', 600); });
    button('less:speed', 50, 582, 84, 66); text(g, '−', 92, 615, 54, '#fff', 'center');
    button('more:speed', 432, 582, 84, 66); text(g, '+', 474, 615, 54, '#fff', 'center');
    button('page:speeds', 146, 582, 274, 66); fit(g, `average ${s.speed} km/h`, 283, 616, 34, 254, '#fff', 600);
    [['stats', 'Stats'], ['keeps', 'Saves'], ['settings', 'Settings']].forEach(([id, t], i) => { button('page:' + id, 532 + i * 150, 582, 142, 66); fit(g, t, 603 + i * 150, 616, 34, 124, '#fff', 600); });
    button('page:team', 50, 664, 300, 72); const F = s.forms.find(f => f.id === s.form), all = new Set(s.men.map(m => m.style)); // one line says what is set
    text(g, 'Players', 200, 688, 34, '#fff', 'center'); fit(g, `${F ? F.name + ', ' : ''}${all.size > 1 ? 'each his own way' : STYLES.find(x => x.id === [...all][0]).name.toLowerCase()}`, 200, 718, 24, 280); button('page:training', 362, 664, 300, 72, false, '#1f7a4a'); fit(g, 'Quick training', 512, 701, 36, 270, '#fff', 600); button('page:extras', 674, 664, 300, 72, false, '#7a4a1f'); fit(g, 'Extras', 824, 701, 36, 270, '#fff', 600);
    // slider: press or drag anywhere on the row
    const at = BAR.x + BAR.w * (s.shots - SHOTS.min) / (SHOTS.max - SHOTS.min), on = hover === 'shots';
    buttons.push({ id: 'shots', x: 200, y: BAR.y - 41, w: 660, h: 82 }); text(g, 'Shots', 50, BAR.y, 32, '#dbe8f0', 'left', 400);
    g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, BAR.w + 20, 20, 10); g.fill();
    g.fillStyle = '#1d5fb8'; g.beginPath(); g.roundRect(BAR.x - 10, BAR.y - 10, at - BAR.x + 20, 20, 10); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(at, BAR.y, 27, 0, 7); g.fill(); if (on) { g.lineWidth = 7; g.strokeStyle = YEL; g.stroke(); }
    text(g, s.shots, 974, BAR.y, 48, '#fff', 'right');
    button('start', 50, 846, 366, 140, false, RED); fit(g, `Start ${s.shots} shots`, 233, 918, 48, 330, '#fff', 600);
    const how = S => (!S ? '' : S.champion != null ? 'over' : S.playoff ? 'playoffs' : `game ${Math.min(S.day + 1, S.rounds.length)} of ${S.rounds.length}`); const half = k => (s.paused[k] ? 'carry on ' + textOf(s.paused[k]).split(',')[0] : ''); [['page:game', 'Game', half('single')], ['go:season', 'Season', half('season') || how(s.own1)], ['go:career', 'Career', half('career') || (s.career ? s.career.now.champion != null ? 'offers' : `${LEVELS[s.career.level].name}, ${how(s.career.now)}` : '')]].forEach(([id, t, sub], i) => { const x = 428 + i * 184; button(id, x, 846, 178, 140, false, '#1d5fb8'); fit(g, t, x + 89, sub ? 902 : 918, 38, 160, '#fff', 600); if (sub) fit(g, sub, x + 89, 948, 25, 160); });
  }
  // The folders with the drills. The sixth place says which drill is chosen, and opens its folder.
  function folders(g, s, now) {
    const at = i => [50 + i % 2 * 468, 120 + Math.floor(i / 2) * 114], saved = (p, x, y) => { if (p != null) text(g, p + '%', x, y, 32, YEL, 'right'); };
    FOLDERS.forEach((f, i) => {
      const [x, y] = at(i), id = 'folder:' + f.id, list = inFolder(f.id), here = now.in === f.id; g.fillStyle = hover === id ? YEL : here ? '#fff' : '#2b5c7d'; g.beginPath(); g.roundRect(x + 14, y - 12, 150, 30, 9); g.fill();
      button(id, x, y, 456, 92, here); text(g, f.name, x + 24, y + 33, 38); text(g, `${list.length} drills`, x + 24, y + 70, 26, '#dbe8f0', 'left', 400); saved(s.tally(list.map(d => d.id), s.level).percent, x + 434, y + 36);
    });
    const [x, y] = at(5); g.lineWidth = 3; g.strokeStyle = '#2b5c7d'; button('folder:' + now.in, x, y, 456, 92, false, NAVY); g.lineWidth = 3; g.strokeStyle = hover === 'folder:' + now.in ? YEL : '#2b5c7d'; g.stroke();
    text(g, 'Chosen drill', x + 24, y + 28, 26, '#dbe8f0', 'left', 400); text(g, now.name, x + 24, y + 63, 36); saved(s.tally(now.id, s.level).percent, x + 434, y + 63);
  }
  // One folder, open: its drills. The note of the chosen one, or the one you point at, is below.
  function drills(g, s, f) {
    button('folder:', 50, 108, 220, 66); text(g, '‹ Folders', 160, 142, 34, '#fff', 'center'); text(g, f.name, 294, 142, 44); text(g, `${inFolder(f.id).length} drills`, 974, 142, 28, '#dbe8f0', 'right', 400);
    inFolder(f.id).forEach((d, i) => {
      const x = 50 + i % 2 * 468, y = 188 + Math.floor(i / 2) * 86, saved = s.tally(d.id, s.level).percent, room = saved == null ? 408 : 320; button('drill:' + d.id, x, y, 456, 76, s.drill === d.id);
      text(g, '', 0, 0, 36); text(g, d.name, x + 24, y + 40, Math.min(36, 36 * room / g.measureText(d.name).width)); if (saved != null) text(g, saved + '%', x + 434, y + 40, 32, YEL, 'right');
    });
  }
  const fit2 = (g, s, x, y, size, w, color) => { text(g, '', 0, 0, size); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color); };
  const back = (g, to = 'page:main', name = 'Back') => { button(to, 50, 880, 924, 106); text(g, name, 512, 935, 46, '#fff', 'center'); };
  const row = (g, title, y, list, h = 70) => { text(g, title, 50, y + h / 2, 32, '#dbe8f0', 'left', 400); const w = (730 - 14 * (list.length - 1)) / list.length; list.forEach(([id, t, on], i) => { button(id, 244 + i * (w + 14), y, w, h, on); fit(g, t, 244 + i * (w + 14) + w / 2, y + h / 2 + 1, 34, w - 24, '#fff', 600); }); };
  function settings(g, s) {
    text(g, 'Settings', 50, 50, 50);
    row(g, 'Glove on', 92, [['hand:left', 'Left hand', s.gloveLeft], ['hand:right', 'Right hand', !s.gloveLeft]], 52);
    row(g, 'Go down', 150, [['hold', 'Hold the trigger', !s.tapDown], ['tap', 'Tap the trigger', !!s.tapDown]], 52); text(g, 'Stick hand: down. Catcher: close it on the puck to catch.', 244, 225, 27, '#dbe8f0', 'left', 400);
    row(g, 'Goal replay', 244, [['replay:off', 'Off', s.replay === 'off'], ['replay:once', 'Once', s.replay === 'once'], ['replay:loop', 'Until I stop it', s.replay === 'loop']], 52);
    row(g, 'Save replay', 302, [['review:off', 'Off', s.review === 'off'], ['review:on', 'When I press B or Y', s.review !== 'off']], 52);
    row(g, 'Pull me', 360, [['coach:off', 'Never', s.pulls === 'off'], ['coach:six', 'For a sixth man', s.pulls === 'six'], ['coach:on', 'Also on a bad day', s.pulls === 'on']], 52);
    row(g, 'My crease', 418, [['crease:on', 'They crowd and bump me', s.crease !== 'off'], ['crease:off', 'They stay out', s.crease === 'off']], 52);
    row(g, 'Breaks', 476, [['rest:on', 'Dressing room, and a choice', s.rest !== 'off'], ['rest:off', 'Stay on the ice', s.rest === 'off']], 52);
    { const sw = (id, t, on) => [`${id}:${on ? 'off' : 'on'}`, `${t}: ${on ? 'on' : 'off'}`, on]; row(g, 'At a whistle', 534, [sw('fists', 'Fist bumps', s.fists !== 'off'), [`fights:${s.fights === 'off' ? 'on' : s.fights === 'many' ? 'off' : 'many'}`, `Fights: ${s.fights === 'off' ? 'off' : s.fights === 'many' ? 'many' : 'some'}`, s.fights !== 'off'], sw('brisk', 'Hurry', s.brisk === 'on')], 52); text(g, 'Hurry: the next faceoff comes sooner. In a game, not in drills.', 244, 612, 27, '#dbe8f0', 'left', 400); }
    row(g, 'In drills', 642, [['ghost:on', 'A ghost shows where to stand', s.ghost === 'on'], ['ghost:off', 'No ghost', s.ghost !== 'on']], 52);
    [['page:picture', 'Picture'], ['page:sound', 'Sound'], ['page:speeds', 'Speeds'], ['page:gear', 'Your gear'], ['page:cast', 'Other screen'], ['page:notes', 'Feedback'], ['page:backup', 'Backup and move']].forEach(([id, t], i) => { const n = i < 4 ? 4 : 3, k = i < 4 ? i : i - 4, wide = (924 - 12 * (n - 1)) / n, x = 50 + k * (wide + 12), y = i < 4 ? 716 : 794; button(id, x, y, wide, 68); fit(g, t, x + wide / 2, y + 35, 34, wide - 26, '#fff', 600); }); back(g);
  }
  // How sharp the picture is in the headset. picNow: what was chosen, or what auto thinks is right; picAt: what this visit to VR began with.
  function picture(g, s) {
    text(g, 'Picture', 50, 72, 56);
    [['auto', 'Automatic', `As sharp as your headset can keep up with. Now: ${PICTURES[pictureOf('auto', s.fine)].name.toLowerCase()}.`], ['smooth', 'Smooth', 'The lightest. Choose it if the picture stutters.'], ['sharp', 'Sharp', '44 % more points, and sharper towards the edges.'], ['finest', 'Finest', 'Twice the points. May be too much for a Quest 2.']].forEach(([id, name, about], i) => { const y = 116 + i * 104; button('picture:' + id, 50, y, 924, 94, s.picture === id); text(g, name, 86, y + 32, 36); fit2(g, about, 86, y + 70, 27, 850, '#dbe8f0'); });
    row(g, 'The puck', 546, Object.entries(PUCK_LOOKS).map(([id, [name]]) => ['puck:' + id, name, (s.puck ?? 'black') === id])); row(g, 'Ring round it', 626, [['hoop:off', 'No', s.hoop !== 'on'], ['hoop:on', 'Yes: easier to follow', s.hoop === 'on']]); row(g, 'Teams', 706, [['plain:off', 'Their own colours', s.plain !== 'on'], ['plain:on', 'You blue, they orange', s.plain === 'on']]);
    const lines = [s.picAt && s.picAt !== s.picNow ? `Leave VR and come back to see it: you still have ${PICTURES[s.picAt].name.toLowerCase()}.` : 'It changes how many points are drawn, not how the game plays.', s.picLate == null ? 'After a few minutes of play you see here how well it keeps up.' : `${s.picRate ? Math.round(s.picRate) + ' pictures a second, ' : ''}${s.picLate < 0.005 ? 'none of them' : (s.picLate * 100).toFixed(s.picLate < 0.1 ? 1 : 0) + ' % of them'} late.`]; const places = s.smooth?.length ? s.smooth.map(([name, share]) => `${name}: ${smoothWord(share)}`).join(',  ') : ''; if (places) lines.push(places); lines.slice(-2 - !places).slice(0, 2).forEach((t, i) => fit2(g, t, 50, 806 + i * 40, 27, 924, places && i ? YEL : '#dbe8f0')); back(g, 'page:settings');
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
  // The net in nine boxes, as you see it. box: what is in each one: { name, color, big, small }.
  function sheet(g, gloveLeft, box) {
    const w = [280, 364, 280], h = 160;
    PLACES.forEach(([id, name], i) => {
      const col = gloveLeft ? i % 3 : 2 - i % 3, x = 50 + w.slice(0, col).reduce((a, b) => a + b, 0), y = 292 + Math.floor(i / 3) * h, b = box(id);
      g.fillStyle = '#dbe8f0'; g.fillRect(x, y, w[col], 44); fit(g, b.name ?? name, x + w[col] / 2, y + 24, 28, w[col] - 20, '#33495a', 600);
      g.fillStyle = b.color; g.fillRect(x, y + 44, w[col], h - 44); text(g, b.big, x + w[col] / 2, y + (b.small ? 90 : 104), 64, '#0b1720', 'center', 700); if (b.small) text(g, b.small, x + w[col] / 2, y + 138, 30, '#33495a', 'center', 600);
      g.lineWidth = 3; g.strokeStyle = '#8da0ad'; g.strokeRect(x, y, w[col], h);
    });
  }
  // The goal sheet: how many went in where. The more, the redder.
  function goals(g, n, gloveLeft) {
    const most = Math.max(1, ...PLACES.map(([id]) => n[id] ?? 0));
    sheet(g, gloveLeft, id => { const count = n[id] ?? 0, k = count / most; return { big: count, color: count ? `rgb(${Math.round(247 - 39 * k)},${Math.round(226 - 124 * k)},${Math.round(226 - 122 * k)})` : '#fff' }; });
    text(g, 'Out of position (open net)', 50, 812, 34, '#fff', 'left', 400); text(g, n[OPEN_NET] ?? 0, 974, 812, 44, '#fff', 'right');
  }
  // How many of the shots to each place were saved. Red is below your own average, green above; white when there were too few shots to say.
  function saves(g, aims, gloveLeft) {
    const o = byPlace(aims), blend = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
    sheet(g, gloveLeft, id => {
      if (id === 'OFF') return { name: 'All shots', big: o.shots ? o.percent + '%' : '–', small: o.shots ? `${o.saves} of ${o.shots}` : '', color: '#ffe9a3' };
      const p = o.places[id]; if (!p) return { big: '–', color: '#fff' }; const d = p.shots < SOME ? 0 : Math.max(-1, Math.min(1, (p.percent - o.percent) / 25));
      return { big: p.percent + '%', small: `${p.saves} of ${p.shots}`, color: d < 0 ? blend([255, 255, 255], [226, 120, 122], -d) : blend([255, 255, 255], [112, 205, 146], d) };
    });
    const w = o.weakest; fit(g, !o.shots ? 'Shots to each place are counted from version 0.16 on. Play a round first.' : w ? `Weakest: ${PLACES.find(p => p[0] === w)[1].toLowerCase()}, ${o.places[w].percent}% saved. Red: below your average, green: above.` : `A place gets a color after ${SOME} shots. Red: below your average, green: above.`, 512, 812, 31, 924, '#fff');
  }
  // Did you stand on the line from the puck to the middle of the net when the shot left? For shots from the left, the middle and the right.
  function position(g, stood, on, eyes = null) {
    const o = byAngle(stood), say = p => (p == null ? '–' : p + '%');
    if (!o.shots) { text(g, 'Do you stand in the right place?', 512, 400, 44, '#fff', 'center'); ['Play a round in VR. When a shot leaves the blade, the game measures', 'how far you are from the line between the puck and the middle of the net.', 'On a computer you cannot move, so nothing is measured there.'].forEach((t, i) => text(g, t, 512, 480 + i * 50, 29, '#dbe8f0', 'center', 400)); }
    else {
      fit(g, `On your angle: ${say(o.percent)} of the shots${eyes == null ? '' : `. Eyes on the puck: ${eyes}`}`, 512, 322, 42, 924, '#fff', 600);
      fit(g, Math.min(o.on, o.shots - o.on) < SOME ? `What it does for your saves shows after ${SOME} shots on it and ${SOME} off it.` : `On it you saved ${o.saved}%, off it ${o.savedOff}%.`, 512, 372, 34, 924, YEL, 600);
      LANES.forEach(([id, name], i) => {
        const x = 50 + i * 312, m = x + 150, a = o.lanes[id], k = 280; g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(x, 404, 300, 316, 14); g.fill(); text(g, name, m, 436, 32, '#fff', 'center');
        if (!a) return text(g, 'no shots', m, 560, 30, '#dbe8f0', 'center', 400);
        text(g, a.percent + '%', m, 500, 66, '#fff', 'center', 700); text(g, `${a.on} of ${a.shots} on the angle`, m, 552, 27, '#dbe8f0', 'center', 400);
        g.fillStyle = '#0b2233'; g.beginPath(); g.roundRect(m - 134, 588, 268, 32, 16); g.fill(); g.fillStyle = '#2f9e62'; g.fillRect(m - ON_ANGLE * k, 588, 2 * ON_ANGLE * k, 32); g.fillStyle = '#fff'; g.beginPath(); g.arc(m + Math.max(-120, Math.min(120, a.off / 100 * k)), 604, 15, 0, 7); g.fill();
        text(g, 'on average', m, 648, 26, '#dbe8f0', 'center', 400); fit(g, Math.abs(a.off) < 3 ? 'on the line' : `${Math.abs(a.off)} cm too far ${a.off > 0 ? 'right' : 'left'}`, m, 684, 31, 280, '#fff', 600);
      });
      fit(g, `The angle: the line from the puck to the middle of the net. On it: within ${Math.round(ON_ANGLE * 100)} cm.`, 512, 748, 28, 924);
    }
    row(g, 'After a shot', 776, [['angle:on', 'Tell me', on], ['angle:off', 'Say nothing', !on]], 58);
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
    button('shots3', 344, 776, 304, 62, false, '#1d5fb8'); text(g, 'See them in the air', 496, 808, 31, '#fff', 'center'); text(g, '○ save   × goal', 512, 286, 26, '#dbe8f0', 'center', 400);
  }
  function results(g, s) {
    const r = s.result, posts = r.log.filter(e => e.post).length, on = r.log.length - posts, pct = on ? Math.round(100 * r.saves / on) : 0; // off the post is not a shot on goal
    if (s.update) { button('update', 594, 44, 380, 90, false, YEL); text(g, `Get ${s.update}`, 784, 90, s.update.length > 8 ? 32 : 40, NAVY, 'center'); }
    const G = r.match; if (G) text(g, `${G.winner ? 'Won' : 'Lost'} ${G.score[1]}–${G.score[0]}${G.how ? ', ' + G.how : ''}`, 50, 95, G.how ? 66 : 84, G.winner ? '#5fd38a' : '#ff8a91'); else fit2(g, r.earn || `${pct}% saved`, 50, 95, 84, s.update ? 530 : 924, r.earn ? YEL : '#fff'); { const t = `${G ? `${pct}% saved, ` : ''}${r.saves} of ${on}${posts ? `, ${posts} off the post` : ''}, average ${r.speed} km/h, ${r.level}${r.seen == null ? '' : `, puck seen ${Math.round(r.seen * 100)}%`}${r.ghost == null ? '' : `, with the ghost ${r.ghost}%`}`, size = G ? 29 : r.seen == null ? 36 : 32; text(g, '', 0, 0, size, '#fff', 'left', 400); text(g, t, 50, 175, Math.min(size, size * (G ? 715 : 924) / g.measureText(t).width), '#dbe8f0', 'left', 400); }
    const wide = G ? 924 : 730, tabs = [...(G ? [...(G.paper ? [['paper', 'Paper']] : []), ['stars', 'Stars'], ['coach', 'Coach'], ['sheet', 'Game']] : r.session ? [['session', 'Parts']] : []), ['main', 'Save %'], ['goals', 'Goals'], ['where', G || r.session ? 'Angle' : 'Position'], ['map', G || r.session ? 'Map' : 'Shot map'], ['bests', 'Saves']], step = wide / tabs.length, page = tabs.some(t => t[0] === s.page) ? s.page : 'main', every = s.span === 'all', all = s.tally(null, null); tabs.forEach(([id, t], i) => { button('page:' + id, 50 + i * step, 210, step - 8, 62, page === id); fit(g, t, 46 + (i + 0.5) * step, 242, 30, step - 22, '#fff', 600); });
    if (!['map', 'bests', 'sheet', 'stars', 'coach', 'session'].includes(page)) { const y = G ? 142 : 210, h = G ? 56 : 62; button(every ? 'span:round' : 'span:all', 784, y, 190, h, every); fit(g, 'All my rounds', 879, y + h / 2 + 1, 30, 170, '#fff', 600); }
    if (page === 'stars') pages.stars(g, s); else if (page === 'coach' || page === 'session') extra[page](g, s); else if (page === 'sheet') pages.sheet(g, s); else if (page === 'bests') pages.bests(g, s); else if (page === 'map') map(g, r); else if (page === 'where') position(g, every ? all.stood : r.stood, s.angle !== 'off', every ? null : meanOf(r.log)); else if (page === 'main') saves(g, every ? all.aims : r.aims, r.gloveLeft);
    else goals(g, every ? s.places : r.log.reduce((n, e) => { if (e.place) n[e.place] = (n[e.place] ?? 0) + 1; return n; }, {}), r.gloveLeft);
    button('again', 50, 850, 450, 126, false, RED); fit(g, G?.star ? 'On with the weekend' : G?.cup ? 'On with the World Cup' : G?.season ? G.career ? 'On with your career' : 'On with the season' : r.earn ? 'On with your career' : 'Again', 275, s.vr ? 898 : 914, 48, 410, '#fff', 600); if (s.vr) text(g, 'B or Y', 275, 948, 28, '#ffd0d3', 'center', 400);
    button('menu', 524, 850, 450, 126); text(g, r.back ? 'Back' : G || r.session ? 'Menu' : 'Drills', 749, 914, 48, '#fff', 'center');
  }
  const pages = buildPages({ text, fit, button, area: (id, x, y, w, h) => buttons.push({ id, x, y, w, h }), row, back, goals, saves, position, hovered: () => hover });
  const extra = buildExtraPages({ text, fit, button, area: (id, x, y, w, h) => buttons.push({ id, x, y, w, h }), row, back, hovered: () => hover }); Object.assign(pages, { sound: extra.sound, training: extra.training, read: extra.read, climb: extra.climb, eyes: extra.eyes, progress: extra.progress, react: extra.react, backup: extra.backup, prep: extra.prep, fresh: extra.fresh }, buildFunPages({ text, fit, button, back, hovered: () => hover, end: (...a) => pages.momentEnd(...a) }), buildPlayPages({ text, fit, button, back, figure: pages.figure }), buildCoachPages({ text, fit, button, area: (id, x, y, w, h) => buttons.push({ id, x, y, w, h }), hovered: () => hover }), buildMoneyPage({ text, fit, button }), { plan: buildCoursePage({ text, fit, button, back }) }, buildAlbumPage({ text, fit, button, back }), buildSongPage({ text, fit, button, back }), buildPaintPage({ text, fit, button, area: (id, x, y, w, h) => buttons.push({ id, x, y, w, h }) }));
  const api = {
    covered: false, // something else hides the page that was asked for
    mesh: p.mesh, draw,
    spot(uv) { return uv ? pages.spot(uv.x * W, (1 - uv.y) * H) : null; }, // where on the drawn ice, in metres
    at(uv) { if (!uv) return null; const x = uv.x * W, y = (1 - uv.y) * H; return buttons.findLast(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id ?? null; },
    slide(uv, id = 'shots') { return !uv ? null : id === 'slide:pause' ? pauseAt(uv.x * W) : id !== 'shots' ? volumeAt(uv.x * W) : clampShots(SHOTS.min + (uv.x * W - BAR.x) / BAR.w * (SHOTS.max - SHOTS.min)); },
    hover(id) { if (id !== hover) { hover = id; if (last) draw(last); } },
  };
  return api;
}

export function buildScoreboard(scene) {
  const p = panel(6, 2.4, 1024, 410); p.mesh.position.set(0, 4.4, -15); scene.add(p.mesh); const cube = hangCube(6, 2.4, 4.4); p.mesh.add(cube); hangLogo(p.mesh, 2.8, 2.6);
  let hint = '', last = ['', '']; const line = (g, s, y, size, color) => { g.font = `600 ${size}px ${FONT}`; text(g, s, 512, y, Math.min(size, size * 980 / g.measureText(s).width), color, 'center'); };
  // A game: who leads, how long to go, shots, who sits in the penalty box, and what just happened. Drawn only when something changed.
  let shown = '', old = false; const age = g => { if (!old) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffd596'; g.fillRect(0, 0, 1024, 410); g.restore(); g.fillStyle = 'rgba(16,10,5,.34)'; for (let x = 0; x < 1024; x += 9) g.fillRect(x, 12, 2, 398); for (let y = 12; y < 410; y += 9) g.fillRect(0, y, 1024, 2); g.strokeStyle = '#6e4526'; g.lineWidth = 26; g.strokeRect(6, 6, 1012, 398); }; /* the old days: rows of bulbs in a wooden frame */
  const game = o => {
    const all = JSON.stringify(o); if (all === shown) return; shown = all; const { g } = p; g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 410); g.fillStyle = RED; g.fillRect(0, 0, 1024, 12);
    text(g, o.clock, 512, 82, 104, o.late ? '#ff8a91' : '#fff', 'center', 700); text(g, o.period, 512, 158, 42, '#dbe8f0', 'center');
    [[1, 170], [0, 854]].forEach(([t, x]) => { fit(g, o.names[t], x, 46, 40, 280, o.colors[t], 600); text(g, o.score[t], x, 134, 134, YEL, 'center', 700); if (o.shots) text(g, `${o.shots[t]} shots`, x, 222, 34, '#dbe8f0', 'center', 400); o.box[t].forEach((b, i) => { g.fillStyle = '#5a1a22'; g.beginPath(); g.roundRect(x - 140 + i * 146, 246, 134, 44, 8); g.fill(); text(g, b, x - 73 + i * 146, 269, 30, '#fff', 'center'); }); (o.tries?.[t] ?? []).forEach((v, i) => { g.beginPath(); g.arc(x - 60 + i * 60, 228, 19, 0, 7); g.lineWidth = 5; g.strokeStyle = g.fillStyle = v == null ? '#dbe8f0' : v ? '#5fd38a' : '#ff6b74'; v == null || !v ? g.stroke() : g.fill(); }); });
    if (o.power) text(g, o.power, 512, 222, 40, YEL, 'center'); line(g, o.say, o.hint ? 326 : 350, 48, o.color ?? '#fff'); if (o.hint) line(g, o.hint, 382, 36, YEL); age(g); p.tex.needsUpdate = true;
  };
  return { mesh: p.mesh, game, aged(v) { old = v; shown = ''; cube.material.color?.set(v ? 0x7a5636 : 0xffffff); }, hint(s, now = false) { hint = s; if (now) this.draw(...last); }, draw(...what) { // hint: a line that stays below the score; now: do not wait for the next score. more: one more line about the last shot
    const [big, small, color = '#fff', more = ''] = last = what; shown = '';
    const { g } = p; g.fillStyle = '#06141f'; g.fillRect(0, 0, 1024, 410); g.fillStyle = RED; g.fillRect(0, 0, 1024, 12);
    const four = more && hint; text(g, big, 512, four ? 90 : 128, four ? 100 : 116, '#fff', 'center'); line(g, small, four ? 188 : hint || more ? 236 : 262, 66, color); if (more) line(g, more, four ? 274 : 346, 58, '#8ec9ff'); if (hint) line(g, hint, four ? 354 : 346, 58, YEL); age(g); p.tex.needsUpdate = true;
  } };
}
