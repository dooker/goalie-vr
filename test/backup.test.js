import test from 'node:test';
import assert from 'node:assert/strict';
import { pack, read, restore, about, aboutText, from, fileName } from '../src/backup.js';
const shelf = (o = {}, room = 1e9) => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k), setItem: (k, v) => { if ([...m].reduce((s, [a, b]) => s + (a === k ? 0 : b.length), v.length) > room) throw new Error('full'); m.set(k, String(v)); }, all: () => Object.fromEntries(m) }; };
const mine = { 'goalie-trainer-v1': '{"shots":20}', 'goalie-trainer-rounds': '[[1],[2]]', 'goalie-trainer-games': '[[1]]', 'goalie-trainer-save:ab1': '{}', 'goalie-trainer-career': '{"career":{"year":3}}', 'goalie-trainer-coach': '{"done":7}' };

test('out of one browser and into another, and nothing of other pages', () => {
  const a = shelf({ ...mine, 'someone-else': 'secret' }), text = pack(a, 'v0.23.0', Date.UTC(2027, 0, 2)); assert.ok(!text.includes('secret')); const b = shelf({ other: 'stays', 'goalie-trainer-notes': '[]' }), f = read(text); assert.equal(f.at.slice(0, 10), '2027-01-02'); restore(b, f.data); assert.deepEqual(b.all(), { other: 'stays', ...mine });
  assert.deepEqual(about(f.data), { rounds: 2, games: 1, saves: 1, career: 3, challenges: 7 }); assert.equal(aboutText(about(f.data)), '2 rounds, 1 game, 1 kept save, a career in season 3, 7 challenges done'); assert.equal(aboutText(about({})), '0 rounds, 0 games, 0 kept saves, no career, 0 challenges done'); assert.match(fileName(new Date(2027, 0, 2)), /^i-gooli-2027-01-02\.json$/);
});
test('what is not a backup changes nothing', () => {
  for (const t of ['', 'x', '{}', 'null', '[]', '{"app":"i-gooli","v":1,"data":{}}', '{"app":"i-gooli","v":1,"data":{"goalie-trainer-v1":"{broken"}}', '{"app":"i-gooli","v":1,"data":{"evil":"1"}}', '{"app":"i-gooli","v":2,"data":{"goalie-trainer-v1":"{}"}}']) assert.throws(() => read(t), Error, t);
  const other = read('{"app":"i-gooli","v":1,"data":{"goalie-trainer-v1":"{}","evil":"1"}}'); assert.deepEqual(Object.keys(other.data), ['goalie-trainer-v1']);
});
test('a full browser: everything is as it was', () => { const b = shelf({ 'goalie-trainer-v1': '{"a":1}', other: 'x' }, 60), was = b.all(); assert.throws(() => restore(b, { 'goalie-trainer-v1': '{}', 'goalie-trainer-rounds': `[${'1,'.repeat(80)}1]` }), /no room/); assert.deepEqual(b.all(), was); assert.deepEqual(from(b), { 'goalie-trainer-v1': '{"a":1}' }); });
