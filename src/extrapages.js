// The menu pages for training and comfort: sound, quick training and what came of it, the coach after a game, progress over the weeks, the reaction trainer,
// and the backup. board.js hands in the brushes, main.js what is on them.
import { DRILLS, PLACES } from './logic.js';
import { VOLUMES, STEP } from './volume.js';
import { MINUTES, sessionFor } from './session.js';
import { dayText, SOME, change } from './progress.js';
import { LIGHTS, SPOTS, sumOf } from './react.js';
import { PREPS, PREP_MINUTES, prepFor } from './prep.js';
import { wrap } from './notes.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91';
const BAR = { x: 390, w: 440, y: i => 262 + i * 142 }; // the sliders for the sound
export const volumeAt = x => Math.max(0, Math.min(100, Math.round((x - BAR.x) / BAR.w * 100 / STEP) * STEP));
const days = n => `${n} ${n === 1 ? 'day' : 'days'}`, clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export function buildExtraPages({ text, fit, button, area, row, back, hovered }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  const lines = (g, s, x, y, size, w, color = '#fff', weight = 400, most = 4) => { g.font = `${weight} ${size}px system-ui, sans-serif`; const l = wrap(s, w, t => g.measureText(t).width).slice(0, most); l.forEach((t, i) => text(g, t, x, y + i * size * 1.28, size, color, 'left', weight)); return y + l.length * size * 1.28; };

  /* ---------- sound ---------- */
  function sound(g, s) {
    text(g, 'Sound', 50, 72, 56); row(g, 'Sounds', 112, [['sounds:real', 'Real hockey', s.sounds !== 'few'], ['sounds:few', 'Only shots and saves', s.sounds === 'few']]);
    VOLUMES.forEach(([id, name, about], i) => {
      const y = BAR.y(i), v = s.vol[id], dumb = id === 'voice' && !s.talks, off = dumb || s.sounds === 'few' && id !== 'play', at = BAR.x + BAR.w * v / 100, on = hovered() === 'slide:' + id; if (!dumb) area('slide:' + id, BAR.x - 40, y - 44, BAR.w + 80, 88);
      left(g, name, 50, y, 38, 300, off ? '#7d93a3' : '#fff'); g.fillStyle = DARK; g.beginPath(); g.roundRect(BAR.x - 10, y - 10, BAR.w + 20, 20, 10); g.fill(); g.fillStyle = off ? '#3a5870' : BLUE; g.beginPath(); g.roundRect(BAR.x - 10, y - 10, at - BAR.x + 20, 20, 10); g.fill();
      g.fillStyle = off ? '#7d93a3' : '#fff'; g.beginPath(); g.arc(at, y, 27, 0, 7); g.fill(); if (on) { g.lineWidth = 7; g.strokeStyle = YEL; g.stroke(); } text(g, dumb ? '–' : v ? v + '%' : 'off', 974, y, 40, off ? '#7d93a3' : '#fff', 'right'); left(g, dumb ? 'His recordings could not be loaded. Open this page again to try once more.' : about, 50, y + 58, 27, 924, dumb ? YEL : SOFT, 400);
    });
    fit(g, s.sounds === 'few' ? 'Only shots and saves: the crowd, the music and the commentator are silent.' : 'Drag a slider. When you let go, you hear how loud it is.', 512, 838, 28, 924); back(g, 'page:settings');
  }

  /* ---------- quick training ---------- */
  function training(g, s) {
    text(g, 'Quick training', 50, 56, 54); const k = s.streak; if (k.days) text(g, `${days(k.days)} in a row`, 974, 58, 30, YEL, 'right');
    MINUTES.forEach((m, i) => {
      const y = 104 + i * 196, parts = sessionFor(m, { weak: s.you.weak, day: s.today }); button('train:' + m, 50, y, 924, 184, false, i ? DARK : '#1c4562'); box(g, 66, y + 16, 190, 152, RED); text(g, m, 161, y + 74, 84, '#fff', 'center', 800); text(g, 'minutes', 161, y + 138, 30, '#fff', 'center');
      const step = parts.length > 3 ? 38 : 48; parts.forEach((p, n) => { const Y = y + (parts.length > 3 ? 36 : 44) + n * step; text(g, clock(p.seconds), 350, Y, 28, YEL, 'right'); left(g, p.title, 370, Y, 30, 586, '#fff', 600); });
    });
    fit(g, s.you.weak.length ? 'Press one and it starts. The middle part goes where you save least.' : `Press one and it starts. After ${Math.max(1, 20 - s.you.shots)} more shots it also knows your weak spot.`, 512, 716, 28, 924);
    button('react', 50, 746, 924, 112, false, BLUE); text(g, 'Reaction lights', 80, 786, 40); const last = s.reacts.at(-1); left(g, last ? `Touch the lights as fast as you can. Last time ${last[1]} ms, best ${Math.min(...s.reacts.map(r => r[1]))} ms.` : `${LIGHTS} lights round you: touch each one as fast as you can. A good warm-up.`, 80, 830, 27, 864, SOFT, 400); back(g);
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

  /* ---------- backup ---------- */
  function backup(g, s) {
    text(g, 'Backup and move', 50, 72, 56); fit(g, `In this browser: ${s.kept}.`, 512, 140, 30, 924, '#fff', 600); let y = 200; for (const [head, t] of [['It is only here', 'Clearing the data of the browser deletes it. The game from the web and the one from your computer each keep their own.'], ['Save it to a file', 'Leave VR. On the first page of the game press “Save a backup”. The file goes to the downloads.'], ['Put it somewhere else', 'Open the game there, press “Load a backup” on the first page and choose the file. It replaces what is there; the game asks first.']]) { box(g, 50, y, 924, 196); text(g, head, 80, y + 40, 38, YEL); lines(g, t, 80, y + 90, 29, 864, '#fff', 400, 3); y += 210; }
    back(g, 'page:settings');
  }
  return { sound, training, prep, session, coach, progress, react: reaction, backup };
}
