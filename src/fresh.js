// What is new, shown once after an update. Pure. A test checks that it belongs to the version in package.json: write it with every version that is shared.
export const SEEN = 'goalie-trainer-seen', FRESH = {
  v: '0.40.0', news: [
    ['Goalie fights and line brawls', 'Rare. Their goalie comes to you: squeeze both triggers, gloves off.'],
    ['Your stick can hurt', 'Chop the man in your crease. If it is seen, a teammate sits it out.'],
    ['Suspensions', 'A dirty hit can cost him games in your season, and the rematch is hot.'],
    ['Start the attack', 'Quick training: stop it behind your net, pass to the free man.'],
    ['Easier to see', 'Settings, Picture: a bright puck, a ring round it, blue and orange.'],
  ],
};
// seen: the version this browser saw last. old: there is something saved already; who plays for the first time has nothing to catch up on.
export const isFresh = (seen, old) => old && seen !== FRESH.v;
