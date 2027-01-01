// What is new, shown once after an update. Pure. A test checks that it belongs to the version in package.json: write it with every version that is shared.
export const SEEN = 'goalie-trainer-seen', FRESH = {
  v: '0.41.0', news: [
    ['Old-time hockey', 'Play a game, Where: In 1974. A small, dark, wooden rink.'],
    ['Leather and wood', 'Brown pads and the old mask, for that game only. Yours are kept.'],
    ['No helmets', 'Players show their hair, and everybody has a wooden stick.'],
    ['The sound of the time', 'A hand siren, an organ, and Old Eddie on the radio.'],
    ['Rougher', 'The teams do not like each other. Replays are in brown and white.'],
  ],
};
// seen: the version this browser saw last. old: there is something saved already; who plays for the first time has nothing to catch up on.
export const isFresh = (seen, old) => old && seen !== FRESH.v;
