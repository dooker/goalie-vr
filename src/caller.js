// The commentator: what is said out loud in a game, and what matters more when two things happen at once. Pure. main.js plays it.
// Everything he says is put together from pieces that were recorded once (tools/bake-voice.mjs, assets/voice.bin); BITS lists them all. The lines
// are ours, in the spirit of the loud ones on television. A new piece here means: record again. A test checks that nothing is missing.
// Every line: { bits, text, rank, wait }. wait: it is said after the one before, whatever that was. A higher rank cuts off a lower one; a lower one is left out while somebody speaks, it would come too late.
import { CLUBS, MEN, TOP } from './clubs.js';
const spoken = s => s.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()); // TUNTURI would be spelled out
export const pick = (list, n) => list[n % list.length];
const OURS = ['He scores!', 'He shoots! He scores!', 'Goal! Goal! Goal!', 'What a goal! What a goal!', 'Light the lamp!'], THEIRS = ['He scores!', 'It is in the net!', 'They score!', 'That one is in!'];
const TOPS = 'Top shelf! Where mama hides the cookies!', GOLDEN = 'Mayday! Mayday! Mayday!'; // high under the bar; the goal that decides a game
const SAVES = ['What a save! What a save!', 'Unbelievable!', 'Are you kidding me?', 'How did that stay out?', 'Denied!', 'Robbed him!', 'Stopped him cold!', 'Oh, what a stop!', 'The goalie says no!', 'Highway robbery!'];
const CATCH = ['Glove save! And a beauty!', 'Robbed! By the glove!', 'Snatched out of the air!', 'Look at that glove!', 'Oh, what a catch!'], PADS = ['Kicked it away!', 'What a pad save!'], BOARDS = ['Off the blocker!', 'Blocker save!'], MORE = ['And another one!', 'Save after save!', 'Still not in!'];
const POST = ['Off the post!', 'Off the iron!', 'It rang off the pipe!'], HOW = { 'power play': 'On the power play!', 'short-handed': 'Short-handed!', 'empty net': 'Into the empty net!' }, FOULS = ['Tripping', 'Hooking', 'Slashing', 'Holding', 'Interference', 'High-sticking', 'Cross-checking', 'Roughing'], NTH = ['first', 'second', 'third'];
const START = ['What a night for hockey!', 'against', 'Here we go!'], ENDS = { overtime: 'in overtime!', shootout: 'in the shootout!' }, ANYONE = ['the visitors', 'the home team'], MOST = 12;
const KNOWN = [...CLUBS, ...MEN, ...TOP].map(c => spoken(c.name));
// Every piece, and how it is said: 2 is shouted, 1 is excited.
export const BITS = [
  ...[...new Set([...OURS, ...THEIRS, TOPS, GOLDEN, ...SAVES, ...CATCH, ...PADS, ...BOARDS, ...MORE, ...POST])].map(t => [t, 2]), ...[...KNOWN, ...ANYONE].flatMap(n => [[n + '!', 2], [n, 1]]),
  ...[...START, ...Object.values(HOW), ...Object.values(ENDS), ...FOULS.map(f => f + '!'), ...NTH.flatMap(n => [`The ${n} period!`, `That is the end of the ${n} period!`, `The ${n} star:`]), 'Two minutes for', 'The goalie is out! Six attackers for', 'Overtime! The next goal wins it!', 'Still no goals!', 'One minute to go!', 'We are going to a shootout!', 'It is over! It is all over!', 'you, the goalie!', 'the goalie of'].map(t => [t, 1]),
  ...Array.from({ length: 99 }, (_, i) => [`number ${i + 1}`, 1]), ...Array.from({ length: MOST }, (_, i) => [[`All tied up at ${i + 1}!`, 1], ...Array.from({ length: i + 1 }, (_, b) => [`It is now ${i + 1} to ${b || 'nothing'},`, 1])]).flat(),
];
for (let a = 1; a <= 9; a++) for (let b = 0; b < a; b++) BITS.push([`The final score: ${a} to ${b || 'nothing'}!`, 1]);
const known = new Set(BITS.map(b => b[0]));
// names: [the others, yours]; home: whose hall it is; the goalie is you. A name that was never recorded (one you typed) becomes the home team or the visitors.
export function makeCaller({ names, home = 1 }) {
  const N = names.map((n, t) => (KNOWN.includes(spoken(n)) ? spoken(n) : ANYONE[t === home ? 1 : 0])); let n = 0, saves = 0, last = -99, seen = -99;
  const line = (bits, rank, wait = false) => { const l = bits.filter(b => known.has(b)); return { bits: l, text: l.join(' '), rank, wait }; };
  const score = ([a, b]) => (a === b ? [a ? `All tied up at ${a}!` : 'Still no goals!'] : [`It is now ${Math.max(a, b)} to ${Math.min(a, b) || 'nothing'},`, N[b > a ? 1 : 0] + '!']).filter((x, i, l) => known.has(l[0]));
  // e: what the match says happened. S: { score, period, periods, t (seconds of the game), extra, big: this save was a hard one, high: the goal went in high, close: it is late and close }
  return (e, S) => {
    n++; switch (e.k) {
      case 'goal': return e.solo ? line(['He scores!', N[e.team] + '!'], 4) : line([S.extra || S.close ? GOLDEN : !e.team && S.high ? TOPS : pick(e.team ? OURS : THEIRS, n), HOW[e.how], N[e.team] + '!', `number ${Number(e.by)}`, ...score(S.score)], 5);
      case 'save': { saves++; const again = S.t - seen < 4; seen = S.t; if (!S.big || !again && S.t - last < 9) return null; last = S.t; return line([pick(again ? MORE : e.part === 'glove' ? CATCH : saves % 3 === 0 && /pad/.test(e.part) ? PADS : saves % 3 === 0 && e.part === 'blocker' ? BOARDS : SAVES, saves)], 2); }
      case 'post': return line([pick(POST, n)], 3);
      case 'penalty': return line(['Two minutes for', N[e.team], `number ${Number(e.no)}`, FOULS.find(f => f.toLowerCase() === e.name.toLowerCase()) + '!'], 3);
      case 'sixth': return line(['The goalie is out! Six attackers for', N[e.team] + '!'], 3);
      case 'period': return line(e.extra ? ['Overtime! The next goal wins it!'] : e.period === 1 ? [START[0], N[0], START[1], N[1] + '!', START[2]] : [`The ${NTH[e.period - 1]} period!`, ...score(S.score)], 2);
      case 'horn': return S.period < S.periods ? line([`That is the end of the ${NTH[S.period - 1]} period!`, ...score(S.score)], 4) : null;
      case 'late': return line(['One minute to go!', ...score(S.score)], 2);
      case 'shootout': return line(['We are going to a shootout!'], 4);
      case 'over': { const w = e.winner; return line(['It is over! It is all over!', N[w] + '!', ENDS[e.how], ...(S.score[w] > S.score[1 - w] ? [`The final score: ${S.score[w]} to ${S.score[1 - w] || 'nothing'}!`] : [])], 6); }
      case 'star': return line([`The ${NTH[e.i]} star:`, ...(e.you ? ['you, the goalie!'] : e.no == null ? ['the goalie of', N[e.team]] : [N[e.team], `number ${Number(e.no)}`])], 5, true);
    } return null;
  };
}
