import * as T from 'three';
import * as L from './logic.js';
import { buildWorld, buildShooters, poseShooter, buildPuck, buildGear } from './world.js';
import { buildMenu, buildScoreboard, clampSpeed } from './board.js';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(1);
document.body.prepend(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(70, 1, 0.05, 90);
camera.position.set(0, 1.6, 0);
buildWorld(scene);
const shooters = buildShooters(scene), puck = buildPuck(scene), gear = buildGear(scene), menu = buildMenu(scene), score = buildScoreboard(scene);

/* ---------- settings ---------- */
const KEY = 'goalie-trainer-v1';
const set = { drill: 'warmup', speed: 50, gloveLeft: true, best: {} };
try { Object.assign(set, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
if (!L.DRILLS.some(d => d.id === set.drill)) set.drill = 'warmup';
set.speed = clampSpeed(Number(set.speed) || 50); set.best = set.best || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };

/* ---------- sound (made in code, no files) ---------- */
let ac = null;
function wakeSound() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
function sound(kind) {
  if (!ac || ac.state !== 'running') return;
  const now = ac.currentTime, out = ac.createGain(); out.connect(ac.destination);
  const [len, vol] = { shot: [0.12, 0.5], save: [0.18, 0.6], goal: [0.9, 0.16] }[kind];
  out.gain.setValueAtTime(vol, now); out.gain.exponentialRampToValueAtTime(0.001, now + len);
  if (kind === 'goal') { for (const f of [233, 294]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(out); o.start(now); o.stop(now + len); } return; }
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(); n.buffer = b; f.type = kind === 'shot' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'shot' ? 1800 : 320;
  n.connect(f).connect(out); n.start();
}

/* ---------- controllers ---------- */
const ray = new T.Raycaster(), M = new T.Matrix4();
const hands = [0, 1].map(i => {
  const aim = renderer.xr.getController(i), grip = renderer.xr.getControllerGrip(i), h = { aim, grip, src: null, wasDown: false };
  h.line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(0, 0, -2.5)]), new T.LineBasicMaterial({ color: 0xffd447 }));
  aim.add(h.line); scene.add(aim, grip);
  aim.addEventListener('connected', e => { h.src = e.data; }); aim.addEventListener('disconnected', () => { h.src = null; });
  aim.addEventListener('selectstart', () => { wakeSound(); if (game.mode === 'menu') press(pointAt(h)); });
  return h;
});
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
  return game.mode === 'menu' ? menu.at(ray.intersectObject(menu.mesh)[0]?.uv) : null;
}
renderer.domElement.addEventListener('pointermove', e => { if (!renderer.xr.isPresenting) menu.hover(readPointer(e)); });
renderer.domElement.addEventListener('pointerdown', e => { if (renderer.xr.isPresenting) return; wakeSound(); press(readPointer(e)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && game.mode === 'play') toMenu(); });

