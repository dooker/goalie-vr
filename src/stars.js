// After a game: its three stars, and the order of its highlights. Pure. main.js hands in what happened, gamepages.js draws it.
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
// Who was best? A goal counts most, then an assist; the winning goal and one with a man short count extra. A goalie is judged by his saves and by how few he
// let in. g: { goals: [{ team, no, assists, how, period }], score, winner, how, shots: [on your net, on theirs], saves: [the other goalie's, yours] }, 0 the others, 1 you.
// Returns up to three, the first star first: { team, no (null for a goalie), you, text }.
const FEW = 4, USUAL = 0.84; // shots on a goalie before he can be a star, and what an ordinary one saves
export function threeStars({ goals = [], winner, how = '', shots, saves }) {
  const all = new Map(), of = (team, no) => { const k = team + ':' + no; if (!all.has(k)) all.set(k, { team, no, goals: 0, assists: 0, won: 0, short: 0, worth: 0 }); return all.get(k); }; const count = [0, 0], lost = goals.filter(g => g.team !== winner).length;
  const own = goals.filter(g => g.no === 'you').length; /* you, into their empty net */ for (const g of goals.filter(g => g.no !== 'you')) { const o = of(g.team, g.no); o.goals++; o.worth += 3; if (g.how === 'short-handed') { o.short++; o.worth += 0.8; } if (g.how === 'empty net') o.worth -= 1.4; if (g.team === winner && how !== 'shootout' && ++count[winner] === lost + 1) { o.won = 1; o.worth += how === 'overtime' ? 2.2 : 1.2; } for (const n of g.assists ?? []) { const a = of(g.team, n); a.assists++; a.worth += 1.7; } }
  for (const o of all.values()) if (o.goals >= 3) o.worth += 2; // a hat trick
  [0, 1].forEach(team => { const n = shots[team ? 0 : 1], s = saves[team], in_ = n - s; if (n < FEW && !(team && own)) return; all.set('goalie' + team, { team, no: null, you: team === 1, shots: n, saved: s, zero: !in_, worth: 1.2 + 0.13 * s + 14 * ((n ? s / n : USUAL) - USUAL) + (in_ ? 0 : 2.5) + (how === 'shootout' && team === winner ? 1.5 : 0) + (team ? own * 4 : 0), own: team ? own : 0 }); });
  return [...all.values()].map(o => ({ ...o, worth: o.worth + (o.team === winner ? 1.2 : 0) })).filter(o => o.worth > 1).sort((a, b) => b.worth - a.worth || b.team - a.team).slice(0, 3).map(o => ({ team: o.team, no: o.no, you: !!o.you, text: o.no == null ? `${o.own ? `${plural(o.own, 'goal')}, ` : ''}${plural(o.saved, 'save')}${o.zero ? ', a shutout' : `, ${Math.round(100 * o.saved / (o.shots || 1))}%`}` : [o.goals >= 3 ? 'a hat trick' : o.goals && plural(o.goals, 'goal'), o.assists && plural(o.assists, 'assist'), o.won && 'the winner'].filter(Boolean).join(', ') }));
}
export const STAR = ['First star', 'Second star', 'Third star'];
// The highlights: every goal there is a film of (the last ones when there were many) and the best saves, as they came.
export const GOALS = 8;
export const reelOf = (saves, goals) => [...goals.slice(-GOALS), ...saves].sort((a, b) => a.end - b.end);
