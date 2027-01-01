// Rivals: some games matter more. Pure. One team of the league is your rival from the start; others become one when the games against them are close,
// when you meet in the playoffs, or when you used to play there (career.js). heat 0 to 1: match.js hits harder and blows the whistle more, fans.js gets louder.
export const RIVAL = 0.5; // from here on it is said so
// The one from the start, the same all season. Seasons from before 0.22 get theirs from their number.
export const rivalOf = S => 1 + (Math.floor((S.seed >>> 0) / 7) % (S.clubs.length - 1));
// The games you played against a team this season. Those you skipped leave no bad blood.
export function meetings(S, them) {
  const out = [], put = (m, a, playoff) => { const k = a === 0 ? 0 : 1; out.push({ us: m.score[k], them: m.score[1 - k], how: m.how || '', playoff, skipped: !!m.skipped }); };
  for (const r of S.rounds) for (const m of r) if (m.score && (m.a === 0 && m.b === them || m.b === 0 && m.a === them)) put(m, m.a, false);
  for (const s of [...(S.playoff?.semis ?? []), ...(S.playoff?.final ? [S.playoff.final] : [])]) if (s.a === 0 && s.b === them || s.b === 0 && s.a === them) for (const g of s.games) put(g, s.a, true);
  return out;
}
// Somebody was suspended for what he did in the last game between you (news.js; met: how many games you had played against each other by then).
export const badBlood = (S, them) => (S.news ?? []).some(e => e.k === 'ban' && (e.t === 0 && e.of === them || e.t === them && e.of === 0) && e.met === meetings(S, them).length);
export function heatOf(S, them, playoff = !!S.playoff) {
  const played = meetings(S, them).filter(m => !m.skipped), close = played.filter(m => m.how || Math.abs(m.us - m.them) === 1).length, old = (S.former ?? []).includes(S.clubs[them].name), bad = badBlood(S, them);
  return Math.min(1, (them === rivalOf(S) ? 0.6 : 0) + (old ? 0.6 : 0) + 0.15 * close + 0.08 * played.filter(m => m.playoff).length + (playoff ? 0.35 : 0) + (bad ? 0.35 : 0));
}
// Why, in a few words; '' when they are a team like any other.
export function whyRival(S, them, playoff = !!S.playoff) {
  if (heatOf(S, them, playoff) < RIVAL) return ''; if (badBlood(S, them)) return 'Bad blood: a suspension since the last game'; if ((S.former ?? []).includes(S.clubs[them].name)) return 'You used to play for them'; if (them === rivalOf(S)) return 'The old enemy'; return playoff ? 'Playoffs: no love lost' : 'It was close every time';
}
// What it does on the ice: how much more they hit, and how much more often it is a penalty.
export const rough = heat => ({ hit: 1 + 0.6 * heat, foul: 1 + 1.1 * heat });
