import test from 'node:test';
import assert from 'node:assert/strict';
import { BIG, MOST, SHAPES, SIZES, cleanArt, compact, lengthOf, line, makeArt, mirrorOf, paintArt, upFrom } from '../src/brushes.js';
import { MASKS, paintMask, painted, setArt } from '../src/masks.js';
import { owns, howToGet, cleanCoach } from '../src/tasks.js';
const sheet = () => { const dots = []; let style = ''; return { dots, set fillStyle(v) { style = v; }, get fillStyle() { return style; }, beginPath() {}, fill() {}, fillRect() { dots.length = 0; dots.push({ all: style }); }, ellipse(x, y, rx, ry) { for (const v of [x, y, rx, ry]) assert.ok(Number.isFinite(v)); dots.push({ x, y, rx, ry, c: style }); } }; };

test('a stroke goes the short way round, on both sides, and closes at the seam', () => {
  const A = makeArt(); A.begin(7, 2, true, 980, 300); assert.ok(A.to(20, 300)); A.end(); assert.equal(mirrorOf(980), 520); const g = sheet(); paintArt(g, 1000, 500, A.list, () => {});
  const x = g.dots.map(d => d.x); assert.ok(x.every(v => v < 60 || v > 940 || v > 440 && v < 560), 'nothing in between'); assert.ok(x.some(v => v < 30) && x.some(v => v > 970) && x.some(v => v > 490 && v < 510)); const d = g.dots[0]; assert.ok(d.ry > 20 && d.rx > d.ry * 0.5);
  const f = sheet(); line(f, 1000, 500, A.list[0], [250, 100], [250, 900]); const rx = f.dots.map(o => o.rx); assert.ok(Math.max(...rx) > Math.min(...rx) * 2, 'as wide at the back of the head as in front');
});
test('undo, fill, start from a mask; and only what can be seen is saved', () => {
  const A = makeArt(); assert.equal(A.undo(), null); A.base('tiger'); A.begin(1, 1, false, 100, 100); A.to(200, 200); A.end(); assert.equal(A.to(300, 300), null); assert.equal(A.last(), 'tiger'); A.fill(4); A.begin(2, 0, true, 5, 5); A.end(); assert.equal(A.list.length, 2); assert.deepEqual(compact(A.list), A.list); A.undo(); A.undo(); assert.equal(A.list.length, 2, 'what the fill covered is back'); let based = ''; paintArt(sheet(), 512, 256, A.list, id => { based = id; }); assert.equal(based, 'tiger');
  assert.deepEqual(cleanArt(JSON.parse(JSON.stringify(A.list)), id => MASKS.some(m => m.id === id)), A.list); assert.deepEqual(cleanArt([{ c: 99, f: 1 }, { c: 1, s: 9, p: [1, 2] }, { c: 1, s: 1, p: [1] }, { c: 1, s: 1, p: [1, 2000] }, { b: 'evil' }, null, 'x'], id => id === 'tiger'), []); assert.deepEqual(cleanArt('x'), []);
});
test('it never grows without end', () => { const A = makeArt(); for (let n = 0; n < 400 && !A.full; n++) { A.begin(1, 0, false, n % 1000, 10); for (let i = 0; i < 60; i++) A.to((n + i * 16) % 1000, 10 + i * 16); A.end(); } assert.ok(A.full); assert.ok(lengthOf(A.list) <= MOST + 2); assert.ok(JSON.stringify(A.list).length < 90000); assert.equal(cleanArt(A.list).length, A.list.length); A.undo(); assert.ok(!A.full); assert.ok(SIZES.every((s, i) => !i || s > SIZES[i - 1])); });
test('it is yours once you painted something', () => { const c = cleanCoach(null); setArt([]); assert.ok(!painted() && !owns(c, 'mask', 'own')); assert.ok(howToGet(c, 'mask', 'own')); const A = makeArt(); A.fill(3); A.begin(5, 3, true, 400, 400); setArt(A.list); assert.ok(owns(c, 'mask', 'own')); assert.equal(howToGet(c, 'mask', 'own'), ''); const g = sheet(), G = new Proxy(g, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => { o[k] = v; return true; } }); paintMask(G, 512, 256, 'own', 0, 0); assert.ok(g.dots.some(d => d.x)); setArt([]); });
test('shapes: put on, taken along, colored, turned, removed, and every step can be undone', () => {
  const A = makeArt(); A.fill(4); assert.equal(A.add(4, 7, 2, 10, true, 200, 500), 'all'); const first = A.sel; assert.ok(!A.free(200, 500) && A.free(400, 500)); A.change({ c: 9 }); A.change({ t: A.sel.t + 15 }); A.change({ z: 3 }); assert.deepEqual({ ...A.sel }, { k: 4, c: 9, z: 3, t: 25, m: 1, p: [200, 500] }); assert.equal(A.list.length, 2);
  assert.equal(A.pick(600, 100), null); assert.equal(A.sel, null); assert.equal(A.pick(203, 502), 'all'); A.move(243, 552, 5); assert.deepEqual(A.sel.p, [240, 550]); assert.equal(A.sel.t, 30); A.undo(); assert.deepEqual(A.list[1].p, [200, 500], 'one undo for the whole way');
  assert.equal(A.pick(mirrorOf(200), 500), 'all'); assert.deepEqual([A.sel.p[0], A.sel.x, A.sel.m], [mirrorOf(200), 1, 1], 'by its twin'); A.remove(); assert.equal(A.list.length, 1); A.undo(); assert.equal(A.list.length, 2); for (let i = 0; i < 9; i++) A.undo(); assert.ok(A.list.length <= 1); assert.equal(first.c, 7);
  A.add(0, 1, 0, 0, false, 5, 5); A.pick(995, 5); assert.ok(A.sel, 'across the seam');
});
test('shapes are saved, and nothing broken comes back', () => {
  const l = SHAPES.map((_, k) => ({ k, c: 1, z: k % BIG.length, t: -40, m: 1, p: [k * 90, 500] })); assert.deepEqual(cleanArt(JSON.parse(JSON.stringify(l))), l); const no = o => assert.deepEqual(cleanArt([{ k: 1, c: 1, z: 1, t: 0, p: [1, 1], ...o }]), []); no({ k: 99 }); no({ k: -1 }); no({ z: 9 }); no({ t: 'x' }); no({ t: null }); no({ p: [1] }); no({ p: [1, 2, 3] }); no({ p: [1, 1e9] }); no({ c: 99 });
  const at = []; const g = { beginPath() {}, closePath() {}, fill() {}, moveTo: (x, y) => at.push([x, y]), lineTo: (x, y) => at.push([x, y]) }; paintArt(g, 1000, 500, l, () => {}); assert.ok(at.length > 500 && at.flat().every(Number.isFinite)); assert.ok(at.every(p => p[1] >= 0 && p[1] <= 500));
});
test('a shape is as big at the back of the head as at the side', () => {
  const area = p => { let u = 0, A = 0, o = []; const done = () => { if (o.length) o = []; }; const g = { beginPath: done, closePath() {}, moveTo: (x, y) => { o = [[x, y]]; }, lineTo: (x, y) => o.push([x, y]), fill() { for (let i = 0; i < o.length; i++) { const [x, y] = o[i], [X, Y] = o[(i + 1) % o.length], a = 2.1 * y / 1000, b = 2.1 * Y / 1000; u += (X - x) * (2 - Math.cos(a) - Math.cos(b)) / 2; } A = Math.max(A, Math.abs(u)); u = 0; } }; paintArt(g, 1000, 1000, [{ k: 0, c: 1, z: 3, t: 0, p }], () => {}); return A; };
  const side = area([500, 400]); for (const p of [[500, 700], [500, 960], [10, 985], [700, 1000]]) assert.ok(Math.abs(area(p) / side - 1) < 0.05, p.join() + ' ' + area(p) / side);
  for (const [k, a, b] of [[0, [500, 400], [500, 450]], [90, [500, 400], [510, 400]], [-90, [10, 400], [990, 400]]]) assert.ok(Math.abs(upFrom(a, b) - k) < 5);
});
