// Playoff beards: in the playoffs nobody in your team shaves. Pure: player.js draws them.
export const MOST = 4; // 1: stubble, 4: a real beard
// How far they have come. S: the season (season.js), or null.
export function growthOf(S) {
  const P = S?.playoff; if (!P) return 0; const mine = s => s && (s.a === 0 || s.b === 0), s = mine(P.final) ? P.final : P.semis.find(mine); if (!s) return 0; const last = s === P.final, most = S.setup?.series ?? 3;
  if (most === 1) return last ? MOST : 2; return Math.min(MOST, (last ? 3 : 1) + (s.games.length >= 1 ? 1 : 0));
}
export const beardWord = n => ['', 'Playoffs: from tonight nobody in your team shaves', 'The beards are growing', 'The final: look at those beards', 'Full beards. Now finish it'][n] ?? '';
