// What is new, shown once after an update. Pure. A test checks that it belongs to the version in package.json: write it with every version that is shared.
export const SEEN = 'goalie-trainer-seen', FRESH = {
  v: '0.38.0', news: [
    ['Time-out', 'At a whistle: both gloves together in front of your mask. Once a game.'],
    ['Signature saves', 'Twelve saves with a name, and an album for them. In Extras.'],
    ['Goal song and lights', 'Your team scores, the hall plays your song. Choose it in Extras.'],
    ['Awards night and beards', 'After the season, and in the playoffs.'],
    ['A ghost and his eyes', 'Settings, In drills: where to stand. Replays show what he saw.'],
  ],
};
// seen: the version this browser saw last. old: there is something saved already; who plays for the first time has nothing to catch up on.
export const isFresh = (seen, old) => old && seen !== FRESH.v;
