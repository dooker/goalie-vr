import * as T from 'three';
import { horn } from './horn.js';
import { flourish, isNice } from './flourish.js';
import { ICE, hitSound } from './ice.js';
import { feel, handOf } from './feel.js';
import * as L from './logic.js';
import { LEVELS, STYLES, nextStyle, samplePlay, idlePose } from './play.js';
import { castOf, formsOf, formOf, planScene, planRebound, setOwn, cleanOwn, placeFor, OWN_MAX } from './team.js';
import * as S from './stats.js';
import { dress as outfit, cleanGear, partsOf, shared, makeOf, AREAS, MAKES, FIXED, NAME_MAX } from './paint.js';
import { buildPreview } from './preview.js';
import { buildReplay, VIEWS } from './replay.js';
import { buildTape, clip, SLOTS as AT } from './tape.js';
import { buildWorld, buildPuck } from './world.js';
import { buildGear, POCKET, CUFF, BOARD } from './gear.js';
import { SQUAD, loadPlayers, movePlayer } from './player.js';
import { buildMenu, buildScoreboard, clampSpeed } from './board.js';
import * as V from './version.js';
import { goalieBody, posture, nearest } from './body.js';
import { areaSize, tooSmall, outline } from './area.js';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(1);
document.body.prepend(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(70, 1, 0.05, 90);
camera.position.set(0, 1.6, 0);
buildWorld(scene);
const bodies = await loadPlayers(scene); let team = [], cast = null;
// Who is on the ice for this drill: shooters get the first bodies, the goalie's own defenders the blue ones.
function setCast(drill) {
  const C = castOf(drill, set.forms[drill.id]); if (C === cast) return; cast = C; bodies.forEach(b => b.show(false)); let them = 0, own = SQUAD;
  team = C.men.map(man => { const body = bodies[man.defend ? own++ : them++]; return { man, body, play: null, t: 0 }; }); dress();
}
const dress = () => team.forEach(m => m.body.show(game.mode === 'play' || !m.man.front)); // the one in front would stand in the menu
const puck = buildPuck(scene), gear = buildGear(scene), menu = buildMenu(scene), score = buildScoreboard(scene), replay = buildReplay(scene), tape = buildTape();

/* ---------- settings ---------- */
const KEY = 'goalie-trainer-v1'; // the app's first name; a new key would lose everyone's results
const set = { drill: 'warmup', shots: L.SHOTS.usual, speed: 60, level: 0, forms: {}, style: 'mixed', styles: {}, goals: {}, own: {}, gear: null, sounds: 'real', gloveLeft: true, tapDown: false, replay: 'front', best: {} };
try { Object.assign(set, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
if (!L.DRILLS.some(d => d.id === set.drill)) set.drill = 'warmup';
set.shots = L.clampShots(set.shots); set.speed = clampSpeed(Number(set.speed) || 60); set.best = set.best || {}; set.forms ||= {}; set.styles ||= {}; set.goals ||= {}; set.own = cleanOwn(set.own, L.DRILLS); setOwn(set.own); set.gear = cleanGear(set.gear); gear.wear(set.gear); if (!STYLES.some(s => s.id === set.style)) set.style = 'mixed'; if (set.replay !== 'off' && !VIEWS[set.replay]) set.replay = 'front';
if (!set.leagues) { set.level = Math.max(0, LEVELS.findIndex(l => l.key === set.level)); set.leagues = true; } if (!LEVELS[set.level]) set.level = 0; // versions before 0.10 had three levels
for (const c of ['stand', 'power', 'screen', 'tips']) if (set.styles[c + ':']) { set.styles[c + ':usual'] ??= set.styles[c + ':']; delete set.styles[c + ':']; } // before 0.11 these had no formation to name
// every round played: a key of its own, so that the slider does not write it all again. Before 0.11 only set.best and set.goals were kept.
const BOOK = 'goalie-trainer-rounds'; let rounds = []; try { rounds = S.clean(JSON.parse(localStorage.getItem(BOOK))); } catch {}
const sums = new Map(), levelKey = i => (i == null ? null : LEVELS[i].key);
function tally(drill, level = null) { const k = drill + ':' + level; if (!sums.has(k)) sums.set(k, S.sum(rounds, drill, levelKey(level), set.best)); return sums.get(k); }
function keepRound(left) { // left: the player left before the last shot
  if (!game.log.length) return; rounds = [...rounds, S.roundOf({ drill: set.drill, level: LEVELS[set.level].key, kmh: set.speed, log: game.log, left })].slice(-S.KEEP); sums.clear(); try { localStorage.setItem(BOOK, JSON.stringify(rounds)); } catch {}
}
function allPlaces() { const n = { ...set.goals }, o = tally(null).places; for (const k in o) n[k] = (n[k] ?? 0) + o[k]; return n; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };

/* ---------- sound (made in code, no files) ---------- */
let ac = null; const waves = {}, ear = new T.Vector3(); const RATE = 24000, MADE = { goal: [horn(RATE), 0.45], nice: [flourish(RATE), 0.5], ...Object.fromEntries(Object.entries(ICE).map(([k, f]) => [k, [f(RATE), { skate: 0.16, pass: 0.4, post: 0.75, slap: 0.8 }[k] ?? 0.65]])) }; // made once, while loading: too slow for one frame
function wakeSound() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
// at: where it happens. Further away is softer, and it comes from that side.
const EXTRA = new Set(['skate', 'pass', 'post']);
function sound(kind, at, loudness = 1) {
  if (EXTRA.has(kind) && set.sounds === 'few') return;
  if (!ac || ac.state !== 'running') return;
  const now = ac.currentTime, out = ac.createGain(); out.connect(ac.destination);
  if (MADE[kind]) { const [wave, loud] = MADE[kind], b = waves[kind] ?? ac.createBuffer(1, wave.length, RATE), n = ac.createBufferSource(); waves[kind] ??= b; if (waves[kind] === b) b.copyToChannel(wave, 0); n.buffer = waves[kind]; if (kind !== 'goal' && kind !== 'nice') n.playbackRate.value = 0.94 + Math.random() * 0.12; // never twice quite the same
    let far = 1; if (at) { ear.set(at.x, at.y ?? 0, at.z); camera.worldToLocal(ear); const d = ear.length(); far = 1 / (1 + d / 7); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = 0.8 * ear.x / Math.max(1, d); n.connect(p).connect(out); } } if (!at || !ac.createStereoPanner) n.connect(out);
    out.gain.value = loud * loudness * far; n.start(); return; }
  const [len, vol] = { news: [0.7, 0.3] }[kind];
  out.gain.setValueAtTime(vol, now); out.gain.exponentialRampToValueAtTime(0.001, now + len);
  if (kind === 'news') { [660, 880].forEach((f, i) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(out); o.start(now + i * 0.16); o.stop(now + (i ? len : 0.16)); }); return; }
}

/* ---------- controllers ---------- */
const ray = new T.Raycaster(), M = new T.Matrix4();
// Eyes and hands hang from the rig: it sinks when the goalie goes down with the button.
const rig = new T.Group(); scene.add(rig); rig.add(camera);
const hands = [0, 1].map(i => {
  const aim = renderer.xr.getController(i), grip = renderer.xr.getControllerGrip(i), h = { aim, grip, src: null, wasDown: false };
  h.line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 0, -2.5)]), new T.LineBasicMaterial({ color: 0xffd447 }));
  aim.add(h.line); rig.add(aim, grip);
  aim.addEventListener('connected', e => { h.src = e.data; }); aim.addEventListener('disconnected', () => { h.src = null; });
  aim.addEventListener('selectstart', () => { wakeSound(); if (game.mode !== 'menu') return; const id = pointAt(h); if (id === 'shots') { h.slides = true; setShots(menu.slide(uvAt(h)), h); } else take(h, id, uvAt(h)); });
  aim.addEventListener('selectend', () => { h.slides = false; drop(h); });
  return h;
});
const uvAt = h => { pointAt(h); return ray.intersectObject(menu.mesh)[0]?.uv; };
function setShots(n, h) { // from the slider
  if (n == null || n === set.shots) return; set.shots = n; save(); redraw(); try { h?.src?.gamepad?.hapticActuators?.[0]?.pulse(0.25, 12); } catch {}
}
// A player in the drawing: a short press changes how he plays, holding and moving takes him along.
function take(h, id, uv) { if (/^(man|def):/.test(id ?? '')) h.drag = { id, i: +id.slice(4), from: menu.spot(uv), moved: false, at: 0 }; else press(id); }
function pull(h, uv) {
  const d = h.drag, p = menu.spot(uv); if (!d || !p || !d.from || app.page !== 'team') return; if (!d.moved && Math.hypot(p.x - d.from.x, p.z - d.from.z) < 0.5) return;
  if (performance.now() - d.at < 40) return; d.at = performance.now(); if (!d.moved && !ownForm()) { h.drag = null; return; } d.moved = true; app.held = d.i; // drawing the menu costs time: 25 times a second is plenty
  const to = placeFor(drill(), formId(), d.i, p); if (to) { ownForm().men[d.i] = [+to.x.toFixed(2), +to.z.toFixed(2)]; setOwn(set.own); } app.say = castOf(drill(), formId()).say?.[0] ?? ''; redraw();
}
function drop(h) { const d = h.drag; h.drag = null; app.held = null; if (!d || game.mode !== 'menu') return; if (!d.moved) { if (d.id.startsWith('man:')) press(d.id); return; } setCast(drill()); save(); redraw(); }
// The formation of your own that is chosen. With a ready-made one a copy is made first; null when there is no room for one more.
function ownForm(fresh = false) {
  const F = formOf(drill(), formId()), key = drill().cast; if (!F) return null; if (F.from && !fresh) return F; const list = set.own[key] ?? [];
  if (list.length >= OWN_MAX) { app.say = `You have ${OWN_MAX} of your own here. Delete one to make room.`; redraw(); return null; }
  let n = 1; while (list.some(f => f.id === 'own' + n)) n++; const was = set.styles[styleKey()], made = { id: 'own' + n, name: 'Own ' + n, from: F.from ?? F.id, men: JSON.parse(JSON.stringify(F.from ? F.men : {})) };
  set.own[key] = [...list, made]; set.forms[set.drill] = made.id; if (was) set.styles[styleKey(made.id)] = { ...was }; setOwn(set.own); return made;
}
function pointAt(h) {
  M.identity().extractRotation(h.aim.matrixWorld); ray.ray.origin.setFromMatrixPosition(h.aim.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(M);
  return menu.at(ray.intersectObject(menu.mesh)[0]?.uv);
}
const handFor = side => hands.find(h => h.src?.handedness === side && h.src.gripSpace);
// A new pulse ends the one before it, so a weaker one is left out while a stronger one lasts: the pad must not cut off the stick.
function pulse(h, strength, ms) {
  const now = performance.now(); if (now < (h.busy ?? 0) && strength < h.force) return;
  h.busy = now + ms; h.force = strength; try { h.src?.gamepad?.hapticActuators?.[0]?.pulse(strength, ms)?.catch?.(() => {}); } catch {}
}
const inHands = (hand, f) => hands.forEach(h => { if (hand === 'both' || (hand === 'glove') === (h.src?.handedness === (set.gloveLeft ? 'left' : 'right'))) f(h); });
// The puck against a piece of gear, at `speed` metres a second.
function buzz(part, speed) { for (const b of feel(part, speed)) { const go = () => inHands(handOf(part), h => pulse(h, b.strength, b.ms)); if (b.at) setTimeout(go, b.at); else go(); } }

/* ---------- on-screen play: pointer moves the nearest hand ---------- */
const mouse = { x: 0, y: 1, on: false, held: false, touch: false }, ndc = new T.Vector2();
const plane = new T.Plane(new T.Vector3(0, 0, 1), 0.8), hitP = new T.Vector3();
function readPointer(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, hitP)) { mouse.x = T.MathUtils.clamp(hitP.x, -1.1, 1.1); mouse.y = T.MathUtils.clamp(hitP.y, 0.1, 1.9); mouse.on = true; }
  mouse.uv = game.mode === 'menu' ? ray.intersectObject(menu.mesh)[0]?.uv : null; return menu.at(mouse.uv);
}
renderer.domElement.addEventListener('pointermove', e => { if (renderer.xr.isPresenting) return; const id = readPointer(e); if (mouse.slides) setShots(menu.slide(mouse.uv)); pull(mouse, mouse.uv); menu.hover(mouse.slides ? 'shots' : id); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { mouse.slides = mouse.held = false; drop(mouse); });
renderer.domElement.addEventListener('pointerdown', e => { if (renderer.xr.isPresenting) return; wakeSound(); const id = readPointer(e); if (game.phase === 'replay' && ray.intersectObject(replay.skip).length) return skipReplay(); mouse.touch = e.pointerType !== 'mouse'; mouse.held = !mouse.touch; if (id === 'shots') { mouse.slides = true; setShots(menu.slide(mouse.uv)); } else take(mouse, id, mouse.uv); });
addEventListener('keydown', e => {
  if (game.mode === 'menu' && app.page === 'keys' && !e.metaKey && !e.ctrlKey) { const k = { Enter: 'done', Escape: 'cancel', Backspace: 'erase', ' ': 'space' }[e.key] ?? (/^[\wåäöÅÄÖ!.-]$/.test(e.key) ? e.key.toUpperCase() : ''); if (k) { e.preventDefault(); press('key:' + k); } return; }
  if (e.key === 'Enter' && game.phase === 'replay') { e.preventDefault(); return skipReplay(); }
  if (e.key === 'Escape' && game.mode === 'play') leave(); if (e.code === 'Space' && game.mode === 'play') { down.key = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code === 'Space') down.key = false; }); addEventListener('blur', () => { down.key = false; });

/* ---------- game ---------- */
const game = { mode: 'start', shots: 0, saves: 0, posts: 0, log: [], shot: null, t: 0, phase: '', result: null, standY: 1.6, yaw: 0, look: 0, lean: { x: 0, z: 0 }, before: null, fly: null, flown: 0, seen: 0, first: null, pos: new T.Vector3() };
const drill = () => L.DRILLS.find(d => d.id === set.drill), aimed = () => (set.drill === 'weak' ? { ...drill(), zones: weak().zones } : drill()); // the corners this drill shoots at now
let spots = null; const weak = () => (spots?.of === rounds ? spots : (spots = { of: rounds, ...S.weakSpots(rounds) }));
const weakNote = () => { const { top, goals } = weak(), names = top.map(z => L.ZONE_NAMES[z]); return names.length ? `Most shots ${names.join(' and ')}: where you let in goals` : goals < S.FEW ? `Shoots everywhere until you have let in ${S.FEW} goals in the other drills` : 'You let in goals everywhere alike: so are the shots'; };
const app = { seen: null, about: 'all', tab: 'progress', part: 'all', area: 0, say: '', held: null, sure: false, typing: null, dirty: true, page: 'main', version: '', update: '', info: null }; // update: the newer version's name, once there is one
// how each attacker of the chosen drill and formation plays: his own way, or like all the others
const formId = () => formOf(drill(), set.forms[set.drill])?.id, styleKey = (id = formId()) => set.drill + ':' + (id ?? ''), styleOf = i => set.styles[styleKey()]?.[i] ?? set.style;
const players = () => castOf(drill(), formId()).men.map((m, i) => ({ i, ...m.home, front: m.front, defend: m.defend, style: styleOf(i), walk: castOf(drill(), formId()).walk?.[i] }));
const redraw = () => menu.draw({ ...set, ...app, tally, notes: { weak: weakNote() }, trend: (d, l) => S.trend(rounds, d, levelKey(l)), places: allPlaces(), forms: formsOf(drill()), form: formId(), men: players().filter(m => !m.defend && !m.front), own: players().filter(m => m.defend || m.front), result: game.result, space: renderer.xr.isPresenting && !area.ok && area.known && tooSmall(area.size) ? area : null });
function setMode(m) {
  game.mode = m; dress(); menu.mesh.visible = m === 'menu'; gear.bodied = renderer.xr.isPresenting; gear.show(m === 'play'); score.mesh.visible = m === 'play'; replay.close(); if (m !== 'play') game.phase = '';
  rig.position.y = 0; down.ready = down.was = down.on = false; down.k = 0; hands.forEach(h => { h.line.visible = m === 'menu'; }); puck.show(false); $('stop').hidden = !(m === 'play' && !renderer.xr.isPresenting);
}
function toMenu(result = null) { setCast(drill()); score.hint(''); if (!result) team.forEach(m => { m.play = null; }); game.result = result; Object.assign(app, { page: 'main', say: '', held: null, sure: false }); setMode('menu'); redraw(); if (!result) score.draw('I Gooli!', 'Pick a drill to begin'); lookForUpdate(); }
// The keyboard page. done: what to do with the text.
function type(title, was, max, done) { app.typing = { title, text: was, max, done, from: app.page }; app.page = 'keys'; }
function key(k) {
  const T = app.typing; if (!T) return; if (k === 'done' || k === 'cancel') { app.page = T.from; app.typing = null; if (k === 'done') T.done(T.text.trim()); }
  else if (k === 'erase') T.text = T.text.slice(0, -1); else if (T.text.length < T.max) T.text += k === 'space' ? ' ' : k;
}
function leave() { if (game.shots >= game.total) return endRound(); keepRound(true); toMenu(); } // after the last shot the round is complete, also during its replay
function press(id) {
  if (!id || game.mode !== 'menu') return;
  if (id === 'space') { area.ok = true; return redraw(); }
  if (id === 'start') return startRound();
  if (id === 'update') return V.update();
  const sure = app.sure; app.sure = false; app.say = '';
  if (id.startsWith('page:')) { app.page = id.slice(5); app.dirty = true; }
  if (id.startsWith('seen:')) app.seen = id === 'seen:all' ? null : +id.slice(5);
  if (id.startsWith('stat:')) { app.about = id.slice(5); app.page = 'stat'; }
  if (id.startsWith('tab:')) app.tab = id.slice(4);
  if (id === 'own:new' && ownForm(true)) setCast(drill());
  if (id === 'own:name') type('Name of the formation', ownForm().name, 12, t => { if (t) { ownForm().name = t[0] + t.slice(1).toLowerCase(); setOwn(set.own); } });
  if (id === 'own:drop') { if (!sure) app.sure = true; else { const F = ownForm(), k = drill().cast; delete set.styles[styleKey()]; set.own[k] = set.own[k].filter(f => f !== F); set.forms[set.drill] = F.from; setOwn(set.own); setCast(drill()); } }
  if (id.startsWith('key:')) key(id.slice(4));
  const worn = partsOf(app.part).map(p => set.gear[p]);
  if (id.startsWith('set:')) outfit(set.gear, id.slice(4), app.part);
  if (id.startsWith('part:')) { app.part = id.slice(5); if (app.area >= AREAS[app.part].length) app.area = 0; app.dirty = true; }
  if (id.startsWith('area:')) app.area = +id.slice(5);
  if (id.startsWith('make:')) for (const o of worn) { o.name = o.name && !MAKES.some(m => m.name === o.name) ? o.name : makeOf(id.slice(5)).name; o.make = id.slice(5); } // its own name comes with it; one you typed stays
  if (id === 'name:none') for (const o of worn) o.name = ''; if (id === 'name:brand') for (const o of worn) o.name = makeOf(o.make).name;
  if (id === 'name:own') { const was = shared(set.gear, app.part, o => o.name) ?? ''; type('Name on your gear', MAKES.some(m => m.name === was) ? '' : was, NAME_MAX, t => { for (const o of worn) o.name = t; }); }
  if (id.startsWith('paint:')) { const c = id.slice(6); for (const o of worn) if (c !== 'auto') o.paint[app.area] = +c; else if (app.area >= FIXED) o.paint[app.area] = null; }
  if (/^(set|paint|make|name|key):/.test(id) && app.page === 'gear') { gear.wear(set.gear); app.dirty = true; }
  if (id.startsWith('drill:')) { set.drill = id.slice(6); setCast(drill()); }
  if (id === 'slower') set.speed = clampSpeed(set.speed - 10);
  if (id === 'faster') set.speed = clampSpeed(set.speed + 10);
  if (id.startsWith('level:')) { set.level = +id.slice(6); set.speed = LEVELS[set.level].kmh; } // each league shoots as hard as it does; + and - change that
  if (id.startsWith('form:')) { set.forms[set.drill] = id.slice(5); setCast(drill()); }
  if (id.startsWith('all:')) { set.style = id.slice(4); delete set.styles[styleKey()]; }
  if (id.startsWith('man:')) { const i = id.slice(4); set.styles[styleKey()] = { ...set.styles[styleKey()], [i]: nextStyle(styleOf(i)) }; }
  if (id.startsWith('sounds:')) set.sounds = id.slice(7);
  if (id.startsWith('hand:')) set.gloveLeft = id === 'hand:left';
  if (id.startsWith('replay:')) set.replay = id.slice(7);
  if (id === 'hold' || id === 'tap') set.tapDown = id === 'tap';
  if (id === 'menu') game.result = null;
  save(); redraw();
}
function startRound() {
  Object.assign(game, { total: set.shots, shots: 0, saves: 0, posts: 0, knocks: 0, knocker: '', knockAt: 0, miss: null, log: [], result: null, before: null, standY: Math.max(1, headPos().y) });
  tape.clear(); setCast(drill()); team.forEach(m => { m.play = null; }); mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting);
  score.hint(renderer.xr.isPresenting ? `Triggers: ${set.tapDown ? 'tap down / up' : 'go down'}, close catcher    A or X: menu` : ''); setMode('play'); score.draw('Get ready', `${drill().name}, ${set.shots} shots`); game.phase = 'wait'; game.t = -1.2; game.last = -1;
}
// A player or a group that is back in line gets the puck and starts after a random pause.
function nextShot() {
  const free = cast.groups.map((g, i) => i).filter(i => cast.groups[i].every(j => !team[j].play)), other = free.filter(i => i !== game.last), from = other.length ? other : free;
  if (!from.length) return;
  const i = game.last = from[Math.floor(Math.random() * from.length)], t = -0.2 - Math.random() * (cast.zone ? 0.7 : 1.6);
  const P = game.plan = planScene({ drill: aimed(), group: cast.groups[i], level: set.level, kmh: set.speed, gloveLeft: set.gloveLeft, form: formId(), iron: 0.07, styles: Object.fromEntries(cast.men.map((_, j) => [j, styleOf(j)])) });
  for (const j in P.men) Object.assign(team[j], { play: P.men[j], t });
  game.active = team[P.shooter]; game.shot = P.shot; game.miss = null; game.phase = 'rush'; puck.show(true); puck.puck.rotation.set(0, 0, 0);
}
let clock = 0;
function moveTeam(dt) {
  clock += dt;
  team.forEach((m, i) => {
    if (m.play && (m.t += dt) >= m.play.end) m.play = null;
    const { play, t } = game.phase === 'replay' ? game.replay.now.men[i] : m; // in a replay they do again what they did, while their own time goes on unseen
    m.pose = play ? samplePlay(play, t) : idlePose(m.man); movePlayer(m.body, m.pose, clock + i * 1.3);
    const push = Math.floor((m.pose.phase ?? 0) / Math.PI); if (push !== m.push && m.pose.stride > 0.25 && game.mode === 'play' && game.phase !== 'replay') sound('skate', m.pose, Math.min(1.4, 0.5 + m.pose.stride)); m.push = push; // one scrape for each push
  });
}
function finish(saved, part, point) {
  const s = game.shot, off = !saved && part, post = saved && part === 'post'; game.shots++; if (post) game.posts++; else if (saved) game.saves++; // as in real statistics, off the post is not a shot on goal
  game.log.push({ x: off ? point.x : s.target.x, y: off ? point.y : s.target.y, saved, post, part, zone: s.zone, type: s.type, place: saved ? null : L.goalPlace({ at: point, from: (s.next ?? s).from, off: off && part !== 'post', head: headPos(), gloveLeft: set.gloveLeft }) });
  score.draw(`${game.saves} / ${game.shots - game.posts}`, `${saved ? part === 'post' ? 'Off the post' : `Save: ${part}` : off ? `Goal off the ${part}` : `Goal: ${L.ZONE_NAMES[s.zone]}`}, ${s.type} ${Math.round(s.kmh)} km/h`, saved ? '#5fd38a' : '#ff8a91');
  if (!saved || part === 'glove') sound(!saved ? 'goal' : isNice(s.kmh, point, headPos(), set.speed) ? 'nice' : 'glove'); if (part === 'glove') buzz(part); else if (!saved && !off) inHands('both', h => pulse(h, 0.3, 250)); // any other touch was felt when it happened
  game.scored = saved ? null : clock; game.phase = 'after'; game.held = false; game.t0 = 0; game.again = saved && part !== 'glove' && !!drill().rebound && game.shots < game.total; game.part = part; game.done = !saved || part === 'glove'; game.pos.set(point.x, point.y, point.z);
}
// A save that leaves the puck in front: the nearest attacker shoots it again, and that counts as a shot of its own.
function looseShot() {
  game.again = false; if (!game.fly.path) return;
  const r = planRebound({ team, fly: game.fly, flown: game.flown, drill: drill(), level: set.level, kmh: set.speed, gloveLeft: set.gloveLeft });
  if (r) { Object.assign(team[r.i], { play: r.play, t: 0 }); game.loose = r; game.knocks = 0; game.phase = 'loose'; }
}
// The puck met the catcher and was not caught: say by how much. miss: { at, held, say, told }, from the touch on.
function catchTiming() {
  const m = game.miss; if (!m || m.told) return; const gone = clock - m.at; if (!m.say) { if (m.after == null && grab.held > 0) m.after = gone;
    if (m.after != null ? gone > L.LATE + 0.05 : game.phase === 'after' && gone > 0.6) m.say = L.tooLate(m.after ?? null); } // inside LATE it can still become a catch
  if (m.say && game.phase !== 'fly') { m.told = true; score.draw(`${game.saves} / ${game.shots - game.posts}`, m.say, '#ffd447'); }
}
// The puck moves on from `seen` to `t` and bounces off whatever it meets. Returns what the glove or the net caught.
// The catcher closed on a puck that was stopped already.
function hold(point) {
  const e = game.log.at(-1), s = game.shot; Object.assign(game, { part: 'glove', done: true, held: false, t0: 0, miss: null }); if (e?.saved && e.part === 'open glove') e.part = 'glove';
  score.draw(`${game.saves} / ${game.shots - game.posts}`, 'Caught', '#5fd38a'); sound(isNice(s.kmh, point, headPos(), set.speed) ? 'nice' : 'glove'); buzz('glove');
}
const KNOCKS = 8; // after so many touches the puck is stuck between two parts: it stops, or it would rattle there
function flyOn(dt, now, gloves) {
  let f = game.fly, end = null; const old = game.before;
  for (let i = 0; i < 4 && game.knocks < KNOCKS; i++) {
    const hit = L.firstTouch(f, game.seen, game.flown, old, gloves ? now : now.map(s => (s.name.endsWith('glove') ? NOTHING : s)));
    if (!hit) break;
    if (hit.part === 'glove') { end = hit; break; }
    game.first ??= hit.part; const again = hit.part === game.knocker && clock - game.knockAt < 0.15; game.knocker = hit.part; game.knockAt = clock; if (!again && hit.part.endsWith('glove')) game.miss = { at: clock, say: hit.part === 'closed glove' ? L.tooEarly(grab.held) : '' };
    if (!again) { sound(hitSound(hit.part), hit.point); if (hit.part !== 'post') buzz(hit.part, Math.hypot(...Object.values(L.puckSpeed(f, hit.t)))); }
    f = game.fly = L.freePath(hit.point, ++game.knocks < KNOCKS ? hit.v : { x: 0, y: 0, z: 0 }); game.flown -= hit.t; game.seen = 0;
  }
  game.seen = game.flown; return end;
}
const NOTHING = { name: 'nothing', c: { x: 0, y: -9, z: 0 }, r: 0.01 };
function endRound() {
  const on = game.shots - game.posts, pct = S.percent(game.saves, on) ?? 0; keepRound(false);
  score.hint(''); score.draw(`${pct}%`, `${game.saves} saves, ${on - game.saves} goals`);
  toMenu({ saves: game.saves, log: game.log, speed: set.speed, level: LEVELS[set.level].name, gloveLeft: set.gloveLeft });
}

