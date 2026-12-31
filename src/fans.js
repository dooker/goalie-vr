// The people in the hall: what they feel, sing and shout. Pure. main.js tells them what happens in the game, and gets back what is to be heard;
// arena.js lets them stand up and jump. Three groups: 0 the home crowd, 1 its ultras (they stand, sing and drum), 2 those who came with the visitors.
import { clamp } from './play.js';
export const BEAT = 0.48; // seconds between two beats of the drum
// What they sing in a name: the vowel of every syllable, four at most.
export function syllables(name) { const l = (name.toUpperCase().match(/[AEIOUYÅÄÖ]+/g) ?? []).map(v => (v[0] === 'Å' ? 'O' : v[0])).slice(0, 4); return l.length ? l : ['O', 'E']; }
// Songs: { at (beats), what: 'drum' | 'clap' | 'sing', v: vowel, step: half tones, loud }. The tune is our own.
export const SONGS = {
  name: name => { const l = syllables(name), out = []; for (let k = 0; k < 4; k++) { const b = k * 6; l.forEach((v, i) => out.push({ at: b + i * (l.length > 2 ? 0.5 : 1), what: 'sing', v, step: i === l.length - 1 ? -2 : 1, loud: 1 }, { at: b + i * (l.length > 2 ? 0.5 : 1), what: 'drum', loud: 0.9 })); for (const c of [3, 3.5, 4]) out.push({ at: b + c, what: 'clap', loud: 1 }, { at: b + c, what: 'drum', loud: 0.6 }); } return out; },
  hey: () => Array.from({ length: 16 }, (_, i) => [{ at: i, what: 'drum', loud: i % 4 ? 0.7 : 1 }, ...(i % 2 ? [{ at: i, what: 'sing', v: 'E', step: 3, loud: 1 }] : [])]).flat(),
  tune: () => [...[0, 2, 4, 2, 5, 4, 2, 0], ...[0, 2, 4, 7, 5, 4, 2, 0]].flatMap((step, i) => [{ at: i, what: 'sing', v: 'O', step: step - 3, loud: 0.85 }, { at: i, what: 'drum', loud: i % 2 ? 0.45 : 0.9 }]),
  clap: () => { const out = []; let at = 0; for (let i = 0; i < 26; i++) { out.push({ at, what: 'clap', loud: 0.7 + i * 0.012 }, ...(i % 2 ? [] : [{ at, what: 'drum', loud: 0.7 }])); at += Math.max(0.42, 1.5 - i * 0.07); } return out; }, // slow, then faster and faster
  goalie: () => { const out = []; for (let k = 0; k < 3; k++) ['A', 'I', 'A', 'I'].forEach((v, i) => out.push({ at: k * 5 + i * 0.75, what: 'sing', v, step: i === 3 ? -5 : i === 2 ? 2 : 0, loud: 1 })); return out; }, // "maa-li-vah-ti", to the goalie who was just beaten
};
// home: which team plays at home (1 is yours). names: [the others, yours].
// heat: 0 to 1, how much of a rival the other team is: louder, on their feet sooner, and never long without a song.
export function makeFans({ home = 1, names, heat = 0, rnd = Math.random }) {
  const guest = 1 - home, F = { loud: 0.05, lift: [0, 0.06, 0], hop: [0, 0, 0], eager: [0.04, 1, 0.3], scarf: [0, 0, 0], song: null, t: 0, home }; let joy = [0, 0, 0], next = 6 - 3 * heat, tense = 0, last = '', pending = [], quiet = 0, end = false;
  const say = (out, what, who, loud) => out.push({ what, who, loud: loud * (1 + 0.35 * heat) }), queue = (kind, who, wait) => { pending = [{ kind, who, wait }]; };
  function start(kind, who) { const list = SONGS[kind](names[who === 2 ? guest : home]).sort((a, b) => a.at - b.at); F.song = { kind, who, t: 0, i: 0, list, long: (list.at(-1).at + 2) * BEAT }; last = kind; }
  const glad = (who, s) => { joy[who] = Math.max(joy[who], s); }, homeGlad = s => { glad(0, s); glad(1, s * 1.3); };
  const FEEL = {
    goal(o, e) { if (e.team === home) { say(o, 'cheer', 0, 1.15); homeGlad(e.solo ? 2.5 : 7); if (!e.solo) queue(rnd() < 0.5 ? 'goalie' : 'name', 1, 3.2); } else { say(o, 'groan', 0, 1); say(o, 'cheer', 2, 0.35); glad(2, 7); F.song = null; quiet = 4; if (!e.solo) queue('name', rnd() < 0.5 ? 2 : 1, 4.5); } },
    save(o, e) { const hard = (e.shot?.kmh ?? 50) > 60 || rnd() < 0.35; if (home === 1) { say(o, 'applause', 0, hard ? 0.9 : 0.5); if (hard) glad(0, 0.8); } else say(o, 'ooh', 0, hard ? 0.7 : 0.4); }, // yours
    stop(o) { if (home === 1) say(o, 'ooh', 0, 0.55); else say(o, 'applause', 0, 0.6); }, // theirs
    post(o) { say(o, 'ooh', 0, 1); }, block(o, e) { if (e.team === guest && rnd() < 0.6) say(o, 'applause', 0, 0.4); }, check(o) { if (rnd() < 0.3 + 0.5 * heat) say(o, 'ooh', 0, 0.3 + 0.2 * heat); }, poke(o) { say(o, home === 1 ? 'applause' : 'ooh', 0, 0.4); },
    nogoal(o) { say(o, home === 1 ? 'cheer' : 'boo', 0, 0.9); }, ask(o) { say(o, 'ooh', 0, 0.5); }, review(o, e) { say(o, e.ok === (home === 1) ? 'cheer' : 'boo', 0, 1); if (e.ok && home === 1) homeGlad(3); }, penshot(o, e) { say(o, e.team === home ? 'cheer' : 'boo', 0, 0.8); }, play(o) { if (home === 1 && rnd() < 0.5) say(o, 'applause', 0, 0.35); }, shove(o) { if (rnd() < 0.5) say(o, 'ooh', 0, 0.35); },
    penalty(o, e) { if (e.team === home) { say(o, 'boo', 0, 1); F.song = null; quiet = 3; } else { say(o, 'cheer', 0, 0.45); glad(1, 2 + 2 * heat); } }, delayed(o, e) { if (e.team === home) say(o, 'boo', 0, 0.45); },
    sixth(o, e) { if (e.team === home) { say(o, 'cheer', 0, 0.5); queue('clap', 1, 0.8); } else say(o, 'boo', 0, 0.5); },
    period(o, e) { say(o, 'applause', 0, 0.8); if (heat >= 0.5 && e.period === 1) say(o, 'boo', 0, 0.6); if (e.period > 1) queue('hey', 1, 2); else queue('name', 1, 2); }, whistle(o, e) { if (e.why === 'Offside' && rnd() < 0.5) say(o, 'boo', 0, 0.25); },
    solo(o, e) { if (e.team === guest) say(o, 'boo', 0, 0.9); else queue('clap', 1, 0.2); F.song = null; }, tried(o, e) { if (!e.in && e.team === guest) { say(o, 'cheer', 0, 0.6); homeGlad(1.5); } else if (!e.in) say(o, 'ooh', 0, 0.8); }, // the visitors' shooter gets no help
    over(o, e) { end = true; F.song = null; if (e.winner === home) { say(o, 'cheer', 0, 1.2); homeGlad(60); queue('tune', 1, 3); } else { say(o, 'boo', 0, 0.7); say(o, 'cheer', 2, 0.4); glad(2, 60); queue('name', 2, 3); } },
  };
  // events: from match.js. S: { phase, clock (seconds left in the last period, else null), lead: goals the home team is ahead, u: how far the puck is up the ice for the home team }
  F.step = (dt, events, S) => {
    const out = []; F.t += dt; for (const e of events) FEEL[e.k]?.(out, e); quiet = Math.max(0, quiet - dt); const live = S.phase === 'live', near = live ? clamp((S.u - 4) / 18, 0, 1) : 0, late = S.clock != null && S.clock < 60 && Math.abs(S.lead) <= 1 && !end; tense += ((late ? 1 : 0) - tense) * Math.min(1, dt * 1.5);
    for (const p of pending) if ((p.wait -= dt) <= 0) { pending = []; start(p.kind, p.who); break; }
    if (!F.song && !pending.length && !quiet && (next -= dt) <= 0) { next = (late ? 4 : 10 + 16 * rnd()) * (1 - 0.5 * heat); const l = late ? ['clap', 'hey'] : ['name', 'hey', 'tune', 'name'].filter(k => k !== last); if (/live|pre|dead|face/.test(S.phase)) start(l[Math.floor(rnd() * l.length)], !late && rnd() < 0.2 ? 2 : 1); }
    const g = F.song; if (g) { g.t += dt; while (g.i < g.list.length && g.list[g.i].at * BEAT <= g.t) { const n = g.list[g.i++]; out.push({ what: n.what, who: g.who, loud: n.loud * (g.who === 2 ? 0.55 : 1), v: n.v, step: n.step }); } if (g.t > g.long) F.song = null; }
    for (const i of [0, 1, 2]) { joy[i] = Math.max(0, joy[i] - dt); const sings = F.song?.who === i, k = Math.min(1, joy[i]), e = Math.min(1, dt * 5), to = { lift: i === 1 ? 0.06 : 0.3 * Math.max(k, i ? 0 : tense), hop: i === 0 ? 0.2 * k : Math.max(0.26 * k, sings ? 0.13 : 0), eager: i === 1 ? 1 : i === 2 ? Math.max(0.35, k) : Math.max(0.05 + 0.25 * near + 0.3 * heat, k, tense * 0.9), scarf: i && (sings && /name|tune/.test(F.song.kind) || k > 0.5) ? 1 : 0 }; for (const n in to) F[n][i] += (to[n] - F[n][i]) * e; }
    const loud = 0.05 + 0.05 * near + 0.05 * tense + 0.07 * Math.min(1, joy[0]) - (quiet ? 0.02 : 0) + 0.06 * heat; F.loud += (loud - F.loud) * Math.min(1, dt * 2); return out;
  };
  return F;
}
