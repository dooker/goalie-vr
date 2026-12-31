import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeCaller, bitsOf, sizeOfGoal, sizeOfSave, BREATH } from '../src/caller.js';
import { ANNOUNCERS, announcerOf } from '../src/announcers.js';
import { HALLS, OUTSIDE } from '../src/halls.js';
import { isBig } from '../src/keeps.js';
import { makeMatch } from '../src/match.js';
import { rng } from '../src/dice.js';
const IDS = Object.keys(ANNOUNCERS), S = { score: [1, 2], period: 1, periods: 3, t: 100, worth: 1.4, before: [] }, NAMES = ['TUNTURI', 'REVONTULI'], bank = id => { const b = fs.readFileSync(new URL(`../assets/voices/${id}.bin`, import.meta.url)), n = b.readUInt32LE(0); return { list: JSON.parse(b.subarray(4, 4 + n)), size: b.length - 4 - n }; }, goal = { k: 'goal', team: 1, by: '19', shot: { kmh: 95, how: 'wrist', from: { x: 1, z: -6 } } };

test('every hall has an announcer of its own, and nobody borrows the words of another', () => {
  const at = [...HALLS, ...OUTSIDE].map(h => announcerOf(h.id)); assert.equal(new Set(at).size, HALLS.length + OUTSIDE.length); assert.equal(new Set(IDS.map(i => ANNOUNCERS[i].name)).size, IDS.length);
  for (const a of IDS) for (const b of IDS) if (a < b) { const A = ANNOUNCERS[a], B = ANNOUNCERS[b], big = X => [...X.save.slice(2).flat(), ...X.goal.slice(3).flat(), ...X.hero]; assert.equal(big(A).filter(t => big(B).includes(t)).length, 0, `${a} and ${b}`); }
});
test('every piece was recorded, and nothing else: after a change run tools/bake-voice.mjs', () => {
  for (const id of IDS) { const { list, size } = bank(id); assert.deepEqual(Object.keys(list).sort(), bitsOf(id).map(b => b[0]).sort(), id); let end = 0; for (const t in list) { const [at, n] = list[t]; assert.equal(at, end); assert.ok(n > 1200 && n < 60000, `${id}, ${t}: ${n} bytes`); end += n; } assert.equal(end, size); }
});
test('a goal: who, which number, how, and the score from the leader', () => {
  const c = makeCaller({ names: NAMES }); assert.match(c({ ...goal, how: 'power play' }, S).text, /! On the power play! Revontuli! number 19 It is now 2 to 1, Revontuli!$/); assert.match(c({ ...goal, team: 0, by: '7' }, { ...S, score: [2, 2] }).text, /Tunturi! number 7 All tied up at 2!$/); assert.match(c({ ...goal, by: '7' }, { ...S, score: [2, 14] }).text, /number 7$/, 'more goals than were recorded: the score is left out');
  assert.equal(c({ k: 'star', i: 0, you: true, team: 1 }, S).wait, true); assert.equal(c({ k: 'boards' }, S), null); assert.equal(c({ k: 'horn' }, { ...S, period: 3 }), null);
});
test('the bigger the goal, the bigger the call: from one more in a rout to the winner in overtime', () => {
  const at = (o, e = {}) => sizeOfGoal({ ...goal, ...e }, { ...S, ...o }); assert.equal(at({ score: [0, 5] }), 1); assert.equal(at({}, { how: 'empty net' }), 1); assert.equal(at({}, { shot: { kmh: 40, from: { x: 0, z: -19 } } }), 1); assert.equal(at({}), 2); assert.equal(at({ period: 3 }), 3); assert.equal(at({}, { how: 'short-handed' }), 3); assert.equal(at({ hat: true }), 3); assert.equal(at({ period: 3, close: true }), 4); assert.equal(at({ extra: true }), 4);
  const c = makeCaller({ names: NAMES }), l = c(goal, { ...S, extra: true }); assert.equal(l.size, 4); assert.ok(l.bits.includes(BREATH)); assert.ok(l.bits.includes('Revontuli!!')); assert.ok(l.bits.includes('in overtime!')); assert.ok(ANNOUNCERS.big.hero.includes(l.bits.at(-1))); assert.equal(c({ k: 'over', winner: 1, how: 'overtime' }, { ...S, extra: true }).wait, true, 'he finishes first');
});
test('a penalty shot that wins in overtime is a winner like any other; a goal in the shootout is not', () => { const c = makeCaller({ names: NAMES }), o = { ...goal, solo: true }; assert.equal(c({ ...o, pen: true }, { ...S, extra: true }).size, 4); assert.equal(c(o, S).size, 2); });
test('three goals by one man', () => { const c = makeCaller({ names: NAMES }); c(goal, S); c(goal, S); const l = c(goal, S); assert.match(l.text, /hat trick/); assert.ok(l.size >= 3); assert.doesNotMatch(c(goal, S).text, /hat trick/); });
test('the bigger the save, the bigger the call', () => {
  const before = [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3], at = (w, o) => sizeOfSave(w, before, o); assert.equal(at(0.5), 0); assert.equal(at(0.95), 1); assert.equal(at(1.15), 2); assert.equal(at(1.5), 3); assert.equal(at(1.5, { extra: true }), 4); assert.equal(at(1.5, { close: true }), 4); assert.equal(at(0.5, { extra: true }), 0, 'an easy one stays an easy one'); assert.ok(at(0.5, { alone: true }) >= 2); assert.equal(at(1.15, { again: true }), 3);
  assert.equal(sizeOfSave(1.5, [], { speed: 95 }), 1, 'in a fast league that is a good one, not a great one'); let was = -1; for (let w = 0; w < 3; w += 0.05) { const s = sizeOfSave(w, []); assert.ok(s >= was); was = s; } assert.equal(was, 3);
});
test('routine saves are said in passing, now and then; a big one always', () => {
  const c = makeCaller({ names: NAMES }); let said = 0; for (let i = 0; i < 20; i++) { const l = c({ k: 'save', part: 'pad' }, { ...S, t: 100 + i * 5, worth: 0.3 }); if (l) { said++; assert.equal(l.size, 0); assert.ok(l.rank < 1); } } assert.ok(said >= 4 && said <= 12, 'said ' + said);
  const l = c({ k: 'save', part: 'glove' }, { ...S, t: 201, worth: 2.4 }); assert.equal(l.size, 3); assert.ok(ANNOUNCERS.big.glove[3].includes(l.bits[0])); assert.ok(ANNOUNCERS.big.again.includes(c({ k: 'save', part: 'pad' }, { ...S, t: 202, worth: 1.3 }).bits[0]));
});
test('what is said in passing does not come round again at once, also when others went unsaid', () => {
  const c = makeCaller({ names: NAMES, hall: 'stadium' }), said = []; for (let i = 0; i < 90; i++) { const l = c(i % 3 ? { k: 'check' } : { k: 'stop', shot: { kmh: 100 } }, { ...S, extra: true, t: 100 + i * 4.1 }); if (l) said.push(l); } assert.ok(said.length > 20); const last = {}; for (const l of said) { const key = l.size; assert.notEqual(l.text, last[key]); last[key] = l.text; }
});
test('Old Eddie loves the home team: he suffers when the others score', () => {
  const c = makeCaller({ names: NAMES, hall: 'barn' }), A = ANNOUNCERS.barn, sad = A.sad.flat(), glad = A.goal.flat(); assert.ok(sad.includes(c({ ...goal, team: 0 }, S).bits[0])); assert.ok(glad.includes(c(goal, S).bits[0])); const l = c({ ...goal, team: 0 }, { ...S, extra: true }); assert.ok(sad.includes(l.bits[0]) && !A.hero.some(h => l.bits.includes(h)));
  assert.ok(sad.includes(makeCaller({ names: NAMES, hall: 'barn', home: 0 })(goal, S).bits[0]), 'in his barn you are the visitors');
});
test('nobody says he or him of the goalie: that is you', () => { for (const id of IDS) for (const k of ['save', 'glove', 'again']) for (const t of ANNOUNCERS[id][k].flat()) assert.doesNotMatch(t, /^(And )?(he|she)\b|\b(he|she) (stands|saved|is a wall)|bless (him|her)/i, t); });
test('a team with a name of your own is the home team or the visitors', () => {
  const c = makeCaller({ names: ['POLAR BEARS', 'TUNTURI'], home: 0 }); assert.equal(c({ k: 'period', period: 1 }, S).text, 'What a night for hockey! the home team against Tunturi! Here we go!'); assert.match(makeCaller({ names: ['POLAR BEARS', 'TUNTURI'], home: 1 })({ k: 'penalty', team: 0, no: '44', name: 'Hooking' }, S).text, /^Two minutes for the visitors number 44 Hooking!$/);
});
test('the winner is named, also when only the shootout decides', () => {
  const c = makeCaller({ names: NAMES }); assert.match(c({ k: 'over', winner: 1, how: 'overtime' }, { ...S, score: [2, 3] }).text, /Revontuli! in overtime! The final score: 3 to 2!$/); assert.match(c({ k: 'over', winner: 0, how: 'shootout' }, { ...S, score: [2, 2] }).text, /Tunturi! in the shootout!$/); assert.equal(c({ k: 'over', winner: 1, how: '' }, { ...S, score: [0, 5] }).size, 1);
});
test('whole games, every announcer: always something that was recorded, never two things in a row the same, and not always talking', () => {
  IDS.forEach((id, i0) => { const { list } = bank(id), M = makeMatch({ minutes: 5, periods: 1, level: i0, heat: 1, rnd: rng(i0 + 1) }), c = makeCaller({ names: ['TUNTURI', 'POLAR BEARS'], hall: id }), sizes = new Set(), before = []; let said = 0, i = 0, was = '';
    for (; i < 60 * 60 * 30 && M.phase !== 'over'; i++) for (const e of M.step(1 / 60, null)) { const worth = (i % 23) / 10, l = c(e.k === 'goal' && !e.solo ? { ...e, how: M.goals.at(-1)?.how } : e, { score: M.score, period: M.period, periods: M.periods, t: M.t, extra: M.extra, worth, before }); if (e.k === 'save') before.push(worth); if (l) { said++; sizes.add(l.size); assert.ok(l.bits.length, e.k); for (const b of l.bits) assert.ok(b === BREATH || list[b], `${id}: ${b}`); assert.doesNotMatch(l.text, /undefined|NaN|null/); if (l.size > 1) assert.notEqual(l.text, was); was = l.text; } }
    assert.equal(M.phase, 'over'); assert.ok(said > 6 && said < i / 60 / 5, `${id}: ${said} lines in ${Math.round(i / 60)} s`); assert.ok(sizes.size >= 3, [...sizes].join()); });
});
test('a big save is one that beats most of the others in that game, in every league', () => { assert.ok(!isBig(1, [])); assert.ok(isBig(1.4, [])); assert.ok(isBig(0.9, [0.5, 0.6, 0.7, 1])); assert.ok(!isBig(0.7, [0.5, 0.6, 0.7, 1])); });