/* ---------- where the goalie is ---------- */
const headV = new T.Vector3();
function headPos() { headV.setFromMatrixPosition(camera.matrixWorld); return { x: headV.x, y: headV.y, z: headV.z }; }
// On screen both face the shooter: catcher with the fingers up, blocker with the
// fingers down round the stick. Rows are where the model's x, y and z axes point.
const facing = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...x), new T.Vector3(...y), new T.Vector3(...z)));
const FACE = {
  glove: { 1: facing([0, 0, -1], [0, -1, 0], [-1, 0, 0]), '-1': facing([0, 0, 1], [0, -1, 0], [1, 0, 0]) },
  blocker: { 1: facing([0, 0, -1], [0, 1, 0], [1, 0, 0]), '-1': facing([0, 0, 1], [0, 1, 0], [-1, 0, 0]) },
};
const preview = buildPreview(menu.mesh, gear, FACE);
// a point given in the model's space (left-hand catcher, right-hand blocker) -> world
const inGear = (o, p) => { off.set(p.x * o.scale.x, p.y, p.z).applyQuaternion(o.quaternion).add(o.position); return { x: off.x, y: off.y, z: off.z }; };
const turnOf = o => { const { x, y, z, w } = o.quaternion; return { x, y, z, w }; };
const down = { key: false, ready: false, was: false, on: false, k: 0 }; // on: on the pads, k: how far on the way
function goDown(dt) {
  const stickHand = handFor(set.gloveLeft ? 'right' : 'left'), held = renderer.xr.isPresenting ? !!stickHand?.src.gamepad?.buttons?.[0]?.pressed : down.key;
  const soon = 1 - Math.exp(-dt * 12); down.k += ((L.goDownButton(down, held, set.tapDown) ? 1 : 0) - down.k) * soon;
  const to = down.on ? Math.max(0, camera.position.y - L.DOWN * game.standY) : 0; rig.position.y += (-to - rig.position.y) * soon; rig.updateMatrixWorld();
}
const grab = { k: 0, held: 0, shut: false }; // the catcher's trigger
function moveGear(dt) {
  goDown(dt); const own = handFor(set.gloveLeft ? 'left' : 'right');
  gear.squeeze(L.squeeze(grab, renderer.xr.isPresenting ? !!own?.src.gamepad?.buttons?.[0]?.pressed : mouse.held, dt).k);
  const gs = set.gloveLeft ? -1 : 1; gear.hands(set.gloveLeft);
  if (renderer.xr.isPresenting) {
    const a = handFor(set.gloveLeft ? 'left' : 'right'), b = handFor(set.gloveLeft ? 'right' : 'left');
    for (const [h, o] of [[a, gear.glove], [b, gear.blocker]]) {
      if (!h) continue;
      h.grip.getWorldPosition(o.position); h.grip.getWorldQuaternion(o.quaternion); o.position.y = Math.max(0.1, o.position.y); // not through the ice
    }
  } else {
    const k = 1 - Math.exp(-dt * 22), onGlove = mouse.x * gs > 0, low = mouse.on && mouse.y < 0.6;
    const go = (o, x, y) => { o.position.x += (x - o.position.x) * k; o.position.y += (y - o.position.y) * k; o.position.z = -0.8; o.quaternion.copy(FACE[o === gear.glove ? 'glove' : 'blocker'][o.scale.x]); };
    go(gear.glove, onGlove && mouse.on ? mouse.x : gs * 0.5, onGlove && mouse.on ? mouse.y : 1.1);
    go(gear.blocker, !onGlove && mouse.on ? mouse.x : -gs * 0.5, !onGlove && mouse.on ? mouse.y : 1.1);
    camera.position.y += ((low ? 1.1 : 1.6) - camera.position.y) * (1 - Math.exp(-dt * 12));
  }
}
const off = new T.Vector3();
// just inside the cuff, and a spot further up the arm: the forearm runs from the one to the other
const WRIST = { x: 0, y: 0.12, z: 0 }, ABOVE = { x: 0, y: 1.12, z: 0 };
function shapes(dt) {
  const head = headPos(), out = [];
  const catcher = !renderer.xr.isPresenting && mouse.touch ? 'glove' : L.catcherName(grab), late = catcher === 'glove' && game.knocker === 'open glove' && clock - game.knockAt < L.LATE ? L.REACH : 0; // a finger on a screen has no button to close it
  out.push({ name: catcher, c: inGear(gear.glove, POCKET), r: (POCKET.r - L.PUCK_R / 2) * (1 - 0.25 * grab.k) + late }, { name: catcher, c: inGear(gear.glove, CUFF), h: CUFF.h, q: turnOf(gear.glove) });
  out.push({ name: 'blocker', c: inGear(gear.blocker, BOARD), h: BOARD.h, q: turnOf(gear.blocker) });
  // on a flat screen the hands float too far away for arms
  const inVR = renderer.xr.isPresenting, wrists = wristsNow();
  // chest, hips and pads turn and lean with the hands; the headset's own direction counts a little
  const eyes = camera.getWorldDirection(headV); if (Math.hypot(eyes.x, eyes.z) > 0.4) game.look = Math.atan2(eyes.x, -eyes.z); // straight down says nothing
  const want = inVR ? posture(head, wrists, game.look) : { yaw: 0, sure: 1, x: 0, z: 0 }, soon = 1 - Math.exp(-dt * 9);
  game.yaw += (nearest(want.yaw, game.yaw) - game.yaw) * soon * want.sure; game.lean.x += (want.x - game.lean.x) * soon; game.lean.z += (want.z - game.lean.z) * soon;
  return out.concat(follow(head, down.k, game.yaw, game.lean, wrists), L.POSTS);
}
// Stick, pads and body go where the hands and the head are. Returns their shapes.
function follow(head, close, yaw, lean, wrists = wristsNow()) {
  const st = L.stickPose(gear.blocker.position, turnOf(gear.blocker), gear.blocker.scale.x), inVR = renderer.xr.isPresenting; gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q);
  const b = goalieBody(head, game.standY, close > 0.99 ? 1 : close, inVR ? wrists : null, yaw, lean);
  b.shapes.filter(s => s.name.endsWith('pad')).forEach((s, i) => { gear.pads[i].position.copy(s.c); gear.pads[i].quaternion.copy(s.q); }); if (inVR) gear.body(b);
  return st.shapes.concat(b.shapes);
}
// the wrists: just inside the cuffs
function wristsNow() { const worn = [gear.glove, gear.blocker].map(o => { const w = inGear(o, WRIST); return { ...w, arm: L.add(inGear(o, ABOVE), w, -1) }; }); return set.gloveLeft ? worn : worn.reverse(); }

