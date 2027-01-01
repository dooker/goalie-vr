// Four weeks to get better: a test, three trainings a week of about ten minutes, and the same test again. Pure. main.js starts the parts and says when one is done; coursepages.js shows it.
import { ZONE_NAMES } from './logic.js';
export const COURSE = 'goalie-trainer-course', WEEKS = 4, EACH = 3, STEPS = WEEKS * EACH + 2, DAYS = [0, 2, 4]; // DAYS: when in the week a training is best
export const TEST = { title: 'The test', go: ['spree:climb'] };
const NAMES = { 'train:5': ['Quick training', 5], 'train:10': ['Quick training', 10], 'train:15': ['Quick training', 15], 'spree:lesson': ['Goalie coach', 4], 'spree:routes': ['Crease routes', 3], 'spree:read': ['Read the shot', 3], 'spree:juggle': ['Two-puck juggle', 3], 'spree:eyes': ['Eyes on the puck', 3], 'spree:storm': ['Puck storm', 3], 'spree:climb': ['My level', 5], react: ['Reaction lights', 2] };
export const nameOf = go => NAMES[go]?.[0] ?? go, minutesOf = go => NAMES[go]?.[1] ?? 3;
// Each week has something it is about. For a screen without a headset the parts that need your feet or your head are others.
const THEMES = [['Hands and place', [['train:10'], ['spree:lesson', 'train:5'], ['spree:eyes', 'train:5']]], ['Your feet', [['spree:routes', 'train:5'], ['train:10'], ['spree:eyes', 'spree:lesson', 'react']]], ['See it earlier', [['spree:read', 'train:5'], ['spree:juggle', 'spree:eyes', 'react'], ['train:10']]], ['Game speed', [['spree:juggle', 'train:5'], ['spree:routes', 'spree:storm', 'react'], ['train:15']]]];
const FLAT = { 'spree:routes': 'spree:read', 'spree:eyes': 'spree:juggle' };
export function stepsOf(vr = true) {
  const parts = l => [...new Set(l.map(g => (vr ? g : FLAT[g] ?? g)))]; return [{ ...TEST, week: 0, test: true }, ...THEMES.flatMap(([theme, l], w) => l.map((go, i) => ({ title: `Week ${w + 1}, training ${i + 1}`, theme, week: w + 1, i, go: parts(go) }))), { ...TEST, title: 'The test again', week: WEEKS + 1, test: true }];
}
const num = v => Number.isFinite(v), day0 = m => { const d = new Date(m * 60000); d.setHours(0, 0, 0, 0); return d.getTime(); };
// at: when it began, minutes since 1970; vr: how it was begun; weak: your weakest places then, with the percentage; done: for each step the parts that are done; from, to: the two tests; old: those before it, [when it ended, from, to]
export const begin = ({ now = Date.now(), vr = true, weak = [], old = [] }) => ({ at: Math.round(now / 60000), vr, weak: weak.slice(0, 2), done: [], from: null, to: null, ended: null, old });
export function cleanCourse(o) {
  const old = (Array.isArray(o?.old) ? o.old : []).filter(r => Array.isArray(r) && r.length === 3 && r.every(num)).slice(-20); if (!num(o?.at)) return { at: null, old }; const S = stepsOf(o.vr !== false);
  return { at: o.at, vr: o.vr !== false, weak: (Array.isArray(o.weak) ? o.weak : []).filter(w => Array.isArray(w) && ZONE_NAMES[w[0]] && num(w[1])).slice(0, 2), done: S.map((s, i) => (Array.isArray(o.done?.[i]) ? o.done[i].filter(k => Number.isInteger(k) && k >= 0 && k < s.go.length) : [])), from: num(o.from) ? o.from : null, to: num(o.to) ? o.to : null, ended: num(o.ended) ? o.ended : null, old };
}
export const running = C => C?.at != null && C.ended == null, isDone = (C, S, i) => (C.done[i]?.length ?? 0) >= S[i].go.length;
// What comes next: { i, step, part, due (days from today, below 0: late) }, or null when all is done.
export function nextOf(C, now = Date.now()) {
  if (!running(C)) return null; const S = stepsOf(C.vr), i = S.findIndex((_, i) => !isDone(C, S, i)); if (i < 0) return null; const s = S[i], part = s.go.findIndex((_, k) => !(C.done[i] ?? []).includes(k)), on = s.week === 0 ? 0 : s.week > WEEKS ? WEEKS * 7 : (s.week - 1) * 7 + DAYS[s.i], first = day0(C.at), at = new Date(first); at.setDate(at.getDate() + on); const today = new Date(now); today.setHours(0, 0, 0, 0);
  return { i, step: s, part, due: Math.round((at.getTime() - today.getTime()) / 864e5) };
}
// A part is done. go: which one it was; value: your level, after a test. Another one than the next does not count here.
export function tick(C, go, value = null, now = Date.now()) {
  const N = nextOf(C, now); if (!N) return C; const k = N.step.go.findIndex((g, k) => g === go && !(C.done[N.i] ?? []).includes(k)); if (k < 0) return C; const done = stepsOf(C.vr).map((_, i) => [...(C.done[i] ?? [])]); done[N.i].push(k); const c = { ...C, done };
  if (N.step.test) { if (N.i === 0) c.from = value; else { c.to = value; c.ended = Math.round(now / 60000); c.old = [...C.old, [c.ended, c.from ?? 0, value ?? 0]].slice(-20); } } return c;
}
export const countOf = C => { if (C?.at == null) return [0, STEPS]; const S = stepsOf(C.vr); return [S.filter((_, i) => isDone(C, S, i)).length, STEPS]; };
export const dueText = d => (d > 1 ? `best in ${d} days` : d === 1 ? 'best tomorrow' : d === 0 ? 'today' : d > -3 ? 'now' : 'a bit late: go on today');
export const sayOf = (C, now) => { const N = nextOf(C, now); return !N ? '' : N.step.test ? `${N.step.title}: ${dueText(N.due)}` : `Week ${N.step.week}, no. ${N.step.i + 1}: ${dueText(N.due)}`; };
