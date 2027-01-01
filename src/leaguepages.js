// The menu pages for games: a quick game, a team (name, colours, level), and a season with its league, table and playoffs.
// pages.js hands in the brushes. What is on them comes from clubs.js and season.js.
import { canBe } from './draft.js';
import { canGo } from './awards.js';
import { LEVELS } from './play.js';
import { EARN, sits } from './duel.js';
import { cupName, overCup } from './cup.js';
import { LENGTHS } from './match.js';
import { hex, css } from './paint.js';
import { KIT, KITS, alike, bright, ink, selfOf, lookOf } from './clubs.js';
import { LOGOS, crest } from './crests.js';
import { HALLS, hallOf, PLACES } from './halls.js';
import { isOld } from './oldtime.js';
import { ANNOUNCERS, announcerOf } from './announcers.js';
import { TACTICS, POWER, tacticOf } from './tactics.js';
import { SORTS, leaders } from './leaders.js';
import { TEAMS, GAMES, SERIES, skyText, next, table, ending, gamesOf } from './season.js';
import { percent } from './stats.js';
import { RIVAL, heatOf } from './rivals.js';
import { textOf } from './resume.js';
import { invited, ageOf, strongText } from './career.js';
import * as AS from './allstar.js';
import { prepText } from './prep.js';
import { buildGamePages, th } from './gamepages.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a';
const hours = m => (m < 90 ? `${Math.max(5, Math.round(m / 5) * 5)} minutes` : `${Math.round(m / 60)} hours`), REAL = 1.35; // a game takes longer than its clock

