// The menu page where you paint your own mask. The helmet itself floats in front of it (easel.js).
import { PAINTS, css, hex } from './paint.js';
import { MASKS } from './masks.js';
import { SIZES } from './brushes.js';
const SOFT = '#dbe8f0', RED = '#d8212f', YEL = '#ffd447', DARK = '#17384f';
export const VIEW_NAMES = [['front', 'Front'], ['right', 'Right'], ['left', 'Left'], ['back', 'Back'], ['top', 'Top']];
export function buildPaintPage({ text, fit, button, area }) {
  return { brush(g, s) {
    const b = s.brush; text(g, 'Paint your mask', 50, 52, 50); fit(g, b.full ? 'It is full: undo something, or fill it' : s.mask === 'own' ? 'You wear this one' : '', 800, 56, 27, 340, YEL, 600);
    g.fillStyle = '#9fb4c2'; g.beginPath(); g.roundRect(50, 92, 924, 474, 16); g.fill(); area('turnmask', 50, 92, 924, 474);
    VIEW_NAMES.forEach(([id, t], i) => { const y = 104 + i * 91; button('pen:view:' + id, 62, y, 132, 82, b.view === id); fit(g, t, 128, y + 43, 30, 112, '#fff', 600); });
    SIZES.forEach((r, i) => { const y = 104 + i * 91; button('pen:size:' + i, 830, y, 132, 82, b.size === i); g.fillStyle = css(hex(b.color)); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(896, y + 41, 5 + i * 9, 0, 7); g.fill(); g.stroke(); });
    button('pen:mirror', 830, 468, 132, 82, b.mirror); fit(g, 'Mirror', 896, 496, 28, 112, '#fff', 600); fit(g, b.mirror ? 'both sides' : 'one side', 896, 526, 21, 112, SOFT);
    PAINTS.forEach(([name, c], i) => { const x = 50 + i % 9 * 103.2, y = 580 + Math.floor(i / 9) * 68, mine = s.paints.includes(i); if (mine) button('pen:color:' + i, x, y, 98, 60, b.color === i, css(c)); else { g.fillStyle = '#10293a'; g.beginPath(); g.roundRect(x, y, 98, 60, 14); g.fill(); g.fillStyle = css(c); g.beginPath(); g.arc(x + 20, y + 30, 10, 0, 7); g.fill(); fit(g, i > 15 ? 'shop' : 'a prize', x + 63, y + 31, 19, 58, SOFT); } });
    [['pen:undo', 'Undo', b.any], ['pen:fill', 'Fill it all', true], ['pen:base', b.base ? `From: ${MASKS.find(m => m.id === b.base)?.name}` : 'Start from a mask', true]].forEach(([id, t, on], i) => { const x = [50, 288, 526][i], w = [226, 226, 448][i]; button(id, x, 724, w, 66, false, on ? DARK : '#10293a'); fit(g, t, x + w / 2, 758, 32, w - 24, on ? '#fff' : '#7f95a5', 600); });
    fit(g, s.vr ? 'Point at the helmet, hold the trigger and draw. Beside the helmet you turn it.' : 'Hold the mouse button and draw. Drag beside the helmet to turn it.', 512, 826, 28, 924, SOFT);
    button('pen:wear', 50, 866, 450, 120, false, RED); text(g, 'Wear it', 275, 927, 48, '#fff', 'center'); button('page:masks', 524, 866, 450, 120); text(g, 'Back', 749, 927, 48, '#fff', 'center');
  } };
}
