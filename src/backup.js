// Everything the game keeps in this browser, in one file: to be safe, or to move to another headset or computer. Pure.
export const APP = 'i-gooli', OURS = /^goalie-(trainer-.+|trace)$/; // only our own keys, in and out
export function pack(storage, version, now = Date.now()) { const data = {}; for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (OURS.test(k)) data[k] = storage.getItem(k); } return JSON.stringify({ app: APP, v: 1, version, at: new Date(now).toISOString(), data }); }
export const fileName = (now = new Date()) => `i-gooli-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`;
const parse = s => { try { return JSON.parse(s ?? 'null'); } catch { return undefined; } };
// Reads a file. Throws, with words for whoever chose it, when it is not a backup of this game.
export function read(text) {
  const o = parse(text); if (o?.app !== APP || !o.data || typeof o.data !== 'object') throw new Error('This is not a backup of I Gooli!'); if (o.v !== 1) throw new Error('This backup comes from a newer version of the game. Update the game first.');
  const data = {}; for (const [k, v] of Object.entries(o.data)) if (OURS.test(k) && typeof v === 'string') { if (parse(v) === undefined) throw new Error('This backup is damaged.'); data[k] = v; } if (!Object.keys(data).length) throw new Error('There is nothing in this backup.'); return { at: typeof o.at === 'string' ? o.at : '', version: String(o.version ?? ''), data };
}
// What is in it, in numbers. data: { key: text }, or read from the browser with `from`.
export const from = storage => { const o = {}; for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (OURS.test(k)) o[k] = storage.getItem(k); } return o; };
export function about(data) {
  const n = k => { const v = parse(data[k]); return Array.isArray(v) ? v.length : 0; }, road = parse(data['goalie-trainer-career'])?.career, coach = parse(data['goalie-trainer-coach']);
  return { rounds: n('goalie-trainer-rounds'), games: n('goalie-trainer-games'), saves: Object.keys(data).filter(k => /^goalie-trainer-save:(?!week-)/.test(k)).length, career: road?.year > 0 ? road.year : 0, challenges: Number.isInteger(coach?.done) ? coach.done : 0 };
}
export const aboutText = a => [`${a.rounds} ${a.rounds === 1 ? 'round' : 'rounds'}`, `${a.games} ${a.games === 1 ? 'game' : 'games'}`, `${a.saves} kept ${a.saves === 1 ? 'save' : 'saves'}`, a.career ? `a career in season ${a.career}` : 'no career', `${a.challenges} ${a.challenges === 1 ? 'challenge' : 'challenges'} done`].join(', ');
// Puts it in place of what is there. When the browser runs out of room everything goes back to how it was, and it throws.
export function restore(storage, data) {
  const was = from(storage), wipe = () => { for (const k of Object.keys(from(storage))) storage.removeItem(k); }; wipe();
  try { for (const k in data) storage.setItem(k, data[k]); } catch { wipe(); for (const k in was) storage.setItem(k, was[k]); throw new Error('The browser has no room for it. Nothing was changed.'); }
}
