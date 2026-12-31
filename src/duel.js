// The other goalie of your team, who wants your place. Only in a career. Pure; career.js keeps it with the rest.
// trust: what the coach thinks of you, 0 to 100. Below LOW he lets the other one start, until that one has a bad night, you have rested, or you earn it back in training.
import { rng, some } from './dice.js';
export const LOW = 35, START = 62, BACK = 52, EARN = { shots: 20, saves: 15 }, REST = 14, ROW = 2; // ROW: so many games at most without you
const NAMES = ['VIRTA', 'HARJU', 'NISKA', 'AHOLA', 'SALMI', 'KOSKI', 'LAINE', 'RANTA', 'SUVANTO', 'KIVELÄ'], NOS = [1, 30, 31, 33, 35, 40, 60, 70], clamp = v => Math.max(0, Math.min(100, Math.round(v)));
export function newDuel(seed, on = true) { const r = rng((seed ^ 0x5bd1e995) >>> 0); r(); r(); return { name: NAMES[Math.floor(r() * NAMES.length)], no: NOS[Math.floor(r() * NOS.length)], good: 73 + Math.floor(r() * 8), trust: START, turn: 'you', row: 0, tried: false, his: [0, 0, 0], last: null, on }; } // good: what he saves on average; his: [games, shots, saves]
export const sits = D => !!D?.on && D.turn === 'him';
// You played: shots and saves, whether you won, whether you were taken out.
export function played(D, { shots, saves, won, pulled = false }) {
  if (!D?.on) return D; const pct = shots ? 100 * (saves + 0.76 * 6) / (shots + 6) : 76, trust = clamp(D.trust + Math.max(-16, Math.min(14, (pct - 76) * 1.1)) + (won ? 5 : -4) - (pulled ? 10 : 0)); // a few shots say little
  return { ...D, trust, turn: trust < LOW ? 'him' : 'you', row: 0, tried: false };
}
// He played, or you skipped the game: then he was in goal too. shots: about how many a game of this length has; goals: how many went in, when that is known.
export function hePlayed(D, { shots, goals = null }, seed) {
  if (!D?.on) return D; const r = rng(seed >>> 0); r(); r(); const n = Math.max(4, (goals ?? 0) + 2, some(shots, r)); let saves = n - (goals ?? 0); if (goals == null) { saves = 0; for (let i = 0; i < n; i++) if (r() * 100 < D.good) saves++; } const pct = 100 * saves / n, was = D.turn === 'him', row = was ? D.row + 1 : 0;
  const trust = was ? clamp(D.trust + REST + Math.max(-6, Math.min(8, (76 - pct) * 0.6))) : D.trust, you = !was || trust >= LOW || row >= ROW; return { ...D, his: [D.his[0] + 1, D.his[1] + n, D.his[2] + saves], last: [n, saves], trust: was && you ? Math.max(trust, LOW + 8) : trust, turn: you ? 'you' : 'him', row: you ? 0 : row, tried: false };
}
// Twenty shots for the coach: once before each game.
export function earned(D, saves) { const ok = saves >= EARN.saves; return ok ? { ...D, trust: Math.max(D.trust, BACK), turn: 'you', row: 0, tried: true } : { ...D, tried: true }; }
// Does the coach take you out, in any game? left: how much of the game there is, 0 to 1. behind: he does not touch a team that wins.
export const pullNow = ({ shots, goals, left, behind = true }) => { const pct = 100 * (shots - goals) / Math.max(1, shots); return behind && left > 0.25 && (goals >= 5 && pct < 65 || goals >= 4 && pct < 50 || goals >= 3 && pct < 35); };
export const coachSays = D => (D.turn === 'him' ? `${D.name} starts the next game.` : D.trust >= 80 ? 'The net is yours. Nobody else is close.' : D.trust >= 60 ? 'You are his number one.' : D.trust >= LOW + 12 ? `He has an eye on ${D.name} too.` : `One more bad night and ${D.name} plays.`);
// What he says to you in the dressing room.
export const hisWords = D => (sits(D) ? pickBy(D, ['“Tonight it is my net. Watch and learn.”', '“I kept your water bottle warm.”']) : D.trust >= 80 ? pickBy(D, ['“You make it look easy. I hate it.”', '“I know every seat on that bench by now.”']) : D.trust >= 60 ? pickBy(D, ['“I am ready whenever you are not.”', '“Good game. I would have had that one.”']) : D.trust >= LOW + 12 ? pickBy(D, ['“The coach asked me how I feel. Great, I said.”', '“I have started to warm up. Just in case.”']) : pickBy(D, ['“One more bad night, and it is my net.”', '“Nice net. I will take good care of it.”']));
const pickBy = (D, l) => l[(D.his[0] + D.trust) % l.length];
// What the coach reads about you in the paper (press.js) counts a little, and never costs you the net by itself.
export const talkedOf = (D, by) => (D?.on && D.turn === 'you' ? { ...D, trust: by < 0 ? Math.max(Math.min(D.trust, LOW + 1), clamp(D.trust + by)) : clamp(D.trust + by) } : D);
export function cleanDuel(o) { const n = v => Number.isInteger(v) && v >= 0; if (!o || typeof o.name !== 'string' || !n(o.no) || !n(o.good) || !n(o.trust) || o.trust > 100 || !['you', 'him'].includes(o.turn) || !Array.isArray(o.his) || o.his.length !== 3 || !o.his.every(n)) return null; return { name: o.name.slice(0, 10), no: o.no, good: o.good, trust: o.trust, turn: o.turn, row: n(o.row) ? o.row : 0, tried: !!o.tried, his: [...o.his], last: Array.isArray(o.last) && o.last.length === 2 && o.last.every(n) ? [...o.last] : null, on: o.on !== false }; }