/* ---------- game ---------- */
const game = { mode: 'start', shots: 0, saves: 0, log: [], shot: null, t: 0, phase: '', result: null, standY: 1.6, before: null };
const drill = () => L.DRILLS.find(d => d.id === set.drill);
const redraw = () => menu.draw({ ...set, result: game.result });
function setMode(m) {
  game.mode = m; menu.mesh.visible = m === 'menu'; gear.show(m === 'play'); score.mesh.visible = m !== 'start';
  hands.forEach(h => { h.line.visible = m === 'menu'; }); puck.show(false); $('stop').hidden = !(m === 'play' && !renderer.xr.isPresenting);
}
function toMenu(result = null) { game.result = result; shooters.forEach(s => poseShooter(s, 0)); setMode('menu'); redraw(); if (!result) score.draw('Goalie trainer', 'Pick a drill to begin'); }
function press(id) {
  if (!id || game.mode !== 'menu') return;
  if (id === 'start') return startRound();
  if (id.startsWith('drill:')) set.drill = id.slice(6);
  if (id === 'slower') set.speed = clampSpeed(set.speed - 10);
  if (id === 'faster') set.speed = clampSpeed(set.speed + 10);
  if (id === 'hand') set.gloveLeft = !set.gloveLeft;
  if (id === 'menu') game.result = null;
  save(); redraw();
}
function startRound() {
  Object.assign(game, { shots: 0, saves: 0, log: [], result: null, before: null, standY: Math.max(1, headPos().y) });
  mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting);
  setMode('play'); score.draw('Get ready', drill().name); game.phase = 'wait'; game.t = -2;
}
function nextShot() {
  game.shot = L.makeShot(drill(), set.speed, set.gloveLeft); game.phase = 'windup'; game.t = 0; game.windup = 0.7 + Math.random() * 0.8;
  puck.show(true); puck.puck.rotation.set(0, 0, 0); puck.set(game.shot.from);
}
function finish(saved, part, point) {
  const s = game.shot; game.shots++; if (saved) game.saves++;
  game.log.push({ x: s.target.x, y: s.target.y, saved, part, zone: s.zone });
  score.draw(`${game.saves} / ${game.shots}`, saved ? `Save: ${part}` : `Goal: ${L.ZONE_NAMES[s.zone]}`, saved ? '#5fd38a' : '#ff8a91');
  sound(saved ? 'save' : 'goal'); buzz(part, saved ? 1 : 0.3, saved ? 90 : 250);
  game.phase = 'after'; game.t = 0; game.part = part; game.pos = new T.Vector3(point.x, point.y, point.z);
  game.vel = saved ? new T.Vector3(s.v.x * 0.2 + (Math.random() - 0.5) * 3, 1, -s.v.z * 0.25) : new T.Vector3(0, 0, 0);
}
function endRound() {
  const pct = Math.round(100 * game.saves / game.shots);
  set.best[set.drill] = Math.max(set.best[set.drill] ?? 0, pct); save();
  score.draw(`${pct}%`, `${game.saves} saves, ${game.shots - game.saves} goals`);
  toMenu({ saves: game.saves, log: game.log, speed: set.speed, gloveLeft: set.gloveLeft });
}

/* ---------- where the goalie is ---------- */
const headV = new T.Vector3();
function headPos() { headV.setFromMatrixPosition(camera.matrixWorld); return { x: headV.x, y: headV.y, z: headV.z }; }
const faceShooter = { left: new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)) };
function moveGear(dt) {
  const gs = set.gloveLeft ? -1 : 1;
  if (renderer.xr.isPresenting) {
    const a = handFor(set.gloveLeft ? 'left' : 'right'), b = handFor(set.gloveLeft ? 'right' : 'left');
    for (const [h, o, flip] of [[a, gear.glove, !set.gloveLeft], [b, gear.blocker, !set.gloveLeft]]) {
      if (!h) continue;
      h.grip.getWorldPosition(o.position); h.grip.getWorldQuaternion(o.quaternion); if (flip) o.rotateZ(Math.PI);
    }
  } else {
    const k = 1 - Math.exp(-dt * 22), onGlove = mouse.x * gs > 0, down = mouse.on && mouse.y < 0.6;
    const go = (o, x, y) => { o.position.x += (x - o.position.x) * k; o.position.y += (y - o.position.y) * k; o.position.z = -0.8; o.quaternion.copy(faceShooter.left); };
    go(gear.glove, onGlove && mouse.on ? mouse.x : gs * 0.45, onGlove && mouse.on ? mouse.y : 0.85);
    go(gear.blocker, !onGlove && mouse.on ? mouse.x : -gs * 0.45, !onGlove && mouse.on ? mouse.y : 0.85);
    camera.position.y += ((down ? 1.1 : 1.6) - camera.position.y) * (1 - Math.exp(-dt * 12));
  }
}
const off = new T.Vector3(), up = new T.Vector3(0, 1, 0);
function shapes() {
  const head = headPos(), out = [], palm = (o, d) => { off.set(d, 0, 0).applyQuaternion(o.quaternion).add(o.position); return { x: off.x, y: off.y, z: off.z }; };
  out.push({ name: 'glove', c: palm(gear.glove, 0.05), r: 0.15 });
  out.push({ name: 'blocker', c: palm(gear.blocker, 0.06), h: { x: 0.05, y: 0.19, z: 0.12 }, q: { x: gear.blocker.quaternion.x, y: gear.blocker.quaternion.y, z: gear.blocker.quaternion.z, w: gear.blocker.quaternion.w } });
  const hand = gear.blocker.position, b = L.stickBlade(head, hand); out.push({ name: 'stick', c: b, h: { x: 0.19, y: 0.05, z: 0.03 } });
  gear.blade.position.set(b.x, b.y, b.z); off.set(b.x, b.y, b.z).sub(hand); const len = off.length() || 1;
  gear.shaft.scale.y = len; gear.shaft.position.copy(hand).addScaledVector(off, 0.5); gear.shaft.quaternion.setFromUnitVectors(up, off.normalize());
  const body = L.bodyShapes(head, game.standY);
  gear.pads.forEach((m, i) => { const s = body[2 + i]; m.position.set(s.c.x, s.c.y, s.c.z); m.scale.set(s.h.x * 2, s.h.y * 2, s.h.z * 2); });
  return out.concat(body);
}

