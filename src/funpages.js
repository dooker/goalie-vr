// The menu pages for the extras: the goals to fix, puck storm, skills night, and how one of them ended; and the board in the dressing room (room.js).
// board.js hands in the brushes; tofix.js, arcade.js and trophies.js have what is on them.
import { LEVELS } from './play.js';
import { SKILLS, MEDALS, STORM, aimsFor, medalsOf } from './arcade.js';
import { ROUND, STOPS, LAPS, fixText, placeName } from './tofix.js';
import { MASKS } from './masks.js';
import { euro } from './money.js';
import { owns, howToGet } from './tasks.js';
import { trophiesOf } from './trophies.js';
import { titleOf, touchOf } from './keeps.js';
import { SAVES as CARDS } from './signature.js';
import { SONGS } from './songs.js';
import { DAYS, whenOf } from './week.js';
import { rankOf } from './fame.js';
import { css, hex } from './paint.js';
import { ink } from './clubs.js';
import { TEN, dayIn } from './daily.js';
const SOFT = '#dbe8f0', NAVY = '#0b2233', RED = '#d8212f', YEL = '#ffd447', BLUE = '#1d5fb8', DARK = '#17384f', GREEN = '#5fd38a', PINK = '#ff8a91';
export const onWall = keeps => [...keeps].sort((a, b) => b.kmh - a.kmh).slice(0, 4); // the four that hang on the wall of the dressing room
export const METAL = ['#c98a55', '#d3dce2', '#ffcf3f']; // bronze, silver, gold

