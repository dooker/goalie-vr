// The menu pages round a game: the scouting report before it, its three stars after it, your career with the offers, and the masks and other prizes.
// pages.js hands in the brushes; stars.js, scout.js, tasks.js, career.js and masks.js have what is on them.
import { canTrade, clockOf, hurtOf, lastDay, starIn, takersOf, wordsOf } from './news.js';
import { canBe, pickOf, worthOf } from './draft.js';
import { starOf } from './snipers.js';
import { LEVELS } from './play.js';
import { coachSays, sits } from './duel.js';
import { NATIONS, cupName, cupMedal, kindOf, endText, group, nextCup, overCup, placeOf, today } from './cup.js';
import { textOf } from './resume.js';
import { PAINTS, SETS, hex, css } from './paint.js';
import { bright, lookOf, selfOf } from './clubs.js';
import { hallOf } from './halls.js';
import { POWER, tacticOf } from './tactics.js';
import { leaders } from './leaders.js';
import { next, table, gamesOf, skyText } from './season.js';
import { LENGTHS, ROSTER } from './match.js';
import { STAR } from './stars.js';
import { heatOf, whyRival, meetings } from './rivals.js';
import { nameOf, tipFor, watchFor } from './scout.js';
import { reportOf } from './snipers.js';
import { PRIZES, owns, howToGet, nextPrize, maskName } from './tasks.js';
import { MASKS } from './masks.js';
import { DEALS, contractOf, euro } from './money.js';
import { PLANS, ageOf, invited, ratingOf, saysOf, offersOf, lineOf, strongText } from './career.js';
import { wrap } from './notes.js';
import { prepText } from './prep.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91';
export const th = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
const capital = s => s[0].toUpperCase() + s.slice(1);
export const prizeText = p => (p.mask ? `the mask ${maskName(p.mask)}` : p.set ? `the full set ${SETS.find(s => s.id === p.set).name}` : `the color ${PAINTS[p.paint][0]}`);