function step(dt) {
  moveGear(dt); const now = shapes(); game.t += dt; const s = game.shot;
  if (game.phase === 'wait' && game.t > 0) nextShot();
  else if (game.phase === 'windup') {
    poseShooter(shooters[s.shooter], game.t / game.windup);
    if (game.t >= game.windup) { game.phase = 'fly'; game.t = 0; sound('shot'); }
  } else if (game.phase === 'fly') {
    poseShooter(shooters[s.shooter], 1 + game.t);
    const hit = L.firstTouch(s, Math.max(0, game.t - dt), game.t, game.before, now);
    if (hit) finish(true, hit.part, hit.point);
    else if (game.t >= s.time) finish(false, '', L.puckAt(s, s.time + 0.02));
    else { puck.set(L.puckAt(s, game.t)); puck.puck.rotation.y += dt * 25; }
  } else if (game.phase === 'after') {
    if (game.part === 'glove') { off.set(0.05, 0, 0).applyQuaternion(gear.glove.quaternion).add(gear.glove.position); game.pos.copy(off); }
    else { game.vel.y -= L.G * dt; game.pos.addScaledVector(game.vel, dt); if (game.pos.y < L.PUCK_R) { game.pos.y = L.PUCK_R; game.vel.y *= -0.3; } }
    puck.set(game.pos); poseShooter(shooters[s.shooter], Math.max(0, 1.4 + s.time - game.t) > 1 ? 1.4 : 0);
    if (game.t > 1.2) { puck.show(false); if (game.shots >= L.SHOTS) endRound(); else { game.phase = 'wait'; game.t = -0.3 - Math.random() * 0.7; } }
  }
  game.before = now;
}

/* ---------- loop ---------- */
let last = 0;
function frame(ms) {
  const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms;
  const xr = renderer.xr.getSession(), paused = xr ? xr.visibilityState !== 'visible' : document.hidden;
  if (xr) {
    let over = null;
    for (const h of hands) {
      const down = !!h.src?.gamepad?.buttons?.[4]?.pressed; // A or X: leave the round
      if (down && !h.wasDown && game.mode === 'play') toMenu(); h.wasDown = down;
      if (game.mode === 'menu' && h.src) over = pointAt(h) || over;
    }
    if (game.mode === 'menu') menu.hover(over);
  }
  if (game.mode === 'play' && !paused) step(dt);
  renderer.render(scene, camera);
}
function resize() {
  if (renderer.xr.isPresenting) return;
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight;
  const need = 2 * Math.atan(0.42 / camera.aspect) * 180 / Math.PI; camera.fov = Math.min(100, Math.max(68, need)); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- start page ---------- */
setMode('start'); shooters.forEach(s => poseShooter(s, 0)); score.draw('Goalie trainer', 'Pick a drill to begin');
$('screen').onclick = () => { wakeSound(); $('start').hidden = true; toMenu(); };
$('stop').onclick = () => toMenu();
$('vr').onclick = async () => {
  wakeSound();
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
    s.addEventListener('end', () => { setMode('start'); $('start').hidden = false; camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); setTimeout(resize); });
    await renderer.xr.setSession(s); $('start').hidden = true; toMenu();
  } catch (e) { $('msg').textContent = 'VR did not start: ' + e.message; }
};
(async () => {
  let ok = false; try { ok = !!(await navigator.xr?.isSessionSupported('immersive-vr')); } catch {}
  $('vr').hidden = !ok;
  $('msg').textContent = ok ? 'Clear the space around you and put on the wrist straps.' : 'To play in VR, open this page in the browser on your Quest. On screen, move the mouse or your finger; go low to drop into the butterfly.';
})();
renderer.setAnimationLoop(frame);
window.goalie = { game, set, mouse, press, step, menu, camera, renderer, scene, L, frame }; // handy in the browser console
