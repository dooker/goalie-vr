import test from 'node:test';
import assert from 'node:assert/strict';
import { OLD, HAIR, oldGear, songOf, isOld } from '../src/oldtime.js';
import { cleanGear, hex, tints } from '../src/paint.js';
import { hallOf, hallKey, outsideOf, PLACES } from '../src/halls.js';
import { announcerOf } from '../src/announcers.js';
import { CLUBS } from '../src/clubs.js';
import { siren } from '../src/horn.js';

test('the old rink belongs to the same team, and is a place of its own', () => {
  assert.equal(outsideOf(OLD), OLD); assert.equal(new Set(PLACES.map(p => p.id)).size, 3);
  for (const c of CLUBS) { const h = hallOf(c), o = hallOf(c, OLD); assert.equal(o.kind, 'old'); assert.equal(o.logo, h.logo); assert.notEqual(hallKey(c), hallKey(c, OLD)); assert.ok(!/undefined/.test(o.name)); }
  assert.equal(announcerOf('old'), 'barn'); assert.ok(isOld(OLD) && !isOld('lake') && !isOld(null));
});

test('leather is only worn: your own gear stays as it is, and so does your jersey', () => {
  const mine = cleanGear({ pads: { make: 'routa', name: 'ME', paint: [7, 0, 3, 9, 4, 4, 4, 4] }, cage: 'gold' }), was = JSON.stringify(mine), old = oldGear(mine);
  assert.equal(JSON.stringify(mine), was); assert.deepEqual(old.jersey.paint, mine.jersey.paint); assert.deepEqual(cleanGear(old), old, 'a set the game can wear');
  for (const p of ['pads', 'glove', 'blocker']) { assert.equal(hex(old[p].paint[0]), 0x8a5a34); assert.equal(old[p].name, ''); assert.ok(tints(p, old[p]).every(Number.isInteger)); }
});

test('an organ instead of the goal song, unless you want no music', () => {
  assert.equal(songOf('disco', true), 'organ'); assert.equal(songOf('disco', false), 'disco'); assert.equal(songOf('none', true), 'none'); assert.ok(HAIR.length > 3);
});

test('the siren starts and ends in silence and never clips', () => {
  const w = siren(8000); assert.ok(w.every(v => Number.isFinite(v) && Math.abs(v) <= 1)); assert.ok(Math.abs(w[0]) < 0.01 && Math.abs(w.at(-1)) < 0.01); assert.ok(Math.max(...w.slice(8000, 14000)) > 0.5);
});
