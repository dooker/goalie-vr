// Everything a game has on the ice and around it that the drills do not: the officials, the benches with the players on them, and the
// goalie at the other end. match.js says where they are; here they get their bodies.
import * as T from 'three';
import { buildGear } from './gear.js';
import { buildHead } from './head.js';
import { stickPose, add } from './logic.js';
import { goalieBody } from './body.js';
import { cleanGear, MAKES } from './paint.js';
import { REFS, movePlayer } from './player.js';
import { CARRY, build } from './play.js';
import { BENCH, MID } from './match.js';
import { sameKit, numberOf } from './clubs.js';
import { MASKS } from './masks.js';
import { walls } from './arena.js';

const lerp = (a, b, k) => a + (b - a) * k;
// How an official holds himself. arm: 0..1 the right one goes up; drop: 0..1 he holds the puck out over the dot.
export function officialPose(r) {
  const o = build(1, r, { yaw: r.yaw, lean: r.lean, pitch: r.pitch, stride: r.stride, phase: r.phase }, { ...CARRY, cr: 0.15 + 0.5 * r.drop }), swing = Math.sin(r.phase * Math.PI * 2) * 0.16 * r.stride;
  o.tall = 1 - 0.55 * r.drop - 0.35 * r.stride; o.look = r.look ?? o.look; const low = 0.86 - 0.12 * r.stride;
  o.arms = { L: { x: 0.33, y: low, z: 0.12 + swing }, R: { x: lerp(lerp(-0.33, -0.3, r.arm), -0.04, r.drop), y: lerp(lerp(low, 2.12, r.arm), 0.95, r.drop), z: lerp(lerp(0.12 - swing, 0.02, r.arm), 0.62, r.drop) } }; return o;
}