export function buildGamePages({ text, fit, button, row, back, left, figure, badge }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  // Several lines, as many as it takes; returns where the next thing can go.
  const lines = (g, s, x, y, size, w, color = '#fff', weight = 400, most = 3) => { g.font = `${weight} ${size}px system-ui, sans-serif`; const l = wrap(s, w, t => g.measureText(t).width).slice(0, most); l.forEach((t, i) => text(g, t, x, y + i * size * 1.25, size, color, 'left', weight)); return y + l.length * size * 1.25; };
  const starAt = (g, x, y, r, c, half = false) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * 0.42 : r; g.lineTo(half ? Math.min(x, x + Math.cos(a) * k) : x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); };

  /* ---------- after a game ---------- */
  function stars(g, s) {
    const r = s.result.match, list = r.stars, T = r.task, n = s.result.high.length, h = T ? 290 : 350; if (!list.length) fit(g, 'Too short a game for its three stars.', 512, 292 + h / 2, 36, 924);
    list.forEach((o, i) => { const x = 50 + i * 312, c = r.clubs[o.team]; box(g, x, 292, 300, h); if (o.you) { g.lineWidth = 6; g.strokeStyle = YEL; g.stroke(); } for (let k = 0; k <= 2 - i; k++) starAt(g, x + 34 + k * 34, 322, 15, YEL); text(g, STAR[i], x + 284, 323, 26, SOFT, 'right', 400); const f = h - 142; figure(g, x + 150 - f * 0.4, 346, f, c, o.no ?? (o.you ? 'YOU' : 'G')); badge(g, c, x + 252, 380, 58); fit(g, o.you ? 'You' : o.no == null ? `Goalie, ${c.name}` : `#${o.no} ${c.name}`, x + 150, 292 + h - 72, 34, 276, bright(c.paint), 800); fit(g, o.text, x + 150, 292 + h - 32, 28, 276, '#fff'); });
    const y = 292 + h + 14; if (n) { button('high', 50, y, 924, 84, false, BLUE); text(g, `▶  Watch the highlights (${n})`, 512, y + 44, 42, '#fff', 'center'); } else fit(g, 'Nothing of this game was filmed.', 512, y + 42, 30, 924);
    if (!T) { if (r.pay) fit(g, `You earned ${euro(r.pay.total)}.`, 512, y + 122, 32, 924, YEL, 600); return; } const Y = y + 98, ok = T.state === 'done'; box(g, 50, Y, 924, 66); starAt(g, 84, Y + 33, 17, ok ? GREEN : '#5b7386'); left(g, `Coach: ${T.text.toLowerCase()}`, 114, Y + 35, 31, 540); text(g, `${ok ? 'Done' : 'Not this time'}: ${T.say}`, 954, Y + 35, 27, ok ? GREEN : PINK, 'right', 600);
    const more = [r.plan && r.plan.shots ? `They aimed ${nameOf(r.plan.zone)}: ${r.plan.shots} ${r.plan.shots === 1 ? 'shot' : 'shots'}, you saved ${r.plan.saves}.` : '', r.scouts ?? '', r.pay ? `You earned ${euro(r.pay.total)}.` : ''].filter(Boolean).join(' '); if (T.prize) fit(g, `You won ${T.prize}. Settings, Your gear, Mask.`, 512, Y + 88, 30, 924, YEL, 600); else if (more) fit(g, more, 512, Y + 88, 27, 924);
  }

  // The golden helmet, from the side.
  function helmet(g, x, y) { g.fillStyle = '#ffb81c'; g.beginPath(); g.moveTo(x - 25, y + 14); g.bezierCurveTo(x - 34, y - 30, x + 26, y - 34, x + 26, y + 2); g.lineTo(x + 8, y + 3); g.lineTo(x + 6, y + 18); g.lineTo(x - 14, y + 20); g.closePath(); g.fill(); g.fillStyle = '#c98a10'; g.beginPath(); g.arc(x - 3, y + 8, 6, 0, 7); g.fill(); }

  /* ---------- before a game ---------- */
  // The net as you see it, with the corners they will aim at.
  function net(g, x, y, w, h, weak, gloveLeft) {
    const at = { GH: [0, 0], TC: [1, 0], BH: [2, 0], GL: [0, 1], '5H': [1, 1], BL: [2, 1] }; g.fillStyle = '#e9f2f6'; g.fillRect(x, y, w, h); for (const z in at) { const [c, r] = at[z], X = x + (gloveLeft ? c : 2 - c) * w / 3, Y = y + r * h / 2, i = weak.indexOf(z); if (i >= 0) { g.fillStyle = i ? '#f0a8ab' : '#e2595f'; g.fillRect(X, Y, w / 3, h / 2); } g.lineWidth = 2; g.strokeStyle = '#a9b8c2'; g.strokeRect(X, Y, w / 3, h / 2); }
    g.lineWidth = 9; g.strokeStyle = RED; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.stroke(); text(g, gloveLeft ? 'Glove' : 'Blocker', x + 2, y + h + 17, 21, SOFT, 'left', 400); text(g, gloveLeft ? 'Blocker' : 'Glove', x + w - 2, y + h + 17, 21, SOFT, 'right', 400);
  }
  function scout(g, s) {
    const S = s.season, N = S && next(S); if (!N) return back(g, 'page:season'); const c = S.clubs[N.them], rows = table(S), r = rows.find(o => o.i === N.them), W = tacticOf(selfOf(c).style), po = N.stage !== 'season', why = whyRival(S, N.them, po), Y = s.you, aims = s.aims, met = meetings(S, N.them), all = gamesOf(S, false);
    text(g, 'Scouting report', 50, 56, 52); text(g, `${N.what}, ${N.sky ? skyText(N.sky) : N.home ? 'at home' : 'away'}`, 974, 58, 30, YEL, 'right');
    box(g, 50, 92, 924, 180); figure(g, 70, 100, 164, c, '28'); badge(g, c, 262, 140, 82); left(g, c.name, 320, 134, 54, 370, bright(c.paint), 800); left(g, `${s.mode === 'career' ? capital(strongText(c.level - S.setup.level)) : LEVELS[c.level].name}${r.games ? `, ${th(r.place)}: ${r.won + r.extra} won, ${r.lost + r.late} lost` : ''}`, 320, 186, 29, 370); left(g, met.length ? `Against you: ${met.slice(-4).map(m => `${m.us}–${m.them}${m.how ? { overtime: ' OT', shootout: ' SO' }[m.how] : ''}`).join(', ')}` : 'You have not met this season.', 320, 228, 27, 370, SOFT, 400);
    if (why) { box(g, 716, 108, 240, 148, '#7a1420'); text(g, 'Rivals', 836, 144, 42, '#fff', 'center', 800); fit(g, why, 836, 184, 25, 216, '#fff'); fit(g, 'Loud, rough, more penalties', 836, 222, 22, 216, '#ffd0d3'); } else r.last.slice(-5).forEach((v, i) => { const x = 726 + i * 48; box(g, x, 158, 42, 42, v === 'W' ? '#1f7a4a' : '#7a2630'); text(g, v, x + 21, 181, 26, '#fff', 'center'); }); if (!why && r.last.length) text(g, 'Lately', 726, 136, 24, SOFT, 'left', 400);
    box(g, 50, 284, 456, 262); text(g, 'How they play', 70, 310, 24, SOFT, 'left', 400); text(g, W.name, 70, 346, 38, YEL, 'left', 800); let y = lines(g, W.about, 70, 385, 25, 416, '#fff', 400, 2); y = lines(g, `Power play: ${POWER[W.pp].name}.`, 70, y + 4, 25, 416, SOFT); lines(g, watchFor(W.id), 70, y + 4, 25, 416, '#fff', 600, 2);
    box(g, 518, 284, 456, 262); text(g, 'Their star', 538, 310, 24, SOFT, 'left', 400); const o = reportOf(s.snipers ?? {}, c.name), top = leaders(S, 'points', { team: N.them, games: all }), n = top.findIndex(p => p.no === o.no), G = leaders(S, 'saves', { games: all }).find(p => p.team === N.them); helmet(g, 566, 352); text(g, '#' + o.no, 606, 350, 42, YEL, 'left', 800); left(g, o.title, 694, 350, 36, 264, o.known ? '#fff' : SOFT, 800);
    left(g, o.about, 538, 394, 25, 416, '#fff', 400); lines(g, o.tip, 538, 427, 25, 416, YEL, 600, 2); left(g, `${o.line}${n >= 0 ? `. ${top[n].goals} ${top[n].goals === 1 ? 'goal' : 'goals'} this season` : ''}`, 538, 492, 24, 416, SOFT, 400); if (!starIn(S, N.them)) { box(g, 760, 332, 200, 44, '#1f7a4a'); fit(g, 'Hurt: not playing', 860, 355, 25, 186, '#fff', 700); } if (G) text(g, `Their goalie saves ${(100 * G.pct).toFixed(1)}%`, 538, 524, 24, SOFT, 'left', 400);
    box(g, 50, 558, 924, 182); net(g, 76, 578, 216, 116, aims ? Y.weak : [], s.gloveLeft); const x = 322; text(g, 'Their coach', x, 582, 24, SOFT, 'left', 400); button('aims:' + (aims ? 'off' : 'on'), 744, 568, 218, 50, false, '#24506e'); fit(g, aims ? 'Aims at you: on' : 'Aims at you: off', 853, 594, 26, 200, '#fff', 600);
    if (!aims) lines(g, 'They shoot everywhere alike, whatever you are weak at.', x, 650, 30, 620); else if (!Y.weak.length) lines(g, Y.shots < 20 ? 'They know too little of you: shots will come everywhere. After 20 shots they have a plan.' : 'They found no weak spot. Shots will come everywhere.', x, 650, 30, 620); else { const sp = Y.spots.find(o => o.zone === Y.weak[0]); left(g, `Shoot ${Y.weak.map(nameOf).join(' and ')}`, x, 638, 38, 630, YEL, 800); left(g, `You saved ${sp.percent}% there lately, ${Y.percent}% of all shots.`, x, 680, 28, 630); left(g, tipFor(Y.weak[0]), x, 716, 27, 630, SOFT, 400); }
    box(g, 50, 752, 924, 92, '#24506e'); starAt(g, 86, 798, 20, YEL); text(g, "Your coach's challenge", 122, 777, 24, SOFT, 'left', 400); left(g, s.task, 122, 816, 36, 520, '#fff', 800); const p = nextPrize(s.coach.done); if (p) { const n = p.at - s.coach.done; text(g, n === 1 ? 'Do it and you win' : `${n} more until`, 954, 777, 24, SOFT, 'right', 400); g.font = '600 28px system-ui, sans-serif'; const t = prizeText(p); text(g, t, 954, 816, Math.min(28, 28 * 290 / g.measureText(t).width), YEL, 'right'); } else text(g, `${s.coach.done} done`, 954, 798, 30, YEL, 'right');
    button('page:season', 50, 864, 180, 122); text(g, 'Back', 140, 927, 42, '#fff', 'center'); button('page:prep', 244, 864, 270, 122, s.prep.minutes > 0); text(g, 'Warm-up', 379, 903, 36, '#fff', 'center'); fit(g, prepText(s.prep), 379, 947, 29, 246, SOFT); button('season:play', 528, 864, 446, 122, false, RED); text(g, 'Start the game', 751, 928, 50, '#fff', 'center');
  }

  /* ---------- your career ---------- */
  function career(g, s) { return s.career ? offers(g, s.career, s.deal ?? s.career.deal) : begin(g, s); }
  function begin(g, s) {
    const o = s.cplan; text(g, 'Goalie career', 50, 56, 54); figure(g, 60, 104, 210, s.clubs[1], 'YOU'); let y = lines(g, `You are 16 and in goal for ${s.clubs[1].name} in U18.`, 260, 132, 36, 700, '#fff', 600); y = lines(g, 'Each season the scouts watch you: your save percentage most of all, then how the team does, the stars you get and the challenges you do.', 260, y + 8, 28, 700, SOFT, 400, 4); lines(g, 'Play well and better teams want you, all the way to SM-liiga.', 260, y + 8, 28, 700, YEL, 600);
    row(g, 'Games', 372, PLANS.games.map(n => ['c.games:' + n, String(n), o.games === n])); row(g, 'Period', 456, LENGTHS.map(n => ['c.minutes:' + n, n + ' min', o.minutes === n])); row(g, 'Periods', 540, [[1, 'One'], [3, 'Three']].map(([n, t]) => ['c.periods:' + n, t, o.periods === n])); row(g, 'Show first', 624, [['full', 'Tunnel and all'], ['short', 'Short'], ['off', 'None']].map(([id, t]) => ['intro:' + id, t, s.intro === id]));
    button('career:new', 50, 722, 924, 112, false, RED); text(g, 'Begin your career', 512, 780, 50, '#fff', 'center'); fit(g, 'A season you have started stays as it is. Your team is the one you play single games with.', 512, 855, 25, 924); back(g);
  }
  function offers(g, C, deal) {
    const L = lineOf(C), list = offersOf(C), h = 146; text(g, `Season ${C.year} is over`, 50, 56, 54); text(g, `${ageOf(C)} years old`, 974, 58, 30, YEL, 'right');
    fit(g, `${L.champion ? 'Champions with' : th(L.place) + ' with'} ${L.name} in ${LEVELS[L.level].name}. ${L.percent == null ? 'You played no games.' : `You saved ${L.percent}% in ${L.games} ${L.games === 1 ? 'game' : 'games'}.`}`, 512, 118, 34, 924, '#fff', 600); fit(g, list.length > 1 ? `${list.length - 1} ${list.length === 2 ? 'team wants' : 'teams want'} you. Press the one you sign for.` : 'No offers this time. Your own team keeps you.', 512, 166, 30, 924, YEL);
    list.forEach((o, i) => { const y = 196 + i * (h + 10), up = o.level > C.level; button('offer:' + i, 50, y, 924, h); text(g, `${euro(contractOf({ ...o, deal, plan: C.plan }).game)} a game`, 952, y + 122, 28, YEL, 'right'); figure(g, 70, y + 8, h - 16, o.club, 'YOU'); badge(g, o.club, 232, y + h / 2, 86); left(g, o.club.name, 300, y + 40, 44, 380, bright(o.club.paint), 800); left(g, `${LEVELS[o.level].name}, ${strongText(o.strong)}`, 300, y + 82, 28, 640); left(g, o.why, 300, y + 117, 26, 460, SOFT, 400); if (o.stay || up) { box(g, 748, y + 16, 210, 44, up ? '#1f7a4a' : '#24506e'); fit(g, up ? o.level - C.level > 1 ? 'Two leagues up' : 'A league up' : 'Stay', 853, y + 39, 26, 194, '#fff', 600); } });
    if (list.length < 4) history(g, C, 50, 214 + list.length * (h + 10), 924, Math.floor((794 - 250 - list.length * (h + 10)) / 38)); Object.entries(DEALS).forEach(([id, d], i) => { button('deal:' + id, 50 + i * 468, 824, 456, 48, deal === id); fit(g, `${d.name}: ${d.about}`, 278 + i * 468, 849, 25, 430, '#fff', 600); }); back(g);
  }
  function history(g, C, x, y, w, most) {
    const l = C.past.slice(-most).reverse(); text(g, 'Seasons before', x, y, 24, SOFT, 'left', 400); if (!l.length) return text(g, 'This is your first.', x, y + 36, 27, '#fff', 'left', 400); l.forEach((p, i) => { const m = y + 36 + i * 38; text(g, p.age ?? '', x, m, 25, SOFT, 'left', 400); left(g, `${LEVELS[p.level].name}, ${p.name}`, x + 42, m, 27, w - 210); text(g, `${th(p.place)}${p.percent == null ? '' : `  ${p.percent}%`}`, x + w, m, 26, p.champion ? YEL : '#fff', 'right', 600); if (p.champion) starAt(g, x + w - 148, m - 2, 12, YEL); const c = C.medals.find(o => o.year === p.year && o.place <= 3); if (c) { g.fillStyle = ['#ffcf3f', '#d3dce2', '#c98a55'][c.place - 1]; g.beginPath(); g.arc(x + w - 176, m - 2, 10, 0, 7); g.fill(); } });
  }
  // The tab on the page of the season that runs: what the scouts think.
  function careerTab(g, S, rows, C, s) {
    const R = ratingOf(S); left(g, `Season ${C.year}, ${ageOf(C)} years old${C.draft ? `. Drafted no. ${C.draft.no}, ${C.draft.team}` : ''}`, 50, 502, 26, 454, SOFT, 400); text(g, 'What the scouts think', 50, 546, 32); for (let i = 0; i < 5; i++) { starAt(g, 76 + i * 62, 600, 27, '#2b506a'); if (R.stars >= i + 1) starAt(g, 76 + i * 62, 600, 27, YEL); else if (R.stars >= i + 0.5) starAt(g, 76 + i * 62, 600, 27, YEL, true); } lines(g, saysOf(R, C.level), 50, 652, 26, 454, '#fff', 400, 2); button('page:shop', 50, 750, 454, 56); fit(g, `${euro(s.purse.money)}: contract and shop`, 277, 779, 28, 430, YEL, 600);
    text(g, R.percent == null ? 'No games played yet' : `${R.percent}% saved in ${R.games} ${R.games === 1 ? 'game' : 'games'}, a star ${S.me.stars} ${S.me.stars === 1 ? 'time' : 'times'}${S.me.goals ? `, ${S.me.goals} of your own ${S.me.goals === 1 ? 'goal' : 'goals'}` : ''}`, 50, 726, 24, SOFT, 'left', 400); history(g, C, 520, 502, 454, 2); duel(g, C.duel);
  }

  /* ---------- the news of the league, and your own trade (news.js) ---------- */
  function news(g, S, rows, C) {
    const out = hurtOf(S, 0), at = clockOf(S), l = [...(S.news ?? [])].reverse().filter(e => e.k !== 'hurt' || e.t === 0 || starOf(S.clubs[e.t].name).i === e.i).slice(0, C ? 6 : 8); left(g, out.length ? `Out in your team: ${out.map(e => `#${e.no} (${e.k === 'ban' ? 'suspended, ' : ''}${e.until - at} ${e.until - at === 1 ? 'game' : 'games'})`).join(', ')}` : 'Everybody in your team can play.', 50, 496, 27, 924, out.length ? PINK : GREEN);
    l.forEach((e, i) => { const y = 518 + i * 38, own = e.k === 'you' || e.t === 0 || Array.isArray(e.t) && e.t.includes(0); box(g, 50, y, 924, 34, own ? '#24506e' : DARK); text(g, e.at ? `Day ${e.at}` : '', 66, y + 18, 21, SOFT, 'left', 400); left(g, wordsOf(S, e), 158, y + 18, 24, 800, '#fff', own ? 600 : 400); }); if (!l.length) fit(g, 'Quiet so far. Players get hurt and teams trade as the season goes on.', 512, 600, 29, 900);
    if (C) { const can = canTrade(S) && !(S.news ?? []).some(e => e.k === 'you'); if (can) button('page:trade', 50, 750, 924, 56, false, '#24506e'); fit(g, can ? S.day < 2 ? 'Ask for a trade: from the third game on' : `Ask for a trade (until game ${lastDay(S)})` : (S.news ?? []).some(e => e.k === 'you') ? 'One trade a season is enough.' : 'No more trades this season.', 512, 779, 28, 880, can ? YEL : SOFT, 600); }
  }
  function trade(g, s) {
    const S = s.season, C = s.career; if (!S || !C) return back(g, 'page:season'); const R = ratingOf(S), rows = table(S), l = takersOf(S, rows, R.percent); text(g, 'Ask for a trade', 50, 56, 54); text(g, `${S.clubs[0].name}, ${th(rows.findIndex(r => r.i === 0) + 1)}`, 974, 58, 30, YEL, 'right');
    fit(g, l.length ? 'These teams would take you now. Their goalie comes to your old team.' : S.day < 2 ? 'Play two games first. Then other teams know who you are.' : 'Nobody trades any more this season.', 512, 122, 32, 924, '#fff', 600); fit(g, l.length ? 'What you saved this season stays yours. Your old fans will not like it.' : '', 512, 166, 29, 924);
    l.forEach((o, i) => { const y = 206 + i * 190, c = S.clubs[o.t], id = 'trade:' + o.t, sure = s.sure === id; button(id, 50, y, 924, 178, false, sure ? RED : undefined); figure(g, 76, y + 12, 154, c, 'YOU'); badge(g, c, 268, y + 88, 96); left(g, c.name, 340, y + 48, 50, 400, sure ? '#fff' : bright(c.paint), 800); left(g, `${th(o.place)} of ${S.clubs.length}, ${strongText(c.level - S.setup.level)}`, 340, y + 98, 30, 600); left(g, sure ? s.paused?.career ? 'Sure? Press once more. The game you left is lost.' : 'Sure? Press once more and you go today.' : o.why, 340, y + 140, 28, 600, sure ? '#fff' : SOFT, sure ? 700 : 400); });
    if (l.length) fit(g, 'You can do this once a season.', 512, 826, 28, 924); back(g, 'page:season');
  }
  /* ---------- draft day (draft.js) ---------- */
  function draft(g, s) {
    const C = s.career; if (!C) return back(g, 'page:season'); const no = canBe(C) ? pickOf(C) : null, w = worthOf(C), say = w >= 22 ? 'They say: one of the first names.' : w >= 12 ? 'They say: in the first or second round.' : w >= 3 ? 'They say: somewhere in the middle.' : 'They say: late, if at all.'; text(g, 'Draft day', 50, 56, 54); text(g, `${ageOf(C)}, soon ${ageOf(C) + 1}`, 974, 58, 30, YEL, 'right'); box(g, 50, 104, 924, 330, '#24506e'); figure(g, 84, 140, 260, C.club, 'YOU');
    lines(g, no ? 'The big league over the ocean picks its young players tonight, and you are invited.' : 'The big league picks its young players tonight. Nobody has called you.', 390, 170, 40, 550, '#fff', 700, 4); lines(g, no ? say : 'One good season, and they will.', 390, 370, 34, 550, YEL, 600, 2);
    [['Sit in the hall and wait for your name.', 'The better your seasons, the sooner it comes.'], ['Then walk up and put on the jersey.', 'It hangs on your shelf afterwards, with a bonus in euros.'], ['You play on in Finland.', 'They picked you for later: nothing here is lost.']].forEach(([a, b], i) => { const y = 456 + i * 88; box(g, 50, y, 924, 78); text(g, i + 1, 96, y + 40, 44, YEL, 'center', 800); left(g, a, 144, y + 27, 31, 800); left(g, b, 144, y + 57, 25, 800, SOFT, 400); });
    if (no) { button('draft:go', 50, 734, 590, 120, false, RED); text(g, 'Go to the hall', 345, 796, 50, '#fff', 'center'); button('draft:no', 654, 734, 320, 120); fit(g, 'Not this year', 814, 796, 38, 290, '#fff', 600); } else { button('draft:no', 50, 734, 924, 120, false, RED); fit(g, 'On to next season', 512, 796, 50, 860, '#fff', 600); } back(g, 'page:season');
  }

  // The other goalie of your team, and what the coach thinks of the two of you.
  function duel(g, D) {
    const x = 520, y = 630, w = 454; box(g, x, y, w, 176, '#24506e'); left(g, `You or #${D.no} ${D.name}`, x + 18, y + 27, 30, 290, '#fff', 800); button('duel:' + (D.on ? 'off' : 'on'), x + w - 122, y + 8, 114, 40, D.on); text(g, D.on ? 'Duel on' : 'Duel off', x + w - 65, y + 29, 24, '#fff', 'center');
    if (!D.on) { lines(g, 'You play every game, however it goes.', x + 18, y + 84, 27, w - 36, SOFT); return; }
    const X = x + 18, W = w - 36; g.fillStyle = NAVY; g.fillRect(X, y + 60, W, 22); g.fillStyle = sits(D) ? PINK : D.trust < 47 ? YEL : GREEN; g.fillRect(X, y + 60, W * D.trust / 100, 22); g.fillStyle = '#fff'; g.fillRect(X + W * 0.35 - 1.5, y + 54, 3, 34); text(g, "The coach's trust", X, y + 102, 22, SOFT, 'left', 400); if (D.his[0]) text(g, `He: ${D.his[0]} ${D.his[0] === 1 ? 'game' : 'games'}, ${Math.round(100 * D.his[2] / D.his[1])}%`, X + W, y + 102, 22, SOFT, 'right', 400);
    left(g, coachSays(D), X, y + 142, 28, W, sits(D) ? YEL : '#fff');
  }

  /* ---------- the national team ---------- */
  function cup(g, s) {
    const C = s.career; if (!C) return begin(g, s); const T = C.cup?.v ? C.cup : null; if (!T) return invited(C) ? call(g, C) : back(g, 'page:season'); const N = nextCup(T), P = s.paused.cup, us = T.clubs[0], end = overCup(T);
    text(g, cupName(T.kind), 50, 56, 54); text(g, `${us.name}, season ${C.year}`, 974, 58, 30, YEL, 'right');
    if (end) { const p = placeOf(T); box(g, 50, 98, 924, 190); badge(g, us, 150, 193, 130); starAt(g, 874, 193, 62, ['#ffcf3f', '#d3dce2', '#c98a55'][p - 1] ?? '#2b506a'); fit(g, endText(T), 512, 168, 56, 560, p < 4 ? YEL : '#fff', 800); fit(g, p < 4 ? `${cupMedal(p)} for your shelf` : 'There is another one after a good season.', 512, 236, 32, 560); const night = canBe(C); button(night ? 'page:draft' : 'page:career', 50, 302, 924, 92, false, night ? BLUE : RED); text(g, night ? 'Tonight: draft day' : 'Who wants you now?', 512, 350, 48, night ? YEL : '#fff', 'center'); }
    else if (N) { const c = T.clubs[N.them]; box(g, 50, 98, 924, 190); badge(g, us, 150, 193, 130); badge(g, c, 874, 193, 130); fit(g, N.what, 512, 132, 32, 560, N.stage === 'group' ? SOFT : YEL, 600); fit(g, `${us.name} – ${c.name}`, 512, 192, 54, 560, '#fff', 800); fit(g, `${LEVELS[us.level].name} against ${LEVELS[c.level].name}`, 512, 248, 30, 560); button(P ? 'resume' : 'cup:play', 50, 302, 590, 92, false, RED); fit(g, P ? `Carry on: ${textOf(P)}` : 'Play', 345, 350, 48, 550, '#fff', 600); button('cup:skip', 654, 302, 320, 92); fit(g, 'Skip this game', 814, 350, 36, 290, '#fff', 600); }
    [0, 1].forEach(n => { const x = 50 + n * 468; text(g, `Group ${'AB'[n]}`, x + 4, 424, 26, SOFT, 'left', 400); text(g, 'Goals', x + 372, 424, 22, SOFT, 'right', 400); text(g, 'Points', x + 446, 424, 22, SOFT, 'right', 400); group(T, n).forEach((r, i) => { const y = 442 + i * 46, c = T.clubs[r.i]; g.fillStyle = r.i === 0 ? BLUE : DARK; g.fillRect(x, y, 456, 42); badge(g, c, x + 26, y + 21, 34); left(g, c.name, x + 54, y + 22, 29, 210, '#fff', r.i ? 600 : 800); text(g, `${r.for}–${r.against}`, x + 372, y + 22, 26, SOFT, 'right', 400); text(g, r.points, x + 440, y + 22, 30, YEL, 'right', 700); if (i === 1) { g.fillStyle = YEL; g.fillRect(x, y + 42, 456, 2); } }); });
    const line = (m, x, y, w, name) => { const [a, b] = [T.clubs[m.a], T.clubs[m.b]], mine = m.a === 0 || m.b === 0; box(g, x, y, w, 40, mine ? '#24506e' : DARK); left(g, `${name ? name + ': ' : ''}${a.name} – ${b.name}`, x + 14, y + 21, 25, w - 110); text(g, m.score ? `${m.score[0]}–${m.score[1]}${m.how ? { overtime: ' OT', shootout: ' SO' }[m.how] ?? '' : ''}` : 'next', x + w - 12, y + 21, 24, m.score ? '#fff' : YEL, 'right'); };
    const NAME = { semi: 'Semifinal', final: 'Final', bronze: 'Bronze' }, list = [...T.games.filter(m => m.stage !== 'group'), ...(T.day >= 3 ? today(T) : [])], shown = list.length ? list : [...T.games.slice(-4), ...today(T)].slice(-8); text(g, list.length ? 'The medals' : 'The first two of each group play on', 54, 652, 24, SOFT, 'left', 400); shown.forEach((m, i) => line(m, 50 + i % 2 * 468, 670 + Math.floor(i / 2) * 46, 456, NAME[m.stage]));
    if (T.me.games) fit(g, `You: ${T.me.saves} saves of ${T.me.shots} shots in ${T.me.games} ${T.me.games === 1 ? 'game' : 'games'}`, 512, 862, 25, 924); back(g, 'page:season');
  }
  function call(g, C) {
    const k = cupName(kindOf(ageOf(C))); text(g, 'The national team', 50, 56, 54); text(g, `${ageOf(C)} years old`, 974, 58, 30, YEL, 'right'); fit(g, `They want you in goal at the ${k}`, 512, 122, 44, 924, '#fff', 800); fit(g, 'Three games in the group. The first two play a semifinal, and then for a medal.', 512, 172, 30, 924);
    text(g, 'You play for', 50, 226, 28, SOFT, 'left', 400); NATIONS.forEach((n, i) => { const x = 50 + i % 2 * 468, y = 248 + Math.floor(i / 2) * 104; button('nation:' + i, x, y, 456, 94, C.nation === n.name); badge(g, { ...n, arena: 0 }, x + 58, y + 47, 74); left(g, n.name, x + 118, y + 49, 40, 310, '#fff', 800); });
    button('cup:go', 50, 690, 924, 100, false, RED); text(g, 'I am in', 512, 742, 50, '#fff', 'center'); button('cup:no', 50, 802, 924, 66); text(g, 'Stay at home this time', 512, 837, 34, '#fff', 'center'); back(g, 'page:season');
  }

  /* ---------- masks and other prizes ---------- */
  function masks(g, s) {
    const o = s.coach, lock = (g, x, y) => { g.strokeStyle = SOFT; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 5, 6, Math.PI, 0); g.stroke(); g.fillStyle = SOFT; g.fillRect(x - 9, y - 5, 18, 13); }, see = MASKS.find(m => m.id === (s.tryMask ?? s.mask)), next_ = nextPrize(o.done);
    text(g, 'Masks and prizes', 50, 54, 50); text(g, `${o.done} ${o.done === 1 ? 'challenge' : 'challenges'} done`, 974, 58, 28, YEL, 'right');
    MASKS.forEach((m, i) => { const x = 50 + i % 4 * 233, y = 442 + Math.floor(i / 4) * 64, mine = owns(o, 'mask', m.id) || m.id === 'own'; button('mask:' + m.id, x, y, 225, 58, s.mask === m.id, mine ? undefined : '#10293a'); fit(g, m.name, x + 112, y + (mine ? 31 : 20), 27, 200, mine ? '#fff' : SOFT, 600); if (!mine) { lock(g, x + 24, y + 43); fit(g, howToGet(o, 'mask', m.id), x + 122, y + 43, 21, 172, SOFT); } });
    fit(g, `${see.name}: ${see.note.toLowerCase().replace('sm-liiga', 'SM-liiga')}${owns(o, 'mask', see.id) ? '' : `. ${howToGet(o, 'mask', see.id)}`}`, 512, 421, 27, 924, s.tryMask ? YEL : SOFT);
    text(g, 'Colors', 50, 674, 28, SOFT, 'left', 400); PRIZES.filter(p => p.paint).forEach((p, i) => { const x = 180 + i * 200, mine = owns(o, 'paint', p.paint); box(g, x, 640, 190, 68, mine ? DARK : '#10293a'); g.fillStyle = css(hex(p.paint)); g.beginPath(); g.roundRect(x + 12, 654, 40, 40, 8); g.fill(); fit(g, PAINTS[p.paint][0], x + 118, mine ? 676 : 662, 27, 116, mine ? '#fff' : SOFT, 600); if (!mine) fit(g, howToGet(o, 'paint', p.paint), x + 118, 690, 20, 124); });
    text(g, 'Full sets', 50, 756, 28, SOFT, 'left', 400); SETS.filter(p => p.prize).forEach((p, i) => { const x = 180 + i * 267, mine = owns(o, 'set', p.id); if (mine) button('set:' + p.id, x, 720, 257, 72); else box(g, x, 720, 257, 72, '#10293a'); p.pads.forEach((c, k) => { g.fillStyle = css(hex(c)); g.fillRect(x + 14 + k * 22, 738, 22, 36); }); fit(g, p.name, x + 166, mine ? 758 : 744, 28, 150, mine ? '#fff' : SOFT, 600); if (!mine) fit(g, howToGet(o, 'set', p.id), x + 166, 772, 20, 150); });
    fit(g, s.say || (next_ ? `Next: ${prizeText(next_)}. Every game of a season or a career has a challenge from your coach.` : 'You have won every prize of the coach.'), 512, 836, 28, 924, s.say ? YEL : SOFT); button('page:brush', 50, 880, 456, 106, false, RED); text(g, 'Paint your own', 278, 935, 44, '#fff', 'center'); button('page:gear', 518, 880, 456, 106); text(g, 'Back', 746, 935, 44, '#fff', 'center');
  }
  return { stars, scout, career, careerTab, news, trade, draft, cup, masks };
}
