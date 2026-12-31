// Puck storm and skills night: rounds with rules of their own. Pure. main.js asks which drill comes next and how fast, and tells how each shot ended.
// None of it counts in Stats. The records are kept on their own.
import { LEVELS } from './play.js';
import { DRILLS } from './logic.js';
import { cleanMoments } from './moments.js';
export const ARCADE = 'goalie-trainer-arcade';
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;

/* ---------- puck storm ---------- */
export const STORM = { goals: 3, wave: 8, from: 0.75, step: 0.1, shot: 0.006, most: 1.9, row: 5, times: 5, save: 100, catch: 50 }; // goals until it is over, saves in a wave, how fast against the league, a level more for so many saves in a row
export const WAVES = [{ drill: 'stand', name: 'Half circle' }, { drill: 'cross', name: 'One-timers' }, { drill: 'updown', name: 'Up and down' }, { drill: 'angle', name: 'Sharp angles' }, { drill: 'slap', name: 'Slap shots' }, { drill: 'screen', name: 'Screens' }];
export function makeStorm({ level }) {
  const S = { id: 'storm', points: 0, row: 0, best: 0, goals: 0, saves: 0, wave: 0, fresh: true, title: 'Puck storm', rapid: true };
  const times = () => Math.min(STORM.times, 1 + Math.floor(S.row / STORM.row));
  return Object.assign(S, {
    times, over: () => S.goals >= STORM.goals, now: () => WAVES[S.wave % WAVES.length], kmh: () => LEVELS[level].kmh * Math.min(STORM.most, STORM.from + STORM.step * S.wave + STORM.shot * S.saves),
    // how it ended. Returns what to say.
    shot({ saved, post = false, part = '' }) {
      if (post) return 'Off the post: nobody gets points'; if (!saved) { S.goals++; S.row = 0; const n = STORM.goals - S.goals; return n ? `${plural(n, 'goal')} left` : 'That was the third'; }
      S.saves++; S.row++; S.best = Math.max(S.best, S.row); const k = times(), n = (STORM.save + (part === 'glove' ? STORM.catch : 0)) * k; S.points += n; if (S.saves % STORM.wave === 0) { S.wave++; S.fresh = true; } return `+${n}${k > 1 ? `, times ${k}` : ''}`;
    },
    line: () => `${S.points} points`, hint: () => `Wave ${S.wave + 1}, times ${times()}, ${plural(STORM.goals - S.goals, 'goal')} left`, result: () => ({ points: S.points, saves: S.saves, wave: S.wave + 1, row: S.best, level }),
  });
}

/* ---------- skills night ---------- */
const FIVE = v => Math.round(v / 5) * 5;
export const SKILLS = [
  { id: 'alone', name: 'Breakaway contest', note: '8 of them come alone, one after the other', drill: 'break', unit: 'saves', aims: () => [3, 5, 7] },
  { id: 'hard', name: 'Hardest shot', note: 'Each shot is harder than the last. Two goals and it is over', drill: 'slap', unit: 'km/h', aims: l => [1.2, 1.4, 1.65].map(k => FIVE(LEVELS[l].kmh * k)) },
  { id: 'minute', name: '60 seconds', note: 'As many saves as you can in one minute', drill: 'rapid', unit: 'saves', aims: () => [9, 13, 17] },
];
export const MEDALS = ['Bronze', 'Silver', 'Gold'], ALONE = 8, MINUTE = 60;
export const skillOf = id => SKILLS.find(s => s.id === id), aimsFor = (id, level) => skillOf(id).aims(level), medalFor = (id, level, v) => aimsFor(id, level).filter(a => v >= a).length; // 0: none, 1 bronze, 2 silver, 3 gold
export function makeSkill(id, { level }) {
  const K = skillOf(id), S = { id: 'skill', skill: id, title: K.name, value: 0, shots: 0, goals: 0, t: 0, rapid: id !== 'alone', fresh: true }, base = LEVELS[level].kmh; let hardest = 0;
  return Object.assign(S, {
    now: () => ({ drill: K.drill, name: K.name }), kmh: () => (id === 'hard' ? base * (0.75 + 0.06 * S.shots) : base),
    exact: id === 'hard', // every shot just as hard as it says
    over: () => (id === 'alone' ? S.shots >= ALONE : id === 'hard' ? S.goals >= 2 : S.t >= MINUTE), step(dt) { S.t += dt; },
    shot({ saved, post = false, kmh = 0 }) {
      if (id === 'alone') { S.shots++; if (saved) S.value++; else S.goals++; const n = ALONE - S.shots; return n ? `${plural(n, 'more')}`.replace('mores', 'more') : 'That was the last one'; }
      if (post) return 'Off the post: once more'; S.shots++; if (!saved) S.goals++; else if (id === 'hard') { hardest = Math.max(hardest, Math.round(kmh)); S.value = hardest; } else S.value++;
      if (id === 'hard') return saved ? `Stopped at ${Math.round(kmh)} km/h` : S.goals > 1 ? 'That was the second' : 'One more goal and it is over'; return '';
    },
    line: () => `${S.value} ${K.unit}`, hint: () => { const m = medalFor(id, level, S.value), a = aimsFor(id, level)[m], next = a ? `${MEDALS[m].toLowerCase()} at ${a}` : 'gold!'; return id === 'minute' ? `${Math.max(0, Math.ceil(MINUTE - S.t))} seconds, ${next}` : id === 'alone' ? `${S.shots} of ${ALONE}, ${next}` : `${plural(2 - S.goals, 'goal')} left, ${next}`; },
    result: () => ({ skill: id, value: S.value, medal: medalFor(id, level, S.value), level }),
  });
}

/* ---------- records ---------- */
// moments: moments.js. storm: the five best, [points, saves, wave, saves in a row, level, minutes since 1970]. skills: { 'alone:2': [value, medal] } for each contest and league.
const int = v => Number.isInteger(v) && v >= 0;
export function cleanArcade(o) {
  const skills = {}; for (const { id } of SKILLS) LEVELS.forEach((_, l) => { const r = o?.skills?.[id + ':' + l]; if (Array.isArray(r) && r.length === 2 && r.every(int) && r[1] <= 3) skills[id + ':' + l] = r; });
  return { storm: (Array.isArray(o?.storm) ? o.storm : []).filter(r => Array.isArray(r) && r.length === 6 && r.every(int) && LEVELS[r[4]]).sort((a, b) => b[0] - a[0]).slice(0, 5), skills, moments: cleanMoments(o?.moments) };
}
// Returns { book, first: it is a new record, was: the one before or null }.
export function keepResult(A, r, now = Date.now()) {
  if (r.skill) { const k = r.skill + ':' + r.level, was = A.skills[k] ?? null, first = r.value > (was?.[0] ?? 0); return { book: first ? { ...A, skills: { ...A.skills, [k]: [r.value, Math.max(r.medal, was?.[1] ?? 0)] } } : A, first, was: was?.[0] ?? null }; }
  const was = A.storm[0]?.[0] ?? null; return { book: r.points ? cleanArcade({ ...A, storm: [...A.storm, [r.points, r.saves, r.wave, r.row, r.level, Math.round(now / 60000)]] }) : A, first: r.points > (was ?? 0), was };
}
export const medalsOf = A => { const n = [0, 0, 0]; for (const [, m] of Object.values(A.skills)) if (m) n[m - 1]++; return n; }; // [bronze, silver, gold]
export const drillsExist = () => [...WAVES, ...SKILLS].every(w => DRILLS.some(d => d.id === w.drill));