/* ---------- a goal once more ---------- */
const HQ = new T.Quaternion(), wasAt = [new T.Vector3(), new T.Quaternion(), new T.Vector3(), new T.Quaternion()];
function record() {
  const { glove: a, blocker: b } = gear, h = headPos(), p = puck.puck.position; camera.getWorldQuaternion(HQ);
  tape.add(clock, { n: [...a.position, ...a.quaternion, ...b.position, ...b.quaternion, h.x, h.y, h.z, ...HQ, p.x, p.y, p.z, grab.k, game.yaw, game.lean.x, game.lean.z, down.k], men: team.map(m => ({ play: m.play, t: m.t })) });
}
let noReplay = false; const replays = () => set.replay !== 'off' && !noReplay; // noReplay: it went wrong once, so not again until the page is opened anew
const point = (n, i) => ({ x: n[i], y: n[i + 1], z: n[i + 2] });
function startReplay() {
  const c = clip(game.released, game.scored, tape.from), path = []; for (let t = c.shot; t <= game.scored; t += Math.max(1 / 80, (game.scored - c.shot) / 88)) path.push(point(tape.at(t).n, AT.puck));
  replay.open(set.replay, game.shot.from, path, renderer.xr.isPresenting ? 'B or Y: skip' : 'Skip'); game.replay = { c, s: 0, now: tape.at(c.from), due: 0 }; game.phase = 'replay'; puck.show(true);
}
function runReplay(dt) {
  const r = game.replay; if ((r.s += dt) >= r.c.long) return nextUp(); const t = r.c.time(r.s); r.now = tape.at(t); r.due -= dt; puck.set(point(r.now.n, AT.puck)); replay.along((t - r.c.shot) / (game.scored - r.c.shot));
}
// Your gear where it was, the picture for the screen, and your gear back in your hands (on a flat screen it would cover the picture: there it is gone until the next shot). Thirty pictures a second are enough.
function drawReplay() {
  const r = game.replay, { n } = r.now, { glove: a, blocker: b } = gear; r.due = 1 / 31; [a.position, a.quaternion, b.position, b.quaternion].forEach((v, i) => wasAt[i].copy(v));
  try {
    gear.show(true); a.position.fromArray(n, AT.glove); a.quaternion.fromArray(n, AT.gloveQ); b.position.fromArray(n, AT.blocker); b.quaternion.fromArray(n, AT.blockerQ); gear.squeeze(n[AT.close]);
    follow(point(n, AT.head), n[AT.down], n[AT.yaw], { x: n[AT.leanX], z: n[AT.leanZ] }); replay.mask.position.fromArray(n, AT.head); replay.mask.quaternion.fromArray(n, AT.headQ); replay.draw(renderer);
  } finally { if (!renderer.xr.isPresenting) gear.show(false); [a.position, a.quaternion, b.position, b.quaternion].forEach((v, i) => v.copy(wasAt[i])); gear.squeeze(grab.k); follow(headPos(), down.k, game.yaw, game.lean); }
}
const skipReplay = () => { if (game.mode === 'play' && game.phase === 'replay') nextUp(); };
// The shot is over, and so is its replay: the next one, or the results.
function nextUp() { replay.close(); gear.show(true); puck.show(false); if (game.shots >= game.total) endRound(); else { game.phase = 'wait'; game.t = -0.3 - Math.random() * 0.7; } }

