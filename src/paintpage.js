// The menu page where you make your own mask. The helmet itself floats in front of it (easel.js).
import { PAINTS, css, hex } from './paint.js';
import { MASKS } from './masks.js';
import { BIG, SHAPES, SIZES } from './brushes.js';
const SOFT = '#dbe8f0', RED = '#d8212f', YEL = '#ffd447', DARK = '#17384f', OFF = '#10293a';
export const VIEW_NAMES = [['front', 'Front'], ['right', 'Right'], ['left', 'Left'], ['back', 'Back'], ['top', 'Top']];
export function buildPaintPage({ text, fit, button, area }) {
  const figure = (g, k, x, y, r) => { g.beginPath(); for (const l of SHAPES[k].lines) { l.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y - b * r) : g.moveTo(x + a * r, y - b * r))); g.closePath(); } g.fill('evenodd'); };
  return { brush(g, s) {
    const b = s.brush, draws = b.mode === 'draw', off = !draws && !b.sel; text(g, 'Your own mask', 50, 52, 48); [['shapes', 'Shapes'], ['draw', 'Draw']].forEach(([id, t], i) => { button('pen:mode:' + id, 640 + i * 170, 24, 164, 56, b.mode === id); fit(g, t, 722 + i * 170, 53, 32, 140, '#fff', 600); });
    g.fillStyle = '#9fb4c2'; g.beginPath(); g.roundRect(50, 92, 924, 474, 16); g.fill(); area('turnmask', 50, 92, 924, 474);
    VIEW_NAMES.forEach(([id, t], i) => { const y = 104 + i * 91; button('pen:view:' + id, 62, y, 132, 82, b.view === id); fit(g, t, 128, y + 43, 30, 112, '#fff', 600); });
    if (draws) SIZES.forEach((r, i) => { const y = 104 + i * 91; button('pen:size:' + i, 830, y, 132, 82, b.size === i); g.fillStyle = css(hex(b.color)); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(896, y + 41, 5 + i * 9, 0, 7); g.fill(); g.stroke(); });
    else [['big:1', 'Bigger', b.big < BIG.length - 1], ['big:-1', 'Smaller', b.big > 0], ['turn:-15', 'Turn ↺', b.sel], ['turn:15', 'Turn ↻', b.sel]].forEach(([id, t, on], i) => { const y = 104 + i * 91; button('pen:' + id, 830, y, 132, 82, false, on ? DARK : OFF); fit(g, t, 896, y + 43, 30, 112, on ? '#fff' : '#7f95a5', 600); });
    button('pen:mirror', 830, 468, 132, 82, b.mirror); fit(g, 'Mirror', 896, 496, 28, 112, '#fff', 600); fit(g, b.mirror ? 'both sides' : 'one side', 896, 526, 21, 112, SOFT);
    if (draws) fit(g, s.vr ? 'Hold the trigger and draw on the helmet.' : 'Hold the mouse button and draw on the helmet.', 512, 612, 32, 924, '#fff', 600);
    else SHAPES.forEach((o, k) => { const x = 50 + k * 92.9; button('pen:shape:' + k, x, 576, 88, 68); g.save(); g.fillStyle = css(hex(b.color)); g.strokeStyle = 'rgba(219,232,240,.75)'; g.lineWidth = 2; figure(g, k, x + 44, 610, k === 8 ? 14 : 24); g.stroke(); g.restore(); });
    PAINTS.forEach(([name, c], i) => { const x = 50 + i % 9 * 103.2, y = 654 + Math.floor(i / 9) * 60, mine = s.paints.includes(i); if (mine) button('pen:color:' + i, x, y, 98, 54, b.color === i, css(c)); else { g.fillStyle = OFF; g.beginPath(); g.roundRect(x, y, 98, 54, 14); g.fill(); g.fillStyle = css(c); g.beginPath(); g.arc(x + 20, y + 27, 10, 0, 7); g.fill(); fit(g, i > 15 ? 'shop' : 'a prize', x + 63, y + 28, 19, 58, SOFT); } });
    [['pen:undo', 'Undo', b.any], ...(draws ? [] : [['pen:drop', 'Delete', b.sel]]), ['pen:fill', 'Fill it all', true], ['pen:base', b.base ? `From: ${MASKS.find(m => m.id === b.base)?.name}` : 'Start from a mask', true]].forEach(([id, t, on], i, l) => { const w = (924 - (l.length - 1) * 10) / l.length, x = 50 + i * (w + 10); button(id, x, 778, w, 54, false, on ? DARK : OFF); fit(g, t, x + w / 2, 806, 29, w - 20, on ? '#fff' : '#7f95a5', 600); });
    fit(g, b.full ? 'It is full: undo something, or fill it.' : draws ? 'Pull beside the helmet to turn it.' : b.sel ? 'Pull it where you want it. Colors, size and turn now change this shape.' : 'Press a shape and it is on the helmet. Pull beside the helmet to turn it.', 512, 854, 27, 924, b.full || !off && !draws ? YEL : SOFT);
    button('pen:wear', 50, 878, 450, 108, false, RED); text(g, 'Wear it', 275, 933, 46, '#fff', 'center'); button('page:masks', 524, 878, 450, 108); text(g, 'Back', 749, 933, 46, '#fff', 'center');
  } };
}
