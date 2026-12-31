import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST, SIZES, cleanArt, compact, lengthOf, line, makeArt, mirrorOf, paintArt } from '../src/brushes.js';
import { MASKS, paintMask, painted, setArt } from '../src/masks.js';
import { owns, howToGet, cleanCoach } from '../src/tasks.js';
const sheet = () => { const dots = []; let style = ''; return { dots, set fillStyle(v) { style = v; }, get fillStyle() { return style; }, beginPath() {}, fill() {}, fillRect() { dots.length = 0; dots.push({ all: style }); }, ellipse(x, y, rx, ry) { for (const v of [x, y, rx, ry]) assert.ok(Number.isFinite(v)); dots.push({ x, y, rx, ry, c: style }); } }; };

test('a stroke goes the short way round, on both sides, and closes at the seam', () => {
  const A = makeArt(); A.begin(7, 2, true, 980, 300); assert.ok(A.to(20, 300)); A.end(); assert.equal(mirrorOf(980), 520); const g = sheet(); paintArt(g, 1000, 500, A.list, () => {});
  const x = g.dots.map(d => d.x); assert.ok(x.every(v => v < 60 || v > 940 || v > 440 && v < 560), 'nothing in between'); assert.ok(x.some(v => v < 30) && x.some(v => v > 970) && x.some(v => v > 490 && v < 510)); const d = g.dots[0]; assert.ok(d.ry > 20 && d.rx > d.ry * 0.5);
  const f = sheet(); line(f, 1000, 500, A.list[0], [250, 100], [250, 900]); const rx = f.dots.map(o => o.rx); assert.ok(Math.max(...rx) > Math.min(...rx) * 2, 'as wide at the back of the head as in front');
});
test('undo, fill, start from a mask; and only what can be seen is saved', () => {
  const A = makeArt(); assert.equal(A.undo(), null); A.base('tiger'); A.begin(1, 1, false, 100, 100); A.to(200, 200); A.end(); assert.equal(A.to(300, 300), null); assert.equal(A.last(), 'tiger'); A.fill(4); A.begin(2, 0, true, 5, 5); A.end(); assert.equal(A.list.length, 4); assert.deepEqual(compact(A.list), A.list.slice(2)); A.undo(); A.undo(); assert.equal(compact(A.list).length, 2); let based = ''; paintArt(sheet(), 512, 256, A.list, id => { based = id; }); assert.equal(based, 'tiger');
  assert.deepEqual(cleanArt(JSON.parse(JSON.stringify(A.list)), id => MASKS.some(m => m.id === id)), A.list); assert.deepEqual(cleanArt([{ c: 99, f: 1 }, { c: 1, s: 9, p: [1, 2] }, { c: 1, s: 1, p: [1] }, { c: 1, s: 1, p: [1, 2000] }, { b: 'evil' }, null, 'x'], id => id === 'tiger'), []); assert.deepEqual(cleanArt('x'), []);
});
test('it never grows without end', () => { const A = makeArt(); for (let n = 0; n < 400 && !A.full; n++) { A.begin(1, 0, false, n % 1000, 10); for (let i = 0; i < 60; i++) A.to((n + i * 16) % 1000, 10 + i * 16); A.end(); } assert.ok(A.full); assert.ok(lengthOf(A.list) <= MOST + 2); assert.ok(JSON.stringify(A.list).length < 90000); assert.equal(cleanArt(A.list).length, A.list.length); A.undo(); assert.ok(!A.full); assert.ok(SIZES.every((s, i) => !i || s > SIZES[i - 1])); });
test('it is yours once you painted something', () => { const c = cleanCoach(null); setArt([]); assert.ok(!painted() && !owns(c, 'mask', 'own')); assert.ok(howToGet(c, 'mask', 'own')); const A = makeArt(); A.fill(3); A.begin(5, 3, true, 400, 400); setArt(A.list); assert.ok(owns(c, 'mask', 'own')); assert.equal(howToGet(c, 'mask', 'own'), ''); const g = sheet(), G = new Proxy(g, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } }); paintMask(G, 512, 256, 'own', 0, 0); assert.ok(g.dots.some(d => d.x)); setArt([]); });
