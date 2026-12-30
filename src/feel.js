// What a save feels like in the hands: one list of beats for each piece of gear. Pure, like the sounds.
// A beat: when it starts (ms after the touch), how strong (0..1) and how long (ms).
const HARD = 12, SOFTEST = 0.35; // m/s: from here on a touch has its full strength; a puck that only rolls against you is felt a little
export const FEEL = {
  glove: [[0, 1, 170], [230, 0.7, 90]], // the slap in the pocket, then the puck held tight
  'open glove': [[0, 0.8, 130]], 'closed glove': [[0, 0.8, 70]], // it falls out, or bounces off
  blocker: [[0, 1, 160]],
  stick: [[0, 1, 60], [90, 0.6, 60]], // a crack, and the shaft shivers after it
  mask: [[0, 1, 220]],
  body: [[0, 0.7, 140]], // chest, arms and pads: dull, in both hands
};
// Which hand feels it: the catcher's, the stick's, or both.
export const handOf = part => (part.endsWith('glove') ? 'glove' : part === 'blocker' || part === 'stick' ? 'stick' : 'both');
export function feel(part, speed = HARD) {
  const k = part === 'glove' ? 1 : Math.min(1, Math.max(SOFTEST, speed / HARD)); // a catch is always a catch
  return (FEEL[part] ?? FEEL.body).map(([at, strength, ms]) => ({ at, strength: strength * k, ms }));
}
