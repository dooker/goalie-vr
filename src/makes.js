// What each brand in paint.js makes: the numbers gear.js shapes a piece from, and the pictures on it. Pure. The sizes that stop the puck
// (logic.js, gear.js) are the same for every brand: a different look never plays differently, so keep a shape within a centimetre or two of them.
import { css, luma } from './paint.js';

const mix = (c, to, k) => { const f = s => Math.round((c >> s & 255) * (1 - k) + (to >> s & 255) * k); return css(f(16) << 16 | f(8) << 8 | f(0)); };
const fill = (c, color, ...pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); };
// A band across the picture that swings: up at one side, down at the other.
const wave = (c, color, W, y, t, dip) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, y + dip); c.bezierCurveTo(W * 0.45, y + dip, W * 0.5, y, W, y - dip * 0.3); c.lineTo(W, y - dip * 0.3 + t); c.bezierCurveTo(W * 0.55, y + t, W * 0.5, y + dip + t * 0.4, 0, y + dip + t * 0.25); c.fill(); };
const scuffs = (c, alpha, list) => { c.fillStyle = `rgba(20,20,22,${alpha})`; for (const [x, y, a, r] of list) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r, 4.5, 0, 0, 7); c.fill(); c.restore(); } };
const stitches = (c, x, y, w, h, dash = [9, 8]) => { c.strokeStyle = 'rgba(30,45,60,.32)'; c.lineWidth = 3; c.setLineDash(dash); c.strokeRect(x, y, w, h); c.setLineDash([]); };
// The name, as wide as it fits. flip: this one is worn mirrored, so the letters are drawn the other way round. up: it runs up the piece.
export function letters(c, name, x, y, w, size, color, flip, { up = false, font = 'italic 900' } = {}) {
  if (!name) return; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (up) c.rotate(-Math.PI / 2); c.font = `${font} ${size}px system-ui, sans-serif`; c.scale(Math.min(1, w / c.measureText(name).width), 1);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = css(color); c.fillText(name, 0, 0); c.restore();
}
export const FONTS = { gooli: 'italic 900', routa: '900', halla: '700', tuisku: 'italic 600' };

/* ---------- leg pads ---------- */
// e: how square seen from above; shin: how far it bulges; taper: narrower over the thigh; r: round corners
export const PADS = {
  gooli: { e: 6, shin: 0.012, taper: 0.02, r: 0.045 }, routa: { e: 12, shin: 0.002, taper: 0, r: 0.018 },
  halla: { e: 3.6, shin: 0.006, taper: 0.004, r: 0.075 }, tuisku: { e: 5, shin: 0.02, taper: 0.05, r: 0.06 },
};
const PAD_SCUFFS = [[90, 400, 0.5, 26], [170, 350, -0.4, 20], [70, 730, 0.2, 24], [150, 230, 1, 18], [190, 440, 0.1, 16]];
// c: the canvas, P: the colours from `tints`. x runs from the inner to the outer side, y down to the toe.
export const PAD_ART = {
  gooli(c, W, H, P, name, flip) {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, W, H);
    const band = (y, t, color, tip = 0) => fill(c, css(color), [W, y], [tip * W, y + 70 * (1 - tip)], [tip * W, y + 70 * (1 - tip) + (tip ? 6 : t)], [W, y + t]); // slants down to the inner side
    band(470, 62, P[2], 0.25); band(548, 22, P[1]); band(584, 62, P[2], 0.12); band(662, 22, P[1]); band(130, 24, P[1]); band(170, 10, P[2], 0.3);
    letters(c, name, W / 2, 234, 206, 62, P[3], flip);
    c.fillStyle = 'rgba(30,45,60,.28)'; c.fillRect(0, 282, W, 7); c.fillRect(0, 312, W, 4); // the knee break
    stitches(c, 16, 18, W - 32, H - 36); scuffs(c, 0.2, PAD_SCUFFS);
  },
  routa(c, W, H, P, name, flip) { // one big block with the name down the shin
    c.fillStyle = css(P[0]); c.fillRect(0, 0, W, H); fill(c, css(P[1]), [0, 330], [W, 210], [W, 690], [0, 640]); fill(c, css(P[2]), [0, 298], [W, 178], [W, 198], [0, 318]); fill(c, css(P[2]), [0, 652], [W, 702], [W, 722], [0, 672]);
    fill(c, css(P[2]), [W - 40, 0], [W, 0], [W, 160], [W - 40, 178]); letters(c, name, W * 0.54, 462, 300, 128, P[3], flip, { up: true, font: FONTS.routa });
    c.fillStyle = 'rgba(30,45,60,.25)'; c.fillRect(0, 120, W, 5); stitches(c, 12, 12, W - 24, H - 24, [16, 6]); scuffs(c, 0.18, PAD_SCUFFS);
  },
  halla(c, W, H, P, name, flip) { // stitched rolls down the shin, bars across the knee
    c.fillStyle = css(P[0]); c.fillRect(0, 0, W, H); c.fillStyle = css(P[1]); c.fillRect(0, 40, W, 34); c.fillRect(0, 690, W, 44); c.fillStyle = css(P[2]); c.fillRect(0, 80, W, 9); c.fillRect(0, 674, W, 9);
    for (const x of [0.2, 0.4, 0.6, 0.8]) { const g = c.createLinearGradient(x * W - 15, 0, x * W + 15, 0); g.addColorStop(0, 'rgba(20,20,22,0)'); g.addColorStop(0.5, 'rgba(20,20,22,.42)'); g.addColorStop(1, 'rgba(20,20,22,0)'); c.fillStyle = g; c.fillRect(x * W - 15, 392, 30, 276); }
    letters(c, name, W / 2, 152, 170, 58, P[3], flip, { font: FONTS.halla }); scuffs(c, 0.24, PAD_SCUFFS);
  },
  tuisku(c, W, H, P, name, flip) { // drifting snow
    c.fillStyle = css(P[0]); c.fillRect(0, 0, W, H); wave(c, css(P[1]), W, 330, 120, 90); wave(c, css(P[2]), W, 478, 34, 90); wave(c, css(P[1]), W, 556, 60, 80); wave(c, css(P[2]), W, 660, 90, 60); wave(c, css(P[1]), W, 30, 34, 40);
    letters(c, name, W / 2, 236, 200, 60, P[3], flip, { font: FONTS.tuisku }); stitches(c, 18, 24, W - 36, H - 48, [4, 9]); scuffs(c, 0.18, PAD_SCUFFS);
  },
};

