// How loud each kind of sound is: 0 to 100, set with a slider. Pure. main.js has a gain for each one.
export const VOLUMES = [['crowd', 'Crowd', 'Cheers, boos, songs and drums.'], ['music', 'Music', 'The show before a game.'], ['play', 'Shots and saves', 'Pucks, posts, skates, the horn and the whistle.'], ['voice', 'Commentator', 'Goals, big saves, the score and the three stars.']];
export const STEP = 5;
export const cleanVolume = o => Object.fromEntries(VOLUMES.map(([id]) => [id, Number.isFinite(o?.[id]) ? Math.max(0, Math.min(100, Math.round(o[id] / STEP) * STEP)) : 100]));
export const gainOf = v => (v / 100) ** 1.7; // half on the slider sounds like half, not like nearly all
