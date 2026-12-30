// The menu pages behind the first one: stats, formations, your gear, and a keyboard for names. board.js hands in the brushes:
// text, fit (as large as fits), button (draws one and makes it pressable), row (a title and a few choices) and back.
import { DRILLS, FOLDERS, inFolder } from './logic.js';
import { LEVELS, STYLES } from './play.js';
import { OWN_MAX, roomFor } from './team.js';
import { LENGTHS, mmss } from './match.js';
import { wrap } from './notes.js';
import { MOST, titleOf, touchOf } from './keeps.js';
import { PAINTS, PARTS, AREAS, MAKES, SETS, FIXED, css, hex, makeOf, setOf, shared, tints } from './paint.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8';
export const PREVIEW = { x: 50, y: 96, w: 924, h: 300 }; // where the picture of the gear hangs, in the menu's pixels
const day = minutes => { const d = new Date(minutes * 60000); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; };

export function buildPages({ text, fit, button, area, row, back, goals, saves, position, hovered }) {
  const rink = { X: 512, Y: 788, kx: 45.5, kz: 25 }; // metres to pixels, as last drawn
  const levels = (g, s, y) => [['all', 'All levels'], ...LEVELS.map((l, i) => [String(i), l.name])].forEach(([id, name], i) => { const x = 50 + i * 132.9; button('seen:' + id, x, y, 126, 54, String(s.seen ?? 'all') === id); fit(g, name, x + 63, y + 28, 26, 110, '#fff', 600); });
  const show = p => (p == null ? '–' : p + '%');
  // the save percentages of the last rounds as a line; the newest at the right
  function line(g, list, x, y, w, h, dots) {
    if (!list.length) return; const at = (p, i) => [list.length === 1 ? x + w / 2 : x + w * i / (list.length - 1), y + h * (1 - p / 100)];
    g.strokeStyle = '#5fd38a'; g.lineWidth = dots ? 6 : 4; g.lineJoin = 'round'; g.beginPath(); list.forEach((p, i) => g.lineTo(...at(p, i))); g.stroke();
    if (dots || list.length === 1) list.forEach((p, i) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(...at(p, i), dots ? 9 : 5, 0, 7); g.fill(); });
  }

  /* ---------- stats ---------- */
  function stats(g, s) {
    const every = s.tally(null, s.seen); text(g, 'Stats', 50, 56, 52); if (s.tally(null, null).since) text(g, `since ${day(s.tally(null, null).since)}`, 974, 58, 28, SOFT, 'right', 400);
    levels(g, s, 94); [['Rounds', 508], ['Shots', 624], ['Saved', 742], ['Best', 844]].forEach(([t, x]) => text(g, t, x, 174, 26, SOFT, 'right', 400)); text(g, 'Lately', 960, 174, 26, SOFT, 'right', 400);
    // the folders, and under the open one its drills; thinner when the longest is open
    const high = s.shown ? 52 : 56;
    const rows = [['stat:all', 'All drills', every, 0]]; for (const f of FOLDERS) { const list = inFolder(f.id), open = s.shown === f.id; rows.push(['shown:' + f.id, (open ? '▾  ' : '▸  ') + f.name, s.tally(list.map(d => d.id), s.seen), 1]); if (open) for (const d of list) rows.push(['stat:' + d.id, d.name, s.tally(d.id, s.seen), 2]); }
    rows.push(['stat:match', 'Games', s.tally('match', s.seen), 1]); rows.forEach(([id, name, o, deep], i) => {
      const y = 194 + i * high, m = y + high / 2 - 1, x = 66 + (deep > 1 ? 44 : 0); button(id, deep > 1 ? 82 : 50, y, deep > 1 ? 892 : 924, high - 5, false, deep > 1 ? undefined : '#24506e');
      text(g, name, x, m, 30, '#fff', 'left', deep ? 600 : 800); if (!o.rounds && o.best == null) return text(g, '–', 742, m, 30, SOFT, 'right');
      text(g, o.rounds, 508, m, 29, '#fff', 'right', 400); text(g, o.shots, 624, m, 29, '#fff', 'right', 400); text(g, show(o.percent), 742, m, 32, YEL, 'right'); text(g, show(o.best), 844, m, 29, '#fff', 'right', 400);
      line(g, o.last.slice(-12), 868, y + 11, 92, 30);
    });
    back(g);
  }
  function stat(g, s) {
    const id = s.about === 'all' ? null : s.about, o = s.tally(id, s.seen), name = id === 'match' ? 'Games' : id ? DRILLS.find(d => d.id === id).name : 'Everything', tab = s.tab;
    text(g, name, 50, 56, 52); text(g, show(o.percent), 974, 62, 76, YEL, 'right');
    fit2(g, o.rounds ? `${o.saves} saves of ${o.shots} shots, ${o.rounds} ${o.rounds === 1 ? 'round' : 'rounds'}, best ${show(o.best)}${o.posts ? `, ${o.posts} off the post` : ''}` : 'No rounds yet. Play one and it shows up here.', 50, 122, 30, 924);
    levels(g, s, 150); [['progress', 'Progress'], ['saves', 'Save %'], ['goals', 'Goals'], ['where', 'Position']].forEach(([b, t], i) => { button('tab:' + b, 50 + i * 234, 218, 222, 58, tab === b); text(g, t, 161 + i * 234, 249, 30, '#fff', 'center'); });
    if (tab === 'saves') saves(g, o.aims, s.gloveLeft); else if (tab === 'where') position(g, o.stood, s.angle !== 'off'); else if (tab === 'goals') goals(g, id || s.seen != null ? o.places : s.places, s.gloveLeft);
    else {
      const x = 130, y = 310, w = 830, h = 440, list = o.last.slice(-40); g.strokeStyle = '#2b506a'; g.lineWidth = 2;
      for (const p of [0, 25, 50, 75, 100]) { const at = y + h * (1 - p / 100); g.beginPath(); g.moveTo(x - 14, at); g.lineTo(x + w + 14, at); g.stroke(); text(g, p + '%', x - 26, at, 24, SOFT, 'right', 400); }
      line(g, list, x, y, w, h, true); const t = s.trend(id, s.seen);
      text(g, !list.length ? 'Each round becomes a dot on this line.' : list.length === 1 ? 'One round so far.' : `The last ${list.length} rounds, the newest at the right.`, 512, 784, 28, SOFT, 'center', 400);
      if (id === 'hidden' && o.seen.length) fit(g, `You saw ${o.seen.at(-1)}% of the puck's way last time. The least so far: ${Math.min(...o.seen)}%.`, 512, 834, 32, 924, '#fff', 600); else if (t) fit(g, `Last ${t.n} rounds: ${t.now}%. Before that: ${t.was}%.${t.now > t.was ? ' Getting better.' : ''}`, 512, 834, 32, 924, '#fff', 600);
    }
    back(g, 'page:stats', 'Back to stats');
  }
  // left-aligned, as large as fits
  function fit2(g, s, x, y, size, w) { text(g, '', 0, 0, size, SOFT, 'left', 400); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), SOFT, 'left', 400); }

  /* ---------- formations: seen from the goal, up the ice is up ---------- */
  function setup(g, s) {
    const d = DRILLS.find(d => d.id === s.drill), F = s.forms.find(f => f.id === s.form), ready = s.forms.filter(f => !f.from), mine = s.forms.filter(f => f.from), point = s.forms.find(f => hovered() === 'form:' + f.id) ?? F; text(g, d.name, 50, 48, 46);
    if (F) {
      row(g, 'Formation', 80, ready.map(f => ['form:' + f.id, f.name, f === F]), 60); row(g, 'Your own', 148, [...mine.map(f => ['form:' + f.id, f.name, f === F]), ...(mine.length < OWN_MAX ? [['own:new', '+ New', false]] : [])], 60);
      fit(g, s.say || (point.from ? 'Point at a player, hold the trigger and drag him. Saved by itself.' : point.note + '. Drag a player to make your own.'), 512, 234, 28, 924, s.say ? YEL : SOFT);
    } else fit(g, 'One shooter at a time. You can still choose how they play.', 512, 160, 30, 924);
    const same = new Set(s.men.map(m => m.style)); row(g, 'All players', 260, STYLES.map(x => ['all:' + x.id, x.name, same.size === 1 && same.has(x.id)]), 60);
    const top = 338, far = Math.max(...s.men.concat(s.own).map(m => Math.max(-m.z, -(roomFor(d, m.i)?.[2] ?? 0)))); rink.kz = Math.min(32, (rink.Y - top - 42) / far); const at = p => [rink.X + p.x * rink.kx, rink.Y + p.z * rink.kz], net = at({ x: 0, z: 0.9 })[1];
    g.fillStyle = '#e9f2f6'; g.beginPath(); g.roundRect(162, top, 700, 528, 26); g.fill(); g.save(); g.clip();
    g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.moveTo(162, net); g.lineTo(862, net); g.stroke(); g.fillStyle = '#8cc8e8'; g.beginPath(); g.arc(512, net, 56, Math.PI, 0); g.fill(); g.strokeRect(470, net, 84, 26); g.restore();
    for (const m of s.own) { // your own defenders, and the attacker in front of the net, who always stands in the way
      const [x, y] = at(m), id = 'def:' + m.i, lit = hovered() === id || s.held === m.i; if (m.front) { g.fillStyle = '#7b8d99'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); text(g, 'F', x, y + 1, 24, '#fff', 'center'); continue; }
      if (lit) { g.lineWidth = 7; g.strokeStyle = YEL; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke(); } g.strokeStyle = '#5b6d79'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 14, y - 14); g.lineTo(x + 14, y + 14); g.moveTo(x + 14, y - 14); g.lineTo(x - 14, y + 14); g.stroke(); if (roomFor(d, m.i)) area(id, x - 36, y - 36, 72, 72);
    }
    s.men.forEach(m => {
      const [x, y] = at(m), id = 'man:' + m.i, lit = hovered() === id || s.held === m.i, style = STYLES.find(t => t.id === m.style), fill = { shoot: RED, mixed: BLUE, wait: '#1f7a4a' }[m.style];
      if (m.walk) { const [wx, wy] = at({ x: m.x + m.walk[0], z: m.z + m.walk[1] }), l = Math.hypot(wx - x, wy - y); if (l > 20) { const u = [(wx - x) / l, (wy - y) / l], e = [x + u[0] * (l + 34), y + u[1] * (l + 34)]; g.strokeStyle = g.fillStyle = NAVY; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(...e); g.stroke(); g.beginPath(); g.moveTo(e[0] + u[0] * 14, e[1] + u[1] * 14); g.lineTo(e[0] - u[1] * 10, e[1] + u[0] * 10); g.lineTo(e[0] + u[1] * 10, e[1] - u[0] * 10); g.fill(); } }
      g.fillStyle = fill; g.beginPath(); g.arc(x, y, s.held === m.i ? 36 : 30, 0, 7); g.fill(); g.lineWidth = lit ? 8 : 4; g.strokeStyle = lit ? YEL : '#fff'; g.stroke(); text(g, m.i + 1, x, y + 2, 32, '#fff', 'center');
      area(id, x - 48, y - 38, 96, 92); text(g, '', 0, 0, 24); const w = g.measureText(style.name).width + 16; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(x - w / 2, y + 33, w, 28); text(g, style.name, x, y + 48, 24, fill, 'center');
    });
    if (F?.from) { button('own:name', 874, 350, 100, 74); text(g, 'Name', 924, 388, 28, '#fff', 'center'); button('own:drop', 874, 436, 100, 74, false, s.sure ? RED : undefined); text(g, s.sure ? 'Sure?' : 'Delete', 924, 474, 28, '#fff', 'center'); }
    back(g);
  }

  /* ---------- your gear ---------- */
  // Everything below the pieces is for the piece you chose, or for all of them.
  function gear(g, s) {
    const W = s.gear, part = s.part, area = s.area, of = f => shared(W, part, f), make = of(o => o.make), name = of(o => o.name), color = k => shared(W, part, (o, p) => tints(p, o)[k]);
    text(g, 'Your gear', 50, 54, 50); const M = make && makeOf(make), typed = !!name && name !== M?.name; text(g, M ? `${M.name} is ${M.note}` : 'Mixed brands', 974, 58, 28, SOFT, 'right', 400);
    row(g, 'Piece', 406, [['part:all', 'All', part === 'all'], ...PARTS.map(([id, n]) => ['part:' + id, n, part === id])], 52); row(g, 'Brand', 466, MAKES.map(m => ['make:' + m.id, m.name, make === m.id]), 52);
    row(g, 'Name on it', 526, [['name:none', 'None', name === ''], ['name:brand', M ? M.name : 'Its brand', !!name && !typed || name === undefined && PARTS.every(([p]) => W[p].name === makeOf(W[p].make).name)], ['name:own', typed ? name : 'Type one', typed]], 52);
    row(g, 'Colors', 586, SETS.map(x => ['set:' + x.id, x.name, setOf(W, part) === x.id]), 52);
    // the areas, each with the colour it has now; then the colours for the chosen one
    AREAS[part].forEach((t, k) => { const x = 50 + k % 4 * 234, y = 652 + Math.floor(k / 4) * 60, c = color(k); button('area:' + k, x, y, 222, 52, area === k); g.fillStyle = c === undefined ? '#17384f' : css(c); g.beginPath(); g.roundRect(x + 10, y + 10, 32, 32, 8); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.7)'; g.stroke(); if (c === undefined) text(g, '?', x + 26, y + 27, 24, SOFT, 'center'); fit(g, t, x + 130, y + 27, 30, 160, '#fff', 600); });
    if (part === 'all') fit(g, 'Choose a piece to paint more of it.', 512, 738, 28, 924);
    const free = area >= FIXED, on = of(o => o.paint[area]), n = PAINTS.length + (free ? 1 : 0), w = 924 / n, y = 784;
    if (free) { button('paint:auto', 50, y, w - 8, 76, on === null); fit(g, 'Auto', 50 + (w - 8) / 2, y + 39, 28, w - 18, '#fff', 600); }
    PAINTS.forEach((p, i) => { button('paint:' + i, 50 + (i + (free ? 1 : 0)) * w, y, w - 8, 76, on === i, css(hex(i))); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.55)'; g.stroke(); if (on === i) { g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3; g.strokeStyle = NAVY; g.stroke(); } });
    back(g, 'page:settings');
  }

  /* ---------- feedback ---------- */
  function feedback(g, s) {
    const list = [...s.written].reverse(), open = list.filter(n => !n.read).length; text(g, 'Feedback', 50, 72, 56); button('note:new', 50, 116, 924, 96, false, RED); text(g, 'Write what is wrong or missing', 512, 166, 40, '#fff', 'center');
    fit(g, s.say ? s.say + ' It waits in this headset until the computer copies it.' : list.length ? `${open} of ${list.length} not on the computer yet.` : 'It stays in this headset until the computer copies it.', 512, 248, 28, 924, s.say ? YEL : SOFT);
    let y = 290; for (const n of list) { // the newest first, as many as fit
      g.font = '400 30px system-ui, sans-serif'; const lines = wrap(n.text, 880, t => g.measureText(t).width), h = 56 + lines.length * 38; if (y + h > 856) { text(g, `and ${list.length - list.indexOf(n)} older`, 72, Math.min(y + 16, 860), 26, SOFT, 'left', 400); break; }
      g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(50, y, 924, h - 10, 14); g.fill(); const d = new Date(n.at); text(g, `${d.getDate()}.${d.getMonth() + 1}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, 72, y + 24, 24, SOFT, 'left', 400); text(g, n.read ? 'on the computer' : 'only here', 952, y + 24, 24, n.read ? '#5fd38a' : YEL, 'right', 400);
      lines.forEach((t, i) => text(g, t, 72, y + 60 + i * 38, 30, '#fff', 'left', 400)); y += h;
    }
    back(g, 'page:settings');
  }

  /* ---------- a keyboard, for names and feedback ---------- */
  function keys(g, s) {
    const T = s.typing; const long = T.max > 40, mark = T.text + (T.text.length < T.max ? '_' : ''); text(g, T.title, 50, 64, long ? 44 : 50); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(50, 110, 924, long ? 184 : 130, 14); g.fill();
    if (long) { g.font = '600 36px system-ui, sans-serif'; wrap(mark, 870, t => g.measureText(t).width).slice(-4).forEach((t, i) => text(g, t, 76, 138 + i * 43, 36, NAVY)); } else text(g, mark, 80, 178, 64, NAVY);
    text(g, `${T.text.length} of ${T.max}`, 974, long ? 66 : 274, 28, SOFT, 'right', 400);
    ['1234567890-', 'QWERTYUIOPÅ', 'ASDFGHJKLÖÄ', 'ZXCVBNM,.!?'].forEach((line, r) => [...line].forEach((c, i) => { const w = 924 / 11, x = 50 + i * w, y = 310 + r * 104; button('key:' + c, x, y, w - 10, 92); text(g, c, x + (w - 10) / 2, y + 48, 44, '#fff', 'center'); }));
    const half = s.speaks ? 294 : 600; button('key:space', 50, 730, half, 86); text(g, 'Space', 50 + half / 2, 775, 36, '#fff', 'center'); if (s.speaks) { button('key:headset', 356, 730, 294, 86, false, BLUE); fit(g, 'Speak, or big keys', 503, 775, 34, 270, '#fff', 600); } button('key:erase', 662, 730, 312, 86); text(g, 'Erase', 818, 775, 36, '#fff', 'center');
    button('key:done', 50, 846, 600, 140, false, RED); text(g, 'Done', 350, 918, 48, '#fff', 'center'); button('key:cancel', 662, 846, 312, 140); text(g, 'Cancel', 818, 918, 40, '#fff', 'center');
  }
  /* ---------- saves to watch again ---------- */
  const ROWS = 7, told = o => [touchOf(o.part), o.drill === 'match' ? 'Game' : DRILLS.find(d => d.id === o.drill)?.name, LEVELS.find(l => l.key === o.level)?.name].filter(Boolean).join(', ');
  const saveRow = (g, y, id, title, sub, right, h = 86) => { button(id, 50, y, 724, h, false); fit3(g, '▶  ' + title, 74, y + h * 0.36, 34, 676, '#fff', 600); fit3(g, sub, 74, y + h * 0.76, 26, 676, SOFT, 400); right(786, y); };
  function fit3(g, s, x, y, size, w, color, weight) { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); }
  function keeps(g, s) {
    const all = s.keeps, from = Math.max(0, Math.min(s.from0 ?? 0, Math.floor((all.length - 1) / ROWS) * ROWS)); text(g, 'Your saves', 50, 56, 52); text(g, `${all.length} of ${MOST}`, 974, 58, 30, SOFT, 'right', 400);
    if (!all.length) ['Nothing kept yet.', 'After a round, press Saves in the results: the best ones are there.', 'Or watch a save during a round (B or Y) and keep it (A or X).'].forEach((t, i) => fit(g, t, 512, 380 + i * 60, i ? 32 : 44, 924, i ? SOFT : '#fff', i ? 400 : 600));
    all.slice(from, from + ROWS).forEach((o, i) => saveRow(g, 104 + i * 95, 'watch:' + o.id, titleOf(o), `${told(o)}, ${day(o.at / 60000)}`, (x, y) => { const id = 'drop:' + o.id, sure = s.sure === id; button(id, x, y, 188, 86, false, sure ? RED : undefined); text(g, sure ? 'Sure?' : 'Delete', x + 94, y + 45, 32, '#fff', 'center'); }));
    if (s.say) fit(g, s.say, 512, 780, 28, 924, YEL);
    if (all.length > 1) { button('reel', 50, 798, 456, 70, false, BLUE); text(g, '▶  Watch all', 278, 835, 34, '#fff', 'center'); }
    if (all.length > ROWS) { const n = Math.floor((all.length - 1) / ROWS) + 1, p = from / ROWS; button('from:' + Math.max(0, from - ROWS), 530, 798, 120, 70); text(g, '‹', 590, 832, 48, '#fff', 'center'); text(g, `${p + 1} / ${n}`, 752, 835, 34, '#fff', 'center'); button('from:' + Math.min((n - 1) * ROWS, from + ROWS), 854, 798, 120, 70); text(g, '›', 914, 832, 48, '#fff', 'center'); }
    back(g);
  }
  // the best saves of the round that just ended
  function bests(g, s) {
    const all = s.result.best; if (!all.length) return fit(g, 'No saves to show from this round.', 512, 520, 36, 924); fit(g, s.say || 'The best of this round. Press one to watch it. Kept ones are under Saves in the menu.', 512, 304, 28, 924, s.say ? YEL : SOFT);
    all.forEach((f, i) => saveRow(g, 334 + i * 84, 'watch:r' + i, titleOf({ ...f.entry, place: f.entry.aim }), touchOf(f.entry.part), (x, y) => { if (f.kept) return text(g, '✓ Kept', x + 94, y + 40, 32, '#5fd38a', 'center'); button('keep:' + i, x, y, 188, 78, false, BLUE); text(g, 'Keep', x + 94, y + 41, 34, '#fff', 'center'); }, 78));
  }
  /* ---------- a game ---------- */
  function game(g, s) {
    const { minutes, periods } = s.game, w = s.record, long = Math.round(minutes * periods * 1.35 / 5) * 5; text(g, 'Play a game', 50, 62, 56); if (w.won + w.lost) text(g, `${w.won} won, ${w.lost} lost`, 974, 64, 32, YEL, 'right');
    row(g, 'Period', 118, LENGTHS.map(m => ['len:' + m, m + ' min', m === minutes]), 84); row(g, 'Periods', 216, [[1, 'One'], [3, 'Three']].map(([n, t]) => ['per:' + n, t, n === periods]), 84);
    LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, 318, 146, 72, s.level === i); fit(g, l.name, 123 + i * 155.6, 355, 30, 130, '#fff', 600); });
    button('page:speeds', 50, 404, 924, 66); fit(g, `Shots ${s.speed}, skating ${s.skate}, passes ${s.pass} km/h`, 512, 438, 32, 880, '#fff', 600);
    [`Five against five, a goalie at each end. You are the goalie of the blue team.`, 'Offside, icing and penalties: the referee blows, somebody sits for 2 minutes.', 'Hold the puck in your catcher for a whistle. Open it, and play goes on.', 'A tie: 5 minutes of three against three, then a shootout.', `With the stops it takes about ${Math.max(5, long)} minutes. A or X: pause.`].forEach((t, i) => fit(g, t, 512, 512 + i * 42, 29, 924));
    button('play', 50, 716, 600, 140, false, RED); text(g, 'Start the game', 350, 788, 52, '#fff', 'center'); button('solo', 664, 716, 310, 140, false, BLUE); fit(g, 'Only a shootout', 819, 788, 38, 280, '#fff', 600); back(g);
  }
  // How the game went: goals for each period, shots, and who scored.
  function sheet(g, s) {
    const r = s.result.match, cols = r.byPeriod.map((p, i) => [i < r.periods ? String(i + 1) : 'OT', p[1], p[0]]); if (r.how === 'shootout') cols.push(['SO', ...r.so]); cols.push(['Goals', r.score[1], r.score[0]], ['Shots', r.shots[1], r.shots[0]], ['Penalties', r.fouls[1], r.fouls[0]]);
    const x0 = 270, w = (974 - x0) / cols.length; g.fillStyle = '#17384f'; g.beginPath(); g.roundRect(50, 292, 924, 176, 14); g.fill(); ['Your team', 'Vantaa'].forEach((t, i) => text(g, t, 74, 374 + i * 58, 36, i ? '#ff9a5c' : '#8ec9ff')); cols.forEach(([t, a, b], i) => { const big = t === 'Goals'; fit(g, t, x0 + w * (i + 0.5), 320, 27, w - 10); text(g, a, x0 + w * (i + 0.5), 376, big ? 50 : 38, big ? YEL : '#fff', 'center'); text(g, b, x0 + w * (i + 0.5), 434, big ? 50 : 38, big ? YEL : '#fff', 'center'); });
    const list = r.goals, most = 12, tall = Math.ceil(Math.min(most, list.length) / 2); if (!list.length) fit(g, r.periods ? 'No goals in regular time.' : `Shootout: ${r.so[1]} of their ${r.tries[0]} shots went in, and ${r.so[0]} of ours ${r.tries[1]}.`.replace('ours', 'our'), 512, 560, 34, 924);
    list.slice(-most).forEach((o, i) => { const x = 62 + Math.floor(i / tall) * 468, y = 508 + i % tall * 52; g.fillStyle = o.team ? '#1d5fb8' : '#f26a21'; g.beginPath(); g.arc(x + 8, y, 11, 0, 7); g.fill(); fit3(g, `${o.period > r.periods ? 'OT' : o.period + '.'} ${mmss(o.clock)}  ${o.team ? 'Your team' : 'Vantaa'} #${o.no}${o.how ? ', ' + o.how : ''}`, x + 32, y + 2, 29, 418, '#fff', 400); });
    if (list.length > most) fit(g, `The last ${most} of ${list.length} goals.`, 512, 826, 26, 924);
  }
  return { stats, stat, keeps, bests, game, sheet, team: setup, gear, keys, notes: feedback, spot: (x, y) => ({ x: (x - rink.X) / rink.kx, z: (y - rink.Y) / rink.kz }) };
}
