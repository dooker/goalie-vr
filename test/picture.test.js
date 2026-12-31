import test from 'node:test';
import assert from 'node:assert/strict';
import { PICTURES, STEPS, cleanAuto, learn, makeWatch, pictureOf, TOO_MANY, digs } from '../src/picture.js';
import { makeFans, isSoft } from '../src/fans.js';
import { rng } from '../src/dice.js';
const play = (W, seconds, late, rate = 90) => { let t = 0, i = 0; const said = []; while (t < seconds) { const gap = (++i * late) % 1 < late ? 2 / rate : 1 / rate; t += gap; const w = W.step(gap, rate); if (w) said.push(w); } return said; };

test('auto: down when too many pictures come late, up after a long good time, and never up to what was too much', () => {
  assert.deepEqual(play(makeWatch(), 60, 0.3), ['slow']); assert.deepEqual(play(makeWatch(), 60, 0.05), []); assert.deepEqual(play(makeWatch(), 300, 0), ['fine']); assert.ok(TOO_MANY < 0.3);
  assert.equal(pictureOf('auto', null), 'sharp'); let a = learn(null, 'fine', 1); assert.equal(pictureOf('auto', a), 'finest'); a = learn(a, 'slow', 2); assert.equal(pictureOf('auto', a), 'sharp'); a = learn(a, 'fine', 1); assert.equal(pictureOf('auto', a), 'sharp'); a = learn(a, 'slow', 1); assert.equal(pictureOf('auto', a), 'smooth'); assert.equal(pictureOf('auto', learn(a, 'slow', 0)), 'smooth');
});
test('a break does not count as late pictures', () => { const W = makeWatch(); for (let i = 0; i < 50; i++) { assert.equal(W.step(0.4, 90), ''); for (let k = 0; k < 90; k++) W.step(1 / 90, 90); } assert.ok(!W.share); });
test('what is saved may be anything', () => { for (const o of [null, 5, {}, { step: 9 }, { step: -1, most: 'x' }, { step: 2, most: 0 }]) { const a = cleanAuto(o); assert.ok(STEPS[a.step] && a.step <= a.most); } assert.equal(pictureOf('nonsense', null), 'sharp'); assert.ok(PICTURES.smooth.scale < PICTURES.sharp.scale && PICTURES.sharp.scale < PICTURES.finest.scale); });
test('snow flies when somebody brakes, not while he glides', () => { assert.equal(digs({ vx: 6, vz: 0 }, { vx: 6, vz: 0 }), 0); assert.equal(digs({ vx: 1, vz: 0 }, { vx: 0, vz: 0 }), 0); assert.ok(digs({ vx: 6, vz: 0 }, { vx: 5.3, vz: 0 }) > 0.9); });

const S = { phase: 'live', clock: null, lead: 0, u: 0 }, fans = home => makeFans({ home, names: ['VANTAA', 'GOOLI'], rnd: rng(4) }), hear = (F, events, s = 3, o = {}) => { const out = []; for (let i = 0; i < s * 60; i++) out.push(...F.step(1 / 60, i ? [] : events, { ...S, ...o }).map(n => ({ ...n, t: i / 60 }))); return out; }, big = { k: 'save', shot: { kmh: 95 }, big: true }, weak = { kmh: 40, from: { x: 0, z: -19 } }, good = { kmh: 100, from: { x: 1, z: -6 } };
test('a big save: they clap and cheer; a small one: much less', () => { const a = fans(1), A = hear(a, [big], 1); assert.ok(A.some(n => n.what === 'cheer') && A.some(n => n.what === 'applause' && n.loud > 0.8)); assert.ok(a.claps[0] > 0.5 && a.claps[1] > 0.5 && a.lift[0] > 0.2); const b = fans(1), B = hear(b, [{ k: 'save', shot: { kmh: 40 } }], 1); assert.ok(!B.some(n => n.what === 'cheer')); assert.ok(a.mood > b.mood); });
test('a soft goal: a groan first, then boos; a good shot: no boos', () => {
  const F = fans(1), A = hear(F, [{ k: 'goal', team: 0, shot: weak }], 2.4), boo = A.find(n => n.what === 'boo'); assert.ok(boo && boo.t > 0.8); assert.ok(F.jeer[0] > 0.3 && F.mood < 0); assert.ok(!hear(fans(1), [{ k: 'goal', team: 0, shot: good }]).some(n => n.what === 'boo'));
  assert.ok(isSoft(weak) && !isSoft(good) && !isSoft({ ...weak, next: {} }) && !isSoft(null)); assert.ok(!hear(fans(0), [{ k: 'goal', team: 0, shot: weak }]).some(n => n.what === 'boo'), 'away, they like it');
});
test('a bad game: boos at the horn and at the end, and some go home; a good one: nobody leaves', () => {
  assert.ok(hear(fans(1), [{ k: 'horn' }], 2, { lead: -3 }).some(n => n.what === 'boo')); assert.ok(!hear(fans(1), [{ k: 'horn' }], 2, { lead: 2 }).some(n => n.what === 'boo'));
  const F = fans(1); hear(F, [], 40, { lead: -5, clock: 100 }); assert.ok(F.gone > 0.2 && F.gone < 0.6); const G = fans(1); hear(G, [], 40, { lead: 3, clock: 100 }); assert.equal(G.gone, 0); assert.ok(hear(F, [{ k: 'over', winner: 0 }], 7, { lead: -5 }).filter(n => n.what === 'boo').length >= 3);
});
