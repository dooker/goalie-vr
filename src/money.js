// Contract and money: in a career you are paid for every game you play, with bonuses, and you spend it on your gear and your dressing room. Pure.
// The contract is part of the career (career.js: `deal`); the purse and what you bought are kept beside it, so a new career keeps them.
// Everything here is extra: nothing that was free before may ever cost money.
import { LEVELS } from './play.js';
export const PURSE = 'goalie-trainer-purse';
const PAY = [40, 60, 90, 130, 190, 270], TEAM = { 1: 1.15, 0: 1, '-1': 0.9 }; // euros for a game of fifteen minutes in each league; more in a better team
export const DEALS = { safe: { name: 'Safe', about: 'full pay, normal bonuses', pay: 1, bonus: 1 }, bonus: { name: 'All on you', about: '60% pay, double bonuses', pay: 0.6, bonus: 2 } }, dealOf = id => (DEALS[id] ? id : 'safe');
const BONUS = { win: ['A win', 0.2], shutout: ['No goals against', 0.6], sharp: ['92% or better', 0.3], star: ['One of the three stars', 0.4], task: ['The coach’s challenge', 0.25] }, SHOTS = 10; // a share of your pay; the first two about shots need this many
const fives = v => Math.max(5, Math.round(v / 5) * 5), long = minutes => Math.min(2, Math.sqrt(Math.max(1, minutes) / 15)); // a longer game pays more, but not as much more as it is longer
export const euro = n => '€' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
// o: { level, strong, deal, plan: { minutes, periods } }. Returns what the contract says.
export function contractOf(o) {
  const D = DEALS[dealOf(o.deal)], full = PAY[o.level] * TEAM[o.strong ?? 0] * long((o.plan?.minutes ?? 5) * (o.plan?.periods ?? 3)); return { game: fives(full * D.pay), bonus: Object.entries(BONUS).map(([id, [name, k]]) => ({ id, name, pay: fives(full * k * D.bonus) })), title: fives(full * 5), deal: dealOf(o.deal) };
}
// After a game you played. e: { won, shots, saves, star, task, title: you became champion with it }. Returns { total, parts: [[name, euros], …] }.
export function payFor(C, e) {
  const c = contractOf(C), got = { win: e.won, shutout: e.shots >= SHOTS && e.saves >= e.shots, sharp: e.shots >= SHOTS && e.saves < e.shots && e.saves / e.shots >= 0.92, star: e.star, task: e.task }, parts = [['The game', c.game], ...c.bonus.filter(b => got[b.id]).map(b => [b.name, b.pay])]; if (e.title) parts.push(['Champions', c.title]);
  return { total: parts.reduce((s, p) => s + p[1], 0), parts };
}
export const cupPay = (C, place) => (place <= 3 ? fives(contractOf(C).title * [1.4, 0.9, 0.6][place - 1]) : 0); // a medal with the national team
/* ---------- the shop ---------- */
// kind: cage (of your mask), paint (a place in PAINTS), room (room.js builds it)
export const GOODS = [
  { id: 'plant', kind: 'room', name: 'A plant', about: 'It never misses a game', price: 150 }, { id: 'black', kind: 'cage', name: 'Black cage', about: 'For your mask', price: 200 }, { id: 'lime', kind: 'paint', paint: 16, name: 'Lime', about: 'A color to paint with', price: 250 },
  { id: 'stereo', kind: 'room', name: 'Stereo', about: 'Under the board', price: 400 }, { id: 'copper', kind: 'paint', paint: 17, name: 'Copper', about: 'A color to paint with', price: 500 }, { id: 'fridge', kind: 'room', name: 'Fridge', about: 'Cold drinks for the team', price: 700 },
  { id: 'sofa', kind: 'room', name: 'Leather sofa', about: 'By the wall on your right', price: 1000 }, { id: 'neon', kind: 'room', name: 'Neon sign', about: 'The name of your team, on your left', price: 1400 }, { id: 'gold', kind: 'cage', name: 'Golden cage', about: 'For your mask', price: 1800 },
  { id: 'arcade', kind: 'room', name: 'Arcade machine', about: 'By the wall on your left', price: 2200 }, { id: 'wood', kind: 'room', name: 'Wooden floor', about: 'Instead of rubber', price: 2800 }, { id: 'throne', kind: 'room', name: 'Golden place', about: 'Your own, in gold and light', price: 4000 },
];
export const goodOf = id => GOODS.find(o => o.id === id);
export const cleanPurse = o => { const int = v => (Number.isInteger(v) && v > 0 ? Math.min(v, 1e9) : 0), has = GOODS.map(g => g.id).filter(id => Array.isArray(o?.has) && o.has.includes(id)); return { v: 1, money: int(o?.money), earned: Math.max(int(o?.earned), int(o?.money)), has, off: has.filter(id => Array.isArray(o?.off) && o.off.includes(id)), last: Array.isArray(o?.last?.parts) && o.last.parts.every(p => Array.isArray(p) && typeof p[0] === 'string' && int(p[1])) ? { total: int(o.last.total), parts: o.last.parts.slice(0, 9).map(p => [p[0].slice(0, 40), p[1]]) } : null }; };
export const earn = (P, pay) => ({ ...P, money: P.money + pay.total, earned: P.earned + pay.total, last: pay });
// Buys it, or null when you cannot. off: things of the room you put away.
export function buy(P, id) { const g = goodOf(id); return !g || P.has.includes(id) || P.money < g.price ? null : { ...P, money: P.money - g.price, has: [...P.has, id] }; }
export const putAway = (P, id) => (P.has.includes(id) ? { ...P, off: P.off.includes(id) ? P.off.filter(o => o !== id) : [...P.off, id] } : P);
export const inTheRoom = P => GOODS.filter(g => g.kind === 'room' && P.has.includes(g.id) && !P.off.includes(g.id)).map(g => g.id);
export const contractLine = C => `${euro(contractOf(C).game)} a game in ${LEVELS[C.level].name}`;
