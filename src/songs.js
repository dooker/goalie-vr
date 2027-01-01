// The song and the lights when your team scores: five short songs of our own, written for the instruments of anthem.js, and three light shows. Pure: main.js plays them.
import { INSTRUMENTS, LEVEL, voice } from './anthem.js';
// bpm, bars: how fast and how long. play(b, put): what sounds in bar b; put(beat, what, half tones up, how loud).
const row = (put, what, steps, loud, every = 0.5) => steps.forEach((s, i) => { if (s != null) put(i * every, what, s, loud); });
const LIST = [
  { id: 'rock', name: 'Arena rock', about: 'Loud guitars and a big beat', bpm: 132, bars: 5, play(b, put) {
    const root = [0, 3, 5, -2, 0][b]; if (b === 4) { for (const w of ['boom', 'crash', 'kick']) put(0, w, 0, 0.9); put(0, 'chord', 0, 0.8); put(0, 'brass', 12, 0.5); return; }
    for (const i of [0, 1.5, 2, 3.5]) put(i, 'kick', 0, 1); for (const i of [1, 3]) { put(i, 'snare', 0, 0.9); put(i, 'clap', 0, 0.4); } row(put, 'hat', Array(8).fill(0), 0.35); row(put, 'bass', Array(8).fill(root), 0.7); put(0, 'chord', root, 0.7); put(1.5, 'stab', root, 0.6); put(2.5, 'chord', root + (b === 3 ? 2 : 0), 0.5); if (!b) put(0, 'crash', 0, 0.6);
    row(put, 'brass', [[0, null, 3, null, 5, 5, 3, null], [7, null, 5, null, 3, null, 0, null], [0, null, 3, null, 5, 5, 8, null], [10, null, 8, 7, 5, null, 3, null]][b], 0.5); } },
  { id: 'stomp', name: 'Stamp and clap', about: 'The whole hall joins in', bpm: 104, bars: 4, play(b, put) {
    put(0, 'kick', 0, 1); put(0.5, 'kick', 0, 0.9); put(1, 'clap', 0, 1); put(1, 'snare', 0, 0.5); put(2, 'kick', 0, 1); put(2.5, 'kick', 0, 0.9); put(3, 'clap', 0, 1); put(3, 'snare', 0, 0.5); if (!b) put(0, 'boom', 0, 0.9);
    row(put, 'brass', [[0, 0, null, 5, 3, null, 0, null], [-2, -2, null, 3, 0, null, null, null], [0, 0, null, 5, 7, null, 5, null], [10, null, 7, null, 12, null, null, null]][b], 0.55); if (b > 1) row(put, 'bass', [0, 0, null, 0, -2, -2, null, -2], 0.7); if (b === 3) { put(2, 'chord', 0, 0.8); put(2, 'crash', 0, 0.6); } } },
  { id: 'organ', name: 'Hockey organ', about: 'As in the old halls', bpm: 126, bars: 5, play(b, put) {
    if (b === 4) { for (const s of [0, 4, 7, 12]) put(0, 'organ', s - 5, 0.5); put(0, 'kick', 0, 0.9); put(0, 'crash', 0, 0.45); return; } const root = [0, 5, 7, 0][b] - 5; for (const i of [0, 2]) { put(i, 'kick', 0, 0.8); put(i, 'organ', root - 12, 0.5); } for (const i of [1, 3]) { put(i, 'clap', 0, 0.6); for (const s of [0, 4, 7]) put(i, 'organ', root + s, 0.26); }
    row(put, 'organ', [[7, 7, 9, 7, 12, null, 11, null], [9, 9, 12, 9, 17, null, 16, null], [14, 12, 11, 9, 7, 9, 11, 14], [12, null, 7, null, 12, 14, 16, null]][b].map(s => (s == null ? s : s - 5)), 0.5); } },
  { id: 'brass', name: 'Brass band', about: 'Trumpets and a marching drum', bpm: 120, bars: 5, play(b, put) {
    if (b === 4) { for (const s of [0, 7, 12]) put(0, 'brass', s, 0.5); put(0, 'boom', 0, 0.7); put(0, 'crash', 0, 0.5); return; } const root = [0, 5, 7, 0][b]; for (const i of [0, 2]) { put(i, 'kick', 0, 0.9); put(i, 'bass', root, 0.8); } for (const i of [1, 3]) put(i, 'bass', root - 5, 0.7);
    for (const i of [0, 1, 1.5, 2, 3, 3.25, 3.5, 3.75]) put(i, 'snare', 0, i % 1 ? 0.3 : 0.5); row(put, 'brass', [[0, 0, 4, 7, 12, null, 7, null], [9, null, 12, 9, 5, null, 9, null], [7, 7, 11, 14, 17, null, 14, null], [16, 14, 12, 7, 12, null, null, null]][b], 0.5); if (b > 1) row(put, 'brass', [[], [], [2, 2, 7, 11, 14, null, 11, null], [12, 11, 7, 4, 7, null, null, null]][b], 0.32); } },
  { id: 'party', name: 'Dance floor', about: 'Four beats, all lights on', bpm: 128, bars: 5, play(b, put) {
    if (b === 4) { put(0, 'boom', 0, 1); put(0, 'crash', 0, 0.6); for (const s of [0, 3, 7]) put(0, 'organ', s, 0.4); return; } const root = [0, -4, 3, -2][b]; for (const i of [0, 1, 2, 3]) { put(i, 'kick', 0, 1); put(i + 0.5, 'hat', 0, 0.6); put(i + 0.5, 'bass', root, 0.85); put(i + 0.75, 'bass', root + 12, 0.4); } for (const i of [1, 3]) put(i, 'clap', 0, 0.8);
    for (const i of [0, 0.75, 1.5, 2.5, 3.25]) for (const s of [0, 3, 7]) put(i, 'organ', root + (b === 2 || b === 1 || b === 3 ? [0, 4, 7][[0, 3, 7].indexOf(s)] : s), 0.24); row(put, 'brass', [[12, null, null, 12, null, 10, 7, null], [8, null, null, 8, null, 7, 3, null], [7, null, null, 7, null, 10, 15, null], [14, null, 10, null, 14, null, 17, null]][b], 0.3); } },
];
export const SONGS = [...LIST.map(({ id, name, about }) => ({ id, name, about })), { id: 'none', name: 'Only the horn', about: 'No song' }];
export const SHOWS = [['club', 'Your colors'], ['beat', 'With the beat'], ['dark', 'Dark hall'], ['off', 'No show']];
export const cleanSong = id => (SONGS.some(s => s.id === id) ? id : 'rock'), cleanShow = id => (SHOWS.some(s => s[0] === id) ? id : 'club');
// The notes of a song: { at: seconds, what, step, loud }, and how long it is.
export function notesOf(id) {
  const S = LIST.find(s => s.id === id); if (!S) return { notes: [], long: 0, beat: 0.5 }; const beat = 60 / S.bpm, notes = []; for (let b = 0; b < S.bars; b++) S.play(b, (at, what, step = 0, loud = 1) => notes.push({ at: (b * 4 + at) * beat, what, step, loud })); notes.sort((a, b) => a.at - b.at); return { notes, long: Math.max((S.bars - 1) * 4 * beat + 1.9, notes.at(-1).at + 0.9), beat };
}
const smooth = v => v * v * (3 - 2 * v), clamp = v => Math.max(0, Math.min(1, v));
// The light in the hall t seconds into it. k: how bright, 0 to 1; club: how much of your colours, second: which of the two. Never faster than two changes a second: quick flashes can hurt people.
export function lightAt(show, t, long, beat) {
  const way = clamp(Math.min(t / 0.5, (long + 0.6 - t) / 0.9)); if (show === 'off' || way <= 0) return { k: 1, club: 0, second: 0 }; const slow = Math.max(beat * 2, 0.9), wave = 0.5 + 0.5 * Math.cos(2 * Math.PI * t / slow), w = smooth(way);
  if (show === 'beat') return { k: 1 - w * (0.5 - 0.42 * wave), club: 0, second: 0 }; if (show === 'dark') return { k: 1 - w * (0.84 - 0.1 * wave), club: 0.2 * w, second: 0 }; const turn = 0.5 - 0.5 * Math.cos(Math.PI * t / slow); return { k: 1 - w * 0.34, club: 0.85 * w, second: turn };
}
// A whole song as one wave, for the tests.
export function mixOf(id, rate) { const { notes, long } = notesOf(id), out = new Float32Array(Math.ceil((long + 1) * rate)), made = {}; for (const n of notes) { const w = made[n.what] ??= voice(n.what, rate), k = 2 ** (n.step / 12), at = Math.round(n.at * rate); for (let i = 0; i * k < w.length - 1 && at + i < out.length; i++) out[at + i] += w[Math.floor(i * k)] * n.loud * LEVEL[n.what]; } return out; }
export const KNOWN = INSTRUMENTS;