function step(dt) {
  moveGear(dt); const now = shapes(dt); game.t += dt; const s = game.shot;
  if (game.phase === 'wait' && game.t > 0) nextShot();
  else if (game.phase === 'rush') {
    const m = game.active;
    if (m.t >= m.play.tR) { game.phase = 'fly'; game.fly = s; game.flown = m.t - m.play.tR; game.released = clock - game.flown; game.seen = 0; game.first = null; game.knocks = 0; sound(s.type === 'slap' ? 'slap' : 'wrist', s.from); }
    const flying = game.plan.passes.findIndex(p => m.t > p.t0 && m.t < p.t1); if (flying !== game.pass) { const p = game.plan.passes[Math.max(flying, game.pass ?? -1)]; if (p && game.phase === 'rush') sound('pass', flying < 0 ? p.to : p.from); game.pass = flying; } // off one blade, onto the next
    if (m.pose) puck.set(game.phase === 'fly' ? L.puckAt(s, game.flown) : game.plan.puck(m.t));
  } else if (game.phase === 'fly') {
    game.flown += dt; const tip = game.fly.next; if (tip && game.flown >= game.fly.time) { game.flown -= game.fly.time; game.fly = tip; game.seen = 0; sound('stick', tip.from); } // off the blade of the player in front
    const caught = flyOn(dt, now, true), f = game.fly, p = L.puckAt(f, game.flown);
    if (caught) finish(true, 'glove', caught.point);
    else if (!f.path) { if (game.flown >= f.time) finish(false, '', L.puckAt(f, f.time + 0.02)); }
    else if (f.goal && game.flown >= f.goal.t) finish(false, game.first, L.puckAt(f, f.goal.t));
    else if (game.flown > 0.9 || (game.seen0 !== f && L.outcome(f, now) === 'clear')) finish(true, game.first, p); // it cannot go in any more
    if (game.again) looseShot(); game.seen0 = game.fly; if (game.phase === 'fly') { puck.set(p); puck.puck.rotation.y += dt * 25; }
  } else if (game.phase === 'loose') { // the puck lies in front and an attacker is on his way
    const r = game.loose, was = game.fly; game.flown += dt; const caught = flyOn(dt, now, true), p = L.puckAt(game.fly, game.flown);
    if (caught) { game.phase = 'after'; hold(caught.point); }
    else if (game.fly !== was) { game.phase = 'after'; game.t0 = 0; game.done = false; } // the goalie got a pad or stick on it
    else if (team[r.i].t >= r.T) { game.phase = 'fly'; game.shot = game.fly = r.shot; game.flown = team[r.i].t - r.T; game.released = clock - game.flown; game.miss = null; game.seen = 0; game.first = null; game.knocks = 0; sound('wrist', r.shot.from); }
    puck.set(game.phase === 'fly' ? r.shot.from : p);
  } else if (game.phase === 'after') {
    game.t0 += dt; if (game.part === 'glove' && grab.k > 0.9) game.held = true;
    if (game.part === 'glove' && game.held && grab.k < 0.4) { game.part = 'dropped'; game.done = false; game.fly = L.freePath({ ...game.pos }, { x: 0, y: 0, z: 0 }); game.flown = game.seen = 0; game.knocks = 0; } // let go of the catcher and the puck falls out
    if (game.part === 'glove') game.pos.copy(inGear(gear.glove, { x: POCKET.x - 0.03, y: POCKET.y, z: POCKET.z }));
    else if (!game.done) { game.flown += dt; const caught = flyOn(dt, now, game.part !== 'dropped'); if (caught) hold(caught.point); const g = game.fly.goal; if (g && game.flown >= g.t) game.done = true; game.pos.copy(L.puckAt(game.fly, g ? Math.min(g.t - 0.01, game.flown) : game.flown)); }
    puck.set(game.pos);
    if (game.scored != null && replays()) { if (game.t0 > 0.8) startReplay(); } else if (game.t0 > 1.2) nextUp();
  } else if (game.phase === 'replay') runReplay(dt);
  catchTiming(); if (replays() && /^(rush|fly|loose|after)$/.test(game.phase)) record();
  game.before = now;
}

