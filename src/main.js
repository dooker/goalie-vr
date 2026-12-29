import * as T from 'three';
import * as L from './logic.js';
import { LEVELS, samplePlay, idlePose } from './play.js';
import { castOf, makeScene, planRebound } from './team.js';
import { buildWorld, buildPuck } from './world.js';
import { buildGear, POCKET, CUFF, BOARD } from './gear.js';
import { SQUAD, loadPlayers, movePlayer } from './player.js';
import { buildMenu, buildScoreboard, clampSpeed } from './board.js';
import * as V from './version.js';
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
  const C = castOf(drill); if (C === cast) return; cast = C; bodies.forEach(b => b.show(false)); let them = 0, own = SQUAD;
  team = C.men.map(man => { const body = bodies[man.defend ? own++ : them++]; return { man, body, play: null, t: 0 }; }); dress();
}
const dress = () => team.forEach(m => m.body.show(game.mode === 'play' || !m.man.front)); // the one in front would stand in the menu
const puck = buildPuck(scene), gear = buildGear(scene), menu = buildMenu(scene), score = buildScoreboard(scene);

/* ---------- settings ---------- */
const KEY = 'goalie-trainer-v1'; // the app's first name; a new key would lose everyone's results
const set = { drill: 'warmup', shots: L.SHOTS.usual, speed: 60, level: 1, gloveLeft: true, tapDown: false, best: {} };
try { Object.assign(set, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
if (!L.DRILLS.some(d => d.id === set.drill)) set.drill = 'warmup';
set.shots = L.clampShots(set.shots); set.speed = clampSpeed(Number(set.speed) || 60); if (!LEVELS[set.level]) set.level = 1; set.best = set.best || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };

/* ---------- sound (made in code, no files) ---------- */
let ac = null;
function wakeSound() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
function sound(kind) {
  if (!ac || ac.state !== 'running') return;
  const now = ac.currentTime, out = ac.createGain(); out.connect(ac.destination);
  const [len, vol] = { shot: [0.12, 0.5], save: [0.18, 0.6], goal: [0.9, 0.16], news: [0.7, 0.3] }[kind];
  out.gain.setValueAtTime(vol, now); out.gain.exponentialRampToValueAtTime(0.001, now + len);
  if (kind === 'goal') { for (const f of [233, 294]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(out); o.start(now); o.stop(now + len); } return; }
  if (kind === 'news') { [660, 880].forEach((f, i) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(out); o.start(now + i * 0.16); o.stop(now + (i ? len : 0.16)); }); return; }
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = b; f.type = kind === 'shot' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'shot' ? 1800 : 320;
  n.connect(f).connect(out); n.start();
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
  aim.addEventListener('selectstart', () => { wakeSound(); if (game.mode !== 'menu') return; const id = pointAt(h); if (id === 'shots') { h.slides = true; setShots(menu.slide(uvAt(h)), h); } else press(id); });
  aim.addEventListener('selectend', () => { h.slides = false; });
  return h;
});
const uvAt = h => { pointAt(h); return ray.intersectObject(menu.mesh)[0]?.uv; };
function setShots(n, h) { // from the slider
  if (n == null || n === set.shots) return; set.shots = n; save(); redraw(); try { h?.src?.gamepad?.hapticActuators?.[0]?.pulse(0.25, 12); } catch {}
}
function pointAt(h) {
  M.identity().extractRotation(h.aim.matrixWorld); ray.ray.origin.setFromMatrixPosition(h.aim.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(M);
  return menu.at(ray.intersectObject(menu.mesh)[0]?.uv);
}
const handFor = side => hands.find(h => h.src?.handedness === side && h.src.gripSpace);
function buzz(part, strength, ms) {
  for (const h of hands) {
    const isGlove = h.src?.handedness === (set.gloveLeft ? 'left' : 'right');
    if (part === 'glove' ? !isGlove : part === 'blocker' || part === 'stick' ? isGlove : false) continue;
    try { h.src?.gamepad?.hapticActuators?.[0]?.pulse(strength, ms); } catch {}
  }
}

/* ---------- on-screen play: pointer moves the nearest hand ---------- */
const mouse = { x: 0, y: 1, on: false }, ndc = new T.Vector2();
const plane = new T.Plane(new T.Vector3(0, 0, 1), 0.8), hitP = new T.Vector3();
function readPointer(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, hitP)) { mouse.x = T.MathUtils.clamp(hitP.x, -1.1, 1.1); mouse.y = T.MathUtils.clamp(hitP.y, 0.1, 1.9); mouse.on = true; }
  mouse.uv = game.mode === 'menu' ? ray.intersectObject(menu.mesh)[0]?.uv : null; return menu.at(mouse.uv);
}
renderer.domElement.addEventListener('pointermove', e => { if (renderer.xr.isPresenting) return; const id = readPointer(e); if (mouse.slides) setShots(menu.slide(mouse.uv)); menu.hover(mouse.slides ? 'shots' : id); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { mouse.slides = false; });
renderer.domElement.addEventListener('pointerdown', e => { if (renderer.xr.isPresenting) return; wakeSound(); const id = readPointer(e); if (id === 'shots') { mouse.slides = true; setShots(menu.slide(mouse.uv)); } else press(id); });
addEventListener('keydown', e => { if (e.key === 'Escape' && game.mode === 'play') toMenu(); if (e.code === 'Space' && game.mode === 'play') { down.key = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code === 'Space') down.key = false; }); addEventListener('blur', () => { down.key = false; });

/* ---------- game ---------- */
const game = { mode: 'start', shots: 0, saves: 0, log: [], shot: null, t: 0, phase: '', result: null, standY: 1.6, before: null, fly: null, flown: 0, seen: 0, first: null, pos: new T.Vector3() };
const drill = () => L.DRILLS.find(d => d.id === set.drill);
const app = { version: '', update: '', info: null }; // update: the newer version's name, once there is one
const redraw = () => menu.draw({ ...set, result: game.result, version: app.version, update: app.update, space: renderer.xr.isPresenting && !area.ok && area.known && tooSmall(area.size) ? area : null });
function setMode(m) {
  game.mode = m; dress(); menu.mesh.visible = m === 'menu'; gear.show(m === 'play'); score.mesh.visible = m === 'play';
  rig.position.y = 0; down.ready = down.was = down.on = false; down.k = 0; hands.forEach(h => { h.line.visible = m === 'menu'; }); puck.show(false); $('stop').hidden = !(m === 'play' && !renderer.xr.isPresenting);
}
function toMenu(result = null) { setCast(drill()); score.hint(''); if (!result) team.forEach(m => { m.play = null; }); game.result = result; setMode('menu'); redraw(); if (!result) score.draw('I Gooli!', 'Pick a drill to begin'); lookForUpdate(); }
function press(id) {
  if (!id || game.mode !== 'menu') return;
  if (id === 'space') { area.ok = true; return redraw(); }
  if (id === 'start') return startRound();
  if (id === 'update') return V.update();
  if (id.startsWith('drill:')) { set.drill = id.slice(6); setCast(drill()); }
  if (id === 'slower') set.speed = clampSpeed(set.speed - 10);
  if (id === 'faster') set.speed = clampSpeed(set.speed + 10);
  if (id.startsWith('level:')) set.level = +id.slice(6);
  if (id === 'hand') set.gloveLeft = !set.gloveLeft;
  if (id === 'hold' || id === 'tap') set.tapDown = id === 'tap';
  if (id === 'menu') game.result = null;
  save(); redraw();
}
function startRound() {
  Object.assign(game, { total: set.shots, shots: 0, saves: 0, log: [], result: null, before: null, standY: Math.max(1, headPos().y) });
  setCast(drill()); team.forEach(m => { m.play = null; }); mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting);
  score.hint(renderer.xr.isPresenting ? `${set.tapDown ? 'Tap trigger: down, up' : 'Hold trigger: down'}    A or X: menu` : ''); setMode('play'); score.draw('Get ready', `${drill().name}, ${set.shots} shots`); game.phase = 'wait'; game.t = -1.2; game.last = -1;
}
// A player or a group that is back in line gets the puck and starts after a random pause.
function nextShot() {
  const free = cast.groups.map((g, i) => i).filter(i => cast.groups[i].every(j => !team[j].play)), other = free.filter(i => i !== game.last), from = other.length ? other : free;
  if (!from.length) return;
  const i = game.last = from[Math.floor(Math.random() * from.length)], t = -0.2 - Math.random() * (cast.zone ? 0.7 : 1.6);
  const S = game.plan = makeScene({ drill: drill(), group: cast.groups[i], level: set.level, kmh: set.speed, gloveLeft: set.gloveLeft });
  for (const j in S.men) Object.assign(team[j], { play: S.men[j], t });
  game.active = team[S.shooter]; game.shot = S.shot; game.phase = 'rush'; puck.show(true); puck.puck.rotation.set(0, 0, 0);
}
let clock = 0;
function moveTeam(dt) {
  clock += dt;
  team.forEach((m, i) => {
    if (m.play && (m.t += dt) >= m.play.end) m.play = null;
    m.pose = m.play ? samplePlay(m.play, m.t) : idlePose(m.man); movePlayer(m.body, m.pose, clock + i * 1.3);
  });
}
function finish(saved, part, point) {
  const s = game.shot, off = !saved && part; game.shots++; if (saved) game.saves++;
  game.log.push({ x: off ? point.x : s.target.x, y: off ? point.y : s.target.y, saved, part, zone: s.zone, type: s.type });
  score.draw(`${game.saves} / ${game.shots}`, `${saved ? `Save: ${part}` : off ? `Goal off the ${part}` : `Goal: ${L.ZONE_NAMES[s.zone]}`}, ${s.type} ${Math.round(s.kmh)} km/h`, saved ? '#5fd38a' : '#ff8a91');
  if (!saved || part === 'glove') sound(saved ? 'save' : 'goal'); if (!off) buzz(part, saved ? 1 : 0.3, saved ? 90 : 250);
  game.phase = 'after'; game.t0 = 0; game.again = saved && part !== 'glove' && !!drill().rebound && game.shots < game.total; game.part = part; game.done = !saved || part === 'glove'; game.pos.set(point.x, point.y, point.z);
}
// A save that leaves the puck in front: the nearest attacker shoots it again, and that counts as a shot of its own.
function looseShot() {
  game.again = false; if (!game.fly.path) return;
  const r = planRebound({ team, fly: game.fly, flown: game.flown, drill: drill(), level: set.level, kmh: set.speed, gloveLeft: set.gloveLeft });
  if (r) { Object.assign(team[r.i], { play: r.play, t: 0 }); game.loose = r; game.phase = 'loose'; }
}
// The puck moves on from `seen` to `t` and bounces off whatever it meets. Returns what the glove or the net caught.
function flyOn(dt, now, gloves) {
  let f = game.fly, end = null; const old = game.before;
  for (let i = 0; i < 4; i++) {
    const hit = L.firstTouch(f, game.seen, game.flown, old, gloves ? now : now.map(s => (s.name === 'glove' ? NOTHING : s)));
    if (!hit) break;
    if (hit.part === 'glove') { end = hit; break; }
    game.first ??= hit.part; sound('save'); buzz(hit.part, 1, 90);
    f = game.fly = L.freePath(hit.point, hit.v); game.flown -= hit.t; game.seen = 0;
  }
  game.seen = game.flown; return end;
}
const NOTHING = { name: 'nothing', c: { x: 0, y: -9, z: 0 }, r: 0.01 };
function endRound() {
  const pct = Math.round(100 * game.saves / game.shots);
  const key = L.bestKey(set); set.best[key] = Math.max(set.best[key] ?? 0, pct); save();
  score.hint(''); score.draw(`${pct}%`, `${game.saves} saves, ${game.shots - game.saves} goals`);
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
// a point given in the model's space (left-hand catcher, right-hand blocker) -> world
const inGear = (o, p) => { off.set(p.x * o.scale.x, p.y, p.z).applyQuaternion(o.quaternion).add(o.position); return { x: off.x, y: off.y, z: off.z }; };
const turnOf = o => { const { x, y, z, w } = o.quaternion; return { x, y, z, w }; };
const down = { key: false, ready: false, was: false, on: false, k: 0 }; // on: on the pads, k: how far on the way
function goDown(dt) {
  const stickHand = handFor(set.gloveLeft ? 'right' : 'left'), held = renderer.xr.isPresenting ? !!stickHand?.src.gamepad?.buttons?.[0]?.pressed : down.key;
  const soon = 1 - Math.exp(-dt * 12); down.k += ((L.goDownButton(down, held, set.tapDown) ? 1 : 0) - down.k) * soon;
  const to = down.on ? Math.max(0, camera.position.y - L.DOWN * game.standY) : 0; rig.position.y += (-to - rig.position.y) * soon; rig.updateMatrixWorld();
}
function moveGear(dt) {
  goDown(dt);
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
function shapes() {
  const head = headPos(), out = [];
  out.push({ name: 'glove', c: inGear(gear.glove, POCKET), r: POCKET.r - L.PUCK_R / 2 }, { name: 'glove', c: inGear(gear.glove, CUFF), h: CUFF.h, q: turnOf(gear.glove) });
  out.push({ name: 'blocker', c: inGear(gear.blocker, BOARD), h: BOARD.h, q: turnOf(gear.blocker) });
  const st = L.stickPose(gear.blocker.position, turnOf(gear.blocker), gear.blocker.scale.x); out.push(...st.shapes);
  gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q);
  const body = L.bodyShapes(head, game.standY, down.k > 0.99 ? 1 : down.k);
  gear.pads.forEach((m, i) => { const s = body[2 + i]; m.position.copy(s.c); m.quaternion.copy(s.q); });
  return out.concat(body);
}

function step(dt) {
  moveGear(dt); const now = shapes(); game.t += dt; const s = game.shot;
  if (game.phase === 'wait' && game.t > 0) nextShot();
  else if (game.phase === 'rush') {
    const m = game.active;
    if (m.t >= m.play.tR) { game.phase = 'fly'; game.fly = s; game.flown = m.t - m.play.tR; game.seen = 0; game.first = null; sound('shot'); }
    if (m.pose) puck.set(game.phase === 'fly' ? L.puckAt(s, game.flown) : game.plan.puck(m.t));
  } else if (game.phase === 'fly') {
    game.flown += dt; const tip = game.fly.next; if (tip && game.flown >= game.fly.time) { game.flown -= game.fly.time; game.fly = tip; game.seen = 0; sound('save'); } // off the blade of the player in front
    const caught = flyOn(dt, now, true), f = game.fly, p = L.puckAt(f, game.flown);
    if (caught) finish(true, 'glove', caught.point);
    else if (!f.path) { if (game.flown >= f.time) finish(false, '', L.puckAt(f, f.time + 0.02)); }
    else if (f.goal && game.flown >= f.goal.t) finish(false, game.first, L.puckAt(f, f.goal.t));
    else if (game.flown > 0.9 || (game.seen0 !== f && L.outcome(f, now) === 'clear')) finish(true, game.first, p); // it cannot go in any more
    if (game.again) looseShot(); game.seen0 = game.fly; if (game.phase === 'fly') { puck.set(p); puck.puck.rotation.y += dt * 25; }
  } else if (game.phase === 'loose') { // the puck lies in front and an attacker is on his way
    const r = game.loose, was = game.fly; game.flown += dt; const caught = flyOn(dt, now, true), p = L.puckAt(game.fly, game.flown);
    if (caught) { game.phase = 'after'; game.t0 = 0; game.part = 'glove'; game.done = true; sound('save'); buzz('glove', 1, 90); }
    else if (game.fly !== was) { game.phase = 'after'; game.t0 = 0; game.done = false; } // the goalie got a pad or stick on it
    else if (team[r.i].t >= r.T) { game.phase = 'fly'; game.shot = game.fly = r.shot; game.flown = team[r.i].t - r.T; game.seen = 0; game.first = null; sound('shot'); }
    puck.set(game.phase === 'fly' ? r.shot.from : p);
  } else if (game.phase === 'after') {
    game.t0 += dt;
    if (game.part === 'glove') game.pos.copy(inGear(gear.glove, { x: POCKET.x - 0.03, y: POCKET.y, z: POCKET.z }));
    else if (!game.done) { game.flown += dt; flyOn(dt, now, false); const g = game.fly.goal; if (g && game.flown >= g.t) game.done = true; game.pos.copy(L.puckAt(game.fly, g ? Math.min(g.t - 0.01, game.flown) : game.flown)); }
    puck.set(game.pos);
    if (game.t0 > 1.2) { puck.show(false); if (game.shots >= game.total) endRound(); else { game.phase = 'wait'; game.t = -0.3 - Math.random() * 0.7; } }
  }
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
      if (down && !h.wasDown && game.mode === 'play') toMenu(); h.wasDown = down;
      if (game.mode !== 'menu') h.slides = false;
      if (game.mode === 'menu' && h.src) { if (h.slides) { setShots(menu.slide(uvAt(h)), h); over = 'shots'; } else over = pointAt(h) || over; }
    }
    if (game.mode === 'menu') menu.hover(over);
  }
  if (!paused) { moveTeam(dt); if (game.mode === 'play') step(dt); }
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
  app.update = name; $('version').textContent = `${app.version}. ${name} is ready: press here to get it`; if (game.mode === 'menu') { redraw(); sound('news'); buzz('all', 0.6, 200); }
}
setInterval(lookForUpdate, 15000);
$('screen').onclick = () => { wakeSound(); $('start').hidden = true; toMenu(); };
$('stop').onclick = () => toMenu();
async function enterVR() {
  wakeSound();
  const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['bounded-floor'] });
  s.addEventListener('end', () => { area.space = null; edge.visible = false; setMode('start'); $('start').hidden = false; camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); setTimeout(resize); });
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
window.goalie = { area, trace, app, lookForUpdate, gear, puckObj: puck, bodies, get team() { return team; }, setCast, moveTeam, game, set, mouse, press, step, menu, camera, renderer, scene, L, frame }; // handy in the browser console
