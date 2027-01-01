// What is new, shown once after an update. Pure. A test checks that it belongs to the version in package.json: write it with every version that is shared.
export const SEEN = 'goalie-trainer-seen', FRESH = {
  v: '0.39.0', news: [
    ['Sticks break', 'His, now and then yours. Then he plays without until he has a new one.'],
    ['Late hits, and fights', 'After the whistle the gloves drop. Five minutes each in the box.'],
    ['Smarter, more aggressive', 'Passes go forward, a second man chases, and there are more shots.'],
    ['Fist bumps at the whistle', 'Not while they play. Settings, At a whistle: each on or off.'],
    ['Put right', 'Your goals replay from the start. Signature saves work after a game.'],
  ],
};
// seen: the version this browser saw last. old: there is something saved already; who plays for the first time has nothing to catch up on.
export const isFresh = (seen, old) => old && seen !== FRESH.v;
