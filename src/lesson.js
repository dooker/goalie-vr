// A lesson with the goalie coach: he stands on the ice beside you, shows where to stand, and after each shot says the one thing that matters most. Pure.
// main.js tells how you stood and how the shot ended, marks.js draws the ring, tools/bake-voice.mjs records his words (assets/voices/coach.bin). A changed word means: record again.
import { LEVELS } from './play.js';
import { markFor } from './routes.js';
export const LESSONS = 'goalie-trainer-lessons', EACH = 3;
export const COACH = { name: 'Coach Aatos', about: 'your goalie coach', voice: { am_eric: 0.6, am_michael: 0.4 }, melody: { am_eric: 0.6, am_michael: 0.4 }, pace: 1, lift: 0.7, air: 'tv' };
// Four parts of three shots. zones: where the shots go; null: everywhere.
export const PARTS = [
  { id: 'place', name: 'Your angle', zones: null, intro: 'First, your angle. Stand on the ring. It is on the line from the puck to the middle of the net.', vr: true },
  { id: 'still', name: 'Be still', zones: null, intro: 'Now be still. Get to the ring early, and stay on your feet until he shoots.', vr: true },
  { id: 'hands', name: 'High shots', zones: ['GH', 'BH'], intro: 'Now high shots. Keep both hands up and in front of you, where you can see them.' },
  { id: 'low', name: 'Low shots', zones: ['GL', 'BL', '5H'], intro: 'Now low shots. Go down in time. Knees together, stick on the ice.' },
];
// What he sees, and what he says about it. All words are his own recordings: change one and record again.
export const FAULTS = {
  left: { name: 'Too far left', say: ['You are too far left. Move a little to the right.'] },
  right: { name: 'Too far right', say: ['You are too far right. Move a little to the left.'] },
  deep: { name: 'Too deep in the net', say: ['You are too deep in your net. Come out to the ring.'] },
  out: { name: 'Too far out', say: ['You came out too far. Stay on the ring.'] },
  moving: { name: 'Still moving', say: ['You were still moving. Stop before he shoots.', 'Get there first, and then stand still.'] },
  early: { name: 'Down too early', say: ['You went down too early. Wait for the shot.', 'Stay up. He was waiting for you to go down.'] },
  glove: { name: 'Catcher too low', say: ['Your catcher was too low. Hold it up, in front of you.'] },
  blocker: { name: 'Blocker too low', say: ['Your blocker was too low. Hold it up, in front of you.'] },
  close: { name: 'Closed at the wrong time', say: ['Close your catcher when the puck arrives. Not before, and not after.'] },
  late: { name: 'Down too late', say: ['That was a low one, and you were still standing. Go down sooner.'] },
  legs: { name: 'Between the legs', say: ['It went between your legs. Knees together, and the stick on the ice.'] },
  eyes: { name: 'Lost the puck', say: ['Watch the puck all the way, from his stick into your glove.', 'It happens. Forget it, here comes the next one.'] },
};
const GOOD = ['Good. Just like that.', 'Yes! You were there before the puck.', 'Nice and quiet. That is a goalie.', 'Perfect. Do that again.', 'Well done.'], BUT = 'You stopped it. But one thing.';
export const WORDS = { hello: 'Welcome to the lesson. I stand right here beside you. Watch, listen, and take your time.', flat: 'Welcome to the lesson. Put on the headset next time, then I can also see how you stand.', great: 'That was a very good lesson. See you on the ice!', end: 'Good work today. Next time we work on this.' };
// Every piece there is to record, with how loud it is said.
export const lessonBits = () => [...Object.values(WORDS), ...PARTS.map(p => p.intro), BUT, ...GOOD, ...Object.values(FAULTS).flatMap(f => f.say)].map(t => [t, /!$/.test(t) ? 1 : 0]);
export const NEAR = { off: 0.17, depth: 0.32, speed: 0.55, up: 0.8, wait: 5, still: 0.2 }; // metres beside the line; metres too deep or too far out; m/s your head may move as he shoots; how much of your height you still have then; seconds until he shoots anyway; seconds you have to stand there
// How you stood as the puck left the blade: from: where it was, head: { x, z, y, speed }, tall: your height, hands: { glove: y, blocker: y }. Only in the headset.
export function stance({ from, head, tall, hands, k = 1 }) {
  const want = markFor(from, k), x = -from.x, z = 0.9 - from.z, l = Math.hypot(x, z) || 1, off = ((head.x - from.x) * z - (head.z - from.z) * x) / l, far = Math.hypot(head.x, 0.9 - head.z) - Math.hypot(want.x, 0.9 - want.z); // off: more is to the right; far: more is further out than the ring
  return { off, far, speed: head.speed, up: head.y / tall, glove: hands.glove / tall, blocker: hands.blocker / tall };
}
// The one thing to say after a shot. st: stance() or null on a screen; e: { saved, post, zone, part }; part: which part of the lesson. null: nothing was wrong.
export function faultOf(st, e, part) {
  const high = /^[GB]H$|TC/.test(e.zone), l = []; const add = (id, w) => l.push([id, w]);
  if (st) {
    if (Math.abs(st.off) > NEAR.off) add(st.off < 0 ? 'left' : 'right', (Math.abs(st.off) - NEAR.off) * 6 + (part === 'place' ? 2 : 1)); if (st.far < -NEAR.depth) add('deep', part === 'place' ? 2 : 0.9); if (st.far > NEAR.depth * 1.6) add('out', part === 'place' ? 1.6 : 0.7);
    if (st.speed > NEAR.speed) add('moving', part === 'still' ? 2.4 : 0.9); if (st.up < NEAR.up) add('early', high ? 2.6 : part === 'still' ? 2.5 : 1);
    if (!e.saved && e.zone === 'GH' && st.glove < 0.42) add('glove', 2.2); if (!e.saved && e.zone === 'BH' && st.blocker < 0.4) add('blocker', 2.2);
  }
  if (/^(closed|open) glove$/.test(e.part ?? '')) add('close', e.saved ? 0.8 : 2.8); if (!e.saved && !e.post) { if (e.zone === '5H') add('legs', 1.9); else if (/^[GB]L$/.test(e.zone)) add('late', 1.7); if (!l.length) add('eyes', 0.5); }
  l.sort((a, b) => b[1] - a[1]); return l.length && (!e.saved || l[0][1] >= (e.post ? 1.5 : 1)) ? l[0][0] : null;
}
export function makeLesson({ level, vr = false, k = 1 }) {
  const parts = PARTS.filter(p => vr || !p.vr), S = { id: 'lesson', title: 'Goalie coach', level, vr, rapid: false, k, shots: 0, saves: 0, list: [], fresh: true, marks: [], on: 0, t: 0, still: 0, state: '', last: null, now2: null, lead: 1.4 + 0.35 * (LEVELS.length - 1 - level) / 2, said: 0 }; let good = -1;
  const total = parts.length * EACH, part = () => parts[Math.min(parts.length - 1, Math.floor(S.shots / EACH))], turn = {}, sayOf = id => { const l = FAULTS[id].say; turn[id] = (turn[id] ?? -1) + 1; return l[turn[id] % l.length]; };
  // Before a shot: the ring, and at the start of a part what it is about. Returns what he says, or [].
  S.begin = from => { S.marks = vr ? [markFor(from, k)] : []; S.on = 0; S.t = S.still = S.free = 0; S.state = 'last'; S.now2 = { inTime: false }; return S.marks; };
  S.opens = () => (S.shots % EACH ? [] : [...(S.shots ? [] : [vr ? WORDS.hello : WORDS.flat]), part().intro]);
  // You walk to the ring; he lets the shooter go when you stand there, or after a while.
  // busy: he is still talking.
  S.walk = (dt, head, busy = false) => { const out = []; if (S.state !== 'last') return out; S.t += dt; if (!S.marks.length) { if (S.t > 0.4 && (!busy || S.t > 14)) { S.state = 'go'; out.push({ k: 'go' }); } return out; } const m = S.marks[0], v = S.last && dt > 0 ? Math.hypot(head.x - S.last.x, head.z - S.last.z) / dt : 9; S.last = { ...head }; const there = Math.hypot(head.x - m.x, head.z - m.z) < 0.27; S.still = there && v < 0.45 ? S.still + dt : 0; S.now2.inTime = there; if (busy && S.t < 14) return out; S.free = (S.free ?? 0) + dt; if (S.still >= NEAR.still || S.free > NEAR.wait) { S.state = 'go'; out.push({ k: 'go' }); } return out; };
  S.release = () => S.now2;
  return Object.assign(S, {
    part, total, zones: () => part().zones, over: () => S.shots >= total, now: () => ({ drill: 'stand', name: part().name }), kmh: () => LEVELS[level].kmh * 0.85,
    // e as for faultOf, with st in it. Returns { text, bits } and keeps it: what is on the scoreboard and what he says.
    shot({ saved, post = false, zone = '', part: by = '', st = null }) { const id = faultOf(st, { saved, post, zone, part: by }, part().id), ok = saved && !post; S.shots++; if (ok) S.saves++; S.list.push({ part: PARTS.indexOf(parts[Math.floor((S.shots - 1) / EACH)]), saved: ok, fault: id }); S.shown = st && id && /left|right|deep|out|moving/.test(id); S.word = id ? { text: FAULTS[id].name, bits: [...(ok ? [BUT] : []), sayOf(id)], ok: false } : { text: post ? 'Off the post' : 'Good', bits: [GOOD[good = (good + 1) % GOOD.length]], ok: true }; return S.word.text; },
    line: () => `${S.saves} of ${S.shots}`, hint: () => `${part().name}, shot ${S.shots % EACH + 1} of ${EACH}`,
  });
}
// What the lesson comes to: how many saves, how many shots without a remark, and the fault he saw most: the one to work on.
export function sumLesson(list) { const n = {}; for (const o of list) if (o.fault) n[o.fault] = (n[o.fault] ?? 0) + 1; const [worst] = Object.entries(n).filter(([id]) => id !== 'eyes').sort((a, b) => b[1] - a[1]); return { shots: list.length, saves: list.filter(o => o.saved).length, clean: list.filter(o => !o.fault).length, faults: Object.entries(n).sort((a, b) => b[1] - a[1]), worst: worst?.[0] ?? null }; }
export const lastWords = list => { const o = sumLesson(list); return !o.worst || o.clean >= o.shots * 0.75 ? [WORDS.great] : [WORDS.end, FAULTS[o.worst].say[0]]; };
// A lesson as it is saved: [minutes since 1970, shots, saves, without a remark, level, 1 in the headset, place of the worst fault in FAULTS + 1 or 0]. Only ever add at the end.
export const roundOfLesson = (list, level, vr, now = Date.now()) => { const o = sumLesson(list); return [Math.round(now / 60000), o.shots, o.saves, o.clean, level, vr ? 1 : 0, Object.keys(FAULTS).indexOf(o.worst) + 1]; };
export const cleanLessons = l => (Array.isArray(l) ? l.filter(r => Array.isArray(r) && r.length >= 7 && r.every(v => Number.isInteger(v) && v >= 0) && r[1] > 0 && LEVELS[r[4]] && r[6] <= Object.keys(FAULTS).length).slice(-500) : []);
