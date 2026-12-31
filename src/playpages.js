// The menu pages for big moments, the shot of the day, crease routes, the dressing room between two periods, the morning paper and All-Star weekend.
// board.js hands in the brushes; moments.js, daily.js, routes.js, talk.js, paper.js and allstar.js have what is on them.
import { LEVELS } from './play.js';
import { GOAL_Z, NET_W, RINK } from './logic.js';
import { MOMENTS } from './moments.js';
import { SKILLS } from './arcade.js';
import { TEN, LEVEL, dayIn, daysInRow, dateOf, rankOf, savesOf, shotsOf } from './daily.js';
import { RUNS, ROOM, LEAD, sumRoutes } from './routes.js';
import { CALLS, REST, areaOf } from './talk.js';
import { TEAMS, contestNow, endText, gameNow, invited, open, pointsOf, skillsPlace, starsOf, wonIt } from './allstar.js';
import { wrap } from './notes.js';
import { METAL } from './funpages.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91', PAPERY = '#efe9da', INK = '#1b1a17', FAINT = '#5d584c', SERIF = 'Georgia, "Noto Serif", serif';

export function buildPlayPages({ text, fit, button, back, figure }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  const lines = (g, s, x, y, size, w, color = SOFT, most = 3) => { g.font = `400 ${size}px system-ui, sans-serif`; const l = wrap(s, w, t => g.measureText(t).width).slice(0, most); l.forEach((t, i) => text(g, t, x, y + i * size * 1.25, size, color, 'left', 400)); return y + l.length * size * 1.25; };
  const medal = (g, x, y, r, m) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (!m) { g.lineWidth = 3; g.strokeStyle = '#3f6480'; return g.stroke(); } g.fillStyle = METAL[m - 1]; g.fill(); g.lineWidth = r * 0.16; g.strokeStyle = 'rgba(11,34,51,.45)'; g.beginPath(); g.arc(x, y, r * 0.74, 0, 7); g.stroke(); };
  const levels = (g, s, y) => LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, y, 146, 62, s.level === i); fit(g, l.name, 123 + i * 155.6, y + 32, 30, 130, '#fff', 600); });

  /* ---------- big moments ---------- */
  function moments(g, s) {
    text(g, 'Big moments', 50, 56, 54); const n = Object.values(s.arcade.moments).filter(m => m === 3).length; if (n) text(g, `${n} gold`, 974, 58, 30, YEL, 'right'); levels(g, s, 98);
    MOMENTS.forEach((k, i) => { const x = 50 + i % 2 * 468, y = 176 + Math.floor(i / 2) * 232, m = s.arcade.moments[k.id + ':' + s.level] ?? 0; button('moment:' + k.id, x, y, 456, 220); left(g, k.name, x + 22, y + 36, 36, 352, '#fff', 800); medal(g, x + 414, y + 38, 22, m); const Y = lines(g, k.about, x + 22, y + 76, 25, 412, SOFT, 2); k.aims.forEach((a, j) => { const at = y + 142 + j * 27; medal(g, x + 32, at, 9, j + 1); left(g, a, x + 52, at + 1, 23, 380, m > j ? GREEN : '#fff', m > j ? 600 : 400); }); return Y; });
    back(g, 'page:extras');
  }
  // How it ended, on the page of the extras (funpages.js).
  function momentEnd(g, f) {
    if (f.medal) medal(g, 150, 180, 70, f.medal); fit(g, f.big, f.medal ? 590 : 512, 158, 76, f.medal ? 720 : 924, f.won ? GREEN : '#fff', 800); fit(g, f.first ? f.was ? 'Better than ever before!' : 'Your first medal here!' : f.medal ? 'You have one like that already.' : 'No medal this time. Once more?', f.medal ? 590 : 512, 232, 36, 700, f.first ? YEL : SOFT, f.first ? 600 : 400);
    f.aims.forEach((a, m) => { const y = 290 + m * 62, on = f.medal > m; box(g, 50, y, 924, 54, on ? '#24506e' : DARK); medal(g, 86, y + 27, 18, on ? m + 1 : 0); left(g, a, 124, y + 29, 32, 600, on ? '#fff' : SOFT); }); text(g, `${f.saves} ${f.saves === 1 ? 'save' : 'saves'}`, 954, 319, 30, YEL, 'right');
  }

  /* ---------- the shot of the day ---------- */
  const DOT = ['#ff6b74', GREEN, YEL, '#8fa5b5'];
  function daily(g, s) {
    const e = dayIn(s.daily, s.today), done = e?.marks.length === TEN, row = daysInRow(s.daily, s.today), best = s.daily.length ? s.daily.reduce((a, b) => (b.points > a.points ? b : a)) : null; text(g, 'Shot of the day', 50, 58, 54); text(g, dateOf(s.today), 974, 60, 32, YEL, 'right');
    fit(g, `Ten shots, the same for everyone today, all at ${LEVELS[LEVEL].name} speed. One try.`, 512, 120, 31, 924); const list = shotsOf(s.today);
    box(g, 50, 156, 924, 250); if (e) { text(g, e.points, 80, 226, 104, YEL, 'left', 800); g.font = '800 104px system-ui, sans-serif'; const w = g.measureText(String(e.points)).width; left(g, done ? rankOf(e) : `${TEN - e.marks.length} shots to go`, 106 + w, 206, 42, 820 - w); left(g, `${savesOf(e)} of ${e.marks.length} saved`, 106 + w, 254, 30, 820 - w, SOFT, 400); } else { fit(g, 'You have not played today', 512, 206, 46, 880, '#fff', 600); fit(g, 'A save is 100 points and the speed of the shot. A catch gives 50 more.', 512, 256, 29, 880); }
    for (let i = 0; i < TEN; i++) { const x = 113 + i * 89, m = e?.marks[i]; g.beginPath(); g.arc(x, 334, 27, 0, 7); if (m == null) { g.lineWidth = 4; g.strokeStyle = '#3f6480'; g.stroke(); text(g, i + 1, x, 336, 26, '#6d8aa0', 'center'); } else { g.fillStyle = DOT[m]; g.fill(); text(g, ['✕', '✓', '★', '|'][m], x, 337, 30, NAVY, 'center', 800); } fit(g, m == null ? '?' : list[i].name, x, 382, 20, 84, m == null ? '#6d8aa0' : SOFT); }
    text(g, 'Your last days', 50, 446, 28, SOFT, 'left', 400); text(g, row > 1 ? `${row} days in a row` : '', 974, 446, 28, YEL, 'right'); const last = s.daily.filter(o => o.day !== s.today).slice(-5).reverse(); if (!last.length) fit(g, 'Come back tomorrow: every day has ten new ones.', 512, 560, 34, 924, '#fff', 600);
    last.forEach((o, i) => { const y = 470 + i * 56; box(g, 50, y, 924, 50); left(g, dateOf(o.day), 72, y + 27, 28, 220); o.marks.forEach((m, k) => { g.fillStyle = DOT[m]; g.beginPath(); g.arc(330 + k * 38, y + 25, 13, 0, 7); g.fill(); }); text(g, o.points, 954, y + 27, 32, o === best ? YEL : '#fff', 'right', 800); });
    fit(g, done ? 'Ask a friend: today they get the very same ten shots.' : best ? `Your best day so far: ${best.points} points` : 'Your friends get the same ten: compare your points.', 512, 786, 29, 924, done ? YEL : SOFT);
    if (done) return back(g, 'page:extras'); button('spree:daily', 50, 850, 600, 126, false, RED); fit(g, e ? `Go on with shot ${e.marks.length + 1}` : 'Start', 350, 914, 50, 560, '#fff', 600); button('page:extras', 674, 850, 300, 126); text(g, 'Back', 824, 914, 48, '#fff', 'center');
  }

  /* ---------- crease routes ---------- */
  // Your crease from above, you look up the page. marks: [[x, z], how it went].
  function crease(g, x, y, w, h, marks) {
    box(g, x, y, w, h, '#e8f1f6'); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 14); g.clip(); const k = h / 2.5, X = v => x + w / 2 + v * k, Y = z => y + h - 34 - (GOAL_Z - z) * k; g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.moveTo(x, Y(GOAL_Z)); g.lineTo(x + w, Y(GOAL_Z)); g.stroke(); g.fillStyle = 'rgba(29,140,255,.22)'; g.beginPath(); g.arc(X(0), Y(GOAL_Z), 1.8 * k, Math.PI, 0); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(X(-NET_W / 2), Y(GOAL_Z)); g.lineTo(X(NET_W / 2), Y(GOAL_Z)); g.stroke();
    marks.forEach(([p, c, n], i) => { if (i && marks[i - 1][3]) { g.strokeStyle = 'rgba(11,34,51,.5)'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(X(marks[i - 1][0].x), Y(marks[i - 1][0].z)); g.lineTo(X(p.x), Y(p.z)); g.stroke(); g.setLineDash([]); } g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(X(p.x), Y(p.z), 0.2 * k, 0, 7); g.stroke(); if (n) text(g, n, X(p.x), Y(p.z) + 1, 30, NAVY, 'center', 800); }); g.restore();
  }
  function routes(g, s) {
    const l = s.lastRoutes, o = l?.length ? sumRoutes(l) : null, all = s.routes, vr = s.vr; text(g, 'Crease routes', 50, 56, 54); levels(g, s, 98);
    crease(g, 50, 180, 440, 330, [[{ x: -0.72, z: 0.45 }, '#1d5fb8', '1', true], [{ x: 0.1, z: -0.3 }, '#1d5fb8', '2', true], [{ x: 0.55, z: 0.05 }, '#2f9e62', '3']]);
    if (o) { text(g, `${o.inTime} of ${o.shots}`, 520, 236, 92, YEL, 'left', 800); left(g, 'in place before the shot', 520, 302, 32, 454); left(g, o.mean == null ? 'Never in time this round' : `On the last mark after ${(o.mean / 1000).toFixed(1)} s on average`, 520, 356, 28, 454, SOFT, 400); left(g, `${o.saves} of ${o.shots} saved`, 520, 398, 28, 454, SOFT, 400); left(g, o.late ? `Goals while still on your way: ${o.late}` : 'No goal while you were on your way', 520, 440, 28, 454, o.late ? PINK : GREEN); }
    else lines(g, 'Marks light up on the ice. Go to each one and stand still on it. The last one is on the line of a shot, and the shot comes at once. Be there first.', 520, 214, 31, 454, '#fff', 8);
    box(g, 50, 530, 924, 86, s.small2 ? '#5b2430' : DARK); fit(g, !vr ? 'For the headset only: a screen cannot see where you stand.' : s.floor ? s.small2 ? `Your play area is ${s.floor}: the marks move closer together.` : `Your play area is ${s.floor}. That is enough for the full size.` : 'Make some room: two big steps each way.', 512, 556, 29, 890, '#fff', 600); fit(g, `${RUNS} moves. In ${LEVELS[s.level].name} you have ${LEAD[s.level]} seconds for the last mark. Best with ${ROOM} by ${ROOM} meters.`, 512, 594, 26, 890);
    const list = all.slice(-12); text(g, list.length ? 'Your last rounds: in time, of ten' : '', 50, 650, 26, SOFT, 'left', 400); list.forEach((r, i) => { const h = Math.max(4, 120 * r[1] / r[2]); g.fillStyle = i === list.length - 1 ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 794 - h, 66, h); text(g, r[1], 83 + i * 77, 814, 24, '#fff', 'center', 400); }); if (!list.length) fit(g, 'Good feet make easy saves.', 512, 730, 36, 924, '#fff', 600);
    button('spree:routes', 50, 850, 450, 126, false, vr ? RED : '#3a4a55'); text(g, o ? 'Again' : 'Start', 275, 914, 48, vr ? '#fff' : '#8fa5b5', 'center'); button('page:training', 524, 850, 450, 126); text(g, 'Back', 749, 914, 48, '#fff', 'center');
  }

  /* ---------- between two periods ---------- */
  function locker(g, s) {
    const L = s.locker, k = 16.6, x = 50, y = 176, w = 420, h = 470, X = v => x + w / 2 + v * k, Y = z => y + h - 60 - (GOAL_Z - z) * k; text(g, L.title, 50, 56, 50); text(g, L.score, 974, 58, 44, YEL, 'right', 800); fit(g, L.came || `Shots ${L.shots[1]}–${L.shots[0]} so far`, 512, 122, 31, 924, L.came ? GREEN : SOFT, L.came ? 600 : 400);
    // where they came from: you are at the bottom and look up
    box(g, x, y, w, h, '#e8f1f6'); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 14); g.clip(); g.fillStyle = 'rgba(255,212,71,.35)'; if (L.hot) { g.beginPath(); if (L.hot === 'slot') g.rect(X(-3.4), Y(GOAL_Z - 9.5), 6.8 * k, 9.5 * k); else if (L.hot === 'far') g.rect(x, y, w, Y(GOAL_Z - 11.5) - y); else g.rect(L.hot === 'left' ? x : X(3.4), Y(GOAL_Z - 11.5), X(-3.4) - x, 11.5 * k); g.fill(); }
    g.strokeStyle = '#1d5fb8'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, Y(-17)); g.lineTo(x + w, Y(-17)); g.stroke(); g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.moveTo(x, Y(GOAL_Z)); g.lineTo(x + w, Y(GOAL_Z)); g.stroke(); for (const q of [-1, 1]) { g.beginPath(); g.arc(X(q * 6.7), Y(-5.2), 4.5 * k, 0, 7); g.stroke(); } g.fillStyle = 'rgba(29,140,255,.25)'; g.beginPath(); g.arc(X(0), Y(GOAL_Z), 1.8 * k, Math.PI, 0); g.fill(); g.fillStyle = RED; g.fillRect(X(-NET_W / 2), Y(GOAL_Z), NET_W * k, 12);
    for (const e of L.list) { const px = X(Math.max(-RINK.x + 1, Math.min(RINK.x - 1, e.fx))), py = Math.max(y + 16, Y(e.fz)); g.lineWidth = 5; if (e.saved) { g.fillStyle = '#2f9e62'; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); } else { g.strokeStyle = RED; g.beginPath(); g.moveTo(px - 11, py - 11); g.lineTo(px + 11, py + 11); g.moveTo(px + 11, py - 11); g.lineTo(px - 11, py + 11); g.stroke(); } } g.restore(); text(g, '● save', x + 12, y + h - 18, 22, '#24734a'); text(g, '✕ goal', x + w - 12, y + h - 18, 22, RED, 'right');
    box(g, x, 660, w, 172); left(g, 'Coach', x + 22, 692, 28, 380, YEL); lines(g, `“${L.why}”`, x + 22, 732, 29, 380, '#fff', 3);
    CALLS.forEach((c, i) => { const Y2 = 176 + i * 132, on = L.pick === c.id; button('call:' + c.id, 488, Y2, 486, 122, on, on ? BLUE : undefined); left(g, c.name, 510, Y2 + 32, 35, c.id === L.id ? 280 : 440, '#fff', 800); if (c.id === L.id) { g.fillStyle = YEL; g.beginPath(); g.roundRect(800, Y2 + 14, 158, 34, 17); g.fill(); text(g, 'Coach’s pick', 879, Y2 + 32, 22, NAVY, 'center'); } left(g, c.good, 510, Y2 + 69, 25, 442, on ? '#fff' : GREEN, 400); left(g, c.bad, 510, Y2 + 99, 25, 442, on ? '#cfe0f5' : PINK, 400); });
    button('call:go', 50, 850, 924, 126, false, RED); fit(g, L.pick ? 'Out on the ice' : 'Change nothing, back on the ice', 512, s.vr ? 898 : 906, 48, 800, '#fff', 600); text(g, `${s.vr ? 'B or Y. ' : ''}${Math.max(0, Math.ceil(L.left))} s`, 512, 950, 28, '#ffd0d3', 'center', 400);
  }

  /* ---------- the morning paper ---------- */
  function paper(g, s) {
    const P = s.result.match.paper, ink = (t, x, y, size, w, { a = 'left', b = 400, c = INK, i = '' } = {}) => { const f = z => { g.font = `${i} ${b} ${z}px ${SERIF}`; }; f(size); const k = Math.min(1, w / g.measureText(t).width); f(size * k); g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(t, x, y); };
    const para = (t, x, y, size, w, most = 9) => { g.font = `400 ${size}px ${SERIF}`; const l = wrap(t, w, q => g.measureText(q).width).slice(0, most); l.forEach((q, n) => ink(q, x, y + n * size * 1.24, size, w)); return y + l.length * size * 1.24; }, rule = (y, h = 2) => { g.fillStyle = INK; g.fillRect(50, y, 924, h); };
    g.fillStyle = PAPERY; g.fillRect(22, 20, 980, 816); ink(P.name, 512, 66, 62, 860, { a: 'center', b: 700 }); rule(102, 4); rule(109, 1); ink(`No. ${P.no}`, 50, 128, 22, 200); ink('All the hockey that fits', 512, 128, 22, 400, { a: 'center', i: 'italic' }); ink('Price: one save', 974, 128, 22, 260, { a: 'right' }); rule(146, 1);
    ink(P.head, 512, 200, 74, 924, { a: 'center', b: 700 }); ink(P.score, 512, 254, 30, 924, { a: 'center', i: 'italic', c: FAINT });
    const w = 520, h = 292; g.fillStyle = '#cfc8b6'; g.fillRect(50, 282, w, h); if (P.picture) g.drawImage(P.picture, 50, 282, w, h); else { figure(g, 200, 300, 250, s.result.match.clubs[P.won ? 1 : 0], P.won ? 'YOU' : '9'); } g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(50, 282, w, h); ink(P.caption, 50, 594, 22, w, { i: 'italic', c: FAINT });
    para(P.body.join(' '), 592, 298, 27, 382, 9); rule(620, 1); const others = P.others.slice(0, 4); ink(others.length ? 'Also played' : 'The standing', 50, 648, 27, 420, { b: 700 }); others.forEach((m, i) => ink(`${m.a[0]}${m.a.slice(1).toLowerCase()} – ${m.b[0]}${m.b.slice(1).toLowerCase()}  ${m.score[0]}–${m.score[1]}${m.how ? (m.how === 'overtime' ? ' OT' : ' SO') : ''}`, 50, 684 + i * 32, 25, 430)); if (!others.length) ink('Playoffs: nobody else matters today.', 50, 684, 25, 430);
    g.fillStyle = INK; g.fillRect(511, 636, 1, 172); ink(`${P.us}: ${P.table}`, 534, 648, 27, 440, { b: 700 }); ink(P.next, 534, 684, 25, 440); g.strokeStyle = FAINT; g.lineWidth = 1.5; g.strokeRect(534, 712, 440, 96); g.font = `italic 400 22px ${SERIF}`; wrap(P.small, 414, q => g.measureText(q).width).slice(0, 3).forEach((q, n) => ink(q, 548, 734 + n * 27, 22, 414, { i: 'italic' }));
    button('page:stars', 50, 850, 450, 126, false, RED); text(g, 'Stars and numbers', 275, 914, 42, '#fff', 'center'); button('again', 524, 850, 450, 126); fit(g, s.result.match.career ? 'On with your career' : 'On with the season', 749, s.vr ? 898 : 914, 42, 410, '#fff', 600); if (s.vr) text(g, 'B or Y', 749, 948, 28, SOFT, 'center', 400);
  }

  /* ---------- All-Star weekend ---------- */
  function allstar(g, s) {
    const S = s.season, T = S?.star; text(g, 'All-Star weekend', 50, 58, 54); if (S) text(g, LEVELS[S.setup.level].name, 974, 60, 30, YEL, 'right'); if (!S || !T && !invited(S)) { fit(g, 'Not this time.', 512, 400, 48, 924, '#fff', 600); return back(g, 'page:season'); }
    if (!T) {
      fit(g, 'You are invited!', 512, 160, 84, 924, YEL, 800); TEAMS.forEach((t, i) => figure(g, 130 + i * 200, 220, 170, t, ['YOU', '9', '17', '71'][i])); ['The best of the league meet for one weekend, and you are one of them.', 'Saturday: three contests against three other goalies.', 'Sunday: three on three, five minutes, against the best scorers there are.', 'Nothing of it counts for the season. Win on Sunday and a new mask is yours.'].forEach((t, i) => fit(g, t, 512, 452 + i * 50, 33, 924, i ? SOFT : '#fff', i ? 400 : 600));
      button('star:go', 50, 700, 924, 140, false, RED); text(g, 'I will be there', 512, 772, 56, '#fff', 'center'); button('star:no', 50, 860, 456, 116, false, s.sure ? RED : undefined); fit(g, s.sure ? 'Sure? They ask only once' : 'I need the rest', 278, 920, 38, 420, '#fff', 600); button('page:season', 518, 860, 456, 116); text(g, 'Decide later', 746, 920, 38, '#fff', 'center'); return;
    }
    const id = contestNow(S), names = ['You', ...T.rivals.map(i => S.clubs[i].name)], pts = pointsOf(T), order = [0, 1, 2, 3].sort((a, b) => pts[b] - pts[a] || a - b), G = gameNow(S);
    // Saturday: a row for each goalie
    text(g, 'Saturday: the contests', 50, 118, 30, SOFT, 'left', 400); SKILLS.forEach((k, i) => { fit(g, k.name, 470 + i * 178, 118, 24, 170, T.results.length === i && id ? YEL : SOFT, 600); }); text(g, 'Points', 974, 118, 24, SOFT, 'right');
    order.forEach((who, r) => { const y = 140 + r * 60; box(g, 50, y, 924, 54, who ? DARK : '#24506e'); text(g, r + 1, 92, y + 29, 28, SOFT, 'right'); left(g, who ? `Goalie, ${names[who]}` : 'You', 112, y + 29, 30, 260, who ? '#fff' : YEL); T.results.forEach((l, i) => text(g, l[who], 470 + i * 178, y + 29, 32, l.every(v => v <= l[who]) ? GREEN : '#fff', 'center')); text(g, pts[who], 954, y + 29, 34, '#fff', 'right', 800); });
    fit(g, id ? `${3 - T.results.length === 3 ? 'Three contests' : 3 - T.results.length === 2 ? 'Two more' : 'One more'}: 3 points for the best, then 2 and 1.` : skillsPlace(T) === 1 ? 'You won the contests!' : `You came ${['', 'first', 'second', 'third', 'last'][skillsPlace(T)]} in the contests.`, 512, 408, 30, 924, !id && skillsPlace(T) === 1 ? YEL : SOFT);
    text(g, 'Sunday: three on three', 50, 462, 30, SOFT, 'left', 400); const rounds = [['Semifinal', T.games[0], T.teams[0]], ['Final', T.games[1], G && T.stage === 'final' ? G.them : T.games[1]?.them]];
    rounds.forEach(([name, m, them], i) => { const x = 50 + i * 468; box(g, x, 486, 456, 170, m ? DARK : '#10293a'); text(g, name, x + 20, 512, 27, SOFT, 'left', 400); figure(g, x + 20, 528, 116, TEAMS[0], 'YOU'); if (them) figure(g, x + 344, 528, 116, TEAMS[them], '9'); fit(g, m ? `${m.score[1]}–${m.score[0]}` : 'vs', x + 228, 580, m ? 60 : 40, 180, m ? m.score[1] > m.score[0] ? GREEN : PINK : SOFT, 800); fit(g, m?.how || (them ? TEAMS[them].name : '?'), x + 228, 630, 24, 190); });
    if (G) { const best = starsOf(S, G.them); fit(g, best.length ? `Watch out: ${best.slice(0, 3).map(o => `#${o.no} of ${o.club} (${o.points} points)`).join(', ')}` : '', 512, 690, 27, 924, YEL, 600); }
    if (!open(S)) { fit(g, endText(T), 512, 730, 54, 924, wonIt(T) ? YEL : '#fff', 800); if (wonIt(T)) fit(g, 'The trophy stands on your shelf, and the mask “All-Star” is yours.', 512, 790, 30, 924); return back(g, 'page:season'); }
    button(id ? 'star:contest' : 'star:play', 50, 724, 924, 132, false, RED); fit(g, id ? SKILLS.find(k => k.id === id).name : `Play the ${T.stage === 'semi' ? 'semifinal' : 'final'}`, 512, 774, 50, 880, '#fff', 600); fit(g, id ? SKILLS.find(k => k.id === id).note : 'Five minutes, three men each, lots of ice', 512, 824, 28, 880, '#ffd0d3'); back(g, 'page:season');
  }
  return { moments, momentEnd, daily, routes, locker, paper, allstar, areaOf, REST };
}