export function buildFunPages({ text, fit, button, back, hovered, end }) {
  const box = (g, x, y, w, h, c = DARK) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); };
  const left = (g, s, x, y, size, w, color = '#fff', weight = 600) => { text(g, '', 0, 0, size, color, 'left', weight); text(g, s, x, y, Math.min(size, size * w / g.measureText(s).width), color, 'left', weight); };
  const medal = (g, x, y, r, m) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (!m) { g.lineWidth = 3; g.strokeStyle = '#3f6480'; return g.stroke(); } g.fillStyle = METAL[m - 1]; g.fill(); g.lineWidth = r * 0.16; g.strokeStyle = 'rgba(11,34,51,.45)'; g.beginPath(); g.arc(x, y, r * 0.74, 0, 7); g.stroke(); };

  // The tiles.
  function extras(g, s) {
    const n = s.fix.list.length, best = s.arcade.storm[0], m = medalsOf(s.arcade), all = trophiesOf(s.shelf).length, big = Object.values(s.arcade.moments), today = dayIn(s.daily, s.today), given = s.given ?? { given: 0 }, ice = s.icejob ?? { best: 0 }, some = l => l.some(Boolean), W = s.week.length, F = s.fame.length, A = Object.keys(s.album).length; text(g, 'Extras', 50, 58, 54);
    [['page:week', 'Plays of the week', 'Your five best saves, as a show', W ? `${W} ${W === 1 ? 'save' : 'saves'} so far` : 'Your next great save is the first', W ? YEL : SOFT],
      ['page:album', 'Signature saves', 'Windmill, paddle down, no-look...', A ? `${A} of ${CARDS.length} cards` : 'Twelve cards to collect', A ? YEL : SOFT],
      ['page:songs', 'Goal song', 'Song and lights when you score', SONGS.find(o => o.id === s.song)?.name ?? '', SOFT],
      ['page:moments', 'Big moments', 'One goal up, 60 seconds left', big.length ? `${big.length} ${big.length === 1 ? 'medal' : 'medals'}, ${big.filter(v => v === 3).length} gold` : 'Six of them wait for you', big.length ? YEL : SOFT],
      ['page:daily', 'Shot of the day', 'Ten shots, the same for everyone', today ? today.marks.length === TEN ? `Today: ${today.points} points` : `${TEN - today.marks.length} shots to go` : 'Today’s ten are waiting', today?.marks.length === TEN ? SOFT : YEL],
      ['page:storm', 'Puck storm', 'Faster and faster. Three goals: over', best ? `Best: ${best[0]} points` : 'No record yet', best ? YEL : SOFT],
      ['page:skills', 'Skills night', 'Breakaways, hard shots, 60 seconds', some(m) ? `${m[2]} gold, ${m[1]} silver, ${m[0]} bronze` : 'No medals yet', some(m) ? YEL : SOFT],
      ['page:tofix', 'Goals to fix', 'Stop each goal you let in, twice', n ? `${n} ${n === 1 ? 'goal waits' : 'goals wait'} for you` : 'Nothing to fix right now', n ? YEL : SOFT],
      ['page:room', 'Your dressing room', 'Your gear, masks and best saves', all ? `${all} ${all === 1 ? 'trophy' : 'trophies'}` : 'An empty shelf, for now', all ? YEL : SOFT],
      ['page:fame', 'Hall of Fame', 'The careers you have finished', F ? `${F} ${F === 1 ? 'number hangs' : 'numbers hang'} in the roof` : 'Your number could hang there', F ? YEL : SOFT],
      ['ice:go', 'Ice machine', 'Clean your end of the ice', ice.best ? `Best: ${ice.best}% clean` : 'Never driven yet', ice.best ? YEL : SOFT],
      ['kids:go', 'Fans at the glass', 'Also after every game you win', given.given ? `${given.given} ${given.given === 1 ? 'puck' : 'pucks'} given away` : 'They wait for a puck', given.given ? YEL : SOFT]].forEach(([id, name, about, say, c], i) => {
      const x = 50 + i % 2 * 468, y = 98 + Math.floor(i / 2) * 128; button(id, x, y, 456, 120); left(g, name, x + 24, y + 30, 34, 408, '#fff', 800); left(g, about, x + 24, y + 64, 25, 408, SOFT, 400); left(g, say, x + 24, y + 96, 26, 408, c);
    }); back(g);
  }

  /* ---------- plays of the week (week.js) ---------- */
  function week(g, s) {
    const l = s.week; text(g, 'Plays of the week', 50, 60, 54); text(g, `The last ${DAYS} days`, 974, 62, 30, SOFT, 'right', 400);
    if (!l.length) { fit(g, 'Nothing for the show yet.', 512, 360, 50, 924, '#fff', 600); ['Your best saves come here by themselves, after every round and game.', 'The five best of the last seven days make the show.'].forEach((t, i) => fit(g, t, 512, 440 + i * 48, 31, 924)); return back(g, 'page:extras'); }
    l.forEach((o, i) => { const y = 108 + i * 122; button('watch:w' + i, 50, y, 924, 112, false, i ? undefined : '#6b5310'); text(g, i + 1, 112, y + 59, 72, i ? '#fff' : YEL, 'center', 800); left(g, titleOf(o), 184, y + 40, 40, 760, '#fff', 800); left(g, [touchOf(o.part), o.vs ? `against ${o.vs}` : 'in training', whenOf(o)].join(', '), 184, y + 82, 28, 760, SOFT, 400); });
    button('countdown', 50, 730, 924, 126, false, RED); fit(g, l.length > 1 ? `▶  Play the show: ${l.length} to 1` : '▶  Play it', 512, 796, 52, 860, '#fff', 700); back(g, 'page:extras');
  }

  /* ---------- the end of a career (fame.js) ---------- */
  function shirt(g, x, y, s, L) { const [a, b] = L.club.paint.map(p => css(hex(p))), I = ink(L.club.paint); g.fillStyle = a; g.fillRect(x, y, s * 0.6, s); g.strokeStyle = '#e2bd55'; g.lineWidth = 5; g.strokeRect(x + 4, y + 4, s * 0.6 - 8, s - 8); g.fillStyle = b; g.fillRect(x + 8, y + s * 0.2, s * 0.6 - 16, 4); g.fillRect(x + 8, y + s * 0.8, s * 0.6 - 16, 4); fit(g, L.name || L.club.name, x + s * 0.3, y + s * 0.12, s * 0.1, s * 0.5, I.fill, 800); text(g, L.no, x + s * 0.3, y + s * 0.51, s * 0.42, I.fill, 'center', 800); fit(g, rankOf(L), x + s * 0.3, y + s * 0.9, s * 0.07, s * 0.52, I.fill, 700); }
  function farewell(g, s) {
    const L = s.bye; if (!L) return back(g, 'page:season'); text(g, 'The end of a career', 50, 60, 54); fit(g, 'Your team hangs your number in the roof, and nobody will wear it again.', 512, 118, 31, 924); shirt(g, 62, 160, 430, L);
    text(g, 'Number', 370, 186, 28, SOFT, 'left', 400); button('bye:-', 370, 206, 110, 96); text(g, '–', 425, 256, 60, '#fff', 'center'); text(g, L.no, 560, 256, 72, YEL, 'center', 800); button('bye:+', 640, 206, 110, 96); text(g, '+', 695, 256, 60, '#fff', 'center'); button('bye:name', 770, 206, 204, 96); fit(g, L.name ? 'Other name' : 'Your name', 872, 256, 34, 184, '#fff', 600);
    const rows = [['Seasons', L.seasons], ['Games', L.games], ['Saved', L.percent == null ? '–' : `${L.percent}%`], ['Titles', L.titles], ['Star of the game', L.stars], ['Best league', LEVELS[L.top].name]]; rows.forEach(([k, v], i) => { const y = 322 + i * 45; box(g, 370, y, 604, 40); left(g, k, 390, y + 21, 27, 320, SOFT, 400); text(g, v, 954, y + 21, 29, '#fff', 'right'); });
    ['The career ends for good after this.', 'What you won stays: trophies, prizes, money and your statistics.'].forEach((t, i) => fit(g, t, 512, 640 + i * 42, 30, 924, i ? SOFT : YEL)); button('bye:go', 50, 730, 924, 126, false, RED); text(g, 'Say goodbye', 512, 796, 54, '#fff', 'center'); back(g, 'page:season', 'Not yet');
  }
  function fame(g, s) {
    const l = s.fame; text(g, 'Hall of Fame', 50, 60, 54); if (!l.length) { fit(g, 'No number hangs here yet.', 512, 360, 50, 924, '#fff', 600); ['Play a career of at least one season. When you end it, there is a ceremony,', 'and your number goes up in the roof of your hall.'].forEach((t, i) => fit(g, t, 512, 440 + i * 48, 31, 924)); return back(g, 'page:extras'); }
    text(g, `${l.length} in the roof`, 974, 62, 30, SOFT, 'right', 400); l.forEach((L, i) => { const x = 50 + i % 3 * 316, y = 108 + Math.floor(i / 3) * 382; box(g, x, y, 292, 370); shirt(g, x + 71, y + 14, 250, L); fit(g, `${L.seasons} ${L.seasons === 1 ? 'season' : 'seasons'}, ${L.games} games`, x + 146, y + 290, 25, 270, '#fff', 600); fit(g, [L.percent == null ? '' : `${L.percent}% saved`, L.titles ? `${L.titles} ${L.titles === 1 ? 'title' : 'titles'}` : '', L.medals ? `${L.medals} ${L.medals === 1 ? 'medal' : 'medals'}` : ''].filter(Boolean).join(', '), x + 146, y + 322, 23, 270); fit(g, new Date(L.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), x + 146, y + 352, 20, 270); });
    back(g, 'page:extras');
  }

  function tofix(g, s) {
    const { list, done } = s.fix, n = Math.min(ROUND, list.length); text(g, 'Goals to fix', 50, 60, 54); text(g, `${done} fixed so far`, 974, 62, 30, YEL, 'right');
    if (!list.length) { fit(g, done ? 'All fixed. Well done!' : 'Nothing to fix yet.', 512, 340, 52, 924, '#fff', 600); ['Every goal you let in, in a drill or a game, is kept here.', 'Then you face the very same shot again, until you have stopped it twice.', 'Rebounds and tips in games are left out.'].forEach((t, i) => fit(g, t, 512, 420 + i * 48, 31, 924)); return back(g, 'page:extras'); }
    list.slice(0, 11).forEach((e, i) => { const y = 108 + i * 52; box(g, 50, y, 924, 46, i < n ? DARK : '#10293a'); left(g, placeName(e), 72, y + 25, 28, 260); left(g, fixText(e), 350, y + 25, 26, 500, SOFT, 400); for (let k = 0; k < STOPS; k++) { g.beginPath(); g.arc(906 + k * 36, y + 23, 12, 0, 7); g.fillStyle = k < e.stops ? GREEN : '#0b2233'; g.fill(); } });
    if (list.length > 11) text(g, `and ${list.length - 11} older`, 72, 698, 26, SOFT, 'left', 400); text(g, `Stopped ${STOPS} times and it is gone`, 974, 698, 26, SOFT, 'right', 400);
    button('spree:fix', 50, 730, 640, 126, false, RED); fit(g, n === 1 ? 'Fix this one' : `Fix ${n === list.length ? 'them' : 'the newest ' + n}`, 370, 778, 48, 600, '#fff', 600); fit(g, `Each comes at most ${LAPS} times.`, 370, 826, 26, 600, '#ffd0d3');
    button('fix:clear', 704, 730, 270, 126, false, s.sure === 'fix' ? RED : undefined); fit(g, s.sure === 'fix' ? 'Sure?' : 'Empty the list', 839, 794, 34, 240, '#fff', 600); back(g, 'page:extras');
  }

  function levels(g, s, y) { LEVELS.forEach((l, i) => { button('level:' + i, 50 + i * 155.6, y, 146, 66, s.level === i); fit(g, l.name, 123 + i * 155.6, y + 34, 30, 130, '#fff', 600); }); }
  function storm(g, s) {
    text(g, 'Puck storm', 50, 60, 54); levels(g, s, 108); ['The shots come faster and faster, and every ' + STORM.wave + ' saves from somewhere new.', `A save is ${STORM.save} points, a catch ${STORM.save + STORM.catch}. ${STORM.row} saves in a row: twice as many, up to ${STORM.times} times.`, 'Three goals and it is over. Off the post counts for nobody.'].forEach((t, i) => fit(g, t, 512, 226 + i * 46, 31, 924));
    text(g, 'Your best', 50, 382, 28, SOFT, 'left', 400); if (!s.arcade.storm.length) fit(g, 'No record yet. The first one is easy.', 512, 520, 38, 924, '#fff', 600);
    s.arcade.storm.forEach(([points, saves, wave, row, level], i) => { const y = 406 + i * 60; box(g, 50, y, 924, 54, i ? DARK : '#24506e'); text(g, i + 1, 92, y + 29, 28, SOFT, 'right'); text(g, points, 260, y + 29, 38, i ? '#fff' : YEL, 'right', 800); left(g, `${saves} saves, wave ${wave}, ${row} in a row`, 290, y + 29, 28, 460, '#fff', 400); text(g, LEVELS[level].name, 954, y + 29, 26, SOFT, 'right', 400); });
    button('spree:storm', 50, 730, 924, 126, false, RED); text(g, 'Start the storm', 512, 796, 52, '#fff', 'center'); back(g, 'page:extras');
  }
  function skills(g, s) {
    text(g, 'Skills night', 50, 60, 54); levels(g, s, 108); fit(g, 'Medals and records are kept for each league. The shots are as hard as the league.', 512, 206, 29, 924);
    SKILLS.forEach((k, i) => {
      const y = 238 + i * 208, rec = s.arcade.skills[k.id + ':' + s.level], aims = aimsFor(k.id, s.level); button('spree:' + k.id, 50, y, 924, 194); medal(g, 134, y + 97, 56, rec?.[1] ?? 0); if (rec) text(g, rec[0], 134, y + 100, 44, rec[1] ? NAVY : '#fff', 'center', 800);
      text(g, k.name, 220, y + 46, 44); left(g, k.note, 220, y + 94, 28, 730, SOFT, 400); aims.forEach((a, m) => { const x = 220 + m * 180; medal(g, x + 20, y + 148, 17, m + 1); text(g, a, x + 48, y + 150, 32, rec && rec[0] >= a ? GREEN : '#fff'); }); text(g, k.unit, 750, y + 150, 28, SOFT, 'left', 400); text(g, rec ? `Best: ${rec[0]}` : 'Start ›', 950, y + 46, 32, YEL, 'right');
    }); back(g, 'page:extras');
  }

  // How a round ended.
  function funend(g, s) {
    const r = s.result, f = r.fun, best = r.best; text(g, f.title, 50, 62, 54); text(g, r.level, 974, 64, 30, SOFT, 'right', 400); let y = 330;
    if (f.id === 'moment') { end(g, f); y = 480; } else if (f.id === 'fix') {
      fit(g, f.fixed ? `${f.fixed} ${f.fixed === 1 ? 'goal' : 'goals'} fixed` : 'Not this time', 512, 160, 84, 924, f.fixed ? GREEN : '#fff', 800); fit(g, f.left ? `${f.left} still ${f.left === 1 ? 'waits' : 'wait'} for you.` : 'Nothing left to fix.', 512, 236, 36, 924);
      f.queue.forEach((q, i) => { const Y = 280 + i * 50, ok = q.stops >= STOPS; box(g, 50, Y, 924, 44); left(g, placeName(q.e), 72, Y + 24, 27, 260); left(g, fixText(q.e), 350, Y + 24, 25, 380, SOFT, 400); text(g, ok ? 'Fixed' : `${q.saved} of ${q.shots}`, 954, Y + 24, 27, ok ? GREEN : q.saved ? YEL : PINK, 'right'); }); y = 0;
    } else {
      if (f.medal) medal(g, 170, 196, 84, f.medal); text(g, f.big, f.medal ? 580 : 512, 176, 100, f.first ? YEL : '#fff', 'center', 800); fit(g, f.first ? f.was == null || !f.was ? 'Your first record here!' : `A new record! It was ${f.was}.` : f.was ? `Your record is ${f.was}.` : 'No record this time.', f.medal ? 580 : 512, 262, 38, 700, f.first ? YEL : SOFT, f.first ? 600 : 400);
      if (f.id === 'storm') { [[f.saves, f.saves === 1 ? 'save' : 'saves'], [f.wave, f.wave === 1 ? 'wave' : 'waves'], [f.row, 'in a row']].forEach(([v, t], i) => { const x = 50 + i * 312; box(g, x, 312, 300, 150); text(g, v, x + 150, 372, 76, '#fff', 'center', 800); text(g, t, x + 150, 432, 30, SOFT, 'center', 400); }); }
      else { const aims = aimsFor(f.skill, f.level); aims.forEach((a, m) => { const x = 50 + m * 312, on = f.value >= a; box(g, x, 312, 300, 150, on ? '#24506e' : DARK); medal(g, x + 62, 387, 36, on ? m + 1 : 0); text(g, a, x + 116, 372, 50, on ? '#fff' : SOFT, 'left', 800); text(g, MEDALS[m], x + 116, 420, 28, SOFT, 'left', 400); }); }
      y = 480;
    }
    if (y && best.length) { text(g, s.say || 'Your best saves', 50, y + 22, 28, s.say ? YEL : SOFT, 'left', 400); best.slice(0, 4).forEach((o, i) => { const Y = y + 46 + i * 74; button('watch:r' + i, 50, Y, 724, 66); left(g, '▶  ' + titleOf({ ...o.entry, place: o.entry.aim }), 74, Y + 35, 32, 676); if (o.kept) text(g, '✓ Kept', 880, Y + 35, 32, GREEN, 'center'); else { button('keep:' + i, 786, Y, 188, 66, false, BLUE); text(g, 'Keep', 880, Y + 35, 32, '#fff', 'center'); } }); }
    button('again', 50, 850, 450, 126, false, RED); fit(g, f.id === 'fix' && !f.left ? 'Done' : 'Again', 275, s.vr ? 898 : 914, 48, 410, '#fff', 600); if (s.vr) text(g, 'B or Y', 275, 948, 28, '#ffd0d3', 'center', 400); button('menu', 524, 850, 450, 126); text(g, 'Back', 749, 914, 48, '#fff', 'center');
  }

  // The board on the wall of the dressing room.
  function room(g, s) {
    const all = trophiesOf(s.shelf), over = /^mask:/.test(hovered() ?? '') ? hovered().slice(5) : null, see = MASKS.find(m => m.id === (over ?? s.tryMask ?? s.mask)), mine = owns(s.coach, 'mask', see.id), worn = see.id === s.mask; text(g, 'Your dressing room', 50, 60, 52);
    box(g, 50, 108, 924, 118); left(g, `${see.name}${worn ? ': the one you wear' : mine ? '' : ': not yours yet'}`, 78, 146, 36, 860, mine ? '#fff' : YEL); left(g, mine ? worn ? 'Point at a mask in the cabinet and press to wear it.' : 'Press to wear it.' : howToGet(s.coach, 'mask', see.id), 78, 194, 28, 860, SOFT, 400);
    text(g, 'On the shelf', 50, 262, 28, SOFT, 'left', 400); if (!all.length) { fit(g, 'Empty, for now.', 512, 326, 40, 924, '#fff', 600); fit(g, 'Win a season, a medal at skills night or a tournament with the national team.', 512, 376, 28, 924); }
    all.slice(0, 5).forEach((t, i) => { const y = 284 + i * 42; medal(g, 74, y + 20, 14, t.metal); left(g, t.name, 104, y + 21, 28, 520); text(g, t.when, 974, y + 21, 26, SOFT, 'right', 400); }); if (all.length > 5) text(g, `and ${all.length - 5} more`, 974, 262, 26, SOFT, 'right', 400);
    text(g, 'Best saves on the wall', 50, 534, 28, SOFT, 'left', 400); const best = onWall(s.keeps); if (!best.length) fit(g, 'Keep a save after a round, and it hangs here.', 512, 620, 32, 924);
    best.forEach((o, i) => { const x = 50 + i % 2 * 468, y = 556 + Math.floor(i / 2) * 96; button('watch:' + o.id, x, y, 456, 86); left(g, '▶  ' + titleOf(o), x + 22, y + 44, 31, 414); });
    [['page:gear', 'Your gear'], ['page:keeps', `All saves (${s.keeps.length})`], ['page:shop', `Shop: ${euro(s.purse.money)}`]].forEach(([id, t], i) => { button(id, 50 + i * 312, 764, 300, 96, false, i ? undefined : BLUE); fit(g, t, 200 + i * 312, 814, 36, 276, '#fff', 600); }); back(g, 'page:extras');
  }
  return { week, farewell, fame, extras, tofix, storm, skills, funend, room };
}
