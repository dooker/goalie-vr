// The interview after a game in which you were one of the three stars: two questions, three answers each. Pure. What you say has a price or a reward:
// the crowd of your next game, how much the others want to beat you, what your coach thinks of you, and a line in the morning paper. pages: presspage.js.
export const PRESS = 'goalie-trainer-press', TONES = { humble: 'Humble', proud: 'Proud', funny: 'Funny' }; // the order of the answers
const Q = [
  { on: g => g.zero, ask: 'Nothing got past you tonight. How do you do that?', say: ['My defenders blocked half of it. Thank them.', 'I was just better than all of them.', 'The net is smaller than it looks. Do not tell them.'] },
  { on: g => g.pct >= 90 && !g.zero, ask: '{n} saves out of {shots}. Did you feel unbeatable?', say: ['No. The posts and my team helped me.', 'Yes. And I felt like that all night.', 'I felt sweaty, mostly.'] },
  { on: g => g.won && g.by === 1, ask: 'It was close until the end. Were you nervous?', say: ['Very. But the team in front of me was calm.', 'Never. They could shoot until morning.', 'I counted the seconds. I got to forty and lost count.'] },
  { on: g => g.won && g.by > 2, ask: 'That looked easy. Was it?', say: ['It never is. They hit the post twice in warm-up.', 'Against them? Yes.', 'I nearly fell asleep. Then someone shot at me.'] },
  { on: g => !g.won, ask: 'A star, but no win. How does that feel?', say: ['I would give the star back for two points.', 'I did my part. Ask the others about theirs.', 'Like a cake without the cake.'] },
  { on: g => !g.won, ask: 'What went wrong tonight?', say: ['I have to stop that last one. That is on me.', 'Not my end of the ice.', 'We scored fewer goals than they did. I checked.'] },
  { on: g => g.rival, ask: 'You two do not like each other. Did it show?', say: ['They play hard. I respect that.', 'They know now who is best.', 'We are friends. We just show it by shoving.'] },
  { on: g => g.how === 'shootout', ask: 'A shootout! What goes through your head?', say: ['Only the puck. One at a time.', 'That he should be the one who is afraid.', 'A song. The same one, every time. It is a terrible song.'] },
  { on: g => g.how === 'overtime' && g.won, ask: 'You kept them out in overtime. Any secret?', say: ['Everybody worked back. I only had to stand there.', 'I do not lose in overtime.', 'I wanted to go home. That helps.'] },
  { on: g => g.ritual, ask: 'We saw you at your posts before the game. What do you tell them?', say: ['Thank you. They save me more often than people think.', 'To watch and learn.', 'That is between me and the posts.'] },
  { any: true, on: () => true, ask: 'What do you say to the fans?', say: ['You carried us tonight. Thank you.', 'Come back next time. I will do it again.', 'Whoever threw the hot dog: it was good.'] },
  { any: true, on: () => true, ask: 'The next game is soon. What can they expect?', say: ['A hard night. We start from zero.', 'Bring your best shooters. It will not help.', 'New socks. I promised my team.'] },
  { any: true, on: () => true, ask: 'Who was the best tonight?', say: ['The five in front of me.', 'You are talking to the best.', 'The man who drives the ice machine. Beautiful lines.'] },
];
// g: { won, by, zero, pct, saves, shots, rival, how, ritual }. seed: chooses among those that fit; the first is about this game, the second is not the same.
export function makePress(g, seed = 0) {
  const fit = Q.filter(q => q.on(g)), own = fit.filter(q => !q.any), any = fit.filter(q => q.any), a = (own.length ? own : any)[seed % (own.length || any.length)], rest = [...own, ...any].filter(q => q !== a), b = rest[Math.floor(seed / 7) % rest.length], put = s => s.replace('{n}', g.saves).replace('{shots}', g.shots);
  return { won: !!g.won, qs: [a, b].map(q => ({ ask: put(q.ask), answers: q.say.map((say, i) => ({ say, tone: Object.keys(TONES)[i] })) })), i: 0, said: [] };
}
const DOES = { humble: { mood: 0.1, heat: 0, trust: 3 }, proud: { mood: 0.22, heat: 0.15, trust: -3 }, funny: { mood: 0.3, heat: 0, trust: -1 } }, LOST = { humble: { mood: 0.12, heat: 0, trust: 3 }, proud: { mood: -0.2, heat: 0.1, trust: -4 }, funny: { mood: -0.05, heat: 0, trust: -2 } }; // after a loss nobody likes a big mouth
export const answer = (P, n) => { const q = P.qs[P.i], a = q?.answers[n]; return a ? { ...P, i: P.i + 1, said: [...P.said, a] } : P; };
export const isDone = P => P.i >= P.qs.length;
// What it all comes to. quote: for the paper, the last thing you said that was not humble, else the last thing.
export function sumPress(P) {
  const s = { mood: 0, heat: 0, trust: 0 }; for (const a of P.said) for (const k in s) s[k] += (P.won ? DOES : LOST)[a.tone][k]; const round = v => Math.round(v * 100) / 100, crowd = s.mood > 0.3 ? 'The fans love it.' : s.mood > 0 ? 'The fans like it.' : 'The fans do not like it.';
  return { mood: round(s.mood), heat: round(s.heat), trust: Math.round(s.trust), quote: (P.said.findLast(a => a.tone !== 'humble') ?? P.said.at(-1))?.say ?? '', words: [crowd, s.trust > 2 ? 'Your coach nods.' : s.trust < -3 ? 'Your coach shakes his head.' : 'Your coach smiles a little.', s.heat > 0.05 ? 'The next team has heard it too: they come at you harder.' : ''].filter(Boolean) };
}
// What is kept until your next game, and what is said at its start.
export const cleanPress = o => (o && Number.isFinite(o.mood) && Number.isFinite(o.heat) ? { mood: Math.max(-0.6, Math.min(0.6, o.mood)), heat: Math.max(0, Math.min(0.3, o.heat)) } : null);
export const startSays = o => (!o ? '' : o.mood > 0.25 ? 'The crowd read what you said: they are with you' : o.mood < 0 ? 'The crowd read what you said, and is cold tonight' : o.heat > 0.05 ? 'They read what you said, and want to shut you up' : 'The crowd read what you said, and liked it');