/* ---------- blocker ---------- */
// r: round corners; flare: how far the finger end bends out; dome: how round the face; rim: the binding
export const BLOCKERS = {
  gooli: { r: 0.032, flare: 0.042, dome: 0.006, rim: 0.0165 }, routa: { r: 0.01, flare: 0.026, dome: 0.001, rim: 0.0115 },
  halla: { r: 0.075, flare: 0.012, dome: 0.014, rim: 0.0205 }, tuisku: { r: 0.055, flare: 0.056, dome: 0.008, rim: 0.013 },
};
const BOARD_SCUFFS = [[80, 190, 0.4, 24], [170, 120, -0.6, 18], [140, 290, 0.9, 20], [60, 290, -0.2, 14]];
export const BLOCKER_ART = {
  gooli(c, w, h, P, name, flip) {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, w, h); c.fillStyle = css(P[1]); c.fillRect(0, 0, w, 62); fill(c, css(P[1]), [0, 330], [w, 250], [w, 335], [0, 415]);
    c.fillStyle = css(P[2]); c.fillRect(0, 62, w, 16); fill(c, css(P[2]), [0, 425], [w, 345], [w, 368], [0, 448]);
    stitches(c, 12, 12, w - 24, h - 24, [8, 7]); c.strokeStyle = 'rgba(30,45,60,.22)'; c.lineWidth = 5; for (const y of [150, 235]) { c.beginPath(); c.moveTo(14, y); c.lineTo(w - 14, y); c.stroke(); }
    letters(c, name, w / 2, 193, 214, 58, P[3], flip); scuffs(c, 0.28, BOARD_SCUFFS);
  },
  routa(c, w, h, P, name, flip) {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, w, h); fill(c, css(P[1]), [62, 0], [w, 0], [w, 400], [62, 440]); fill(c, css(P[2]), [44, 0], [62, 0], [62, 440], [44, 443]); fill(c, css(P[2]), [0, 450], [w, 410], [w, 430], [0, 470]);
    letters(c, name, 160, 212, 330, 128, P[3], flip, { up: true, font: FONTS.routa }); stitches(c, 10, 10, w - 20, h - 20, [16, 6]); scuffs(c, 0.24, BOARD_SCUFFS);
  },
  halla(c, w, h, P, name, flip) {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, w, h); for (const [y, t] of [[300, 40], [356, 40]]) { c.fillStyle = css(P[1]); c.fillRect(0, y, w, t); } c.fillStyle = css(P[2]); c.fillRect(0, 344, w, 8); c.fillRect(0, 96, w, 8);
    letters(c, name, w / 2, 190, 180, 60, P[3], flip, { font: FONTS.halla }); stitches(c, 26, 26, w - 52, h - 52, [5, 9]); scuffs(c, 0.28, BOARD_SCUFFS);
  },
  tuisku(c, w, h, P, name, flip) {
    c.fillStyle = css(P[0]); c.fillRect(0, 0, w, h); wave(c, css(P[1]), w, 268, 90, 70); wave(c, css(P[2]), w, 384, 28, 60); wave(c, css(P[1]), w, 430, 60, 40); wave(c, css(P[2]), w, 26, 26, 34);
    letters(c, name, w / 2, 176, 200, 58, P[3], flip, { font: FONTS.tuisku }); stitches(c, 16, 16, w - 32, h - 32, [4, 9]); scuffs(c, 0.24, BOARD_SCUFFS);
  },
};

