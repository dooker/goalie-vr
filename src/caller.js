// The commentator: what is said out loud in a game, and what matters more when two things happen at once. Pure. main.js speaks it.
// Every line: { text, rank, wait }. wait: it is said after the one before, whatever that was. A higher rank cuts off a lower one; a lower one is left out while somebody speaks, it would come too late.
const spoken = s => s.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()); // TUNTURI would be spelled out
const digit = s => Number(s), goals = n => (n === 0 ? 'nothing' : String(n));
export const pick = (list, n) => list[n % list.length];
const SAVES = ['What a save!', 'Big save!', 'Robbed him!', 'The goalie stands tall!', 'Stopped!'], CATCH = ['Glove save!', 'Caught it!', 'Snatched out of the air!'], AT = ['The goalie is beaten.', 'It is in the net.', 'No chance for the goalie.'];
// names: [the others, yours]; the goalie is you.
export function makeCaller({ names }) {
  const N = names.map(spoken); let n = 0, saves = 0, last = -99; const line = (text, rank, wait = false) => ({ text, rank, wait });
  const score = ([a, b]) => (a === b ? `It is ${goals(a)} all.` : `${N[b > a ? 1 : 0]} leads ${Math.max(a, b)} to ${goals(Math.min(a, b))}.`);
  // e: what the match says happened. S: { score, period, periods, clock, t (seconds of the game), big: this save was a hard one }
  return (e, S) => {
    n++; switch (e.k) {
      case 'goal': return e.solo ? line(`${N[e.team]} scores!`, 4) : line(`Goal! ${N[e.team]}, number ${digit(e.by)}.${e.how ? ` ${{ 'power play': 'On the power play.', 'short-handed': 'Short-handed!', 'empty net': 'Into the empty net.' }[e.how] ?? ''}` : e.team ? '' : ' ' + pick(AT, n)} ${score(S.score)}`, 5);
      case 'save': saves++; if (!S.big || S.t - last < 9) return null; last = S.t; return line(e.part === 'glove' ? pick(CATCH, saves) : pick(SAVES, saves), 2);
      case 'post': return line('Off the post!', 3);
      case 'penalty': return line(`Two minutes for ${N[e.team]}, number ${digit(e.no)}. ${spoken(e.name)}.`, 3);
      case 'sixth': return line(`${N[e.team]} plays with six attackers. The net is empty.`, 3);
      case 'period': return line(e.extra ? 'Overtime. The next goal wins.' : e.period === 1 ? `Welcome to ${N[0]} against ${N[1]}. Here we go.` : `Period ${e.period}. ${score(S.score)}`, 2);
      case 'horn': return S.period < S.periods ? line(`End of period ${S.period}. ${score(S.score)}`, 4) : null;
      case 'late': return line(`One minute left. ${score(S.score)}`, 2);
      case 'shootout': return line('We go to a shootout.', 4);
      case 'over': return line(`It is over! ${N[e.winner]} wins ${Math.max(...S.score)} to ${goals(Math.min(...S.score))}${e.how === 'overtime' ? ' in overtime' : e.how === 'shootout' ? ' in the shootout' : ''}.`, 6);
      case 'star': return line(`${['The first', 'The second', 'The third'][e.i]} star: ${e.you ? 'you, the goalie' : e.no == null ? `the goalie of ${N[e.team]}` : `${N[e.team]}, number ${digit(e.no)}`}.`, 5, true);
    } return null;
  };
}
