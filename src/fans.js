// The people in the hall: what they feel, sing and shout. Pure. main.js tells them what happens in the game, and gets back what is to be heard;
// arena.js lets them stand up and jump. Three groups: 0 the home crowd, 1 its ultras (they stand, sing and drum), 2 those who came with the visitors.
import { clamp } from './play.js';
import { GOAL_Z } from './logic.js';
export const BEAT = 0.48; // seconds between two beats of the drum
// What they sing in a name: the vowel of every syllable, four at most.
export function syllables(name) { const l = (name.toUpperCase().match(/[AEIOUYÅÄÖ]+/g) ?? []).map(v => (v[0] === 'Å' ? 'O' : v[0])).slice(0, 4); return l.length ? l : ['O', 'E']; }
// Songs: { at (beats), what: 'drum' | 'clap' | 'sing', v: vowel, step: half tones, loud }. The tune is our own.
export const SONGS = {
  name: name => { const l = syllables(name), out = []; for (let k = 0; k < 4; k++) { const b = k * 6; l.forEach((v, i) => out.push({ at: b + i * (l.length > 2 ? 0.5 : 1), what: 'sing', v, step: i === l.length - 1 ? -2 : 1, loud: 1 }, { at: b + i * (l.length > 2 ? 0.5 : 1), what: 'drum', loud: 0.9 })); for (const c of [3, 3.5, 4]) out.push({ at: b + c, what: 'clap', loud: 1 }, { at: b + c, what: 'drum', loud: 0.6 }); } return out; },
  hey: () => Array.from({ length: 16 }, (_, i) => [{ at: i, what: 'drum', loud: i % 4 ? 0.7 : 1 }, ...(i % 2 ? [{ at: i, what: 'sing', v: 'E', step: 3, loud: 1 }] : [])]).flat(),
  tune: () => [...[0, 2, 4, 2, 5, 4, 2, 0], ...[0, 2, 4, 7, 5, 4, 2, 0]].flatMap((step, i) => [{ at: i, what: 'sing', v: 'O', step: step - 3, loud: 0.85 }, { at: i, what: 'drum', loud: i % 2 ? 0.45 : 0.9 }]),
  clap: () => { const out = []; let at = 0; for (let i = 0; i < 26; i++) { out.push({ at, what: 'clap', loud: 0.7 + i * 0.012 }, ...(i % 2 ? [] : [{ at, what: 'drum', loud: 0.7 }])); at += Math.max(0.42, 1.5 - i * 0.07); } return out; }, // slow, then faster and faster
  bravo: () => { const out = []; for (let k = 0; k < 3; k++) for (const b of [0, 1, 2, 2.5, 3]) out.push({ at: k * 4 + b, what: 'clap', loud: 1 }, { at: k * 4 + b, what: 'drum', loud: 0.75 }); return out; }, // for a big save: clap, clap, clap-clap-clap
  goalie: () => { const out = []; for (let k = 0; k < 3; k++) ['A', 'I', 'A', 'I'].forEach((v, i) => out.push({ at: k * 5 + i * 0.75, what: 'sing', v, step: i === 3 ? -5 : i === 2 ? 2 : 0, loud: 1 })); return out; }, // "maa-li-vah-ti", to the goalie who was just beaten
};
// home: which team plays at home (1 is yours). names: [the others, yours].
// heat: 0 to 1, how much of a rival the other team is: louder, on their feet sooner, and never long without a song.
// A goal that should not have gone in: from far away or slowly, and nobody tipped it.
export function isSoft(shot) { if (!shot?.from || shot.next) return false; const d = Math.hypot(shot.from.x, shot.from.z - GOAL_Z); return d > 14 || shot.kmh < 48 && d > 4; }
// mood: -1 to 1, what the home crowd thinks of its team tonight. A bad one: they boo sooner, and late in a lost game they go home (gone: how many of them).
// claps and jeer: how many of each group clap their hands, and how many boo with their hands at their mouths; arena.js shows it.
// mood: how they feel when they come in (what you said after the last game, press.js).
export function makeFans({ home = 1, names, heat = 0, mood = 0, rnd = Math.random }) {
  const guest = 1 - home, F = { loud: 0.05, lift: [0, 0.06, 0], hop: [0, 0, 0], eager: [0.04, 1, 0.3], scarf: [0, 0, 0], claps: [0, 0, 0], jeer: [0, 0, 0], gone: 0, mood, song: null, t: 0, home }; let joy = [0, 0, 0], next = 6 - 3 * heat, tense = 0, last = '', pending = [], quiet = 0, end = false, against = 0, seen = { lead: 0, late: false }; const hands = [0, 0, 0], boos = [0, 0, 0], clapping = (who, s) => { hands[who] = Math.max(hands[who], s); boos[who] = 0; }, booing = (out, loud, s) => { say(out, 'boo', 0, loud); boos[0] = Math.max(boos[0], s); boos[1] = Math.max(boos[1], s); hands[0] = hands[1] = 0; }, feel = d => { F.mood = clamp(F.mood + d, -1, 1); };
  const say = (out, what, who, loud) => out.push({ what, who, loud: loud * (1 + 0.35 * heat) }), queue = (kind, who, wait) => { pending = [{ kind, who, wait }]; };
  function start(kind, who) { const list = SONGS[kind](names[who === 2 ? guest : home]).sort((a, b) => a.at - b.at); F.song = { kind, who, t: 0, i: 0, list, long: (list.at(-1).at + 2) * BEAT }; last = kind; }
  const glad = (who, s) => { joy[who] = Math.max(joy[who], s); }, homeGlad = s => { glad(0, s); glad(1, s * 1.3); };
  const FEEL = {
    goal(o, e) { if (e.team === home) { say(o, 'cheer', 0, 1.15); homeGlad(e.solo ? 2.5 : 7); if (!e.solo) { feel(0.35); against = 0; clapping(0, 6); clapping(2, 0); queue(rnd() < 0.5 ? 'goalie' : 'name', 1, 3.2); } } else { say(o, 'groan', 0, 1); say(o, 'cheer', 2, 0.35); glad(2, 7); clapping(2, 6); if (!e.solo) { const soft = home === 1 && isSoft(e.shot); against++; feel(soft ? -0.45 : -0.25); if (soft || against > 2 || seen.lead < -2 || F.mood < -0.6) late2.push({ t: 1.1, f: o => booing(o, soft || seen.lead < -3 ? 1 : 0.75, 4) }); } F.song = null; quiet = 4; if (!e.solo) queue('name', rnd() < 0.5 ? 2 : 1, 4.5); } },
    save(o, e) { // yours. big: one of your best tonight (keeps.js)
      const kmh = e.shot?.kmh ?? 50, hard = kmh > 60 || rnd() < 0.35, big = !!e.big; if (home !== 1) { say(o, 'ooh', 0, big ? 0.9 : hard ? 0.7 : 0.4); if (big) { clapping(2, 3.5); glad(2, 1.6); say(o, 'cheer', 2, 0.3); } return; }
      say(o, 'applause', 0, big ? 1.1 : hard ? 0.9 : 0.5); clapping(0, big ? 5 : hard ? 2.4 : 1.1); clapping(1, big ? 5 : 1.6); feel(big ? 0.18 : 0.03); if (big) { say(o, 'cheer', 0, 0.85); homeGlad(2.4); if (!F.song || F.song.kind !== 'bravo') queue('bravo', 1, 1.2); } else if (F.mood < -0.65 && kmh < 60 && rnd() < 0.5) say(o, 'cheer', 0, 0.35); /* they mean it as a joke */ else if (hard) glad(0, 0.8);
    },
    stop(o, e) { const hard = (e.shot?.kmh ?? 50) > 75; if (home === 1) say(o, 'ooh', 0, 0.55); else { say(o, 'applause', 0, hard ? 0.95 : 0.6); clapping(0, hard ? 3 : 1.4); feel(0.03); if (hard) glad(0, 1); } }, // theirs
    horn(o) { if (seen.lead < -1 || F.mood < -0.6) late2.push({ t: 0.7, f: o => booing(o, seen.lead < -2 ? 1.05 : 0.8, 5) }); else if (seen.lead > 0) { clapping(0, 5); clapping(1, 5); say(o, 'cheer', 0, 0.4); } },
    post(o) { say(o, 'ooh', 0, 1); }, block(o, e) { if (e.team === home && rnd() < 0.6) { say(o, 'applause', 0, 0.4); clapping(0, 1.4); } }, check(o) { if (rnd() < 0.3 + 0.5 * heat) say(o, 'ooh', 0, 0.3 + 0.2 * heat); }, poke(o) { say(o, home === 1 ? 'applause' : 'ooh', 0, 0.4); },
    nogoal(o) { say(o, home === 1 ? 'cheer' : 'boo', 0, 0.9); }, ask(o) { say(o, 'ooh', 0, 0.5); }, review(o, e) { say(o, e.ok === (home === 1) ? 'cheer' : 'boo', 0, 1); if (e.ok && home === 1) homeGlad(3); }, penshot(o, e) { say(o, e.team === home ? 'cheer' : 'boo', 0, 0.8); }, play(o) { if (home === 1 && rnd() < 0.5) say(o, 'applause', 0, 0.35); }, shove(o) { if (rnd() < 0.5) say(o, 'ooh', 0, 0.35); },
    penalty(o, e) { if (e.quiet) return; if (e.team === home) { booing(o, 1, 3); F.song = null; quiet = 3; feel(-0.06); } else { say(o, 'cheer', 0, 0.45); glad(1, 2 + 2 * heat); clapping(0, 1.6); } }, delayed(o, e) { if (e.team === home) say(o, 'boo', 0, 0.45); },
    scrum(o) { say(o, 'cheer', 0, 0.8); say(o, 'ooh', 0, 0.6); homeGlad(4 + 2 * heat); if (heat >= 0.5) say(o, 'boo', 2, 0.5); }, scrumend(o) { say(o, 'applause', 0, 0.6); clapping(0, 2.5); },
    snap(o) { say(o, 'ooh', 0, 0.55); }, dirty(o, e) { if (e.team === home) say(o, 'ooh', 0, 0.9); else { booing(o, 1.1, 4); F.song = null; quiet = 3; } },
    line(o) { say(o, 'cheer', 0, 1.3); homeGlad(8); }, mad(o) { say(o, 'ooh', 0.3, 1); }, madgo(o) { F.song = null; pending = []; quiet = 9; say(o, 'cheer', 0, 1.4); homeGlad(12); }, madend(o) { say(o, 'applause', 0, 1); clapping(0, 4); clapping(1, 4); }, slash(o, e) { home === 1 ? say(o, 'cheer', 0, 0.7) : booing(o, 0.9, 3); },
    gloves(o) { F.song = null; pending = []; quiet = 9; say(o, 'cheer', 0, 1.2); homeGlad(8 + 2 * heat); }, punch(o, e) { if (e.hit && rnd() < 0.45) say(o, 'ooh', 0, 0.7); }, fightend(o, e) { say(o, 'applause', 0, 1); clapping(0, 4); clapping(1, 4); if (e.team === home) { say(o, 'cheer', 0, 1); homeGlad(3); feel(0.12); } },
    nostick(o) { say(o, 'ooh', 0, 0.9); }, stick(o, e) { if (home === 1 && e.how !== 'ref') { say(o, 'applause', 0, 0.6); clapping(0, 1.8); } },
    sixth(o, e) { if (e.team === home) { say(o, 'cheer', 0, 0.5); queue('clap', 1, 0.8); } else say(o, 'boo', 0, 0.5); },
    period(o, e) { say(o, 'applause', 0, 0.8); if (heat >= 0.5 && e.period === 1) say(o, 'boo', 0, 0.6); if (e.period > 1) queue('hey', 1, 2); else queue('name', 1, 2); }, whistle(o, e) { if (e.why === 'Offside' && rnd() < 0.5) say(o, 'boo', 0, 0.25); },
    solo(o, e) { if (e.team === guest) say(o, 'boo', 0, 0.9); else queue('clap', 1, 0.2); F.song = null; }, tried(o, e) { if (!e.in && e.team === guest) { say(o, 'cheer', 0, 0.6); homeGlad(1.5); } else if (!e.in) say(o, 'ooh', 0, 0.8); }, // the visitors' shooter gets no help
    over(o, e) { end = true; F.song = null; if (e.winner === home) { say(o, 'cheer', 0, 1.2); homeGlad(60); clapping(0, 40); queue('tune', 1, 3); } else { const bad = seen.lead < -2 || F.mood < -0.5; booing(o, bad ? 1.1 : 0.6, bad ? 9 : 3); if (bad) for (const t of [2.6, 5.4]) late2.push({ t, f: o => booing(o, 0.8, 4) }); clapping(2, 40); say(o, 'cheer', 2, 0.4); glad(2, 60); queue('name', 2, 3); } },
  };
  const late2 = []; // what they do a moment later: first the shock, then the boos
  // events: from match.js. S: { phase, clock (seconds left in the last period, else null), lead: goals the home team is ahead, u: how far the puck is up the ice for the home team }
  F.step = (dt, events, S) => {
    const out = []; F.t += dt; seen = { lead: S.lead, late: S.clock != null && S.clock < 300 }; for (const l of [...late2]) if ((l.t -= dt) <= 0) { late2.splice(late2.indexOf(l), 1); l.f(out); } F.mood -= F.mood * dt * 0.004; for (const e of events) FEEL[e.k]?.(out, e); quiet = Math.max(0, quiet - dt); const live = S.phase === 'live', near = live ? clamp((S.u - 4) / 18, 0, 1) : 0, late = S.clock != null && S.clock < 60 && Math.abs(S.lead) <= 1 && !end; tense += ((late ? 1 : 0) - tense) * Math.min(1, dt * 1.5);
    for (const p of pending) if ((p.wait -= dt) <= 0) { pending = []; start(p.kind, p.who); break; }
    if (!F.song && !pending.length && !quiet && (next -= dt) <= 0) { next = (late ? 4 : 10 + 16 * rnd()) * (1 - 0.5 * heat); const l = late ? ['clap', 'hey'] : ['name', 'hey', 'tune', 'name'].filter(k => k !== last); if (/live|pre|dead|face/.test(S.phase)) start(l[Math.floor(rnd() * l.length)], !late && rnd() < 0.2 ? 2 : 1); }
    const g = F.song; if (g) { g.t += dt; while (g.i < g.list.length && g.list[g.i].at * BEAT <= g.t) { const n = g.list[g.i++]; out.push({ what: n.what, who: g.who, loud: n.loud * (g.who === 2 ? 0.55 : 1), v: n.v, step: n.step }); } if (g.t > g.long) F.song = null; }
    for (const i of [0, 1, 2]) { joy[i] = Math.max(0, joy[i] - dt); const sings = F.song?.who === i, k = Math.min(1, joy[i]), e = Math.min(1, dt * 5), to = { lift: i === 1 ? 0.06 : 0.3 * Math.max(k, i ? 0 : tense), hop: i === 0 ? 0.2 * k : Math.max(0.26 * k, sings ? 0.13 : 0), eager: i === 1 ? 1 : i === 2 ? Math.max(0.35, k) : Math.max(0.05 + 0.25 * near + 0.3 * heat, k, tense * 0.9), scarf: i && (sings && /name|tune/.test(F.song.kind) || k > 0.5) ? 1 : 0 }; for (const n in to) F[n][i] += (to[n] - F[n][i]) * e; }
    const sad = clamp((-S.lead - 2) / 4, 0, 1) * (seen.late || end ? 1 : 0) * 0.45 + (end && S.lead < 0 ? 0.25 : 0); if (sad > F.gone) F.gone = Math.min(sad, F.gone + dt * 0.012); // the first ones go home
    for (const i of [0, 1, 2]) { hands[i] = Math.max(0, hands[i] - dt); boos[i] = Math.max(0, boos[i] - dt); const claps = F.song?.who === i && /clap|bravo/.test(F.song.kind) || (i === 0 && F.song?.who === 1 && /clap|bravo/.test(F.song.kind)) ? (i ? 1 : 0.45) : Math.min(1, hands[i] * 0.8) * (i ? 1 : 0.8), jeer = Math.min(1, boos[i]) * (i ? 0.9 : 0.6), e = Math.min(1, dt * 6); F.claps[i] += (claps - F.claps[i]) * e; F.jeer[i] += (jeer - F.jeer[i]) * e; }
    const loud = 0.05 + 0.05 * near + 0.05 * tense + 0.07 * Math.min(1, joy[0]) - (quiet ? 0.02 : 0) + 0.06 * heat; F.loud += (loud - F.loud) * Math.min(1, dt * 2); return out;
  };
  return F;
}