/* ---------- catcher ---------- */
// web: how far the T end stands out of the round; cuff: [flare, length]; finger: thickness of the rolls on the back; rim: the binding
export const CATCHERS = {
  gooli: { web: 1, cuff: [0.02, 0.155], finger: 0.016, rim: 0.0115 }, routa: { web: 1.35, cuff: [0.045, 0.165], finger: 0.012, rim: 0.0095 },
  halla: { web: 0.15, cuff: [0.004, 0.14], finger: 0.0205, rim: 0.0155 }, tuisku: { web: 0.8, cuff: [0.03, 0.16], finger: 0.014, rim: 0.01 },
};
// The colour of the cuff from the hand (0) to its end (1), and where on it the name stands.
export const CUFFS = {
  gooli: { at: v => (v > 0.32 && v < 0.55 ? 'b' : v > 0.86 ? 'c' : 'a'), name: [0.58, 0.84] }, routa: { at: v => (v < 0.24 ? 'a' : v < 0.32 ? 'c' : 'b'), name: [0.42, 0.9] },
  halla: { at: v => (v < 0.14 || v > 0.86 ? 'b' : v < 0.2 || v > 0.8 ? 'c' : 'a'), name: [0.34, 0.68] }, tuisku: { at: (v, u) => { const y = v + 0.22 * Math.sin(u * 3); return y > 0.78 ? 'b' : y > 0.68 ? 'c' : 'a'; }, name: [0.2, 0.52] },
};
const TAU = Math.PI * 2;
// The inside: a leather palm with stitches, and see-through webbing by the thumb.
export function palmArt(c, w, make, palm, web) {
  c.clearRect(0, 0, w, w); c.fillStyle = css(palm); c.fillRect(0, 0, w, w); c.lineCap = 'round';
  const P = (r, t) => [w / 2 + Math.cos(t) * r * w / 2, w / 2 - Math.sin(t) * r * w / 2], from = 0.4, to = 1.57, lace = css(web), other = mix(web, 0xffffff, 0.07);
  const shade = c.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2); shade.addColorStop(0, 'rgba(60,34,16,.55)'); shade.addColorStop(0.7, 'rgba(60,34,16,.12)'); shade.addColorStop(1, 'rgba(60,34,16,0)'); c.fillStyle = shade; c.fillRect(0, 0, w, w);
  c.strokeStyle = mix(palm, 0, 0.33); c.lineWidth = 5; for (let i = 0; i < 5; i++) { const t = 1.75 + i * 0.38; c.beginPath(); c.moveTo(...P(0.34, t)); c.lineTo(...P(0.96, t)); c.stroke(); }
  c.setLineDash([7, 9]); c.strokeStyle = luma(palm) > 160 ? mix(palm, 0, 0.4) : mix(palm, 0xffffff, 0.6); c.lineWidth = 3; for (const r of [0.93, 0.36]) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(...P(r, 1.62 + i / 60 * (TAU - 1.27))); c.stroke(); } c.setLineDash([]);
  const fan = (a, b) => { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...P(b, from + i / 20 * (to - from))); for (let i = 20; i >= 0; i--) c.lineTo(...P(a, from + i / 20 * (to - from))); c.closePath(); };
  // cut the web open, then fill it the way this brand does
  c.save(); fan(0.4, 1.2); c.clip(); c.clearRect(0, 0, w, w);
  const mid = 0.98, rows = (turn, step, wide, color) => { c.lineWidth = wide; c.strokeStyle = color; const a = mid + turn, [x, y] = P(0.7, mid); for (let k = -14; k < 15; k++) { const ox = Math.cos(a + TAU / 4) * k * step, oy = -Math.sin(a + TAU / 4) * k * step; c.beginPath(); c.moveTo(x + ox - Math.cos(a) * 400, y + oy + Math.sin(a) * 400); c.lineTo(x + ox + Math.cos(a) * 400, y + oy - Math.sin(a) * 400); c.stroke(); } };
  if (make === 'routa') { rows(0, 36, 13, lace); rows(TAU / 4, 36, 13, other); } // a square grid of thick laces
  else if (make === 'halla') { rows(0.785, 17, 5, lace); rows(-0.785, 17, 5, other); } // a fine net
  else if (make === 'tuisku') { c.fillStyle = lace; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(...P(0.5 + i * 0.135, 0.52 + (k + (i % 2) / 2) * 0.27), 10 + i, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; } // one piece with round holes
  else { rows(0.785, 25, 8.5, lace); rows(-0.785, 25, 8.5, other); }
  c.restore(); c.strokeStyle = lace; c.lineWidth = 13; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...P(0.4, from + i / 20 * (to - from))); c.stroke(); for (const t of [from, to]) { c.beginPath(); c.moveTo(...P(0.4, t)); c.lineTo(...P(1, t)); c.stroke(); }
}