/* ---------- the headset's play area ---------- */
const area = { space: null, known: false, size: null, ok: false, t: 0 }; // ok: the player chose to play anyway
const edge = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffd447, side: T.DoubleSide })); edge.frustumCulled = false; edge.visible = false; scene.add(edge);
const trace = JSON.parse(localStorage.getItem('goalie-trace') || '[]'); // when the headset took the picture away, and where the head was
function note(what) {
  const h = headPos(); trace.push([new Date().toISOString().slice(0, 19), what, game.mode, ...[h.x, h.y, h.z].map(v => +v.toFixed(2)), area.size ? `${area.size.w.toFixed(1)}x${area.size.l.toFixed(1)}` : 'size unknown'].join(' '));
  trace.splice(0, trace.length - 40); try { localStorage.setItem('goalie-trace', JSON.stringify(trace)); } catch {}
}
async function openArea(s) {
  Object.assign(area, { space: null, known: false, size: null, ok: false, t: 0 });
  try { area.space = await s.requestReferenceSpace('bounded-floor'); } catch { area.known = true; note('no play area'); if (game.mode === 'menu') redraw(); }
  s.addEventListener('visibilitychange', () => {
    note(s.visibilityState); if (s.visibilityState === 'visible') return;
    if (game.mode === 'play' && ['rush', 'fly', 'loose'].includes(game.phase)) { team.forEach(m => { m.play = null; }); puck.show(false); game.phase = 'wait'; game.t = -2; } // that shot does not count
    game.before = null;
  });
}
function readArea(dt, xrFrame) { // the player can draw a new area at any time
  if (!area.space || !xrFrame || (area.t -= dt) > 0) return; area.t = 1.5;
  const pose = xrFrame.getPose(area.space, renderer.xr.getReferenceSpace()); if (!pose) return;
  M.fromArray(pose.transform.matrix); const p = Array.from(area.space.boundsGeometry ?? []).map(b => new T.Vector3(b.x, 0, b.z).applyMatrix4(M)), size = areaSize(p);
  const same = area.known && JSON.stringify(size) === JSON.stringify(area.size); area.known = true; area.size = size;
  edge.visible = !!size; if (size) edge.geometry.setAttribute('position', new T.Float32BufferAttribute(outline(p), 3));
  if (!same) { note('play area'); if (game.mode === 'menu') redraw(); }
}

