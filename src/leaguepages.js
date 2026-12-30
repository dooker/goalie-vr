// The menu pages for games: a quick game, a team (name, colours, level), and a season with its league, table and playoffs.
// pages.js hands in the brushes. What is on them comes from clubs.js and season.js.
import { LEVELS } from './play.js';
import { LENGTHS } from './match.js';
import { PAINTS, hex, css } from './paint.js';
import { KIT, KITS, alike, bright, ink } from './clubs.js';
import { TEAMS, GAMES, SERIES, next, table, ending } from './season.js';
import { percent } from './stats.js';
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
  const card = (g, id, x, y, w, h, c, level, title, no) => { button(id, x, y, w, h); figure(g, x + 14, y + 8, h - 14, c, no); const tx = x + (h - 14) * 0.8 + 34, tw = w - (tx - x) - 16; if (title) left(g, title, tx, y + h * 0.22, Math.min(26, h * 0.19), tw, SOFT, 400); left(g, c.name, tx, y + h * (title ? 0.5 : 0.37), Math.min(44, h * 0.34), tw, bright(c.paint), 800); left(g, LEVELS[level].name, tx, y + h * (title ? 0.78 : 0.74), Math.min(28, h * 0.25), tw); };

  /* ---------- a quick game ---------- */
  function game(g, s) {
    const { minutes, periods } = s.game, w = s.record, [them, us] = s.clubs, own = us.level ?? s.level; text(g, 'Play a game', 50, 56, 54); if (w.won + w.lost) text(g, `${w.won} won, ${w.lost} lost`, 974, 58, 32, YEL, 'right');
    card(g, 'club:1', 50, 98, 440, 150, us, own, 'Your team'); card(g, 'club:0', 534, 98, 440, 150, them, s.level, 'The other team'); text(g, 'v', 512, 172, 34, SOFT, 'center');
    row(g, 'Period', 264, LENGTHS.map(m => ['len:' + m, m + ' min', m === minutes]), 62); row(g, 'Periods', 336, [[1, 'One'], [3, 'Three']].map(([n, t]) => ['per:' + n, t, n === periods]), 62); row(g, 'Show first', 408, [['full', 'Tunnel and all'], ['short', 'Short'], ['off', 'None']].map(([id, t]) => ['intro:' + id, t, s.intro === id]), 62);
    button('page:speeds', 50, 482, 924, 60); fit(g, `${them.name}: shots ${s.speed}, skating ${s.skate}, passes ${s.pass} km/h`, 512, 513, 30, 880, '#fff', 600);
    const gap = own - s.level; [alike(them, us) ? `The colors are too much alike: ${them.name} wears its second jersey.` : gap ? `${gap > 0 ? us.name : them.name} is ${Math.abs(gap)} ${Math.abs(gap) > 1 ? 'levels' : 'level'} above: ${gap > 0 ? 'less' : 'more'} work for you.` : 'Both teams are equally good. Press a team to change it.', 'Hold the puck in your catcher for a whistle. Open it, and play goes on.', 'A tie: 5 minutes of three against three, then a shootout.', `With the stops it takes about ${hours(minutes * periods * REAL)}. A or X: pause.`].forEach((t, i) => fit(g, t, 512, 576 + i * 38, 28, 924, i ? SOFT : YEL));
    button('play', 50, 724, 600, 138, false, RED); text(g, 'Start the game', 350, 795, 52, '#fff', 'center'); button('solo', 664, 724, 310, 138, false, BLUE); fit(g, 'Only a shootout', 819, 795, 38, 280, '#fff', 600); back(g);
  }

  /* ---------- one team ---------- */
  function club(g, s) {
    const { i, league } = s.club, list = league ? s.league : s.clubs, c = list[i], mine = league ? i === 0 : i === 1, level = league ? c.level : mine ? c.level ?? s.level : s.level; text(g, mine ? 'Your team' : league ? 'A team in your league' : 'The other team', 50, 56, 52);
    g.fillStyle = '#dfeaf0'; g.beginPath(); g.roundRect(50, 100, 290, 326, 14); g.fill(); figure(g, 71, 118, 300, c, mine ? '19' : '28');
    button('club:name', 360, 100, 614, 96); left(g, c.name, 384, 150, 54, 420, bright(c.paint), 800); text(g, 'Change', 950, 150, 30, SOFT, 'right', 400);
    text(g, 'How well they play', 360, 232, 28, SOFT, 'left', 400); LEVELS.forEach((l, k) => { const x = 360 + k % 3 * 207, y = 256 + Math.floor(k / 3) * 86; button('clevel:' + k, x, y, 200, 78, level === k); fit(g, l.name, x + 100, y + 41, 32, 180, '#fff', 600); });
    KITS.forEach((k, n) => { const w = 924 / KITS.length, x = 50 + n * w; button('kit:' + n, x, 446, w - 8, 84, k.paint.every((v, j) => v === c.paint[j]), css(hex(k.paint[0]))); g.fillStyle = css(hex(k.paint[1])); g.fillRect(x + 14, 504, w - 36, 10); fit(g, k.name, x + (w - 8) / 2, 478, 30, w - 24, ink(k.paint).fill, 700); });
    KIT.forEach((t, k) => { const x = 50 + k * 234; button('karea:' + k, x, 552, 222, 66, s.karea === k); g.fillStyle = css(hex(c.paint[k])); g.beginPath(); g.roundRect(x + 12, 567, 36, 36, 8); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.7)'; g.stroke(); fit(g, t, x + 132, 586, 32, 156, '#fff', 600); });
    PAINTS.forEach((p, k) => { const w = 924 / PAINTS.length, x = 50 + k * w, on = c.paint[s.karea] === k; button('kpaint:' + k, x, 638, w - 8, 84, on, css(hex(k))); g.lineWidth = 2; g.strokeStyle = 'rgba(219,232,240,.55)'; g.stroke(); if (on) { g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3; g.strokeStyle = NAVY; g.stroke(); } });
    const rival = mine ? null : list[league ? 0 : 1], both = !league && alike(list[0], list[1]); [mine ? 'These are also your defenders in the drills.' : league ? 'You meet them during the season.' : 'These are also the shooters in the drills.', both || rival && alike(c, rival) ? 'Too much like the other team: against each other, one wears white or dark instead.' : mine ? 'Your own gear is under Settings, Your gear.' : 'The better they are, the faster they skate, pass and shoot.'].forEach((t, k) => fit(g, t, 512, 768 + k * 44, 30, 924, k && both ? YEL : SOFT)); back(g, 'page:' + (s.club.from ?? 'game'));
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
    const S = s.season; if (!S) return setup(g, s); const N = next(S), us = S.clubs[0], E = ending(S), rows = table(S), me = rows.find(r => r.i === 0); text(g, us.name, 50, 56, 54); text(g, `${LEVELS[S.setup.level].name}, ${me.won + me.extra} won, ${me.lost + me.late} lost`, 974, 58, 30, YEL, 'right');
    g.fillStyle = DARK; g.beginPath(); g.roundRect(50, 98, 924, 196, 14); g.fill();
    if (N) { const c = S.clubs[N.them]; figure(g, 78, 108, 176, us, '19'); figure(g, 806, 108, 176, c, '28'); fit(g, N.what + (N.home ? ', at home' : ', away'), 512, 130, 30, 500, SOFT); fit(g, `${us.name} – ${c.name}`, 512, 184, 50, 540, '#fff', 800); fit(g, N.won ? `${N.won[0]}–${N.won[1]} in games, first to ${N.need}` : `${LEVELS[us.level].name} against ${LEVELS[c.level].name}`, 512, 234, 32, 520, YEL, 600); if (!N.won) { const r = rows.find(r => r.i === N.them); fit(g, `You are ${th(me.place)}, they are ${th(r.place)}`, 512, 272, 27, 520); }
      button('season:play', 50, 308, 590, 92, false, RED); text(g, 'Play', 345, 356, 48, '#fff', 'center'); button('season:skip', 654, 308, 320, 92); fit(g, 'Skip this game', 814, 356, 36, 290, '#fff', 600); }
    else { figure(g, 78, 108, 176, S.clubs[S.champion], '★'); figure(g, 806, 108, 176, S.clubs[S.champion], '★'); fit(g, E.champion ? 'Champions!' : E.text, 512, 156, E.champion ? 76 : 48, 540, E.champion ? YEL : '#fff', 800); fit(g, E.champion ? `${us.name} wins it all` : `${E.name} wins the season`, 512, 222, 36, 540, SOFT); fit(g, `You came ${th(E.place)} of ${S.clubs.length}`, 512, 266, 30, 540); button('season:next', 50, 308, 924, 92, false, RED); text(g, 'Next season', 512, 356, 48, '#fff', 'center'); }
    const tabs = [['table', 'Table'], ['games', 'Your games'], ...(S.setup.series ? [['playoffs', 'Playoffs']] : []), ['you', 'You']], tab = tabs.some(t => t[0] === s.stab) ? s.stab : 'table', w = 924 / tabs.length; tabs.forEach(([id, t], i) => { button('stab:' + id, 50 + i * w, 416, w - 8, 56, tab === id); fit(g, t, 50 + (i + 0.5) * w - 4, 445, 30, w - 24, '#fff', 600); });
    ({ table: standings, games: played, playoffs, you })[tab](g, S, rows); const wide = N ? 456 : 924; button('page:league', 50, 814, wide, 56); fit(g, 'Teams and colors', 50 + wide / 2, 843, 30, 420, '#fff', 600); if (N) button('season:drop', 518, 814, 456, 56, false, s.sure ? RED : undefined); if (N) fit(g, s.sure ? 'Sure? Everything in it is lost' : 'End this season', 746, 843, 30, 420, '#fff', 600); back(g);
  }
  const th = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  function standings(g, S, rows) {
    const cols = [['Games', 432], ['Won', 512], ['OT won', 604], ['OT lost', 700], ['Lost', 776], ['Goals', 886], ['Points', 966]], h = Math.min(40, 286 / rows.length); cols.forEach(([t, x]) => text(g, t, x, 494, 22, SOFT, 'right', 400));
    rows.forEach((r, i) => { const y = 512 + i * h, m = y + h / 2 + 1; if (r.i === 0) { g.fillStyle = '#1d5fb8'; g.fillRect(50, y, 924, h - 2); } else if (i % 2) { g.fillStyle = 'rgba(23,56,79,.6)'; g.fillRect(50, y, 924, h - 2); } chip(g, S.clubs[r.i].paint[0], 92, y + 6, h - 14, h - 14); text(g, r.place, 80, m, 24, SOFT, 'right'); left(g, r.name, 100 + h, m, 27, 210, '#fff', r.i ? 600 : 800); [r.games, r.won, r.extra, r.late, r.lost, `${r.for}–${r.against}`, r.points].forEach((v, k) => text(g, v, cols[k][1], m, k === 6 ? 29 : 25, k === 6 ? YEL : '#fff', 'right', k === 6 ? 700 : 400)); if (S.setup.series && i === 3) { g.fillStyle = YEL; g.fillRect(50, y + h - 3, 924, 2); } });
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
  function you(g, S) {
    const m = S.me, pct = percent(m.saves, m.shots), best = Object.entries(m.scorers).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 6); text(g, pct == null ? '–' : pct + '%', 266, 570, 110, YEL, 'center', 800); fit(g, m.games ? `${m.saves} saves of ${m.shots} shots` : 'Play a game to see this.', 266, 654, 30, 420); fit(g, `${m.games} ${m.games === 1 ? 'game' : 'games'} played, ${S.day + (S.playoff ? S.playoff.day : 0) - m.games <= 0 ? 'none skipped' : m.games ? 'the others skipped' : 'all skipped'}`, 266, 700, 26, 420);
    text(g, `Goals for ${S.clubs[0].name}`, 530, 506, 28, SOFT, 'left', 400); if (!best.length) text(g, 'None yet', 530, 556, 30, '#fff', 'left', 400); const top = best[0]?.[1] ?? 1; best.forEach(([no, n], i) => { const y = 530 + i * 44; text(g, '#' + no, 530, y + 19, 30); g.fillStyle = BLUE; g.fillRect(610, y + 2, 290 * n / top, 32); text(g, n, 974, y + 19, 30, YEL, 'right'); });
  }
  return { game, club, season, league, figure };
}
