// What is new, shown once after an update. Pure. A test checks that it belongs to the version in package.json: write it with every version that is shared.
export const SEEN = 'goalie-trainer-seen', FRESH = {
  v: '0.37.0', news: [
    ['Fist bumps', 'After a save a teammate holds out his fist. Touch it with a glove.'],
    ['Real breakaways', 'Whoever is alone with the goalie goes and shoots. No more passes.'],
    ['Overtime is fair', 'When a penalty ends, both teams play four men until the whistle.'],
    ['A calmer ice machine', 'Slower, softer turns, and a darker edge when you turn.'],
    ['Shorter breaks', 'Settings, At a whistle: get on with it. And a dozen bugs are gone.'],
  ],
};
// seen: the version this browser saw last. old: there is something saved already; who plays for the first time has nothing to catch up on.
export const isFresh = (seen, old) => old && seen !== FRESH.v;
