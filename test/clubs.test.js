import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUBS, ARENAS, cleanClub, selfOf, coloursOf, away, sameKit } from '../src/clubs.js';
import { HALLS, SPONSORS, hallOf, hallKey } from '../src/halls.js';
import { LOGOS } from '../src/crests.js';
import { TACTICS, POWER, tacticOf } from '../src/tactics.js';
import { makeFans, syllables, SONGS, BEAT } from '../src/fans.js';
import { VOWELS, sung, boo, ooh, clap, drum, applause } from '../src/crowd.js';
import { rng } from '../src/dice.js';

test('every team has a logo, a hall, sponsors and a way to play of its own', () => {
  assert.equal(HALLS.length, ARENAS); assert.equal(new Set(CLUBS.map(c => selfOf(c).logo)).size, CLUBS.length); assert.equal(new Set(CLUBS.map(c => selfOf(c).arena)).size, ARENAS); assert.equal(new Set(CLUBS.map(c => selfOf(c).style)).size, TACTICS.length); assert.equal(new Set(CLUBS.map(hallKey)).size, CLUBS.length);
  assert.equal(new Set(CLUBS.map(c => hallOf(c).ads.map(a => a[0]).join())).size, CLUBS.length); for (const name of ['TPS', 'ÄÄ', 'Q', '1234567890']) { const c = { name, paint: [2, 2, 2, 2] }, h = hallOf(c); assert.ok(h.ads.length > 2 && h.ads.every(a => SPONSORS.includes(a))); assert.equal(new Set(h.ads).size, h.ads.length); assert.ok(LOGOS.some(l => l.id === h.logo)); assert.deepEqual(hallOf(c), h); }
});
test('what you choose for a team is kept, and rubbish is not', () => {
  const c = cleanClub({ ...CLUBS[1], logo: 'bear', arena: 2, style: 'trap' }, CLUBS[1]); assert.deepEqual(selfOf(c), { logo: 'bear', arena: 2, style: 'trap' }); assert.deepEqual(selfOf(cleanClub({ ...CLUBS[1], logo: 'x', arena: 9, style: 5 }, CLUBS[1])), selfOf(CLUBS[1])); assert.ok(!sameKit(c, CLUBS[1]));
  const w = away({ ...CLUBS[0], name: 'THEM' }, CLUBS[0]); assert.notDeepEqual(w.paint, CLUBS[0].paint); assert.deepEqual(coloursOf(w), coloursOf(CLUBS[0]), 'the hall keeps its colours when the team wears its second jersey');
});
test('power plays: five places apart, all in the zone and in front of the goal line', () => {
  for (const id in POWER) for (const s of [1, -1]) for (const [w, v] of [[0, 0], [1, 1], [-1, -1], [1, -1]]) { const at = ['C', 'LW', 'RW', 'LD', 'RD'].map(r => POWER[id][r](s, w, v)); for (const [u, l] of at) { assert.ok(u > 9.2 && u < 24.5 && Math.abs(l) < 12.5, `${id} ${u} ${l}`); } at.forEach((a, i) => at.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.7, `${id}: ${a} and ${b}`))); }
  assert.ok(TACTICS.every(t => POWER[t.pp])); assert.equal(tacticOf('nothing').id, 'round');
});
const live = { phase: 'live', clock: null, lead: 0, u: 0 }, loud = (F, events, s = 1) => { const all = []; for (let i = 0; i < s * 60; i++) all.push(...F.step(1 / 60, i ? [] : events, live)); return all.map(o => o.what + o.who); };
test('the hall cheers for its own team, and boos the penalties against it', () => {
  for (const home of [0, 1]) {
    const F = () => makeFans({ home, names: ['VANTAA', 'GOOLI'], rnd: rng(4) }); let f = F(); assert.ok(loud(f, [{ k: 'goal', team: home }]).includes('cheer0')); assert.ok(f.lift[0] > 0.2, 'they stand up'); f = F(); const sad = loud(f, [{ k: 'goal', team: 1 - home }]); assert.ok(sad.includes('groan0') && sad.includes('cheer2') && !sad.includes('cheer0')); assert.ok(f.lift[0] < 0.05 && f.lift[2] > 0.2, 'only the visitors do');
    assert.ok(loud(F(), [{ k: 'penalty', team: home }]).includes('boo0')); assert.ok(!loud(F(), [{ k: 'penalty', team: 1 - home }]).includes('boo0')); assert.equal(loud(F(), [{ k: 'save', shot: { kmh: 90 } }])[0], home ? 'applause0' : 'ooh0');
  }
});
test('the ultras sing by themselves, on the beat, and never two songs at once', () => {
  const F = makeFans({ home: 1, names: ['VANTAA', 'GOOLI'], rnd: rng(9) }), kinds = new Set(); let was = null, most = 0; for (let i = 0; i < 60 * 300; i++) { const o = F.step(1 / 60, [], live); most = Math.max(most, o.length); if (F.song && F.song !== was) kinds.add(F.song.kind); was = F.song; for (const n of o) if (n.what === 'sing') assert.ok(VOWELS.includes(n.v)); for (const k of ['lift', 'hop', 'eager', 'scarf']) assert.ok(F[k].every(v => v >= 0 && v <= 1.01)); }
  assert.ok(kinds.size >= 3, [...kinds].join()); assert.ok(most <= 4); assert.deepEqual(syllables('GOOLI'), ['O', 'I']); assert.deepEqual(syllables('TPS'), ['O', 'E']); assert.ok(BEAT > 0.4 && SONGS.clap('X').every((n, i, l) => !i || n.at >= l[i - 1].at));
});
test('the voices: loud enough, no clicks at the ends', () => { for (const w of [...VOWELS.map(v => sung(24000, v)), boo(24000), ooh(24000), clap(24000), drum(24000), applause(24000)]) { let s = 0; for (const v of w) { assert.ok(Number.isFinite(v) && Math.abs(v) <= 1); s += v * v; } assert.ok(Math.sqrt(s / w.length) > 0.05); assert.ok(Math.abs(w.at(-1)) < 0.02); } });
