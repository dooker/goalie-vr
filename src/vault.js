// Copies of your progress, made by themselves after every game, and the choice of which to keep. Pure; shelf.js puts them away, main.js decides when.
// A copy holds everything but the saves you kept to watch again: those are big and stay where they are.
import { from } from './backup.js';
import { ending, gamesOf } from './season.js';
export const FILM = 'goalie-trainer-save:', LAST = 'goalie-last', NEWEST = 5, DAYS = 10; // LAST: which window of the game wrote last
const parse = s => { try { return JSON.parse(s ?? 'null'); } catch { return null; } }, day = at => { const d = new Date(at); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
export const copyOf = (storage, version, at = Date.now()) => ({ at, version, data: Object.fromEntries(Object.entries(from(storage)).filter(([k]) => !k.startsWith(FILM) && k !== 'goalie-trace')) });
export const same = (a, b) => !!a && !!b && JSON.stringify(Object.entries(a.data).sort()) === JSON.stringify(Object.entries(b.data).sort());
const legs = data => { const r = reach(data); return [[r.sid && 's' + r.sid, r.season], [r.cid && 'c' + r.cid, r.year * 1000 + r.career]].filter(l => l[0]); };
// Which copies may go: the newest five stay, the last one of each of ten days, and the one that got furthest in each of your last four seasons and careers: that is what you look for when something is gone.
export function thin(list) {
  const all = [...list].sort((a, b) => b.at - a.at), days = new Set(), keep = new Set(all.slice(0, NEWEST)), far = new Map(); for (const c of all) for (const [id, n] of legs(c.data)) if (!far.has(id) ? far.size < 4 : n > far.get(id).n) far.set(id, { n, c }); for (const f of far.values()) keep.add(f.c); for (const c of all) { const d = day(c.at); if (!days.has(d) && days.size < DAYS) { days.add(d); keep.add(c); } } return all.filter(c => !keep.has(c));
}
const safe = f => { try { return f(); } catch { return null; } };
// How far you had got: the numbers of games in your season and your career, and a line for the menu.
export function reach(data) {
  const own = parse(data['goalie-trainer-season'])?.now, road = parse(data['goalie-trainer-career'])?.career, played = S => (S?.rounds ? safe(() => gamesOf(S, false)[0] + gamesOf(S, true)[0]) ?? 0 : 0), rounds = parse(data['goalie-trainer-rounds']), games = parse(data['goalie-trainer-games']);
  return { sid: own?.seed ?? 0, cid: road?.seed ?? 0, season: played(own), of: own?.rounds?.length ?? 0, club: own?.clubs?.[0]?.name ?? '', over: !!own && safe(() => ending(own)) != null, year: road?.year ?? 0, career: road ? played(road.now) : 0, games: Array.isArray(games) ? games.length : 0, rounds: Array.isArray(rounds) ? rounds.length : 0 };
}
export const wordsOf = r => [r.of ? r.over ? 'season played' : r.season > r.of ? 'season: playoffs' : `season: ${r.season} of ${r.of} games` : '', r.year ? `career: year ${r.year}, ${r.career} ${r.career === 1 ? 'game' : 'games'}` : '', `${r.games} ${r.games === 1 ? 'game' : 'games'}, ${r.rounds} ${r.rounds === 1 ? 'round' : 'rounds'}`].filter(Boolean).join('  ·  ');
// Is there more in the copy than here? Then something went wrong, or this is a fresh browser. A season you gave up yourself is not lost: `gave` is when.
export function lost(here, copy, gave = 0) {
  if (!copy || copy.at <= gave) return false; const a = reach(here), b = reach(copy.data);
  return b.sid && !b.over && (!a.sid || a.sid === b.sid && b.season > a.season) || b.cid && (!a.cid || a.cid === b.cid && b.year * 1000 + b.career > a.year * 1000 + a.career) || !a.rounds && b.rounds > 2 || false;
}
// Puts a copy back. The saves you kept stay. Whatever is there now goes back when there is no room.
export function putBack(storage, copy) {
  const was = from(storage), clear = () => { for (const k of Object.keys(from(storage))) if (!k.startsWith(FILM)) storage.removeItem(k); }; clear();
  try { for (const k in copy.data) storage.setItem(k, copy.data[k]); } catch { clear(); for (const k in was) if (!k.startsWith(FILM)) storage.setItem(k, was[k]); throw new Error('The browser has no room for it. Nothing was changed.'); }
}
// The two places the game runs from keep their progress apart. One can hand it to the other, and to nobody else.
export const HOMES = { mac: 'http://localhost:8137', web: 'https://dooker.github.io' }, ASK = 'i-gooli-give', GIVE = 'i-gooli-here';
export const otherHome = origin => (origin === HOMES.web ? { name: 'the Mac', from: HOMES.mac, url: HOMES.mac + '/?give' } : origin === HOMES.mac ? { name: 'the web', from: HOMES.web, url: HOMES.web + '/goalie-vr/?give' } : null);
