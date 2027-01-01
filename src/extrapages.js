// The menu pages for training and comfort: sound, quick training and what came of it, the coach after a game, progress over the weeks, the reaction trainer,
// and the backup. board.js hands in the brushes, main.js what is on them.
import { reach, wordsOf } from './vault.js';
import { DRILLS, PLACES } from './logic.js';
import { VOLUMES, STEP } from './volume.js';
import { MINUTES, sessionFor } from './session.js';
import { dayText, SOME, change } from './progress.js';
import { LIGHTS, SPOTS, sumOf } from './react.js';
import { PREPS, PREP_MINUTES, prepFor } from './prep.js';
import { READ, CLIMB, sumRead, everRead, levelText, weekly } from './reader.js';
import { LEVELS } from './play.js';
import { wrap } from './notes.js';
import { FRESH } from './fresh.js';
import { SHOTS as EYE_SHOTS, gradeOf } from './gaze.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91';
const BAR = { x: 390, w: 440, y: i => 262 + i * 142 }; // the sliders for the sound
export const volumeAt = x => Math.max(0, Math.min(100, Math.round((x - BAR.x) / BAR.w * 100 / STEP) * STEP));
const days = n => `${n} ${n === 1 ? 'day' : 'days'}`, clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export function buildExtraPages({ text, fit, button, area, row, back, hovered }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  const lines = (g, s, x, y, size, w, color = '#fff', weight = 400, most = 4) => { g.font = `${weight} ${size}px system-ui, sans-serif`; const l = wrap(s, w, t => g.measureText(t).width).slice(0, most); l.forEach((t, i) => text(g, t, x, y + i * size * 1.28, size, color, 'left', weight)); return y + l.length * size * 1.28; };

  // Once after an update (fresh.js).
  function fresh(g) {
    fit(g, `New in ${FRESH.v.replace(/\.0$/, '')}`, 512, 72, 60, 900, '#fff', 800); FRESH.news.forEach(([t, about], i) => { const y = 130 + i * 142; box(g, 50, y, 924, 130); g.fillStyle = YEL; g.beginPath(); g.roundRect(50, y, 12, 130, 6); g.fill(); left(g, t, 90, y + 44, 42, 850, '#fff', 800); left(g, about, 90, y + 92, 30, 860, SOFT, 400); }); button('page:main', 50, 860, 924, 126, false, RED); fit(g, 'Let me play', 512, 925, 52, 800, '#fff', 700);
  }
  /* ---------- sound ---------- */
  function sound(g, s) {
    text(g, 'Sound', 50, 72, 56); row(g, 'Sounds', 112, [['sounds:real', 'Real hockey', s.sounds !== 'few'], ['sounds:few', 'Only shots and saves', s.sounds === 'few']]);
    VOLUMES.forEach(([id, name, about], i) => {
      const y = BAR.y(i), v = s.vol[id], dumb = id === 'voice' && !s.talks, off = dumb || s.sounds === 'few' && id !== 'play', at = BAR.x + BAR.w * v / 100, on = hovered() === 'slide:' + id; if (!dumb) area('slide:' + id, BAR.x - 40, y - 44, BAR.w + 80, 88);
      left(g, name, 50, y, 38, 300, off ? '#7d93a3' : '#fff'); g.fillStyle = DARK; g.beginPath(); g.roundRect(BAR.x - 10, y - 10, BAR.w + 20, 20, 10); g.fill(); g.fillStyle = off ? '#3a5870' : BLUE; g.beginPath(); g.roundRect(BAR.x - 10, y - 10, at - BAR.x + 20, 20, 10); g.fill();
      g.fillStyle = off ? '#7d93a3' : '#fff'; g.beginPath(); g.arc(at, y, 27, 0, 7); g.fill(); if (on) { g.lineWidth = 7; g.strokeStyle = YEL; g.stroke(); } text(g, dumb ? '–' : v ? v + '%' : 'off', 974, y, 40, off ? '#7d93a3' : '#fff', 'right'); left(g, dumb ? 'The recordings could not be loaded. Open this page again to try once more.' : id === 'voice' && s.mic ? `In this hall: ${s.mic.name}, ${s.mic.about}.` : about, 50, y + 58, 27, 924, dumb ? YEL : SOFT, 400);
    });
    fit(g, s.sounds === 'few' ? 'Only shots and saves: the crowd, the music and the commentator are silent.' : 'Drag a slider. When you let go, you hear how loud it is.', 512, 838, 28, 924); back(g, 'page:settings');
  }

  /* ---------- quick training ---------- */
  function training(g, s) {
    text(g, 'Quick training', 50, 56, 54); const k = s.streak; if (k.days) text(g, `${days(k.days)} in a row`, 974, 58, 30, YEL, 'right');
    MINUTES.forEach((m, i) => {
      const y = 92 + i * 148, parts = sessionFor(m, { weak: s.you.weak, day: s.today }); button('train:' + m, 50, y, 924, 138, false, i ? DARK : '#1c4562'); box(g, 66, y + 10, 190, 118, RED); text(g, m, 161, y + 58, 74, '#fff', 'center', 800); text(g, 'minutes', 161, y + 107, 28, '#fff', 'center');
      const step = parts.length > 3 ? 31 : 39; parts.forEach((p, n) => { const Y = y + (parts.length > 3 ? 24 : 31) + n * step; text(g, clock(p.seconds), 350, Y, 28, YEL, 'right'); left(g, p.title, 370, Y, 30, 586, '#fff', 600); });
    });
    fit(g, s.you.weak.length ? 'Press one and it starts. The middle part goes where you save least.' : `Press one and it starts. After ${Math.max(1, 20 - s.you.shots)} more shots it also knows your weak spot.`, 512, 550, 26, 924);
    const last = s.reacts.at(-1), rd = s.reads.at(-1), cl = s.climbs.at(-1), rt = s.routes.at(-1), ls = s.lessons.at(-1), jg = s.juggles.at(-1); const ey = s.gazes.at(-1), ot = s.outs.at(-1); [['page:plan', 'Four weeks', 'Three trainings a week,', 'a test before and after.', s.course ? s.course.say : 'New to you'], ['page:eyes', 'Eyes on the puck', 'Does your head follow', 'it into your glove?', ey ? `Last: ${ey[1]} of 100` : 'New to you'], ['page:lesson', 'Goalie coach', 'He stands beside you', 'and corrects each shot.', ls ? `Last: ${ls[3]} of ${ls[1]} good` : 'New to you'], ['page:juggle', 'Two-puck juggle', 'One shot, and at once', 'one from the other side.', jg ? `Last: ${jg[1]} points` : 'New to you'], ['page:routes', 'Crease routes', 'Move, stand still,', 'be there in time.', rt ? `Last: ${rt[1]} of ${rt[2]}` : 'New to you'], ['react', 'Reaction lights', `Touch ${LIGHTS} lights,`, 'as fast as you can.', last ? `Best: ${Math.min(...s.reacts.map(r => r[1]))} ms` : 'New to you'], ['page:read', 'Read the shot', 'The picture freezes:', 'where will it go?', rd ? `Last: ${rd[1]} of ${rd[2]}` : 'New to you'], ['page:climb', 'My level', 'Shots as hard as you', 'can take. One number.', cl ? `Your level: ${cl[1]}` : 'New to you'], ['page:outlet', 'Start the attack', 'Behind your own net: stop it,', 'pass to the free man.', ot ? `Last: ${ot[1]} points` : 'New to you']].forEach(([id, t, a, b, r], i) => { const w = 928 / 3, x = 50 + i % 3 * w, y = 572 + Math.floor(i / 3) * 102, W = w - 8; button(id, x, y, W, 96, false, i ? '#24506e' : BLUE); left(g, t, x + 14, y + 22, 28, 158, '#fff', 800); g.font = '600 22px system-ui, sans-serif'; text(g, r, x + W - 12, y + 22, Math.min(22, 22 * 118 / g.measureText(r).width), YEL, 'right'); left(g, a, x + 14, y + 52, 23, W - 26, SOFT, 400); left(g, b, x + 14, y + 77, 23, W - 26, SOFT, 400); }); back(g);
  }
  // Eyes on the puck (gaze.js).
  function eyes(g, s) {
    const o = s.lastEyes, all = s.gazes, vr = s.vr; text(g, 'Eyes on the puck', 50, 56, 54); LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, 98, 146, 66, s.level === i); fit(g, l.name, 123 + i * 155.6, 132, 30, 130, '#fff', 600); });
    if (o?.mean != null) { box(g, 50, 184, 300, 300); text(g, o.mean, 200, 312, 150, YEL, 'center', 800); text(g, 'of 100', 200, 424, 34, SOFT, 'center', 400); left(g, gradeOf(o.mean), 380, 218, 46, 594, '#fff', 800); [[`The last bit, close to you: ${o.late ?? '–'} of 100`, o.late != null && o.late < o.mean - 8 ? PINK : SOFT], [`${o.good} of ${o.shots} followed well, ${o.saves} saved`, SOFT], [o.savedGood != null && o.savedBad != null ? `Followed: ${o.savedGood}% saved. Not followed: ${o.savedBad}%` : 'All shots of one kind: nothing to compare', '#fff']].forEach(([t, c], i) => left(g, t, 380, 290 + i * 48, 31, 594, c, 400)); left(g, o.late != null && o.late < o.mean - 8 ? 'You see it leave the blade, then you look up. Nod with it.' : 'Keep your nose on the puck until it is in the glove.', 380, 452, 29, 594, GREEN); }
    else { box(g, 50, 184, 924, 300); ['The best goalies turn their head with the puck,', 'all the way into the glove or the pad.', `${EYE_SHOTS} shots. Only your eyes count, not the saves.`, 'The headset sees where your head points, not your eyes:', 'so follow it with your nose.'].forEach((t, i) => fit(g, t, 512, 232 + i * 50, 35, 860, i === 2 ? YEL : '#fff', i === 2 ? 700 : 400)); }
    fit(g, vr ? 'It is also measured in every round and game: see Position in the results.' : 'For the headset only: a screen cannot see where you look.', 512, 524, 28, 924, vr ? SOFT : YEL, 600);
    const list = all.slice(-12); if (!list.length) fit(g, 'Your rounds will stand here.', 512, 690, 34, 924); list.forEach((r, i) => { const h = Math.max(4, 210 * r[1] / 100); g.fillStyle = i === list.length - 1 ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 790 - h, 66, h); text(g, r[1], 83 + i * 77, 814, 25, '#fff', 'center', 400); });
    button('spree:eyes', 50, 850, 450, 126, false, vr ? RED : '#3a4a55'); text(g, o ? 'Again' : 'Start', 275, 914, 48, vr ? '#fff' : '#8fa5b5', 'center'); button('page:training', 524, 850, 450, 126); text(g, 'Back', 749, 914, 48, '#fff', 'center');
  }
  // The warm-up before a game: how long, which one, and what is in it.
  function prep(g, s) {
    const { minutes, kind } = s.prep, w = 298; text(g, 'Warm-up before a game', 50, 56, 54); row(g, 'How long', 104, PREP_MINUTES.map(m => ['prepmin:' + m, m ? m + ' min' : 'None', m === minutes]), 84);
    PREPS.forEach((p, i) => {
      const x = 50 + i * (w + 15), on = !!minutes && p.id === kind, parts = prepFor({ minutes: minutes || 10, kind: p.id }), step = 88; button('prep:' + p.id, x, 212, w, 566, on, DARK); left(g, p.name, x + 20, 252, 40, w - 40, '#fff', 800); left(g, p.note, x + 20, 296, 25, w - 40, SOFT, 400);
      parts.forEach((q, n) => { const y = 326 + n * 74; g.fillStyle = on ? 'rgba(0,0,0,.22)' : '#102c3f'; g.beginPath(); g.roundRect(x + 14, y, w - 28, 66, 10); g.fill(); left(g, q.title, x + 28, y + 34, 27, w - (minutes ? 124 : 56)); if (minutes) text(g, clock(q.seconds), x + w - 28, y + 35, 25, YEL, 'right'); });
    });
    fit(g, minutes ? 'Your own team shoots at you. Nothing counts, and then the game begins.' : 'None: the game begins at once. Press a warm-up, or a time.', 512, 818, 29, 924, YEL, 600); back(g, 'page:' + (s.from === 'scout' ? 'scout' : 'game'), s.from === 'scout' ? 'Back to the report' : 'Back to the game');
  }
  // After it: how each part went, as a tab of the results.
  function session(g, s) {
    const l = s.result.session, h = Math.min(120, 480 / l.length); l.forEach((p, i) => { const y = 292 + i * h; box(g, 50, y, 924, h - 12); left(g, `${i + 1}. ${p.title}`, 76, y + h * 0.3, 34, 680); left(g, !p.shots ? 'Not played' : p.there && p.there.percent != null ? `There: ${p.there.percent}% of ${p.there.shots}${p.there.was == null ? '' : `, before this training ${p.there.was}%`}` : `${p.saves} saves of ${p.shots} shots`, 76, y + h * 0.68, 27, 680, p.there?.was != null && p.there.percent > p.there.was ? GREEN : SOFT, 400); text(g, p.percent == null ? '–' : p.percent + '%', 948, y + h * 0.46, 52, YEL, 'right', 700); });
    const k = s.streak; fit(g, k.days > 1 ? `${days(k.days)} in a row. Your longest: ${days(k.best)}.` : 'Come back tomorrow for two days in a row.', 512, 812, 32, 924, YEL, 600);
  }

  /* ---------- the coach after a game ---------- */
  function coach(g, s) {
    const R = s.result.report; if (!R) return fit(g, 'Too few shots to say anything. The coach needs four.', 512, 540, 34, 924);
    box(g, 50, 292, 924, 170, '#174a35'); text(g, 'This went well', 80, 326, 27, '#bfe9d0', 'left', 400); left(g, R.good.title, 80, 376, 46, 864, '#fff', 800); left(g, R.good.text, 80, 428, 30, 864, '#fff', 400);
    box(g, 50, 476, 924, 354); text(g, 'Work on this', 80, 510, 27, SOFT, 'left', 400); left(g, R.fix.title, 80, 560, 46, 864, YEL, 800); lines(g, R.fix.text, 80, 612, 30, 864, '#fff', 400, 2);
    button('drillnow:' + R.fix.drill, 80, 696, 864, 106, false, BLUE); fit(g, `Train it: ${R.fix.name}, 20 shots`, 512, 751, 44, 820, '#fff', 600);
  }

  /* ---------- progress over the weeks ---------- */
  function progress(g, s) {
    const place = s.place ?? 'all', weeks = s.weeks(place === 'all' ? null : place), all = place === 'all' ? weeks : s.weeks(null), R = s.records, K = s.streak; text(g, 'Week by week', 50, 56, 54); const c = change(weeks); if (c) text(g, `${c.was}% before, ${c.now}% lately`, 974, 58, 30, c.now > c.was ? GREEN : SOFT, 'right');
    const list = [['all', 'All'], ...PLACES.filter(p => p[0] !== 'OFF')], short = { TC: 'Bardown', HG: 'High glove', HB: 'High block.', FG: 'Far glove', FB: 'Far block.', LG: 'Low glove', LB: 'Low block.', '5H': '5-hole' }, w = 924 / 5; list.forEach(([id, n], i) => { const k = i < 1 ? 0 : i, col = k % 5, r = Math.floor(k / 5); const W = r ? 924 / 4 : w; button('place:' + id, 50 + (r ? k - 5 : col) * W, 98 + r * 66, W - 8, 58, place === id); fit(g, short[id] ?? n, 50 + (r ? k - 5 : col) * W + (W - 8) / 2, 128 + r * 66, 30, W - 26, '#fff', 600); });
    const x = 128, y = 258, W = 830, H = 330, X = i => x + W * i / (weeks.length - 1), Y = p => y + H * (1 - p / 100); g.lineWidth = 2; g.strokeStyle = '#2b506a'; for (const p of [0, 25, 50, 75, 100]) { g.beginPath(); g.moveTo(x - 14, Y(p)); g.lineTo(x + W + 14, Y(p)); g.stroke(); text(g, p + '%', x - 24, Y(p), 23, SOFT, 'right', 400); }
    const draw = (l, color, dots) => { const pts = l.map((o, i) => [i, o]).filter(([, o]) => o.shots); g.strokeStyle = color; g.lineWidth = dots ? 6 : 4; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([i, o]) => g.lineTo(X(i), Y(o.percent))); g.stroke(); if (dots) pts.forEach(([i, o]) => { const sure = o.shots >= SOME; g.beginPath(); g.arc(X(i), Y(o.percent), 11, 0, 7); g.fillStyle = sure ? '#fff' : NAVY; g.fill(); g.lineWidth = 4; g.strokeStyle = color; g.stroke(); text(g, o.percent, X(i), Y(o.percent) + (o.percent > 88 ? 32 : -30), 25, '#fff', 'center'); }); return pts.length; };
    if (place !== 'all') draw(all, '#48687e', false); const n = draw(weeks, GREEN, true); weeks.forEach((o, i) => { if (i % 2 || weeks.length < 9) text(g, i === weeks.length - 1 ? 'now' : dayText(o.start), X(i), y + H + 26, 22, SOFT, 'center', 400); });
    if (!n) fit(g, 'No shots here in these weeks. Play a round and the first dot appears.', 543, y + H / 2 - 30, 28, 780, '#fff', 600); fit(g, place === 'all' ? `Each dot is a week. Hollow: fewer than ${SOME} shots.` : `Green: this place. Grey: all shots. Hollow: fewer than ${SOME} shots.`, 512, 644, 25, 924);
    const tile = (i, title, big, small) => { const X = 50 + i * 234; box(g, X, 672, 222, 186); fit(g, title, X + 111, 700, 25, 200); fit(g, big, X + 111, 766, 62, 200, YEL, 800); fit(g, small, X + 111, 828, 25, 204, '#fff'); };
    tile(0, 'Days in a row', K.days, K.today ? `longest: ${K.best}` : K.days ? 'play today to go on' : K.best ? `longest: ${K.best}` : 'play and it begins'); tile(1, 'Best round', R.best ? R.best.percent + '%' : '–', R.best ? `${R.best.shots} shots, ${R.best.drill === 'match' ? 'a game' : DRILLS.find(d => d.id === R.best.drill)?.name ?? ''}` : 'ten shots or more');
    tile(2, 'Most saves in a day', R.saves?.n ?? '–', R.saves ? dayText(R.saves.day) : ''); tile(3, 'Best week', R.week ? R.week.percent + '%' : '–', R.week ? `from ${dayText(R.week.start)}` : 'thirty shots or more'); back(g, 'page:stats', 'Back to stats');
  }

  /* ---------- the reaction trainer ---------- */
  function reaction(g, s) {
    const l = s.lights, o = l && sumOf(l.list), was = s.reacts.slice(0, -1).filter(r => !l || r[7] === (l.vr ? 1 : 0)), top = was.length ? Math.min(...was.map(r => r[1])) : null; text(g, 'Reaction lights', 50, 56, 54); if (!l) { fit(g, 'Press start, then touch each light with the catcher or the blocker.', 512, 440, 34, 924); }
    else if (o.mean == null) fit(g, 'You touched none of them. Step into the middle and try again.', 512, 440, 34, 924); else {
      text(g, `${o.mean} ms`, 50, 158, 104, YEL, 'left', 800); left(g, top == null ? 'Your first time: this is the one to beat.' : o.mean < top ? `A new best! Before: ${top} ms.` : `Your best is ${top} ms.`, 50, 236, 34, 480, top != null && o.mean < top ? GREEN : '#fff'); left(g, `Fastest ${o.best} ms, ${o.hits} of ${l.list.length} touched`, 50, 284, 28, 480, SOFT, 400);
      [['Glove', o.glove], ['Blocker', o.blocker], ['High', o.high], ['Middle', o.middle], ['Low', o.low]].forEach(([t, v], i) => { const y = 344 + i * 64, k = v == null ? 0 : Math.min(1, v / 1000); text(g, t, 50, y + 24, 30, SOFT, 'left', 400); g.fillStyle = DARK; g.fillRect(190, y + 4, 250, 40); g.fillStyle = v != null && v > o.mean * 1.08 ? PINK : GREEN; g.fillRect(190, y + 4, 250 * k, 40); text(g, v == null ? '–' : v, 530, y + 25, 32, '#fff', 'right'); });
      const X = 770; box(g, 566, 98, 408, 562, '#102c3f'); g.fillStyle = '#24506e'; g.beginPath(); g.arc(X, 236, 30, 0, 7); g.fill(); g.beginPath(); g.roundRect(X - 40, 276, 80, 240, 36); g.fill(); SPOTS.forEach((p, i) => { const v = o.spots[i], x = X + p.x * 262, y = 640 - p.y * 500, slow = v != null && v > o.mean * 1.12; g.fillStyle = v == null ? DARK : slow ? PINK : GREEN; g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill(); text(g, v ?? '–', x, y + 1, 30, NAVY, 'center', 700); });
      const list = s.reacts.filter(r => r[7] === (l.vr ? 1 : 0)).slice(-12), hi = Math.max(...list.map(r => r[1])); if (list.length > 1) { text(g, 'Your last rounds: shorter is faster', 50, 690, 25, SOFT, 'left', 400); list.forEach((r, i) => { const h = 74 * r[1] / hi; g.fillStyle = i === list.length - 1 ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 790 - h, 66, h); text(g, r[1], 83 + i * 77, 814, 22, '#fff', 'center', 400); }); } else fit(g, 'Play it again another day: here you will see whether you get faster.', 512, 760, 28, 924);
    }
    button('react', 50, 850, 450, 126, false, RED); text(g, l ? 'Again' : 'Start', 275, 914, 48, '#fff', 'center'); button('page:training', 524, 850, 450, 126); text(g, 'Back', 749, 914, 48, '#fff', 'center');
  }

  const starts = (g, id, again) => { button(id, 50, 850, 450, 126, false, RED); text(g, again ? 'Again' : 'Start', 275, 914, 48, '#fff', 'center'); button('page:training', 524, 850, 450, 126); text(g, 'Back', 749, 914, 48, '#fff', 'center'); };
  /* Read the shot: the round you just played, and all of them together. */
  function read(g, s) {
    const l = s.lastRead, o = l?.length ? sumRead(l) : null, all = everRead(s.reads), levels = LEVELS.map((v, i) => [i, v.name]); text(g, 'Read the shot', 50, 56, 54);
    if (o) { text(g, `${o.right} of ${o.shots}`, 50, 158, 104, YEL, 'left', 800); left(g, `You were ${o.cm} cm off on average. Within ${READ.near * 100} cm is right.`, 420, 136, 30, 554); const b = s.reads.slice(0, -1).filter(r => r[4] === s.level); left(g, !b.length ? 'Your first round in this league.' : `Your best in this league: ${Math.max(...b.map(r => Math.round(100 * r[1] / r[2])))}%`, 420, 180, 28, 554, SOFT, 400); }
    else ['A shooter comes at you, and the picture freezes as the puck leaves his blade.', s.vr ? 'A glass net shows up: hold a hand where you think it goes in, and press its trigger.' : 'A glass net shows up: press where you think it goes in.', 'The blade tells you. The harder the league, the later it does.'].forEach((t, i) => fit(g, t, 512, 116 + i * 44, 31, 924));
    levels.forEach(([i, n]) => { button('level:' + i, 50 + i * 155.6, 250, 146, 66, s.level === i); fit(g, n, 123 + i * 155.6, 284, 30, 130, '#fff', 600); });
    text(g, 'How often you read it right', 50, 358, 28, SOFT, 'left', 400); text(g, o ? 'This round' : '', 760, 358, 26, SOFT, 'right', 400); text(g, 'All rounds', 974, 358, 26, SOFT, 'right', 400);
    all.forEach((t, i) => { const y = 384 + i * 78, r = o?.types[i]; box(g, 50, y, 924, 68); left(g, t.name, 74, y + 36, 32, 240); g.fillStyle = '#0b2233'; g.fillRect(320, y + 20, 300, 28); if (t.percent != null) { g.fillStyle = t.percent >= 70 ? GREEN : t.percent >= 45 ? YEL : PINK; g.fillRect(320, y + 20, 3 * t.percent, 28); } if (r?.shots) text(g, `${r.right} of ${r.shots}`, 760, y + 36, 30, '#fff', 'right'); text(g, t.percent == null ? '–' : t.percent + '%', 950, y + 36, 38, '#fff', 'right', 800); });
    const list = s.reads.slice(-12); if (list.length > 1) { text(g, 'Your last rounds: higher is better', 50, 716, 25, SOFT, 'left', 400); list.forEach((r, i) => { const k = r[1] / r[2], h = Math.max(3, 74 * k); g.fillStyle = i === list.length - 1 ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 808 - h, 66, h); text(g, Math.round(k * 100), 83 + i * 77, 828, 22, '#fff', 'center', 400); }); } else fit(g, `${READ.shots} shots, about three minutes. Your shots in games and drills do not change this.`, 512, 768, 28, 924);
    starts(g, 'spree:read', !!o);
  }
  /* My level: one number, and how it went week by week. */
  function climb(g, s) {
    const r = s.lastClimb, last = s.climbs.at(-1), v = last?.[1], W = weekly(s.climbs); text(g, 'My level', 50, 56, 54);
    if (v == null) { fit(g, 'How hard can they shoot, and you still stop 85 of 100?', 512, 200, 40, 924, '#fff', 600); [`${CLIMB.shots} shots. After each save they come faster, after each goal slower.`, 'What you get is one number: the speed in km/h that you can handle.', 'Play it once a week, and see the number grow.'].forEach((t, i) => fit(g, t, 512, 280 + i * 50, 32, 924)); if (r && !r.whole) fit(g, `Too few shots for a number: play at least ${CLIMB.last}.`, 512, 470, 32, 924, YEL, 600); return starts(g, 'spree:climb', false); }
    text(g, v, 50, 190, 190, YEL, 'left', 800); left(g, levelText(v), 400, 134, 44, 574); const d = r?.whole && r.was != null ? r.level - r.was : null; left(g, d == null ? 'You stop 85 of 100 shots at this speed.' : d > 0 ? `Up ${d} since last time` : d < 0 ? `Down ${-d} since last time` : 'The same as last time', 400, 190, 32, 574, d > 0 ? GREEN : SOFT); left(g, r && !r.whole ? `That was too short to count: play at least ${CLIMB.last}.` : r ? `This round: ${r.now} km/h, ${r.saves} saves of ${r.shots}` : `Your best: ${Math.max(...s.climbs.map(c => c[1]))}`, 400, 236, 28, 574, SOFT, 400);
    const top = Math.max(110, ...W.map(w => w.level)), low = Math.min(40, ...W.map(w => w.level)), Y = n => 740 - 400 * (n - low) / (top - low); box(g, 50, 300, 924, 500, '#102c3f'); LEVELS.forEach(l => { const y = Y(l.kmh); g.fillStyle = 'rgba(219,232,240,.18)'; g.fillRect(230, y, 724, 2); text(g, l.name, 214, y, 25, SOFT, 'right', 400); });
    const step = 700 / Math.max(6, W.length), X = i => 250 + step * (i + 0.5); g.strokeStyle = YEL; g.lineWidth = 5; g.beginPath(); W.forEach((w, i) => (i ? g.lineTo(X(i), Y(w.level)) : g.moveTo(X(i), Y(w.level)))); g.stroke(); W.forEach((w, i) => { g.fillStyle = YEL; g.beginPath(); g.arc(X(i), Y(w.level), 10, 0, 7); g.fill(); text(g, w.level, X(i), Y(w.level) - 30, 30, '#fff', 'center'); const D = new Date(w.at); text(g, `${D.getDate()}.${D.getMonth() + 1}.`, X(i), 772, 24, SOFT, 'center', 400); });
    if (W.length < 2) fit(g, 'Next week there will be a second point here.', 512, 826, 26, 924); starts(g, 'spree:climb', !!r);
  }

  /* ---------- backup ---------- */
  function backup(g, s) {
    text(g, 'Backup and move', 50, 56, 54); text(g, `You play the ${s.at === 'Mac' ? 'Mac' : 'web'} version`, 974, 58, 30, YEL, 'right'); fit(g, s.say || (s.lost ? 'There is more in a copy than here. Press the yellow one to get it back.' : 'Saved after every game, and copied by itself. Press a copy to go back to it.'), 512, 122, 31, 924, s.lost ? YEL : '#fff', 600);
    const list = s.lost && !s.copies.slice(0, 5).some(c => c.at === s.lost.at) ? [s.lost, ...s.copies.slice(0, 4)] : s.copies.slice(0, 5), when = at => { const d = new Date(at), two = n => String(n).padStart(2, '0'); return `${d.getDate()}.${d.getMonth() + 1}. ${two(d.getHours())}:${two(d.getMinutes())}`; };
    if (!list.length) fit(g, 'No copies yet: the first comes after your next game or round.', 512, 370, 32, 924, SOFT, 400); list.forEach((c, i) => { const y = 160 + i * 94, id = 'copy:' + c.at, sure = s.sure === id, hot = c.at === s.lost?.at; button(id, 50, y, 924, 84, false, sure ? RED : hot ? YEL : undefined); const ink = hot && !sure ? NAVY : '#fff'; left(g, when(c.at), 76, y + 43, 34, 190, ink, 800); left(g, sure ? 'Sure? This replaces what is here. The game starts again' : wordsOf(reach(c.data)), 280, y + 43, 28, 670, ink, 600); });
    let y = 640; for (const [head, t] of [['The web and the Mac each keep their own', `To bring it here, leave VR and press “Get progress from ${s.at === 'Mac' ? 'the web' : 'the Mac'}” on the first page.`], ['To another headset, or to be safe', '“Save a backup” on the first page makes a file, “Load a backup” reads it.']]) { box(g, 50, y, 924, 104); text(g, head, 76, y + 32, 30, YEL); fit(g, t, 512, y + 74, 26, 880, '#fff', 400); y += 112; }
    if (s.lost) { button('copies:no', 518, 880, 456, 106); fit(g, 'It is fine as it is', 746, 935, 38, 420, '#fff', 600); button('page:settings', 50, 880, 456, 106); text(g, 'Back', 278, 935, 46, '#fff', 'center'); } else back(g, 'page:settings');
  }
  return { fresh, sound, training, prep, session, coach, progress, react: reaction, backup, read, climb, eyes };
}
