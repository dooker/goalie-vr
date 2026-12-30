// What you write in the game about something that is wrong or missing. It stays in the headset's browser until `npm run feedback`
// (tools/quest.mjs) copies it to the computer. Pure: main.js saves it, pages.js shows it.
export const NOTES = 'goalie-trainer-notes', NOTE_MAX = 300, NOTES_MAX = 50; // storage key, letters in a note, how many are kept
// about: what was going on, so nobody has to ask: version, drill, settings, the last round, what went wrong in the background.
export const noteOf = (text, about, now = Date.now()) => ({ id: now.toString(36), at: new Date(now).toISOString(), text: text.slice(0, NOTE_MAX), about, read: false });
export const cleanNotes = list => (Array.isArray(list) ? list.filter(n => n && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.at === 'string').slice(-NOTES_MAX) : []);
// Added to what is there; the oldest one that has been copied goes first when it is full.
export function addNote(list, note) { const all = [...list, note]; while (all.length > NOTES_MAX) { const i = all.findIndex(n => n.read); all.splice(i < 0 ? 0 : i, 1); } return all; }
// Two copies of the notes made one: the computer keeps all it has ever seen.
export function merge(old, more) { const by = new Map(cleanAll(old).map(n => [n.id, n])); for (const n of cleanAll(more)) by.set(n.id, { ...n, done: by.get(n.id)?.done ?? false }); return [...by.values()].sort((a, b) => a.at.localeCompare(b.at)); }
const cleanAll = list => (Array.isArray(list) ? list.filter(n => n && typeof n.id === 'string') : []);
// Cut into lines of at most `width`, measured by `size`; a word that is too long is cut too.
export function wrap(text, width, size) {
  const lines = []; let line = ''; for (const word of text.split(' ')) {
    const more = line ? line + ' ' + word : word; if (size(more) <= width) { line = more; continue; } if (line) lines.push(line); line = word;
    while (size(line) > width && line.length > 1) { let n = line.length - 1; while (n > 1 && size(line.slice(0, n)) > width) n--; lines.push(line.slice(0, n)); line = line.slice(n); }
  }
  lines.push(line); return lines;
}
