// The album of signature saves (signature.js): twelve cards, each with a drawing of how it is done. board.js hands in the brushes.
import { SAVES } from './signature.js';
import { SONGS, SHOWS } from './songs.js';
const SOFT = '#dbe8f0', YEL = '#ffd447', DARK = '#17384f';
// How the goalie stands on each card, in a box of 100 by 100 with the ice at 92. g: catcher, b: blocker, h: head, p: puck, legs: up, down or wide; s: where the stick's blade is; more: what else there is
const POSE = {
  windmill: { h: [50, 24], g: [18, 14], b: [72, 52], s: [84, 90], legs: 'up', p: [18, 12], more: 'swirl' }, nolook: { h: [50, 24], g: [22, 44], b: [74, 54], s: [86, 90], legs: 'up', p: [20, 43], more: 'away' }, robbery: { h: [50, 36], g: [18, 44], b: [78, 52], s: [88, 90], legs: 'down', p: [17, 43], more: 'two' },
  cross: { h: [48, 24], g: [78, 34], b: [74, 62], s: [86, 90], legs: 'up', p: [79, 32] }, dive: { h: [40, 52], g: [10, 40], b: [64, 66], s: [78, 90], legs: 'wide', p: [9, 38], more: 'lines' }, paddle: { h: [44, 42], g: [22, 62], b: [66, 84], s: [22, 90], legs: 'down', p: [30, 88] },
  slide: { h: [50, 38], g: [24, 54], b: [74, 58], s: [56, 90], legs: 'wide', p: [18, 84], more: 'lines' }, tip: { h: [50, 24], g: [22, 48], b: [76, 40], s: [90, 74], legs: 'up', p: [77, 34], more: 'bend' }, flash: { h: [50, 24], g: [16, 30], b: [74, 54], s: [86, 90], legs: 'up', p: [15, 28], more: 'rays' },
  mask: { h: [50, 24], g: [24, 50], b: [76, 54], s: [86, 90], legs: 'up', p: [50, 12], more: 'rays' }, toe: { h: [46, 40], g: [24, 56], b: [72, 60], s: [56, 90], legs: 'wide', p: [96, 86] }, five: { h: [50, 38], g: [22, 54], b: [78, 58], s: [50, 90], legs: 'down', p: [50, 84] },
};
export function figure(g, x, y, size, id, have) {
  const P = POSE[id], k = size / 100, c = (on, off) => (have ? on : off), line = (a, b, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }, ball = (p, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }, SHADE = '#2b5470', [hx, hy] = P.h, neck = [hx, hy + 11], hip = [hx, Math.min(74, hy + 36)];
  g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = c('#5fa6cf', '#24485f'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(2, 93); g.lineTo(98, 93); g.stroke();
  if (P.more === 'swirl' && have) { g.strokeStyle = YEL; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.beginPath(); g.arc(30, 32, 24, 0.9, 5.2); g.stroke(); g.setLineDash([]); } if (P.more === 'lines' && have) for (let i = 0; i < 3; i++) line([82 + i * 4, 62 + i * 9], [97, 62 + i * 9], 2, '#8fc6e6');
  if (P.more === 'bend' && have) { g.strokeStyle = YEL; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(8, 88); g.lineTo(42, 78); g.lineTo(77, 34); g.stroke(); g.setLineDash([]); }
  const pad = (a, b) => { line(a, b, 13, c('#f4f7f9', SHADE)); line([a[0] + (b[0] - a[0]) * 0.3, a[1] + (b[1] - a[1]) * 0.3], [a[0] + (b[0] - a[0]) * 0.55, a[1] + (b[1] - a[1]) * 0.55], 13, c('#d8212f', SHADE)); }, L = { up: [[[hip[0] - 9, 68], [36, 86]], [[hip[0] + 9, 68], [64, 86]]], down: [[[46, 84], [20, 86]], [[54, 84], [80, 86]]], wide: [[[46, 82], [24, 86]], [[54, 82], [90, 86]]] }[P.legs];
  line([hip[0], hip[1]], [L[0][0][0], L[0][0][1]], 11, c('#14283a', SHADE)); line([hip[0], hip[1]], [L[1][0][0], L[1][0][1]], 11, c('#14283a', SHADE)); L.forEach(l => pad(...l)); line(neck, hip, 23, c('#1d5fb8', SHADE)); line([hx - 9, hip[1] - 4], [hx + 9, hip[1] - 4], 4, c('#ffd447', SHADE));
  line([hx - 9, neck[1]], P.g, 9, c('#1d5fb8', SHADE)); line([hx + 9, neck[1]], P.b, 9, c('#1d5fb8', SHADE)); line(P.b, P.s, 3, c('#e9d6b4', SHADE)); line(P.s, [P.s[0] + (P.s[0] < hx ? -13 : P.legs === 'up' ? -13 : 13), P.s[1]], 4, c('#e9d6b4', SHADE));
  g.fillStyle = c('#f4f7f9', SHADE); g.fillRect(P.b[0] - 7, P.b[1] - 9, 14, 18); ball(P.g, 10, c('#7a4a1f', SHADE)); ball(P.g, 6, c('#a8703a', SHADE)); ball(P.h, 10, c('#f4f7f9', SHADE)); if (have) { const d = P.more === 'away' ? 6 : 0; g.strokeStyle = '#33495a'; g.lineWidth = 1.3; for (const i of [-4, 0, 4]) { g.beginPath(); g.moveTo(hx - 6 + d, hy + i + 1); g.lineTo(hx + 6 + d / 2, hy + i + 1); g.stroke(); } }
  const dot = p => ball(p, 3.6, have ? '#0a0f14' : '#16303f'); if (P.more === 'rays' && have) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line([P.p[0] + 7 * Math.cos(a), P.p[1] + 7 * Math.sin(a)], [P.p[0] + 12 * Math.cos(a), P.p[1] + 12 * Math.sin(a)], 2, YEL); } if (have) ball(P.p, 5, '#fff'); dot(P.p); if (P.more === 'two') { if (have) ball([80, 82], 5, '#fff'); dot([80, 82]); } g.restore();
}
export function buildAlbumPage({ text, fit, button, back }) {
  return { album(g, s) {
    const n = Object.keys(s.album).length; text(g, 'Signature saves', 50, 54, 52); text(g, `${n} of ${SAVES.length}`, 974, 56, 36, YEL, 'right');
    SAVES.forEach((c, i) => {
      const x = 50 + i % 4 * 234, y = 100 + Math.floor(i / 4) * 256, a = s.album[c.id], w = 222; g.fillStyle = a ? '#1d4a6b' : DARK; g.beginPath(); g.roundRect(x, y, w, 246, 14); g.fill(); if (a) { g.strokeStyle = '#e2bd55'; g.lineWidth = 4; g.stroke(); }
      figure(g, x + 46, y + 6, 130, c.id, !!a); fit(g, c.name, x + w / 2, y + 154, 27, w - 18, a ? '#fff' : SOFT, 800);
      if (a) { fit(g, `${a[0]} ${a[0] === 1 ? 'time' : 'times'}`, x + w / 2, y + 188, 24, w - 18, YEL, 600); fit(g, `Hardest: ${a[1]} km/h`, x + w / 2, y + 218, 22, w - 18, SOFT, 400); }
      else { const words = c.how.split(' '), rows = ['']; for (const t of words) { if ((rows.at(-1) + ' ' + t).length > 23) rows.push(t); else rows[rows.length - 1] = (rows.at(-1) + ' ' + t).trim(); } rows.slice(0, 3).forEach((t, k) => fit(g, t, x + w / 2, y + 182 + k * 23, 20, w - 14, c.vr && !s.vr ? '#8fa5b5' : SOFT, 400)); }
    }); back(g, 'page:extras');
  } };
}
// Your goal song: press one and it plays. And what the lights do with it.
export function buildSongPage({ text, fit, button, back }) {
  return { songs(g, s) {
    text(g, 'Goal song', 50, 56, 54); fit(g, 'For every goal your team scores. Press one to hear it.', 512, 118, 32, 924);
    SONGS.forEach((o, i) => { const x = 50 + i % 2 * 468, y = 154 + Math.floor(i / 2) * 148; button('song:' + o.id, x, y, 456, 136, s.song === o.id); text(g, o.id === 'none' ? '–' : '♪', x + 54, y + 68, 64, s.song === o.id ? '#fff' : YEL, 'center'); text(g, o.name, x + 104, y + 48, 40, '#fff', 'left', 800); text(g, o.about, x + 104, y + 94, 27, SOFT, 'left', 400); });
    text(g, 'The lights in the hall', 50, 642, 40); SHOWS.forEach(([id, name], i) => { button('shine:' + id, 50 + i * 234, 680, 222, 92, s.shine === id); fit(g, name, 161 + i * 234, 728, 34, 200, '#fff', 600); });
    fit(g, 'Slow changes only, no flashing. Outside there are no hall lights to change.', 512, 822, 28, 924); back(g, 'page:extras');
  } };
}
