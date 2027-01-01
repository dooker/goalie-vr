// Everything a game has on the ice and around it that the drills do not: the officials, the benches with the players on them (bench.js), and the
// goalie at the other end. match.js says where they are; here they get their bodies.
import * as T from 'three';
import { buildGear } from './gear.js';
import { buildHead } from './head.js';
import { stickPose, add } from './logic.js';
import { goalieBody } from './body.js';
import { cleanGear, MAKES } from './paint.js';
import { REFS, movePlayer } from './player.js';
import { buildBench } from './bench.js';
import { makeBenches } from './sitters.js';
import { CARRY, build } from './play.js';
import { MID } from './match.js';
import { sameKit, numberOf } from './clubs.js';
import { MASKS } from './masks.js';
import { walls, frontNow } from './arena.js';
import { oldGear } from './oldtime.js';

const lerp = (a, b, k) => a + (b - a) * k;
// How an official holds himself. arm: 0..1 the right one goes up; drop: 0..1 he holds the puck out over the dot.
export function officialPose(r) {
  const o = build(1, r, { yaw: r.yaw, lean: r.lean, pitch: r.pitch, stride: r.stride, phase: r.phase }, { ...CARRY, cr: 0.15 + 0.5 * r.drop }), swing = Math.sin(r.phase * Math.PI * 2) * 0.16 * r.stride;
  o.tall = 1 - 0.55 * r.drop - 0.35 * r.stride; o.look = r.look ?? o.look; const low = 0.86 - 0.12 * r.stride;
  o.arms = { L: { x: 0.33, y: low, z: 0.12 + swing }, R: { x: lerp(lerp(-0.33, -0.3, r.arm), -0.04, r.drop), y: lerp(lerp(low, 2.12, r.arm), 0.95, r.drop), z: lerp(lerp(0.12 - swing, 0.02, r.arm), 0.62, r.drop) } }; return o;
}

export function buildShow(scene, bodies, FACE, renderer) {
  const group = new T.Group(), officials = bodies.slice(REFS); group.visible = false; scene.add(group);
  let fists = null, empty = false, sat = null, life = null, there = null, wore = null, aged = false; // made when the first game starts: the drills do not need them
  // He stands in a group that is turned round, so for him everything is as for the player in front of his own net.
  function goalie() { const g = new T.Group(); g.position.z = 2 * MID; g.rotation.y = Math.PI; group.add(g); const gear = buildGear(g), head = buildHead(g); gear.hands(true); gear.glove.quaternion.copy(FACE.glove[1]); gear.blocker.quaternion.copy(FACE.blocker[1]); gear.bodied = true; return { g, gear, head }; }
  const inGear = (o, y) => { const v = new T.Vector3(0, y, 0).applyQuaternion(o.quaternion).add(o.position); return { x: v.x, y: v.y, z: v.z }; }, Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  return {
    group, officials,
    // mine: the player's gear. The other goalie wears other brands: pieces of the same brand share their shapes, and so their colours.
    // clubs: [the others, yours].
    // all: everybody is on the ice, and the benches are empty but for the coaches (the warm-up).
    open(mine, clubs, all = false) {
      if (!wore || aged !== !!bodies.aged || clubs.some((c, i) => !sameKit(c, wore[i]))) { aged = !!bodies.aged; sat ??= buildBench(group, bodies, renderer); sat.dress(clubs); wore = clubs; walls.paint(clubs); } there ??= goalie(); const wear = cleanGear(null); for (const part in wear) { wear[part].make = MAKES.map(m => m.id).filter(id => id !== mine[part].make).at(-1); wear[part].name = clubs[0].name; }
      dress(wear, clubs[0].paint); there.gear.wear(aged ? oldGear(wear) : wear); there.head.wear(wear, MASKS[numberOf(clubs[0].name) % 8].id, aged); group.visible = true; there.gear.show(true); there.head.show(true); life = makeBenches({ front: frontNow() }); empty = all; this.benches(0, [], { phase: '', period: 0, puck: { x: 0, z: MID } });
    },
    close() { group.visible = false; officials.forEach(o => o.show(false)); },
    // events: from match.js; S: see sitters.js. Never at the cost of the picture.
    benches(dt, events, S) { if (!sat || !life) return; try { life.step(dt, events, { ...S, bare: empty }); sat.put(life.men); } catch (e) { console.warn('benches:', e.message); life = null; } },
    get life() { return life; },
    refs(list, puck, clock, on) { list.forEach((r, i) => { const b = officials[i]; b.show(on); if (!on) return; r.look = { x: puck.x, y: 0.8, z: puck.z }; b.near(Math.hypot(r.x, r.z)); movePlayer(b, officialPose(r), clock + i * 1.7); }); },
    // F: match.js, M.far, or the same from a tape
    far(F, off = false) {
      if (!there) return; const { gear, head } = there; gear.show(!off); head.show(!off); if (off) { fists?.forEach(m => { m.visible = false; }); return; } gear.glove.position.copy(F.glove); gear.blocker.position.copy(F.blocker); const st = stickPose(gear.blocker.position, gear.blocker.quaternion, 1); gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q); gear.squeeze(F.down > 0.5 ? 1 : 0);
      const bare = !!F.bare, rock = F.rock ?? 0; if (bare && !fists) fists = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.052, 14, 10).scale(0.85, 1.05, 1.1), new T.MeshLambertMaterial({ color: 0xe3b191 })); m.frustumCulled = false; there.g.add(m); return m; });
      gear.glove.visible = gear.blocker.visible = gear.stick.visible = !bare; fists?.forEach(m => { m.visible = bare; }); if (bare) [gear.glove, gear.blocker].forEach((o, i) => { V.set(F.x + (i ? 0.36 : -0.36) - o.position.x, F.y - 0.5 - o.position.y, F.z + 0.02 - o.position.z).normalize(); o.quaternion.setFromUnitVectors(UP, V); fists[i].position.copy(o.position); fists[i].quaternion.copy(o.quaternion); }); else { gear.glove.quaternion.copy(FACE.glove[1]); gear.blocker.quaternion.copy(FACE.blocker[1]); }
      const eyes = { x: F.x, y: F.y, z: F.z - 0.2 + 0.07 * rock }, wrists = [gear.glove, gear.blocker].map(o => { const w = inGear(o, 0.12); return { ...w, arm: add(inGear(o, 1.12), w, -1) }; }), b = goalieBody(eyes, 1.62, F.down > 0.97 ? 1 : F.down, wrists, Math.atan2(-F.x * 0.6, 3), { x: 0, z: 0.1 });
      b.shapes.filter(s => s.name.endsWith('pad')).forEach((s, i) => { gear.pads[i].position.copy(s.c); gear.pads[i].quaternion.copy(s.q); }); gear.body(b); head.put(V.copy(eyes), Q.setFromEuler(E.set(-0.18 * (bare ? 0 : 1) + 0.4 * rock, 0, 0)), b.neck, b.q);
    },
  };
}
// The colours of the other team (places in PAINTS).
function dress(wear, paint) { for (const p in wear) wear[p].paint = wear[p].paint.map((_, i) => (i < 3 ? paint[i] : null)); }
