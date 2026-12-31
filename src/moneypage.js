// The menu page with your contract, your money and the shop. money.js has what things cost, room.js shows what stands in the dressing room.
import { DEALS, GOODS, contractLine, contractOf, euro } from './money.js';
import { PAINTS, css, hex } from './paint.js';
const SOFT = '#dbe8f0', RED = '#d8212f', YEL = '#ffd447', DARK = '#17384f', GREEN = '#5fd38a', CAGE = { black: '#20262c', gold: '#e2ad28' };
export function buildMoneyPage({ text, fit, button }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  return { shop(g, s) {
    const P = s.purse, C = s.shelf.career, c = C && contractOf(C); text(g, 'Contract and money', 50, 54, 46); text(g, euro(P.money), 974, 56, 52, YEL, 'right', 800); box(g, 50, 92, 924, 196);
    if (c) {
      left(g, C.club.name, 74, 124, 34, 400, '#fff', 800); left(g, contractLine(C), 74, 166, 28, 400, YEL); left(g, `${DEALS[c.deal].name}: ${DEALS[c.deal].about}`, 74, 204, 24, 400, SOFT, 400); left(g, 'You choose again when you sign for the next season.', 74, 238, 22, 400, SOFT, 400);
      [...c.bonus.map(b => [b.name, b.pay]), ['Champions', c.title]].forEach(([t, v], i) => { const y = 116 + i * 29; left(g, t, 520, y, 24, 320, SOFT, 400); text(g, euro(v), 950, y, 25, '#fff', 'right'); });
    } else { left(g, 'You have no contract yet', 74, 136, 36, 870, '#fff', 800); left(g, 'Begin a career: every game you play in it is paid, with bonuses.', 74, 186, 29, 870, SOFT, 400); left(g, 'Career is on the first page of the menu, beside Season.', 74, 232, 27, 870, SOFT, 400); }
    fit(g, s.say || (P.last ? `Last game: ${euro(P.last.total)} (${P.last.parts.map(([t, v]) => `${t.toLowerCase().replace('the ', '')} ${v}`).join(', ')})` : 'Press something to buy it.'), 512, 314, 27, 924, s.say ? YEL : SOFT);
    GOODS.forEach((o, i) => {
      const x = 50 + i % 3 * 312, y = 338 + Math.floor(i / 3) * 131, mine = P.has.includes(o.id), on = mine && (o.kind === 'room' ? !P.off.includes(o.id) : o.kind === 'cage' ? s.gear.cage === o.id : false), can = P.money >= o.price, sure = s.sure === 'buy:' + o.id; button('buy:' + o.id, x, y, 300, 122, on, sure ? RED : mine || can ? undefined : '#10293a');
      if (o.kind !== 'room') { g.fillStyle = o.kind === 'paint' ? css(hex(o.paint)) : CAGE[o.id]; g.beginPath(); g.arc(x + 270, y + 32, 15, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.6)'; g.stroke(); }
      left(g, o.name, x + 16, y + 32, 31, o.kind === 'room' ? 268 : 226, mine || can ? '#fff' : SOFT, 800); left(g, o.about, x + 16, y + 65, 22, 268, SOFT, 400); left(g, sure ? 'Press again to buy it' : mine ? o.kind === 'paint' ? 'Yours: in your gear' : on ? o.kind === 'cage' ? 'Yours, on your mask' : 'Yours, in the room' : o.kind === 'cage' ? 'Yours: press to wear' : 'Yours, put away' : euro(o.price), x + 16, y + 98, mine || sure ? 24 : 30, 268, mine ? GREEN : sure ? '#fff' : can ? YEL : '#8fa5b5');
    });
    button('page:' + (s.shopFrom ?? 'room'), 50, 880, 924, 106); text(g, 'Back', 512, 935, 46, '#fff', 'center');
  } };
}
