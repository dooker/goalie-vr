// The commentary: what is said out loud in a game, how big it is made, and what matters more when two things happen at once. Pure. main.js plays it.
// Everything is put together from pieces that were recorded once for every announcer (announcers.js, tools/bake-voice.mjs, assets/voices); bitsOf lists them.
// A new piece means: record again. A test checks that nothing is missing.
// Every line: { bits, text, rank, wait, size }. size: 0 routine to 4 legendary, it decides how loud. wait: said after the one before, whatever that was. A higher rank cuts off a lower one; a lower one is left out while somebody speaks, it would come too late.
import { CLUBS, MEN, TOP } from './clubs.js';
import { ANNOUNCERS, announcerOf } from './announcers.js';
import { isSoft } from './fans.js';
const spoken = s => s.toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()); // TUNTURI would be spelled out
export const pick = (list, n) => list[n % list.length], BREATH = '...'; // BREATH: a moment for the crowd
const HOW = { 'power play': 'On the power play!', 'short-handed': 'Short-handed!', 'empty net': 'Into the empty net!' }, FOULS = ['Tripping', 'Hooking', 'Slashing', 'Holding', 'Interference', 'High-sticking', 'Cross-checking', 'Roughing', 'Charging', 'Elbowing', 'Boarding'], NTH = ['first', 'second', 'third'], ENDS = { overtime: 'in overtime!', shootout: 'in the shootout!' }, ANYONE = ['the visitors', 'the home team'], MOST = 12, GOLD = 'That is why he wears the golden helmet!', HAT = 'A hat trick! Throw your hats!', CALLS = { Offside: 'Offside.', Icing: 'Icing.' };
const KNOWN = [...CLUBS, ...MEN, ...TOP].map(c => spoken(c.name));
// What all of them say, each with their own voice: [piece, size]. A name comes in three sizes: in a sentence, shouted (!), and screamed (!!).
const SHARED = [
  ...[...KNOWN, ...ANYONE].flatMap(n => [[n + '!!', 4], [n + '!', 2], [n, 1]]), ...Object.values(HOW).map(t => [t, 2]), ...Object.values(ENDS).map(t => [t, 3]), [HAT, 3], ...Object.values(CALLS).map(t => [t, 0]),
  ...['against', ...FOULS.map(f => f + '!'), ...NTH.flatMap(n => [`The ${n} period!`, `That is the end of the ${n} period!`, `The ${n} star:`]), 'Two minutes for', 'The goalie is out! Six attackers for', 'Still no goals!', 'Watch out for', 'you, the goalie!', 'the goalie of'].map(t => [t, 1]), ['Overtime! The next goal wins it!', 2], ['One minute to go!', 2], [GOLD, 2], ['We are going to a shootout!', 2],
  ...Array.from({ length: 99 }, (_, i) => [`number ${i + 1}`, 1]), ...Array.from({ length: MOST }, (_, i) => [[`All tied up at ${i + 1}!`, 1], ...Array.from({ length: i + 1 }, (_, b) => [`It is now ${i + 1} to ${b || 'nothing'},`, 1])]).flat(),
]; for (let a = 1; a <= 9; a++) for (let b = 0; b < a; b++) SHARED.push([`The final score: ${a} to ${b || 'nothing'}!`, 1]);
// Every piece of one announcer, and how big it is said.
export function bitsOf(id) {
  const A = ANNOUNCERS[id], own = [...A.hello.map(t => [t, 1]), ...['save', 'glove', 'goal', 'sad', 'stop'].flatMap(k => (A[k] ?? []).flatMap((l, size) => l.map(t => [t, k === 'sad' ? [0, 0, 1, 1, 3][size] : size]))), ...A.again.map(t => [t, 2]), ...A.hero.map(t => [t, 4]), ...A.post.map(t => [t, 2]), ...A.wide.map(t => [t, 0]), ...A.scrum.map(t => [t, 1]), ...A.bare.map(t => [t, 2]), ...A.snap.map(t => [t, 1]), ...A.dirty.map(t => [t, 2]), ...A.fight.map(t => [t, 3]), ...A.fightend.map(t => [t, 1]), ...A.line.map(t => [t, 3]), ...A.mad.map(t => [t, 2]), ...A.madgo.map(t => [t, 3]), ...A.slash.map(t => [t, 2]), ...A.block.map(t => [t, 0]), ...A.hit.map(t => [t, 1]), ...A.over.map((t, i) => [t, [1, 2, 3][i]])];
  return [...new Map([...SHARED, ...own].map(b => [b[0], b])).values()];
}
const share = (w, before) => before.filter(v => v < w).length / before.length;
// How big was the save? w: what it was worth (keeps.js), before: the others in this game; speed: how fast they shoot in this league (km/h): there every save is harder, so the first ones are measured against that.
export function sizeOfSave(w, before, { again, alone, close, extra, speed = 55 } = {}) {
  const v = w - Math.max(0, speed - 55) * 0.013; let s = before.length < 4 ? (v > 1.75 ? 3 : v > 1.25 ? 2 : v > 0.85 ? 1 : 0) : (r => (r >= 0.85 && w > 1.1 ? 3 : r >= 0.6 && w > 0.8 ? 2 : r >= 0.3 ? 1 : 0))(share(w, before)); if (again) s++; if (alone) s = Math.max(2, s + 1); if ((close || extra) && s > 1) s++; return Math.min(s, close || extra ? 4 : 3);
}
// How big was the goal? score: after it. late: in the last two minutes and close; last: the last period.
export function sizeOfGoal(e, S) {
  const [a, b] = S.score, mine = e.team ? b : a, his = e.team ? a : b, tight = mine === his || mine === his + 1; if (S.extra) return 4; if (e.how === 'empty net' || Math.abs(a - b) > 3) return 1; if (S.close && tight) return 4;
  let s = 2; if (S.period === S.periods && tight || e.how === 'short-handed' || S.hat || S.high || /solo|once/.test(e.shot?.how ?? '')) s = 3; if (s === 2 && isSoft(e.shot)) s = 1; return s;
}
const RANK = [0.5, 1, 2, 3.2, 5.5];
// names: [the others, yours]; home: whose hall it is; hall: which kind, and so who speaks. The goalie is you. A name that was never recorded (one you typed) becomes the home team or the visitors.
export function makeCaller({ names, home = 1, hall = 'big' }) {
  const id = announcerOf(hall), A = ANNOUNCERS[id], known = new Set(bitsOf(id).map(b => b[0])); known.add(BREATH);
  const N = names.map((n, t) => (KNOWN.includes(spoken(n)) ? spoken(n) : ANYONE[t === home ? 1 : 0])), tally = {}, used = {}; let n = 0, last = -99, seen = -99, hero = false;
  const line = (bits, rank, size = 1, wait = false) => { const l = bits.filter(b => known.has(b)); return { bits: l, text: l.join(' '), rank, wait, size }; };
  const say = (key, size = null) => { const list = size == null ? A[key] : A[key]?.[size]; if (!list?.length) return null; const k = key + size; used[k] = (used[k] ?? Math.floor(list.length * ((n * 0.37) % 1)) - 1) + 1; return pick(list, used[k]); }; // each of them in turn
  const score = ([a, b]) => (a === b ? [a ? `All tied up at ${a}!` : 'Still no goals!'] : [`It is now ${Math.max(a, b)} to ${Math.min(a, b) || 'nothing'},`, N[b > a ? 1 : 0] + '!']).filter((x, i, l) => known.has(l[0]));
  // In passing: only when it has been quiet for a while, and not every time.
  const aside = (S, words, size = 0, quiet = 7) => { if (S.t - last < quiet) return null; const text = words(); if (!text) return null; last = S.t; return line([text], RANK[size], size); }; // words: asked only when it is said, so that the next one is another
  // e: what the match says happened. S: { score, period, periods, t (seconds of the game), extra, worth, before (of the saves), high: the goal went in high, close: it is late and close }
  const call = (e, S) => {
    n++; switch (e.k) {
      case 'goal': {
        last = S.t; if (e.solo && !e.pen) return line([say('goal', 2), N[e.team] + '!'], 4, 2); const who = `${e.team}-${e.by}`; tally[who] = (tally[who] ?? 0) + 1; const hat = tally[who] === 3, size = sizeOfGoal(e, { ...S, hat }), sad = A.homer && e.team !== home; hero = S.extra;
        if (e.by === 'you') return line([say('goal', 4), BREATH, N[e.team] + '!!', 'you, the goalie!', ...score(S.score)], 6, 4); if (S.extra) return line([say(sad ? 'sad' : 'goal', 4), BREATH, N[e.team] + (sad ? '!' : '!!'), `number ${Number(e.by)}`, ENDS.overtime, ...(sad ? [] : [BREATH, say('hero')])], 6, 4);
        return line([say(sad ? 'sad' : 'goal', size), size === 4 ? BREATH : '', HOW[e.how], N[e.team] + (size === 4 && !sad ? '!!' : '!'), `number ${Number(e.by)}`, hat && !sad ? HAT : e.shot?.star && !sad ? GOLD : '', ...score(S.score)], 5, size);
      }
      case 'save': {
        const again = S.t - seen < 4; seen = S.t; const size = sizeOfSave(S.worth ?? 0, S.before ?? [], { again, alone: e.shot?.how === 'solo', close: S.close, extra: S.extra, speed: S.speed }); if (size < 2 && (S.t - last < (size ? 4 : 6) || !size && n % 2)) return null; last = S.t;
        return line([again && size < 4 && size > 1 ? say('again') : e.part === 'glove' && A.glove[size] ? say('glove', size) : say('save', size)], RANK[size], size);
      }
      case 'stop': { const hard = (e.shot?.kmh ?? 0) > 85, size = e.shot?.how === 'solo' || S.extra && hard ? 2 : hard || S.extra ? 1 : 0; return aside(S, () => say('stop', size), size, [9, 6, 3][size]); }
      case 'post': last = S.t; return line([say('post')], 3, S.close || S.extra ? 3 : 2);
      case 'wide': return aside(S, () => say('wide')); case 'block': return aside(S, () => say('block'), 0, 10); case 'check': return aside(S, () => say('hit'), 1, 12); case 'whistle': return aside(S, () => CALLS[e.why], 0, 2);
      case 'penalty': if (e.quiet || e.you) return null; last = S.t; return line(['Two minutes for', N[e.team], `number ${Number(e.no)}`, FOULS.find(f => f.toLowerCase() === e.name.toLowerCase()) + '!'], 3);
      case 'gold': if (e.team || S.t - last < 5) return null; last = S.t; return line(['Watch out for', `number ${Number(e.no)}`], 1.5);
      case 'snap': return aside(S, () => say('snap'), 1, 3); case 'dirty': last = S.t; return line([say('dirty')], 3.4, 2); case 'gloves': last = S.t; return line([say('fight')], 4.5, 3); case 'fightend': last = S.t; return line([say('fightend')], 4, 1);
      case 'line': last = S.t; return line([say('line')], 4.6, 3); case 'mad': last = S.t; return line([say('mad')], 4.7, 2); case 'madgo': last = S.t; return line([say('madgo')], 4.8, 3); case 'slash': last = S.t; return line([say('slash')], 3.2, 2);
      case 'scrum': last = S.t; return line([say('scrum')], 3); case 'nostick': last = S.t; return line([say('bare')], 3, 2);
      case 'sixth': last = S.t; return line(['The goalie is out! Six attackers for', N[e.team] + '!'], 3, 2);
      case 'period': last = S.t; return e.extra ? line(['Overtime! The next goal wins it!'], 2, 2) : e.period === 1 ? line([A.hello[0], N[0], 'against', N[1] + '!', A.hello[1]], 2) : line([`The ${NTH[e.period - 1]} period!`, ...score(S.score)], 2);
      case 'horn': return S.period < S.periods ? line([`That is the end of the ${NTH[S.period - 1]} period!`, ...score(S.score)], 4) : null;
      case 'late': last = S.t; return line(['One minute to go!', ...score(S.score)], 2, 2);
      case 'shootout': return line(['We are going to a shootout!'], 4, 2);
      case 'over': { const w = e.winner, by = S.score[w] - S.score[1 - w], size = e.how ? 3 : by > 3 ? 1 : by > 1 ? 2 : 3; return line([hero ? A.over[1] : A.over[size - 1], N[w] + '!', ENDS[e.how], ...(by > 0 ? [`The final score: ${S.score[w]} to ${S.score[1 - w] || 'nothing'}!`] : [])], 6, size, hero); }
      case 'star': return line([`The ${NTH[e.i]} star:`, ...(e.you ? ['you, the goalie!'] : e.no == null ? ['the goalie of', N[e.team]] : [N[e.team], `number ${Number(e.no)}`])], 5, 1, true);
    } return null;
  }; call.who = id; return call;
}
