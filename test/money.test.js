import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/money.js';
import * as C from '../src/career.js';
import { PAINTS, CAGES, cleanGear } from '../src/paint.js';
import { LEVELS } from '../src/play.js';
import { cleanCoach, howToGet, owns } from '../src/tasks.js';
import { newSeason, next, report } from '../src/season.js';
const plan = { games: 5, minutes: 5, periods: 3 }, con = o => ({ level: 1, strong: 0, deal: 'safe', plan, ...o });

test('better leagues and teams pay more, and so do longer games', () => {
  for (let l = 1; l < LEVELS.length; l++) assert.ok(M.contractOf(con({ level: l })).game > M.contractOf(con({ level: l - 1 })).game); assert.ok(M.contractOf(con({ strong: 1 })).game > M.contractOf(con({ strong: -1 })).game);
  assert.ok(M.contractOf(con({ plan: { minutes: 20, periods: 3 } })).game === 2 * M.contractOf(con()).game); const a = M.contractOf(con({ level: 4 })), b = M.contractOf(con({ level: 4, deal: 'bonus' })); assert.ok(b.game < a.game && b.bonus.every((o, i) => o.pay > a.bonus[i].pay));
});
test('what a game brings', () => {
  const night = { won: true, shots: 20, saves: 20, star: true, task: true, title: false }, all = M.payFor(con(), night), bad = M.payFor(con(), { won: false, shots: 20, saves: 12 }), c = M.contractOf(con()); assert.equal(bad.total, c.game); assert.equal(bad.parts.length, 1); assert.equal(all.parts.length, 5); assert.equal(all.total, all.parts.reduce((s, p) => s + p[1], 0));
  assert.equal(M.payFor(con(), { won: false, shots: 3, saves: 3 }).total, c.game, 'three shots are no shutout'); assert.equal(M.payFor(con(), { ...night, title: true }).total, all.total + c.title); assert.ok(M.cupPay(con(), 1) > M.cupPay(con(), 3) && M.cupPay(con(), 4) === 0); assert.equal(M.euro(1234567), '€1,234,567'); assert.equal(M.euro(950), '€950');
});
test('buying: only with the money, only once, and it stays through a save', () => {
  let P = M.cleanPurse(null); assert.equal(M.buy(P, 'plant'), null); P = M.earn(P, { total: 500, parts: [['The game', 500]] }); P = M.buy(P, 'plant'); assert.equal(P.money, 350); assert.equal(M.buy(P, 'plant'), null); assert.equal(M.buy(P, 'nothing'), null); assert.deepEqual(M.inTheRoom(P), ['plant']); P = M.putAway(P, 'plant'); assert.deepEqual(M.inTheRoom(P), []); assert.deepEqual(M.cleanPurse(JSON.parse(JSON.stringify(P))), P); P = M.putAway(P, 'plant'); assert.deepEqual(M.inTheRoom(P), ['plant']);
  assert.deepEqual(M.cleanPurse({ money: -5, has: ['x', 'sofa'], off: ['neon'], last: { parts: 'x' } }), { v: 1, money: 0, earned: 0, has: ['sofa'], off: [], last: null });
});
test('the goods fit the gear, and nothing that was free costs money', () => {
  assert.equal(new Set(M.GOODS.map(g => g.id)).size, M.GOODS.length); for (const g of M.GOODS) { if (g.kind === 'paint') assert.equal(PAINTS[g.paint][0], g.name); if (g.kind === 'cage') assert.ok(CAGES.includes(g.id)); } const c = cleanCoach(null); for (let i = 0; i < 12; i++) assert.ok(owns(c, 'paint', i)); assert.ok(!owns(c, 'paint', 16)); assert.ok(howToGet(c, 'paint', 16)); c.goods = ['lime']; assert.ok(owns(c, 'paint', 16) && !owns(c, 'paint', 17));
  assert.equal(cleanGear({ cage: 'gold' }).cage, 'gold'); assert.ok(!('cage' in cleanGear({ cage: 'x' })));
});
test('the contract is part of the career, and a career from before has one too', () => {
  let c = C.newCareer(plan, undefined, 7); assert.equal(c.deal, 'safe'); const old = JSON.parse(JSON.stringify(c)); delete old.deal; assert.equal(C.cleanCareer(old).deal, 'safe'); let S = c.now; while (next(S)) S = report(S, { us: 3, them: 1, how: '', shots: 25, saves: 24, star: true }); c = { ...c, now: S }; const d = C.sign(c, 0, 0, 'bonus'); assert.equal(d.year, 2); assert.equal(d.deal, 'bonus'); assert.equal(C.sign(c, 0, 0).deal, 'safe'); assert.equal(C.cleanCareer(JSON.parse(JSON.stringify(d))).deal, 'bonus');
});
test('it takes seasons, not years, to buy it all', () => { const all = M.GOODS.reduce((s, g) => s + g.price, 0); let sum = 0, games = 0; for (let l = 1; sum < all; l = Math.min(5, l + 1)) for (let i = 0; i < 12; i++) { games++; sum += M.payFor(con({ level: l }), { won: i % 2 === 0, shots: 20, saves: i % 4 ? 17 : 19, star: i % 3 === 0, task: i % 2 === 1 }).total; } assert.ok(games > 40 && games < 130, `${games} games`); });
