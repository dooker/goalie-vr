// How sharp the picture is in the headset. Sharper costs time for every picture, and a picture that comes late is worse than a soft one: so "auto" watches
// how many come late in a game and goes one step down when it is too much, or up when all is well. Pure: main.js does what it says.
// scale: how many points are drawn, 1 is what the headset asks for (it can only change when VR starts). blur: how much coarser the edges of the view are drawn
// (0 to 1, changes at once). mirrors: how many players the ice reflects. spray: how much snow flies.
export const PICTURES = { smooth: { name: 'Smooth', scale: 1, blur: 1, mirrors: 2, spray: 0.4 }, sharp: { name: 'Sharp', scale: 1.2, blur: 0.6, mirrors: 5, spray: 1 }, finest: { name: 'Finest', scale: 1.4, blur: 0.25, mirrors: 7, spray: 1 } };
export const STEPS = Object.keys(PICTURES), USUAL = { step: 1, most: 2 }; // most: the step that was not too much, as far as auto knows
export const cleanAuto = o => { const whole = (v, or) => (Number.isInteger(v) && v >= 0 && v < STEPS.length ? v : or), most = whole(o?.most, USUAL.most); return { step: Math.min(whole(o?.step, USUAL.step), most), most }; };
export const pictureOf = (choice, auto) => (PICTURES[choice] ? choice : STEPS[cleanAuto(auto).step]);

export const LATE = 1.6, PART = 6, TOO_MANY = 0.12, FEW = 0.02, LONG = 240; // a picture is late after so many times its usual time; seconds in a part; the share that is too many, or few; so many good seconds before it dares to go up
// step(gap, rate): seconds since the last picture, pictures a second. Says 'slow' when two parts in a row were bad (once), 'fine' after a long good time (once).
export function makeWatch() {
  let t = 0, n = 0, late = 0, bad = 0, good = 0, said = ''; const W = {
    share: null, all: 0, tardy: 0, skip() { t = n = late = 0; }, // the menu, a break, a hall being built: does not count
    step(gap, rate = 72) {
      if (!(gap > 0) || gap > 0.25) { W.skip(); return ''; } t += gap; n++; if (gap * rate > LATE) late++; if (t < PART) return '';
      const share = late / n; W.all += n; W.tardy += late; W.share = W.tardy / W.all; W.skip(); bad = share > TOO_MANY ? bad + 1 : 0; good = share < FEW ? good + PART : 0;
      if (said !== 'slow' && bad >= 2) return said = 'slow'; if (!said && good >= LONG) return said = 'fine'; return '';
    },
  }; return W;
}
// How it looked in a place, in words. share: how many of its pictures came late.
export const smoothWord = share => (share < 0.02 ? 'smooth' : share < 0.08 ? 'nearly smooth' : 'it stutters');
// What auto makes of it: the step for the next time VR starts.
export function learn(auto, word, at) { const A = cleanAuto(auto); if (word === 'slow') { const to = Math.max(0, at - 1); return { step: to, most: to }; } if (word === 'fine') return { step: Math.min(A.most, at + 1), most: A.most }; return A; }

/* ---------- snow from the blades (spray.js draws it) ---------- */
export const QUICK = 14; // how fast his usual speed follows the one he has now, for each second
// a: his speed as it was, b: as it is now. 0 to 1: how hard his blades dig in.
export function digs(a, b) { const v = Math.hypot(a.vx, a.vz); if (v < 2.6) return 0; const slow = Math.hypot(b.vx - a.vx, b.vz - a.vz) * QUICK; return Math.min(1, Math.max(0, (slow - 7.4) / 1.8)) * Math.min(1, v / 5); }