/* ---------- stick ---------- */
// neck: how far below its top the paddle starts to narrow; waist: how slim it is in the middle; toe: how round the end of the blade is;
// tape: from where to where on the blade; bands: painted bands on the paddle: [from, to, slant, colour]
export const STICKS = {
  gooli: { neck: 0.05, waist: 1, toe: 0.04, tape: [0.09, 0.33], bands: [[0.3, 0.35, 0, 'b']] },
  routa: { neck: 0.012, waist: 1, toe: 0.014, tape: [0.03, 0.375], bands: [[0.1, 0.25, 0.05, 'b'], [0.265, 0.285, 0.05, 'c'], [0.63, 0.645, 0, 'b']] },
  halla: { neck: 0.12, waist: 0.94, toe: 0.075, tape: [0.12, 0.3], bands: [[0.1, 0.115, 0, 'b'], [0.13, 0.17, 0, 'b'], [0.185, 0.2, 0, 'b'], [0.3, 0.31, 0, 'c']] },
  tuisku: { neck: 0.09, waist: 0.84, toe: 0.055, tape: [0.2, 0.34], bands: [[0.1, 0.13, 0.09, 'b'], [0.16, 0.2, 0.09, 'b'], [0.23, 0.24, 0.09, 'c'], [0.27, 0.32, 0.09, 'b']] },
};

/* ---------- jersey ---------- */
// The colour from the neck (0) to the hem (1) and down each sleeve in twelfths.
// name: where on the chest it stands. All brands share the cut; only the colours differ.
const EDGE = 0x10181f;
export const JERSEYS = {
  gooli: { body: v => (v < 0.24 ? 'e' : v < 0.29 ? 'c' : v > 0.93 ? EDGE : v > 0.84 ? 'g' : v > 0.79 ? 'c' : 'a'), upper: i => (i < 5 ? 'e' : i < 6 ? 'c' : 'f'), fore: i => (i < 5 ? 'f' : i < 6 ? 'c' : i < 9 ? 'b' : i < 10 ? 'c' : 'f'), name: [0.38, 0.56] },
  routa: { body: v => (v < 0.24 ? 'e' : v < 0.29 ? 'c' : v < 0.56 ? 'b' : v < 0.61 ? 'c' : v > 0.88 ? 'g' : 'a'), upper: i => (i < 4 ? 'e' : i < 9 ? 'f' : 'b'), fore: i => (i < 5 ? 'b' : i < 6 ? 'c' : 'f'), name: [0.32, 0.53] },
  halla: { body: v => (v < 0.44 ? (v < 0.24 ? 'e' : 'a') : v > 0.93 ? 'g' : Math.round((v - 0.44) * 20) % 5 < 2 ? 'b' : Math.round((v - 0.44) * 20) % 5 === 3 ? 'c' : 'a'), upper: i => (i < 4 ? 'e' : i % 5 > 2 ? 'b' : 'f'), fore: i => (i % 5 > 2 ? 'b' : i % 5 === 1 ? 'c' : 'f'), name: [0.22, 0.4] },
  tuisku: { body: v => (v < 0.16 ? 'e' : v > 0.93 ? 'g' : v > 0.63 ? 'b' : v > 0.58 ? 'c' : 'a'), upper: i => (i < 3 ? 'e' : 'f'), fore: i => (i < 3 ? 'f' : i < 4 ? 'c' : 'b'), name: [0.31, 0.5] },
};
