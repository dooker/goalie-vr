import test from 'node:test';
import assert from 'node:assert/strict';
import { noteOf, addNote, cleanNotes, merge, wrap, NOTE_MAX, NOTES_MAX } from '../src/notes.js';
test('feedback: kept with what was going on, the copied ones make room first', () => {
  const n = noteOf('x'.repeat(NOTE_MAX + 9), { version: 'v1' }, 5e11); assert.equal(n.text.length, NOTE_MAX); assert.deepEqual([n.at, n.read, n.about.version], [new Date(5e11).toISOString(), false, 'v1']);
  let list = []; for (let i = 0; i < NOTES_MAX; i++) list = addNote(list, { ...noteOf('n' + i, {}, 5e11 + i), read: i === 7 }); list = addNote(list, noteOf('new', {}, 6e11));
  assert.equal(list.length, NOTES_MAX); assert.ok(!list.some(n => n.text === 'n7') && list[0].text === 'n0' && list.at(-1).text === 'new');
  assert.deepEqual(cleanNotes('no'), []); assert.equal(cleanNotes([null, {}, n]).length, 1);
});
test('feedback: the computer keeps what it has seen, also when the headset has forgotten it, and what is done stays done', () => {
  const a = noteOf('a', {}, 1e12), b = noteOf('b', {}, 2e12), c = noteOf('c', {}, 3e12), all = merge([{ ...a, done: true }, b], [c, a]);
  assert.deepEqual(all.map(n => [n.text, !!n.done]), [['a', true], ['b', false], ['c', false]]);
});
test('long text is cut into lines that fit, and nothing gets lost', () => {
  const size = s => s.length, text = 'the puck went through abcdefghijklmnopqrstuvwxyz and out'; const l = wrap(text, 10, size); assert.ok(l.every(x => x.length <= 10)); assert.equal(l.join('').replaceAll(' ', ''), text.replaceAll(' ', '')); assert.deepEqual(wrap('', 10, size), ['']);
});