export function buildShow(scene, bodies, FACE) {
  const group = new T.Group(), officials = bodies.slice(REFS); group.visible = false; scene.add(group);
  let sat = null, there = null, wore = null; // made when the first game starts: the drills do not need them
  function bench() {
    const place = (geo, spots) => { const m = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ vertexColors: true }), spots.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3(); spots.forEach(([x, y, z, turn], i) => m.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromAxisAngle(up, turn), one))); m.frustumCulled = false; group.add(m); all.push(m); return m; }, all = [];
    const pose = (p, lean, cr) => { const o = build(1, { x: 0, z: 0 }, { yaw: 0, lean, pitch: 0, stride: 0, phase: 0 }, { ...CARRY, cr }); o.look = { x: -1.5 * lean, y: 1.2, z: 8 }; o.tall = p; o.arms = { L: { x: 0.24, y: 1.12, z: 0.34 }, R: { x: -0.24, y: 1.12, z: 0.34 } }; return o; };
    const model = (i, o, paint) => { const b = bodies[i]; movePlayer(b, { ...o, x: 0, z: 0 }, 0); return b.statue(paint); };
    const rows = (z0, part) => Array.from({ length: 5 }, (_, i) => i * 2 + part).map(i => [BENCH.x + 0.62 + (i % 3) * 0.05, 0.02 + (i * 7 % 5) * 0.03, z0 + (i - 4.5) * 0.86, -Math.PI / 2 + ((i * 5) % 7 - 3) * 0.12]);
    const list = [[0, 0, BENCH.them], [6, 1, BENCH.us]].flatMap(([i, team, z]) => [0, 1].map(part => ({ team, m: place(model(i + part, pose(0.35 + 0.3 * part, part ? 0.12 : -0.1, 0.3 + 0.4 * part)), rows(z, part)) })));
    place(model(0, pose(1, 0, 0), 0x27333f), [[BENCH.x + 1.3, 0.3, BENCH.them + 1.4, -Math.PI / 2], [BENCH.x + 1.3, 0.3, BENCH.us - 1.1, -Math.PI / 2], [BENCH.x + 1.32, 0.3, BENCH.us + 2.3, -Math.PI / 2 + 0.3]]); return Object.assign(list, { all });
  }
  // He stands in a group that is turned round, so for him everything is as for the player in front of his own net.
  function goalie() { const g = new T.Group(); g.position.z = 2 * MID; g.rotation.y = Math.PI; group.add(g); const gear = buildGear(g), head = buildHead(g); gear.hands(true); gear.glove.quaternion.copy(FACE.glove[1]); gear.blocker.quaternion.copy(FACE.blocker[1]); gear.bodied = true; return { g, gear, head }; }
  const inGear = (o, y) => { const v = new T.Vector3(0, y, 0).applyQuaternion(o.quaternion).add(o.position); return { x: v.x, y: v.y, z: v.z }; }, Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3();
  let hop = [0, 0];
  return {
    group, officials,
    // mine: the player's gear. The other goalie wears other brands: pieces of the same brand share their shapes, and so their colours.
    // clubs: [the others, yours]. The players on the benches are statues with their colours in them: a new kit needs new ones.
    // all: everybody is on the ice, and the benches are empty but for the coaches (the warm-up).
    open(mine, clubs, all = false) {
      if (!wore || clubs.some((c, i) => !sameKit(c, wore[i]))) { if (sat) for (const o of sat.all) { group.remove(o); o.geometry.dispose(); o.material.dispose(); o.dispose(); } sat = bench(); wore = clubs; walls.paint(clubs); } there ??= goalie(); const wear = cleanGear(null); for (const part in wear) { wear[part].make = MAKES.map(m => m.id).filter(id => id !== mine[part].make).at(-1); wear[part].name = clubs[0].name; }
      dress(wear, clubs[0].paint); there.gear.wear(wear); there.head.wear(wear, MASKS[numberOf(clubs[0].name) % (MASKS.length - 2)].id); group.visible = true; there.gear.show(true); there.head.show(true); for (const o of sat) o.m.visible = !all;
    },
    close() { group.visible = false; officials.forEach(o => o.show(false)); },
    // cheer: which team jumps up on its bench (0, 1 or null)
    benches(dt, cheer, clock) { if (sat) for (const { team, m } of sat) { hop[team] += ((cheer === team ? 1 : 0) - hop[team]) * Math.min(1, dt * 6); m.position.y = hop[team] * (0.22 + 0.12 * Math.abs(Math.sin(clock * 9 + m.id))); } },
    refs(list, puck, clock, on) { list.forEach((r, i) => { const b = officials[i]; b.show(on); if (!on) return; r.look = { x: puck.x, y: 0.8, z: puck.z }; b.near(Math.hypot(r.x, r.z)); movePlayer(b, officialPose(r), clock + i * 1.7); }); },
    // F: match.js, M.far, or the same from a tape
    far(F, off = false) {
      if (!there) return; const { gear, head } = there; gear.show(!off); head.show(!off); if (off) return; gear.glove.position.copy(F.glove); gear.blocker.position.copy(F.blocker); const st = stickPose(gear.blocker.position, gear.blocker.quaternion, 1); gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q); gear.squeeze(F.down > 0.5 ? 1 : 0);
      const eyes = { x: F.x, y: F.y, z: F.z - 0.2 }, wrists = [gear.glove, gear.blocker].map(o => { const w = inGear(o, 0.12); return { ...w, arm: add(inGear(o, 1.12), w, -1) }; }), b = goalieBody(eyes, 1.62, F.down > 0.97 ? 1 : F.down, wrists, Math.atan2(-F.x * 0.6, 3), { x: 0, z: 0.1 });
      b.shapes.filter(s => s.name.endsWith('pad')).forEach((s, i) => { gear.pads[i].position.copy(s.c); gear.pads[i].quaternion.copy(s.q); }); gear.body(b); head.put(V.copy(eyes), Q.setFromEuler(E.set(-0.18, 0, 0)), b.neck, b.q);
    },
  };
}
// The colours of the other team (places in PAINTS).
function dress(wear, paint) { for (const p in wear) wear[p].paint = wear[p].paint.map((_, i) => (i < 3 ? paint[i] : null)); }