/* ---------- loop ---------- */
let last = 0;
function frame(ms, xrFrame) {
  const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
  const xr = renderer.xr.getSession(), paused = xr ? xr.visibilityState !== 'visible' : document.hidden;
  if (xr) {
    try { readArea(dt, xrFrame); } catch (e) { area.space = null; console.warn('play area:', e.message); } // never at the cost of the picture
    let over = null;
    for (const h of hands) {
      const down = !!h.src?.gamepad?.buttons?.[4]?.pressed; // A or X: leave the round
      if (down && !h.wasDown && game.mode === 'play') leave(); h.wasDown = down;
      const pass = !!h.src?.gamepad?.buttons?.[5]?.pressed; if (pass && !h.wasPass) skipReplay(); h.wasPass = pass; // B or Y
      if (game.mode !== 'menu') { h.slides = false; h.drag = null; }
      if (game.mode === 'menu' && h.src) { if (h.slides) { setShots(menu.slide(uvAt(h)), h); over = 'shots'; } else { if (h.drag) pull(h, uvAt(h)); over = pointAt(h) || over; } }
    }
    if (game.mode === 'menu') menu.hover(over);
  }
  if (!paused) { moveTeam(dt); if (game.mode === 'play') step(dt); }
  preview.plane.visible = game.mode === 'menu' && app.page === 'gear' && !menu.covered;
  if (preview.plane.visible && app.dirty) { app.dirty = false; try { preview.draw(renderer, set.gloveLeft, app.part); } catch (e) { console.warn('gear picture:', e.message); } } // never at the cost of the picture
  if (game.mode === 'play' && game.phase === 'replay' && game.replay.due <= 0) { try { drawReplay(); } catch (e) { console.warn('replay:', e.message); noReplay = true; nextUp(); } }
  renderer.render(scene, camera);
}
function resize() {
  if (renderer.xr.isPresenting) return;
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight;
  const need = 2 * Math.atan(0.42 / camera.aspect) * 180 / Math.PI; camera.fov = Math.min(100, Math.max(68, need)); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- start page ---------- */
setMode('start'); score.draw('I Gooli!', 'Pick a drill to begin');
V.running().then(v => { app.info = v; app.version = $('version').textContent = v.label; if (game.mode === 'menu') redraw(); }, () => { $('version').textContent = 'Version unknown'; });
$('version').onclick = () => { if (app.update) V.update(); };
async function lookForUpdate() { // never during a round
  if (!app.info || game.mode === 'play') return; const next = await V.newer(app.info), name = next && V.offer(app.info, next); if (!next || name === app.update) return;
  app.update = name; $('version').textContent = `${app.version}. ${name} is ready: press here to get it`; if (game.mode === 'menu') { redraw(); sound('news'); inHands('both', h => pulse(h, 0.6, 200)); }
}
setInterval(lookForUpdate, 15000);
$('screen').onclick = () => { wakeSound(); $('start').hidden = true; toMenu(); };
$('stop').onclick = () => leave();
async function enterVR() {
  wakeSound();
  const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['bounded-floor'] });
  s.addEventListener('end', () => { if (game.mode === 'play') keepRound(game.shots < game.total); area.space = null; edge.visible = false; setMode('start'); $('start').hidden = false; camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); setTimeout(resize); });
  await renderer.xr.setSession(s); $('start').hidden = true; openArea(s); toMenu();
}
$('vr').onclick = () => enterVR().catch(e => { $('msg').textContent = 'VR did not start: ' + e.message; });
(async () => {
  let ok = false; try { ok = !!(await navigator.xr?.isSessionSupported('immersive-vr')); } catch {}
  $('vr').hidden = !ok;
  $('msg').textContent = ok ? 'Clear the space around you and put on the wrist straps.' : 'To play in VR, open this page in the browser on your Quest. On screen, move the mouse or your finger; go low to drop into the butterfly.';
  // The app icon opens "?app": pressing the icon counts as the press a browser wants before VR. Elsewhere it is refused, and the button is there.
  if (ok && new URLSearchParams(location.search).has('app')) enterVR().catch(e => { console.warn('no VR by itself:', e.message); $('msg').textContent = 'Press Enter VR to begin.'; });
})();
renderer.setAnimationLoop(frame);
window.goalie = { area, trace, app, lookForUpdate, gear, puckObj: puck, bodies, get team() { return team; }, setCast, moveTeam, game, set, mouse, press, replay, tape, weak, skipReplay, hands, take, pull, drop, get rounds() { return rounds; }, tally, step, menu, camera, renderer, scene, L, frame }; // handy in the browser console
