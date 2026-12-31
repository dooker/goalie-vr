// A game you left, to go on with later from its last whistle. One for single games, one for your season, one for your career and one for the national team. Pure: main.js saves it.
import { mmss } from './match.js';
export const PAUSED = 'goalie-trainer-paused', SLOTS = ['single', 'season', 'career', 'cup'];
// Which game of a season it is: when the season has moved on without it, it is gone.
export const keyOf = S => (S ? [S.seed, S.day, S.playoff ? S.playoff.day : ''].join(':') : '');
const good = p => !!p && p.v === 1 && Array.isArray(p.log) && p.bout && Array.isArray(p.bout.clubs) && p.bout.clubs.length === 2 && p.match?.v === 1 && Array.isArray(p.match.score) && p.match.score.every(Number.isFinite) && Number.isFinite(p.match.clock) && Array.isArray(p.match.nos) && p.match.nos.length === 12;
export const cleanPaused = o => Object.fromEntries(SLOTS.map(k => [k, good(o?.[k]) ? o[k] : null]));
// Has anything happened yet? Before the first faceoff there is nothing to go on with.
export const begun = m => m.so ? m.so.some(l => l.length) || m.period > 1 || m.byPeriod.length > 0 : m.period > 1 || m.period === 1 && (m.phase === 'break' || m.clock < m.minutes * 60 - 1);
export const textOf = ({ match: m }) => `${m.score[1]}–${m.score[0]}, ${m.so || m.toSo ? 'shootout' : m.extra ? `overtime, ${mmss(m.clock)} left` : m.phase === 'break' ? m.period >= m.periods ? 'before overtime' : `after period ${m.period}` : m.periods === 1 ? `${mmss(m.clock)} left` : `period ${m.period}, ${mmss(m.clock)} left`}`;
