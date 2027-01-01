// The menu pages for the lesson with the goalie coach and for the two pucks. board.js hands in the brushes; lesson.js and juggle.js have what is on them.
import { LEVELS } from './play.js';
import { COACH, EACH, FAULTS, PARTS, sumLesson } from './lesson.js';
import { PAIRS, PAUSE, bestOf, cleanPause } from './juggle.js';
import { OUT, MOST, sumOut, bestOut } from './outlet.js';
import { wrap } from './notes.js';
const SOFT = '#dbe8f0', RED = '#d8212f', YEL = '#ffd447', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91', ids = Object.keys(FAULTS);
const BAR = { x: 330, w: 460 }; // the slider for the pause
export const pauseAt = x => cleanPause(PAUSE.min + (x - BAR.x) / BAR.w * (PAUSE.max - PAUSE.min));
export function buildCoachPages({ text, fit, button, area, hovered }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  const lines = (g, s, x, y, size, w, color = SOFT, most = 3) => { g.font = `400 ${size}px system-ui, sans-serif`; const l = wrap(s, w, t => g.measureText(t).width).slice(0, most); l.forEach((t, i) => text(g, t, x, y + i * size * 1.25, size, color, 'left', 400)); return y + l.length * size * 1.25; };
  const levels = (g, s, y) => LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, y, 146, 62, s.level === i); fit(g, l.name, 123 + i * 155.6, y + 32, 30, 130, '#fff', 600); });
  const foot = (g, id, t) => { button(id, 50, 866, 450, 120, false, RED); text(g, t, 275, 927, 48, '#fff', 'center'); button('page:training', 524, 866, 450, 120); text(g, 'Back', 749, 927, 48, '#fff', 'center'); };

  function lesson(g, s) {
    const l = s.lastLesson, o = l?.length ? sumLesson(l) : null, all = s.lessons; text(g, 'Goalie coach', 50, 56, 54); text(g, COACH.name, 974, 58, 30, YEL, 'right'); levels(g, s, 98);
    if (o) {
      box(g, 50, 178, 924, 236); text(g, `${o.clean} of ${o.shots}`, 76, 236, 80, YEL, 'left', 800); left(g, 'shots he had nothing to say about', 76, 300, 28, 420, '#fff', 400); left(g, `${o.saves} of ${o.shots} saved`, 76, 344, 28, 420, SOFT, 400);
      text(g, 'Work on this', 540, 208, 24, SOFT, 'left', 400); if (o.worst) { left(g, FAULTS[o.worst].name, 540, 250, 38, 414, '#fff', 800); lines(g, FAULTS[o.worst].say[0], 540, 296, 27, 414, SOFT, 4); } else lines(g, 'Nothing stood out. Try a harder league.', 540, 256, 32, 414, GREEN);
      text(g, 'What he saw', 50, 446, 26, SOFT, 'left', 400); if (!o.faults.length) left(g, 'Only good things.', 50, 500, 36, 924, GREEN); o.faults.slice(0, 5).forEach(([id, n], i) => { const y = 466 + i * 50; box(g, 50, y, 924, 44); left(g, FAULTS[id].name, 72, y + 24, 28, 500); for (let k = 0; k < n; k++) { g.beginPath(); g.arc(944 - k * 30, y + 22, 10, 0, 7); g.fillStyle = PINK; g.fill(); } });
    } else {
      lines(g, 'He stands on the ice beside you and shows you the right spot with a ring. After each shot he says the one thing that matters most.', 50, 206, 32, 924, '#fff', 3);
      PARTS.forEach((p, i) => { const y = 330 + i * 92, off = p.vr && !s.vr; box(g, 50, y, 924, 82, off ? '#10293a' : DARK); text(g, i + 1, 92, y + 43, 42, off ? '#5b7386' : YEL, 'center', 800); left(g, p.name, 136, y + 28, 32, 800, off ? '#8fa5b5' : '#fff', 800); left(g, off ? 'In the headset only: a screen cannot see where you stand' : { place: 'Where to stand: on the line to the puck, a meter out', still: 'On your feet and quiet until he shoots', hands: 'Hands up and in front of you', low: 'Down in time, nothing between the legs' }[p.id], 136, y + 61, 26, 800, SOFT, 400); });
    }
    const list = all.slice(-12); if (list.length) { text(g, 'Your lessons: good shots of all', 50, 744, 24, SOFT, 'left', 400); list.forEach((r, i) => { const h = Math.max(4, 62 * r[3] / r[1]); g.fillStyle = i === list.length - 1 ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 828 - h, 66, h); text(g, `${r[3]}/${r[1]}`, 83 + i * 77, 845, 22, '#fff', 'center', 400); }); } else fit(g, `${s.vr ? PARTS.length * EACH : PARTS.filter(p => !p.vr).length * EACH} shots, about ${s.vr ? 4 : 2} minutes. Leave the voice on: he talks to you.`, 512, 786, 30, 924, YEL, 600);
    foot(g, 'spree:lesson', o ? 'Another lesson' : 'Start');
  }

  function juggle(g, s) {
    const o = s.lastJuggle, best = bestOf(s.juggles, s.level, s.pause), pct = v => (v == null ? '–' : v + '%'); text(g, 'Two-puck juggle', 50, 56, 54); if (best) text(g, `Best: ${best[1]} points`, 974, 58, 30, YEL, 'right'); levels(g, s, 98);
    if (o) {
      box(g, 50, 178, 924, 236); text(g, o.points, 76, 250, 100, YEL, 'left', 800); left(g, `of ${PAIRS * 3} points`, 76, 322, 30, 300, SOFT, 400); left(g, `Both saved: ${o.both} of ${o.pairs}`, 76, 368, 30, 300, '#fff', 600);
      [['First puck', o.first], ['Second puck', o.second]].forEach(([t, v], i) => { const y = 204 + i * 98; text(g, t, 420, y + 22, 28, SOFT, 'left', 400); g.fillStyle = '#0f2a3c'; g.fillRect(420, y + 44, 400, 26); g.fillStyle = i ? YEL : '#3f7aa3'; g.fillRect(420, y + 44, 400 * (v ?? 0) / 100, 26); text(g, pct(v), 950, y + 56, 44, '#fff', 'right', 800); });
      [['left', 'Pushing to your left', o.left], ['right', 'Pushing to your right', o.right]].forEach(([k, t, v], i) => { const x = 50 + i * 468, weak = o.left != null && o.right != null && v < (i ? o.left : o.right) - 10; box(g, x, 432, 456, 130, weak ? '#5b2430' : DARK); left(g, t, x + 24, 466, 29, 408, SOFT, 400); text(g, pct(v), x + 24, 522, 54, weak ? PINK : '#fff', 'left', 800); if (weak) text(g, 'Work on this side', x + 432, 524, 26, PINK, 'right', 600); });
      
    } else {
      lines(g, 'One shot from one side, and right after it one from the other. Stop the first, forget it, get up and push across.', 50, 214, 34, 924, '#fff', 3);
      [['Both saved', '3 points', GREEN], ['One of them', '1 point', YEL], ['None', '0 points', PINK]].forEach(([t, p, c], i) => { const x = 50 + i * 312; box(g, x, 362, 300, 130); fit(g, t, x + 150, 404, 32, 270, '#fff', 600); fit(g, p, x + 150, 454, 40, 270, c, 800); });
      fit(g, `${PAIRS} pairs. Caught the first one? Open your hand again for the second.`, 512, 536, 28, 924);
    }
    { const y = 616, at = BAR.x + BAR.w * (s.pause - PAUSE.min) / (PAUSE.max - PAUSE.min), on = hovered() === 'slide:pause'; area('slide:pause', BAR.x - 40, y - 44, BAR.w + 80, 88); text(g, 'Second puck after', 50, y, 30, '#fff', 'left'); g.fillStyle = '#0f2a3c'; g.beginPath(); g.roundRect(BAR.x, y - 9, BAR.w, 18, 9); g.fill(); g.fillStyle = YEL; g.beginPath(); g.roundRect(BAR.x, y - 9, Math.max(18, at - BAR.x), 18, 9); g.fill(); g.beginPath(); g.arc(at, y, on ? 28 : 24, 0, 7); g.fillStyle = '#fff'; g.fill(); text(g, `${s.pause.toFixed(1)} s`, 974, y, 42, YEL, 'right', 800); }
    const list = s.juggles.filter(r => r[7] === s.level).slice(-12); if (list.length) { text(g, `Your rounds in ${LEVELS[s.level].name}, in points`, 50, 686, 25, SOFT, 'left', 400); list.forEach((r, i) => { const h = Math.max(4, 98 * r[1] / (PAIRS * 3)); g.fillStyle = r === best ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 812 - h, 66, h); text(g, r[1], 83 + i * 77, 832, 24, '#fff', 'center', 400); }); } else fit(g, 'No round in this league yet.', 512, 756, 34, 924, '#fff', 600);
    foot(g, 'spree:juggle', o ? 'Again' : 'Start');
  }
  // Start the attack (outlet.js).
  function outlet(g, s) {
    const l = s.lastOut, o = l?.length ? sumOut(l) : null, best = bestOut(s.outs, s.level), C = { free: GREEN, through: YEL }; text(g, 'Start the attack', 50, 56, 54); if (best) text(g, `Best: ${best[1]} points`, 974, 58, 30, YEL, 'right'); levels(g, s, 98);
    if (o) {
      box(g, 50, 178, 924, 236); text(g, o.points, 76, 250, 100, YEL, 'left', 800); left(g, `of ${o.pucks * MOST} points`, 76, 322, 30, 300, SOFT, 400); left(g, o.ms == null ? 'Nobody free was found' : `${(o.ms / 1000).toFixed(1)} s to find the free man`, 76, 368, 28, 330, '#fff', 600);
      [['You stopped it', o.stops], ['To the free man', o.free], ['Lost to them', o.lost]].forEach(([t, v], i) => { const y = 200 + i * 68; text(g, t, 440, y + 30, 29, SOFT, 'left', 400); g.fillStyle = '#0f2a3c'; g.fillRect(660, y + 14, 210, 30); g.fillStyle = i === 2 ? RED : i ? GREEN : '#3f7aa3'; g.fillRect(660, y + 14, 210 * v / o.pucks, 30); text(g, `${v}`, 950, y + 31, 40, '#fff', 'right', 800); });
      text(g, 'Puck by puck', 50, 444, 25, SOFT, 'left', 400); l.forEach((p, i) => { const x = 50 + i * 93; box(g, x, 466, 84, 84, p.points ? '#1c4562' : '#5b2430'); text(g, p.points, x + 42, 498, 40, C[p.why] ?? PINK, 'center', 800); fit(g, { free: 'free', through: 'lucky', cut: 'cut off', nobody: 'nobody', net: 'net', late: 'too slow', missed: 'missed' }[p.why], x + 42, 533, 20, 78, SOFT, 400); });
    } else {
      lines(g, 'You stand behind your own net. The puck comes round the boards. Stop it, find the one teammate nobody covers, and pass before their man is at you.', 50, 214, 33, 924, '#fff', 3);
      [['Free man, fast', `${MOST} points`, GREEN], ['Free man, slow', `${MOST - 1} points`, GREEN], ['Covered, but through', '1 point', YEL]].forEach(([t, p, c], i) => { const x = 50 + i * 312; box(g, x, 352, 300, 116); fit(g, t, x + 150, 390, 29, 276, '#fff', 600); fit(g, p, x + 150, 436, 38, 270, c, 800); });
      fit(g, s.vr ? 'Stop: stick on the ice. Pass: look at him and squeeze the stick hand, or sweep.' : 'Stop: click when the puck is in front of you. Pass: click on him.', 512, 516, 29, 924, YEL, 600);
    }
    const K = OUT[s.level]; fit(g, `${LEVELS[s.level].name}: ${K.limit} seconds before he is at you${K.ring != null ? ', and a ring shows who is free' : ''}`, 512, 594, 29, 924);
    const list = s.outs.filter(r => r[6] === s.level).slice(-12); if (list.length) { text(g, `Your rounds in ${LEVELS[s.level].name}, in points`, 50, 652, 25, SOFT, 'left', 400); list.forEach((r, i) => { const h = Math.max(4, 130 * r[1] / (r[3] * MOST)); g.fillStyle = r === best ? YEL : '#3f7aa3'; g.fillRect(50 + i * 77, 812 - h, 66, h); text(g, r[1], 83 + i * 77, 832, 24, '#fff', 'center', 400); }); } else fit(g, 'No round in this league yet.', 512, 736, 34, 924, '#fff', 600);
    foot(g, 'outlet', o ? 'Again' : 'Start');
  }
  return { lesson, juggle, outlet };
}