export function buildLeaguePages({ text, fit, button, row, back }) {
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  // A player in the colours of his team, seen from behind. x, y: the top left corner, s: how high.
  function figure(g, x, y, s, { paint }, no = '') {
    const P = paint.map(c => css(hex(c))), u = s / 100, box = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * u, y + b * u, w * u + 0.5, h * u + 0.5); }, shape = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b]) => g.lineTo(x + a * u, y + b * u)); g.closePath(); g.fill(); };
    g.fillStyle = P[3]; g.beginPath(); g.arc(x + 40 * u, y + 12 * u, 11 * u, Math.PI, 0); g.lineTo(x + 51 * u, y + 17 * u); g.lineTo(x + 29 * u, y + 17 * u); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.stroke();
    shape([[22, 22], [58, 22], [76, 34], [80, 58], [67, 60], [62, 44], [62, 72], [18, 72], [18, 44], [13, 60], [0, 58], [4, 34]], P[0]); shape([[22, 20], [58, 20], [70, 29], [10, 29]], P[2]); shape([[10, 29], [70, 29], [72, 31.5], [8, 31.5]], P[1]);
    box(18, 60, 44, 3, P[2]); box(18, 63.5, 44, 3.5, P[1]); box(18, 67.5, 44, 3, P[2]); shape([[1, 50], [14, 53], [13.4, 57], [0.4, 54]], P[1]); shape([[79, 50], [66, 53], [66.6, 57], [79.6, 54]], P[1]);
    shape([[18, 72], [62, 72], [64, 92], [43, 92], [40, 80], [37, 92], [16, 92]], P[2]); if (no) text(g, no, x + 40 * u, y + 46 * u, 22 * u, ink(paint).fill, 'center', 800);
  }
  const badge = (g, c, x, y, s) => { const l = lookOf(c); crest(g, l.logo, x, y, s, l, c.name); };
  const card = (g, id, x, y, w, h, c, level, title, no) => { button(id, x, y, w, h); figure(g, x + 14, y + 8, h - 14, c, no); const tx = x + (h - 14) * 0.8 + 34, tw = w - (tx - x) - 16; if (title) left(g, title, tx, y + h * 0.22, Math.min(26, h * 0.19), tw, SOFT, 400); left(g, c.name, tx, y + h * (title ? 0.5 : 0.37), Math.min(44, h * 0.34), tw - h * 0.4, bright(c.paint), 800); left(g, `${LEVELS[level].name}, ${tacticOf(selfOf(c).style).name.toLowerCase()}`, tx, y + h * (title ? 0.78 : 0.74), Math.min(28, h * 0.25), tw); badge(g, c, x + w - h * 0.27, y + h * 0.27, h * 0.38); };

  const more = buildGamePages({ text, fit, button, row, back, left, figure, badge });
  /* ---------- a quick game ---------- */
  function game(g, s) {
    const { minutes, periods } = s.game, w = s.record, [them, us] = s.clubs, own = us.level ?? s.level; text(g, 'Play a game', 50, 56, 54); if (w.won + w.lost) text(g, `${w.won} won, ${w.lost} lost`, 974, 58, 32, YEL, 'right');
    card(g, 'club:1', 50, 98, 440, 150, us, own, 'Your team'); card(g, 'club:0', 534, 98, 440, 150, them, s.level, 'The other team'); text(g, 'v', 512, 172, 34, SOFT, 'center');
    row(g, 'Period', 264, LENGTHS.map(m => ['len:' + m, m + ' min', m === minutes]), 62); row(g, 'Periods', 336, [[1, 'One'], [3, 'Three']].map(([n, t]) => ['per:' + n, t, n === periods]), 62); row(g, 'Show first', 408, [['full', 'Tunnel and all'], ['short', 'Short'], ['off', 'None']].map(([id, t]) => ['intro:' + id, t, s.intro === id]), 62);
    row(g, 'Where', 480, [['where:home', 'At home', !s.game.away && !s.game.sky], ['where:away', 'Away', !!s.game.away && !s.game.sky], ...PLACES.map(o => ['where:' + o.id, o.name, s.game.sky === o.id])], 62); button('page:prep', 50, 554, 400, 58, s.prep.minutes > 0); fit(g, `Warm-up: ${prepText(s.prep)}`, 250, 584, 30, 370, '#fff', 600); button('page:speeds', 464, 554, 510, 58); fit(g, `${them.name}: shots ${s.speed}, skating ${s.skate}, passes ${s.pass} km/h`, 719, 584, 30, 480, '#fff', 600);
    const gap = own - s.level; [alike(them, us) ? `The colors are too much alike: ${them.name} wears its second jersey.` : isOld(s.game.sky) ? 'Brown pads, no helmets, wire netting, and they play rough.' : gap ? `${gap > 0 ? us.name : them.name} is ${Math.abs(gap)} ${Math.abs(gap) > 1 ? 'levels' : 'level'} above: ${gap > 0 ? 'less' : 'more'} work for you.` : 'Both teams are equally good. Press a team to change it.', `With the stops it takes about ${hours(minutes * periods * REAL)}. A or X: pause.`].forEach((t, i) => fit(g, t, 512, 644 + i * 40, 28, 924, i ? SOFT : YEL));
    const P = s.paused.single, y = P ? 794 : 724, h = P ? 72 : 138; if (P) { button('resume', 50, 712, 924, 74, false, RED); fit(g, `Carry on: ${P.bout.clubs[1].name} ${textOf(P)}`, 512, 751, 42, 890, '#fff', 600); }
    button('play', 50, y, 600, h, false, P ? undefined : RED); fit(g, P ? 'Start a new game instead' : 'Start the game', 350, y + h / 2 + 2, P ? 36 : 52, 570, '#fff', 600); button('solo', 664, y, 310, h, false, P ? undefined : BLUE); fit(g, 'Only a shootout', 819, y + h / 2 + 2, P ? 34 : 38, 280, '#fff', 600); back(g);
  }

  /* ---------- one team ---------- */
  function club(g, s) {
    const { i, league } = s.club, list = league ? s.league : s.clubs, c = list[i], mine = league ? i === 0 : i === 1, level = league ? c.level : mine ? c.level ?? s.level : s.level; text(g, mine ? 'Your team' : league ? 'A team in your league' : 'The other team', 50, 56, 52);
    g.fillStyle = '#dfeaf0'; g.beginPath(); g.roundRect(50, 100, 290, 326, 14); g.fill(); figure(g, 71, 118, 300, c, mine ? '19' : '28'); badge(g, c, 296, 146, 74);
    button('club:name', 360, 100, 614, 96); left(g, c.name, 384, 150, 54, 420, bright(c.paint), 800); text(g, 'Change', 950, 150, 30, SOFT, 'right', 400);
    text(g, 'How well they play', 360, 232, 28, SOFT, 'left', 400); LEVELS.forEach((l, k) => { const x = 360 + k % 3 * 207, y = 256 + Math.floor(k / 3) * 86; button('clevel:' + k, x, y, 200, 78, level === k); fit(g, l.name, x + 100, y + 41, 32, 180, '#fff', 600); });
    KITS.forEach((k, n) => { const w = 924 / KITS.length, x = 50 + n * w; button('kit:' + n, x, 446, w - 8, 84, k.paint.every((v, j) => v === c.paint[j]), css(hex(k.paint[0]))); g.fillStyle = css(hex(k.paint[1])); g.fillRect(x + 14, 504, w - 36, 10); fit(g, k.name, x + (w - 8) / 2, 478, 30, w - 24, ink(k.paint).fill, 700); });
    KIT.forEach((t, k) => { const x = 50 + k * 234; button('karea:' + k, x, 552, 222, 66, s.karea === k); g.fillStyle = css(hex(c.paint[k])); g.beginPath(); g.roundRect(x + 12, 567, 36, 36, 8); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.7)'; g.stroke(); fit(g, t, x + 132, 586, 32, 156, '#fff', 600); });
    s.paints.forEach((k, n) => { const w = 924 / s.paints.length, x = 50 + n * w, on = c.paint[s.karea] === k; button('kpaint:' + k, x, 638, w - 8, 84, on, css(hex(k))); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.55)'; g.stroke(); if (on) { g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3; g.strokeStyle = NAVY; g.stroke(); } });
    const own = selfOf(c); button('page:look', 50, 738, 924, 70); fit(g, `Logo, arena and playstyle: ${LOGOS.find(l => l.id === own.logo).name.toLowerCase()}, ${HALLS[own.arena].name.toLowerCase()}, ${tacticOf(own.style).name.toLowerCase()}`, 512, 774, 31, 884, '#fff', 600);
    const rival = mine ? null : list[league ? 0 : 1], both = !league && alike(list[0], list[1]); [both || rival && alike(c, rival) ? 'Too much like the other team: against each other, one wears white or dark instead.' : mine ? 'Your own gear is under Settings, Your gear.' : 'The better they are, the faster they skate, pass and shoot.'].forEach(t => fit(g, t, 512, 842, 28, 924, both ? YEL : SOFT)); back(g, 'page:' + (s.club.from ?? 'game'));
  }

  // Its logo, its hall, and how it plays.
  function look(g, s) {
    const { i, league } = s.club, c = (league ? s.league : s.clubs)[i], own = selfOf(c), W = tacticOf(own.style), H = hallOf(c); text(g, c.name, 50, 56, 52, bright(c.paint), 'left', 800);
    LOGOS.forEach((l, k) => { const w = 154, x = 50 + k % 6 * w, y = 98 + Math.floor(k / 6) * 128; button('logo:' + l.id, x, y, w - 8, 120, l.id === own.logo, DARK); badge(g, { ...c, logo: l.id }, x + (w - 8) / 2, y + 60, 92); if (l.id === own.logo) { g.lineWidth = 6; g.strokeStyle = YEL; g.beginPath(); g.roundRect(x + 3, y + 3, w - 14, 114, 12); g.stroke(); } });
    row(g, 'Arena', 364, HALLS.map((h, k) => ['arena:' + k, h.name, k === own.arena]), 66); fit(g, `${H.name}. ${ANNOUNCERS[announcerOf(H.kind)].name} calls the games: ${ANNOUNCERS[announcerOf(H.kind)].about}.`, 512, 454, 26, 924, SOFT, 400);
    TACTICS.forEach((t, k) => { const x = 50 + k % 3 * 311, y = 484 + Math.floor(k / 3) * 80; button('way:' + t.id, x, y, 302, 72, t === W); fit(g, t.name, x + 151, y + 38, 32, 280, '#fff', 600); });
    // the power play, seen from above: the net they shoot at is on the right
    const X = 50, Y = 660, k = 11.5, at = ([u, l]) => [X + (u - 7) * k + 40, Y + 100 - l * 6.6]; g.fillStyle = '#e4eff5'; g.beginPath(); g.roundRect(X, Y, 270, 200, [8, 60, 60, 8]); g.fill(); g.fillStyle = BLUE; g.fillRect(X + 34, Y, 6, 200); g.fillStyle = RED; g.fillRect(X + 234, Y + 4, 3, 192); g.fillRect(X + 237, Y + 91, 12, 18);
    for (const r of ['C', 'LW', 'RW', 'LD', 'RD']) { const [x, y] = at(POWER[W.pp][r](1, 0, 0)); g.fillStyle = css(lookOf(c).main); g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = NAVY; g.stroke(); }
    left(g, W.about, 350, 698, 34, 624, YEL); left(g, `Power play: ${POWER[W.pp].name}`, 350, 750, 32, 624); [['Shots', W.shoot * (0.7 + 0.3 * W.far)], ['Passes', W.pass], ['Hits and penalties', W.hit * W.foul]].forEach(([t, v], n) => { const y = 796 + n * 29; text(g, t, 350, y, 25, SOFT, 'left', 400); g.fillStyle = DARK; g.fillRect(590, y - 9, 384, 16); g.fillStyle = YEL; g.fillRect(590, y - 9, 384 * Math.min(1, v / 2.4), 16); });
    back(g, 'page:club');
  }

  /* ---------- a season ---------- */
  function setup(g, s) {
    const o = s.plan, last = s.past.at(-1); text(g, 'New season', 50, 56, 54); if (last) text(g, last[4] ? 'Last season: champions!' : `Last season: ${last[2]} of ${last[3]}`, 974, 58, 30, YEL, 'right');
    const H = 60, at = i => 100 + i * 70; row(g, 'Teams', at(0), TEAMS.map(n => ['s.teams:' + n, String(n), o.teams === n]), H); row(g, 'Games', at(1), GAMES.map(n => ['s.games:' + n, String(n), o.games === n]), H); row(g, 'Period', at(2), LENGTHS.map(n => ['s.minutes:' + n, n + ' min', o.minutes === n]), H); row(g, 'Periods', at(3), [[1, 'One'], [3, 'Three']].map(([n, t]) => ['s.periods:' + n, t, o.periods === n]), H);
    row(g, 'Playoffs', at(4), SERIES.map(n => ['s.series:' + n, n ? n === 1 ? 'One game' : 'Best of ' + n : 'None', o.series === n]), H); row(g, 'Level', at(5), LEVELS.map((l, i) => ['s.level:' + i, l.name, o.level === i]), H); row(g, 'The others', at(6), [['even', 'All as good as that'], ['mixed', 'Some better, some worse']].map(([id, t]) => ['s.mix:' + id, t, o.mix === id]), H); row(g, 'Show first', at(7), [['full', 'Tunnel and all'], ['short', 'Short'], ['off', 'None']].map(([id, t]) => ['intro:' + id, t, s.intro === id]), H);
    button('page:league', 50, 668, 924, 66); fit(g, `Teams: names, colors and levels (you are ${s.league[0].name})`, 512, 702, 32, 880, '#fff', 600);
    button('season:new', 50, 748, 924, 84, false, RED); text(g, 'Start the season', 512, 792, 44, '#fff', 'center'); fit(g, `${o.games} games${o.series ? ` and the playoffs for the first four` : ''}: about ${hours(o.games * o.minutes * o.periods * REAL)} on the ice. You can skip games.`, 512, 855, 26, 924); back(g);
  }
  function league(g, s) { // every team of the league
    const list = s.league, h = list.length > 8 ? 142 : 160; text(g, 'The league', 50, 56, 54); text(g, 'Press a team to change it', 974, 58, 28, SOFT, 'right', 400);
    list.forEach((c, i) => card(g, 'team:' + i, 50 + i % 2 * 468, 104 + Math.floor(i / 2) * (h + 10), 456, h, c, c.level, i ? '' : 'Your team')); back(g, 'page:season');
  }
  function season(g, s) {
    const S = s.season, C = s.mode === 'career' ? s.career : null; if (!S) return s.mode === 'career' ? more.career(g, s) : setup(g, s); const N = next(S), us = S.clubs[0], E = ending(S), rows = table(S), me = rows.find(r => r.i === 0); text(g, us.name, 50, 56, 54); text(g, `${LEVELS[S.setup.level].name}${C ? `, ${ageOf(C)} years old` : ''}, ${me.won + me.extra} won, ${me.lost + me.late} lost`, 974, 58, 30, YEL, 'right');
    g.fillStyle = DARK; g.beginPath(); g.roundRect(50, 98, 924, 196, 14); g.fill();
    if (N) { const c = S.clubs[N.them], hot = heatOf(S, N.them, N.stage !== 'season') >= RIVAL; figure(g, 78, 108, 176, us, '19'); figure(g, 806, 108, 176, c, '28'); fit(g, (hot ? 'Rivals! ' : '') + N.what + (N.sky ? `, ${skyText(N.sky)}` : N.home ? ', at home' : ', away'), 512, 130, 30, 500, hot ? '#ff8a91' : SOFT, hot ? 800 : 400); fit(g, `${us.name} – ${c.name}`, 512, 184, 50, 540, '#fff', 800); fit(g, N.won ? `${N.won[0]}–${N.won[1]} in games, first to ${N.need}` : C ? `${c.name}: ${strongText(c.level - S.setup.level)}` : `${LEVELS[us.level].name} against ${LEVELS[c.level].name}`, 512, 234, 32, 520, YEL, 600); if (!N.won) { const r = rows.find(r => r.i === N.them); fit(g, `You are ${th(me.place)}, they are ${th(r.place)}`, 512, 272, 27, 520); }
      const P = s.paused[C ? 'career' : 'season'], D = C?.duel; if (D && sits(D) && !P) { const w = D.tried ? 0 : 590; if (w) { button('duel:earn', 50, 308, w, 92, false, RED); fit(g, 'Win your place back', 345, 342, 40, 550, '#fff', 600); fit(g, `Stop ${EARN.saves} of ${EARN.shots} in training`, 345, 380, 27, 550, '#ffd0d3'); } button('season:skip', w ? 654 : 50, 308, w ? 320 : 924, 92, false, w ? undefined : BLUE); fit(g, w ? 'Sit this one out' : `Sit this one out: ${D.name} is in goal`, w ? 814 : 512, 356, 38, w ? 290 : 880, '#fff', 600); } else { const star = AS.invited(S) || AS.open(S), w = star ? 390 : 590, x = 64 + w, v = star ? 220 : 320; button(P ? 'resume' : 'page:scout', 50, 308, w, 92, false, RED); fit(g, P ? `Carry on: ${textOf(P)}` : 'Play', 50 + w / 2, 356, 48, w - 40, '#fff', 600); button('season:skip', x, 308, v, 92); fit(g, star ? 'Skip it' : 'Skip this game', x + v / 2, 356, 36, v - 30, '#fff', 600); if (star) { button('page:allstar', 688, 308, 286, 92, false, YEL); fit(g, AS.open(S) ? 'All-Star weekend' : 'All-Star: invited!', 831, 356, 36, 260, NAVY, 700); } } }
    else { figure(g, 78, 108, 176, S.clubs[S.champion], '★'); figure(g, 806, 108, 176, S.clubs[S.champion], '★'); fit(g, E.champion ? 'Champions!' : E.text, 512, 156, E.champion ? 76 : 48, 540, E.champion ? YEL : '#fff', 800); fit(g, E.champion ? `${us.name} wins it all` : `${E.name} wins the season`, 512, 222, 36, 540, SOFT); fit(g, `You came ${th(E.place)} of ${S.clubs.length}`, 512, 266, 30, 540); const T = C?.cup?.v ? C.cup : null, call = C && (invited(C) || T && !overCup(T)), night = !call && canBe(C); const gala = canGo(S), bx = gala ? 582 : 50, bw = gala ? 392 : 924; if (gala) { button('season:gala', 50, 308, 520, 92, false, '#8a6a14'); fit(g, 'Tonight: awards night', 310, 356, 46, 480, '#fff', 700); } button(call ? 'page:cup' : night ? 'page:draft' : C ? 'page:career' : 'season:next', bx, 308, bw, 92, false, call || night ? BLUE : gala ? undefined : RED); fit(g, call ? T ? `Carry on: ${cupName(T.kind)}` : 'The national team wants you!' : night ? 'Tonight: draft day' : C ? 'Who wants you now?' : 'Next season', bx + bw / 2, 356, 48, bw - 44, call || night ? YEL : '#fff', 600); }
    const tabs = [['table', 'Table'], ['games', 'Games'], ...(S.setup.series ? [['playoffs', 'Playoffs']] : []), ['leaders', 'Leaders'], ['news', 'News'], ['you', C ? 'Career' : 'You']], tab = tabs.some(t => t[0] === s.stab) ? s.stab : 'table', w = 924 / tabs.length; tabs.forEach(([id, t], i) => { button('stab:' + id, 50 + i * w, 416, w - 8, 56, tab === id); fit(g, t, 50 + (i + 0.5) * w - 4, 445, 30, w - 24, '#fff', 600); });
    ({ table: standings, games: played, playoffs, leaders: best, news: more.news, you: C ? more.careerTab : you })[tab](g, S, rows, C, s); const wide = N || C ? 456 : 924; button('page:league', 50, 814, wide, 56); fit(g, 'Teams and colors', 50 + wide / 2, 843, 30, 420, '#fff', 600); if (N || C) button('season:drop', 518, 814, 456, 56, false, s.sure ? RED : undefined); if (N || C) fit(g, s.sure ? 'Sure? Everything in it is lost' : C ? 'End this career' : 'End this season', 746, 843, 30, 420, '#fff', 600); back(g);
  }
  function standings(g, S, rows) {
    const mark = (g, i, x, y, s) => badge(g, S.clubs[i], x, y, s), cols = [['Games', 432], ['Won', 512], ['OT won', 604], ['OT lost', 700], ['Lost', 776], ['Goals', 886], ['Points', 966]], h = Math.min(40, 286 / rows.length); cols.forEach(([t, x]) => text(g, t, x, 494, 22, SOFT, 'right', 400));
    rows.forEach((r, i) => { const y = 512 + i * h, m = y + h / 2 + 1; if (r.i === 0) { g.fillStyle = '#1d5fb8'; g.fillRect(50, y, 924, h - 2); } else if (i % 2) { g.fillStyle = 'rgba(23,56,79,.6)'; g.fillRect(50, y, 924, h - 2); } mark(g, r.i, 88 + h / 2, y + h / 2 - 1, h - 9); text(g, r.place, 80, m, 24, SOFT, 'right'); left(g, r.name, 104 + h, m, 27, 210, '#fff', r.i ? 600 : 800); [r.games, r.won, r.extra, r.late, r.lost, `${r.for}–${r.against}`, r.points].forEach((v, k) => text(g, v, cols[k][1], m, k === 6 ? 29 : 25, k === 6 ? YEL : '#fff', 'right', k === 6 ? 700 : 400)); if (S.setup.series && i === 3) { g.fillStyle = YEL; g.fillRect(50, y + h - 3, 924, 2); } });
    if (S.setup.series) text(g, 'The first four play on.', 50, 494, 22, SOFT, 'left', 400);
  }
  const chip = (g, c, x, y, w, h) => { g.fillStyle = css(hex(c)); g.fillRect(x, y, w, h); g.lineWidth = 1.5; g.strokeStyle = 'rgba(219,232,240,.75)'; g.strokeRect(x, y, w, h); };
  const line = (g, x, y, w, name, score, how, win, soon) => { g.fillStyle = DARK; g.beginPath(); g.roundRect(x, y, w, 32, 6); g.fill(); left(g, name, x + 12, y + 17, 24, w - 170, soon ? SOFT : '#fff', soon ? 400 : 600); text(g, score, x + w - 14, y + 17, 25, soon ? SOFT : win ? GREEN : '#ff8a91', 'right', 700); if (how) text(g, how, x + w - 78, y + 17, 19, SOFT, 'right', 400); };
  function played(g, S) { // the last ones, and what comes next
    const all = S.rounds.map((r, i) => ({ i, m: r.find(m => m.a === 0 || m.b === 0) })), from = Math.max(0, Math.min(all.length - 16, S.day - 9)); all.slice(from, from + 16).forEach(({ i, m }, k) => { const mine = m.a === 0 ? 0 : 1, c = S.clubs[mine ? m.a : m.b], x = 50 + Math.floor(k / 8) * 468, y = 490 + k % 8 * 39; line(g, x, y, 456, `${i + 1}. ${mine ? 'at ' : ''}${c.name}`, m.score ? `${m.score[mine]}–${m.score[1 - mine]}` : i === S.day ? 'next' : '', m.score ? m.skipped ? 'skipped' : { overtime: 'OT', shootout: 'SO' }[m.how] ?? '' : '', m.score && m.score[mine] > m.score[1 - mine], !m.score); });
  }
  function playoffs(g, S, rows) {
    const P = S.playoff ?? (rows.length ? { semis: [[0, 3], [1, 2]].map(([a, b]) => ({ a: rows[a].i, b: rows[b].i, won: [0, 0], games: [] })), final: null } : null), box = (s, x, y, title) => { text(g, title, x + 4, y - 16, 24, SOFT, 'left', 400); [s?.a, s?.b].forEach((t, k) => { const lead = s && s.won[k] > s.won[1 - k]; g.fillStyle = t === 0 ? BLUE : DARK; g.fillRect(x, y + k * 50, 400, 46); if (t == null) return text(g, '?', x + 16, y + k * 50 + 24, 28, SOFT); chip(g, S.clubs[t].paint[0], x + 1, y + k * 50 + 1, 11, 44); left(g, S.clubs[t].name, x + 24, y + k * 50 + 24, 30, 280, '#fff', lead ? 800 : 400); text(g, s.won[k], x + 384, y + k * 50 + 24, 32, lead ? GREEN : '#fff', 'right', 700); }); };
    box(P.semis[0], 50, 524, S.playoff ? 'Semifinal' : 'Semifinal, if it ended now'); box(P.semis[1], 50, 682, S.playoff ? 'Semifinal' : 'Semifinal, if it ended now'); box(P.final, 574, 603, 'Final'); g.strokeStyle = '#2b5c7d'; g.lineWidth = 4; g.beginPath(); for (const y of [572, 730]) { g.moveTo(450, y); g.lineTo(512, y); g.lineTo(512, 651); } g.lineTo(574, 651); g.stroke(); if (S.champion != null) fit(g, `★ ${S.clubs[S.champion].name} ★`, 774, 748, 36, 390, YEL, 800);
  }
  // One line for a player or a goalie of the list.
  const nameOf = (S, r) => (r.no == null ? (r.you ? 'You' : 'Goalie') : '#' + r.no) + ' ' + S.clubs[r.team].name, pct1 = v => (100 * v).toFixed(1), WHAT = [['points', 'Points', r => r.points], ['goals', 'Goals', r => r.goals], ['saves', 'Saved', r => pct1(r.pct) + '%'], ['pims', 'Penalty minutes', r => r.pims]];
  function best(g, S) { // the first four of each, on the page of the season
    const playoff = !!S.playoff && S.playoff.semis.some(s => s.games.length), games = gamesOf(S, playoff); WHAT.forEach(([by, title, val], n) => { const x = 50 + n % 2 * 468, y = 484 + Math.floor(n / 2) * 162; button('lead:' + by, x, y, 456, 154, false, DARK); text(g, title + (playoff ? ', playoffs' : ''), x + 16, y + 20, 22, SOFT, 'left', 400); text(g, 'All ›', x + 440, y + 20, 22, YEL, 'right', 600); const l = leaders(S, by, { playoff, games }).slice(0, 4); if (!l.length) text(g, 'No games yet', x + 16, y + 74, 26, '#fff', 'left', 400); l.forEach((r, i) => { const m = y + 50 + i * 28; badge(g, S.clubs[r.team], x + 28, m - 1, 25); left(g, nameOf(S, r), x + 52, m, 25, 290, r.team ? '#fff' : '#8ec9ff', r.team ? 500 : 800); text(g, val(r), x + 440, m, 26, YEL, 'right', 700); }); });
  }
  // Everything about everybody.
  function lead(g, s) {
    const S = s.season; if (!S) return setup(g, s); const { by = 'points', mine = false, playoff = false } = s.lead ?? {}, P = !!S.playoff, po = playoff && P, games = gamesOf(S, po), all = leaders(S, by, { playoff: po, team: mine ? 0 : null, games }), net = by === 'saves'; text(g, 'Statistics', 50, 56, 54); text(g, po ? 'Playoffs' : `After ${S.day} of ${S.rounds.length} games`, 974, 58, 30, YEL, 'right');
    row(g, '', 96, Object.entries(SORTS).map(([id, t]) => ['lead:' + id, t, id === by]), 62); row(g, '', 166, [['lmine:0', 'Everyone', !mine], ['lmine:1', S.clubs[0].name + ' only', mine], ...(P ? [['lpo:0', 'Season', !po], ['lpo:1', 'Playoffs', po]] : [])], 56);
    const cols = net ? [['Games', 470, r => r.games], ['Shots', 565, r => r.shots], ['Goals', 660, r => r.against], ['A game', 765, r => (r.games ? (r.against / r.games).toFixed(1) : '–')], ['Shutouts', 880, r => r.so], ['Saved', 974 - 12, r => pct1(r.pct)]] : [['Games', 500, r => r.games], ['Goals', 610, r => r.goals], ['Assists', 720, r => r.assists], ['Points', 830, r => r.points], ['Pen. min', 974 - 12, r => r.pims]], key = net ? 5 : { goals: 1, assists: 2, points: 3, pims: 4 }[by];
    cols.forEach(([t, x], k) => text(g, t, x, 250, 24, k === key ? YEL : SOFT, 'right', k === key ? 700 : 400)); if (!all.length) fit(g, 'Nothing here yet: play a game first.', 512, 420, 34, 900);
    const H = 44, most = 13, at = all.findIndex(r => r.team === 0), list = all.slice(0, most).map((r, i) => [i, r]); if (at >= most) list[most - 1] = [at, all[at]]; // the best of your own team is always there
    list.forEach(([place, r], i) => { const y = 270 + i * H, m = y + H / 2; if (r.team === 0) { g.fillStyle = BLUE; g.fillRect(50, y, 924, H - 3); } else if (i % 2) { g.fillStyle = 'rgba(23,56,79,.6)'; g.fillRect(50, y, 924, H - 3); } text(g, place + 1, 92, m, 26, SOFT, 'right'); badge(g, S.clubs[r.team], 122, m - 1, 34); left(g, nameOf(S, r), 150, m, 29, net ? 250 : 270, '#fff', r.team ? 500 : 800); cols.forEach(([, x, f], k) => text(g, f(r), x, m, k === key ? 31 : 27, k === key ? YEL : net && !r.enough ? SOFT : '#fff', 'right', k === key ? 700 : 400)); });
    if (net && all.some(r => !r.enough)) text(g, 'Goalies with less than a third of the games come last.', 512, 850, 24, SOFT, 'center', 400); back(g, 'page:season');
  }
  function you(g, S) {
    const m = S.me, pct = percent(m.saves, m.shots), best = Object.entries(m.scorers).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 6); text(g, pct == null ? '–' : pct + '%', 266, 570, 110, YEL, 'center', 800); fit(g, m.games ? `${m.saves} saves of ${m.shots} shots` : 'Play a game to see this.', 266, 654, 30, 420); fit(g, `${m.games} ${m.games === 1 ? 'game' : 'games'} played, ${S.day + (S.playoff ? S.playoff.day : 0) - m.games <= 0 ? 'none skipped' : m.games ? 'the others skipped' : 'all skipped'}`, 266, 700, 26, 420);
    text(g, `Goals for ${S.clubs[0].name}`, 530, 506, 28, SOFT, 'left', 400); if (!best.length) text(g, 'None yet', 530, 556, 30, '#fff', 'left', 400); const top = best[0]?.[1] ?? 1; best.forEach(([no, n], i) => { const y = 530 + i * 44; text(g, '#' + no, 530, y + 19, 30); g.fillStyle = BLUE; g.fillRect(610, y + 2, 290 * n / top, 32); text(g, n, 974, y + 19, 30, YEL, 'right'); });
  }
  return { game, club, look, season, leaders: lead, league, figure, scout: more.scout, career: more.career, cup: more.cup, masks: more.masks, trade: more.trade, draft: more.draft, stars: more.stars };
}
