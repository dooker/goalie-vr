// The warm-up before a game. Pure. main.js plays the parts one after the other, by the clock; your own team shoots, and nothing counts.
// Three ways to do it, each after what real teams and goalies do: with a goalie coach (hands first, then the pads, then moving), as teams do in five
// minutes (from the hash marks, the wings in a half circle, the defense from the blue line, two on one), and as at a college (two lines, rushes, the umbrella).
export const PREP_MINUTES = [0, 5, 7, 10];
const HIGH = { glove: ['GH', 'GH', 'GL'], blocker: ['BH', 'BH', 'BL'], low: ['GL', 'BL', '5H'] };
// drill: which one of ours it is played with; share: how much of the time; pace: how fast against what your team shoots; from: only in a warm-up of so many minutes
export const PREPS = [
  { id: 'coach', name: 'Goalie coach', note: 'Hands, pads, then moving', parts: [
    { drill: 'stand', title: 'Glove hand', note: 'Easy shots, one after the other. Catch them all.', zones: HIGH.glove, pace: 0.7, share: 1 }, { drill: 'stand', title: 'Blocker', note: 'Steer them into the corner.', zones: HIGH.blocker, pace: 0.7, share: 1 },
    { drill: 'stand', title: 'Pads', note: 'Low into both corners. Go down.', zones: HIGH.low, pace: 0.8, share: 1 }, { drill: 'cross', title: 'Side to side', note: 'A pass across, then the shot. Push over.', pace: 0.8, share: 1.2 },
    { drill: 'screen', title: 'Traffic', note: 'Find the puck round the man in front.', pace: 0.9, share: 1, from: 7 }, { drill: 'break', title: 'Breakaways', note: 'One at a time, at full speed.', pace: 1, share: 1.3 } ] },
  { id: 'team', name: 'Team', note: 'The way most teams do it', parts: [
    { drill: 'warmup', title: 'Hash marks', note: 'One after the other, into the corners.', pace: 0.75, share: 1 }, { drill: 'stand', title: 'Half circle', note: 'Five wings, each from their own spot.', pace: 0.85, share: 1.2 },
    { drill: 'slap', title: 'Blue line', note: 'Your defense, long and hard. See them early.', pace: 0.8, share: 1 }, { drill: 'tips', title: 'Tips in front', note: 'From the blue line, off the man in front.', pace: 0.85, share: 1, from: 7 }, { drill: 'power', title: '2 on 1', note: 'Your own defender is back to help.', pace: 0.95, share: 1.4 }, { drill: 'break', title: 'Breakaways', note: 'The last ones, at full speed.', pace: 1, share: 1, from: 10 } ] },
  { id: 'college', name: 'College', note: 'Two lines, rushes, umbrella', parts: [
    { drill: 'warmup', title: 'Circle and shoot', note: 'Everybody skates round and shoots.', pace: 0.75, share: 0.9 }, { drill: 'break', title: 'Two lines, 1 on 0', note: 'A pass across the blue line, then alone at you.', pace: 0.9, share: 1 }, { drill: 'two', title: 'Two lines, 2 on 0', note: 'The same with two: watch the pass.', pace: 0.9, share: 1.1 },
    { drill: 'three', title: '3 on 2', note: 'A whole line against your defense.', pace: 0.95, share: 1.3, from: 7 }, { drill: 'rapid', title: 'Umbrella', note: 'Shots from all round, with no rest.', pace: 0.9, share: 1 }, { drill: 'tips', title: 'Round the net', note: 'Tips and loose pucks until the horn.', pace: 0.9, share: 1, from: 10 } ] },
];
export const cleanPrep = o => ({ minutes: PREP_MINUTES.includes(o?.minutes) ? o.minutes : 0, kind: PREPS.find(p => p.id === o?.kind)?.id ?? PREPS[0].id });
export function prepFor({ minutes, kind }) {
  const parts = PREPS.find(p => p.id === kind).parts.filter(p => !(p.from > minutes)), all = parts.reduce((s, p) => s + p.share, 0); return parts.map(p => ({ zones: null, zone: null, ...p, seconds: minutes * 60 * p.share / all }));
}
export const prepText = ({ minutes, kind }) => (minutes ? `${minutes} min, ${PREPS.find(p => p.id === kind).name.toLowerCase()}` : 'none');
