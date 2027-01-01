import * as T from 'three';
import { horn, siren } from './horn.js';
import { flourish, isNice } from './flourish.js';
import { ICE, hitSound } from './ice.js';
import { feel, handOf } from './feel.js';
import * as L from './logic.js';
import { LEVELS, STYLES, SPEEDS, clampSpeed, rateOf, nextStyle, samplePlay, idlePose, build, CARRY } from './play.js';
import { castOf, formsOf, formOf, planScene, planRebound, setOwn, cleanOwn, placeFor, OWN_MAX } from './team.js';
import * as S from './stats.js';
import { dress as outfit, cleanGear, partsOf, shared, makeOf, AREAS, MAKES, FIXED, NAME_MAX, PAINTS, hex as hueOf } from './paint.js';
import { MASKS, maskOf, painted, setArt } from './masks.js';
import { BIG, MASK, cleanArt, closer, compact, makeArt } from './brushes.js';
import { buildEasel } from './easel.js';
import { threeStars, reelOf, STAR, GOALS as REEL } from './stars.js';
import { heatOf, RIVAL } from './rivals.js';
import { readYou, aimAt, planWent } from './scout.js';
import * as SN from './snipers.js';
import { taskFor, taskText, judge, cleanCoach, howToGet, owns, PRIZES } from './tasks.js';
import * as CR from './career.js';
import { EARN, earned, hePlayed, hisWords, played, pullNow, sits, talkedOf } from './duel.js';
import { NATIONS, nextCup, reportCup } from './cup.js';
import { prizeText } from './gamepages.js';
import { buildPreview } from './preview.js';
import { buildReplay, hidden, VIEWS } from './replay.js';
import { buildTape, buildDeck, clip, piece, SHOW, SLOTS as AT } from './tape.js';
import { KEEPS, MOST, worth, best, isBig, titleOf, pack, unpack, readKeeps } from './keeps.js';
import { NOTES, NOTE_MAX, noteOf, addNote, cleanNotes } from './notes.js';
import { buildWorld, buildPuck, puckLook, PUCK_LOOKS } from './world.js';
import { walls, crowdMoves, calmCrowd, topNow, turnBoards } from './arena.js';
import { reflect } from './mirror.js';
import { hallKey, hallOf, outsideOf } from './halls.js';
import { isOld, oldGear, songOf, ROUGH, YEAR as THEN } from './oldtime.js';
import { weather, isOut } from './outdoors.js';
import { makeFans } from './fans.js';
import { PICTURES, cleanAuto, learn, makeWatch, pictureOf } from './picture.js';
import { buildGear, POCKET, CUFF, BOARD } from './gear.js';
import { SQUAD, REFS, loadPlayers, movePlayer } from './player.js';
import { buildMenu, buildScoreboard } from './board.js';
import * as V from './version.js';
import { murmur, wind, cheer, whistle, boo, ooh, applause, clap, drum, sung, VOWELS } from './crowd.js';
import { makeMatch, mmss, onPuck, LENGTHS, MID, PULL, PLAY, REVIEW, ROSTER, BENCH, SLASH } from './match.js';
import { buildShow } from './show.js';
import { buildSpray } from './spray.js';
import { makeWarmup, ALL } from './warmup.js';
import { buildFlock } from './flock.js';
import { buildIntro } from './intro.js';
import { CALLED, THEIRS, LINE, END } from './opening.js';
import { voice, song, INSTRUMENTS, LEVEL } from './anthem.js';
import { cleanClubs, away, easyKits, bright, numbersOf, sameKit, selfOf, KITS, CLUB_MAX } from './clubs.js';
import * as Y from './season.js';
import { placeOf } from './leaders.js';
import { goalieBody, posture, nearest } from './body.js';
import { areaSize, tooSmall, outline } from './area.js';
import { cleanVolume, gainOf } from './volume.js';
import { sessionFor, sumUp, dayOf } from './session.js';
import { reportOf } from './report.js';
import { weeksOf, streakOf, recordsOf } from './progress.js';
import { READS, RISE, READ, makeRead, makeClimb, mouth, onGlass, roundOfRead, cleanReads, roundOfClimb, cleanClimbs, levelText } from './reader.js';
import { REACT, LIGHTS, makeReact, placesFor, cleanReact, roundOf as reactRound } from './react.js';
import { buildLights, buildGlass } from './lights.js';
import { RITUALS, KINDS, NAME, afterGame, cleanRituals, makeRituals, remind } from './rituals.js';
import { buildBottle } from './bottle.js';
import * as PR from './press.js';
import * as HF from './fame.js';
import { buildCeremony } from './ceremony.js';
import { buildConfetti } from './confetti.js';
import { buildChalice } from './chalice.js';
import { SIZE as CUP, gloryOf, makeLift } from './lift.js';
import * as WK from './week.js';
import { TEASES, makeMascot, mascotOf } from './antics.js';
import { buildMascot } from './mascot.js';
import { PAUSED, SLOTS as HALVES, keyOf, cleanPaused, begun } from './resume.js';
import { makeCaller } from './caller.js';
import { ANNOUNCERS, announcerOf } from './announcers.js';
import { buildAnnouncer } from './announcer.js';
import { cleanPrep, prepFor } from './prep.js';
import * as BK from './backup.js';
import * as VA from './vault.js';
import * as SH from './shelf.js';
import { TOFIX, addFix, cleanFix, dice, fixText, makeFix, newSeed, placeName, plain, sceneOf as shotOf } from './tofix.js';
import { buildRoom, STAND } from './room.js';
import { trophiesOf } from './trophies.js';
import { onWall } from './funpages.js';
import { ARCADE, cleanArcade, keepResult, makeSkill, makeStorm } from './arcade.js';
import { MINUTES as TWENTY, isOver, judgeMoment, keepMoment, momentOf, stateOf, wordsFor } from './moments.js';
import { DAILY, LEVEL as DAYS, cleanDaily, dayIn, makeDaily, putDay, TEN } from './daily.js';
import * as LS from './lesson.js';
import { standing } from './sitters.js';
import { makeMates } from './mates.js';
import * as MO from './money.js';
import * as JG from './juggle.js'; import * as OL from './outlet.js';
import { ROUTES, cleanRoutes, makeRoutes, roundOfRoutes, scaleFor } from './routes.js';
import { buildMarks } from './marks.js';
import { REST, advice, areaOf, callOf, cameOf, fromWhere } from './talk.js';
import { FRONT, cleanFront, frontOf, makeNote, goodNight, makePaper } from './paper.js';
import * as AS from './allstar.js';
import { EYES, cleanEyes, makeEyes, makeGaze, meanOf, roundOfEyes, sumEyes } from './gaze.js';
import * as AR from './arcs.js';
import * as CO from './course.js';
import * as NW from './news.js';
import * as DR from './draft.js';
import * as AW from './awards.js';
import { FRESH, SEEN, isFresh } from './fresh.js';
import * as GP from './gap.js';
import * as SG from './signature.js';
import * as SO from './songs.js';
import { growthOf, beardWord } from './beards.js';
import { buildLitter } from './litter.js';
import { buildGhost, makeGhost, ghostWord } from './ghost.js';
import * as KD from './kids.js';
import * as PO from './polish.js';
import { buildKids, buildMitts } from './glassfans.js';
import { buildMachine, SEAT, WHEEL } from './machine.js';
import { buildHall, STAGE, GIVER, DESK } from './hall.js';
import { buildShotMap } from './shotmap.js';

const $ = id => document.getElementById(id);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor');
document.body.prepend(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(70, 1, 0.05, 90);
camera.position.set(0, 1.6, 0);
const world = buildWorld(scene, renderer), building = [...scene.children]; // everything that goes dark for the show before a game
const bodies = await loadPlayers(scene); let team = [], cast = null;
// Who is on the ice for this drill: shooters get the first bodies, the goalie's own defenders the blue ones.
function setCast(drill) {
  const C = castOf(drill, set.forms[drill.id]); if (C === cast) return; cast = C; seat(C.men);
}
function seat(men) {
  bodies.forEach(b => b.show(false)); let them = 0, own = SQUAD; team = men.map(man => { const body = bodies[man.defend ? own++ : them++]; body.wear(man.no ?? null); body.near(0); body.shaft.visible = body.blade.visible = true; return { man, body, play: null, t: 0 }; }); dress();
}
const dress = () => team.forEach(m => m.body.show(game.mode === 'play' || game.mode === 'show' || !m.man.front)); // the one in front would stand in the menu
const puck = buildPuck(scene), gear = buildGear(scene), menu = buildMenu(scene), score = buildScoreboard(scene), replay = buildReplay(scene), tape = buildTape(), camera2 = buildDeck(Object.keys(VIEWS)), bottle = buildBottle(scene), rain = buildConfetti(scene), sky3 = buildShotMap(scene), gala = buildHall(scene), kids3 = buildKids(scene), zam = buildMachine(scene, camera), gaze = makeGaze(), chalice = buildChalice(scene), banners = buildCeremony(scene, rain), mascot = buildMascot(scene);

/* ---------- settings ---------- */
// Everything is saved through here. miss: what did not fit in the browser; it goes into the copies, and is tried again. Another window of the game (a tab that stayed open) may have saved since this one looked: then this one is old, and starts over before it can write its old progress over the new.
const ME = Math.random().toString(36).slice(2, 10), kept2 = { list: [], lost: null, full: false, miss: {} }; let mark = null; try { mark = localStorage.getItem(VA.LAST); } catch {}
const behind = () => { try { return localStorage.getItem(VA.LAST) !== mark; } catch { return false; } }, catchUp = () => { if (!behind() || game.mode === 'play') return false; location.reload(); return true; };
function stash(k, v) { if (behind()) copyNow(true); try { localStorage.setItem(k, v); delete kept2.miss[k]; } catch (e) { if (!k.startsWith(VA.FILM)) { kept2.miss[k] = v; kept2.full = true; copyNow(); } throw e; } mark = `${ME}:${Date.now()}`; try { localStorage.setItem(VA.LAST, mark); } catch { mark = localStorage.getItem(VA.LAST); } }
const KEY = 'goalie-trainer-v1'; // the app's first name; a new key would lose everyone's results
const set = { drill: 'warmup', shots: L.SHOTS.usual, speed: 60, level: 0, forms: {}, style: 'mixed', styles: {}, goals: {}, own: {}, gear: null, sounds: 'real', gloveLeft: true, tapDown: false, replay: 'loop', review: 'on', angle: 'on', seen: {}, best: {}, game: { minutes: 5, periods: 3 }, intro: 'full', prep: null, clubs: null, mask: 'usual', aims: 'on', coach: 'on', crease: 'on', rest: 'on', fists: 'on', fights: 'on', puck: 'black', hoop: 'off', plain: 'off', brisk: 'off', ghost: 'off', song: 'rock', shine: 'club', vol: null, picture: 'auto', fine: null }; // coach: takes you out for a sixth man (six), and also when you play badly (on); rest: between two periods you sit in the dressing room; replay: off, once or loop; review: a button shows the last save again; angle: say after a shot whether you stood right; aims: the other coach goes for your weak spot; seen: the hidden puck, for each level
try { Object.assign(set, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
if (set.fine) set.fine = cleanAuto(set.fine);
if (!L.DRILLS.some(d => d.id === set.drill)) set.drill = 'warmup';
if (!PUCK_LOOKS[set.puck]) set.puck = 'black'; puckLook(set.puck, set.hoop === 'on'); set.shots = L.clampShots(set.shots); set.best = set.best || {}; set.forms ||= {}; set.styles ||= {}; set.goals ||= {}; set.own = cleanOwn(set.own, L.DRILLS); setOwn(set.own); set.gear = cleanGear(set.gear); set.mask = maskOf(set.mask).id; set.pause = JG.cleanPause(set.pause); if (set.aims !== 'off') set.aims = 'on'; if (!['off', 'six'].includes(set.coach)) set.coach = 'on'; if (set.crease !== 'off') set.crease = 'on'; if (set.rest !== 'off') set.rest = 'on'; const oldNow = () => isOld(wear.sky), gearNow = () => (oldNow() ? oldGear(set.gear) : set.gear), wearAll = () => { const g = gearNow(); gear.wear(g); replay.head.wear(g, set.mask, oldNow()); }; /* in the old days everybody wears leather (oldtime.js) */ wearAll(); if (!STYLES.some(s => s.id === set.style)) set.style = 'mixed'; if (!['off', 'once'].includes(set.replay)) set.replay = 'loop'; if (set.review !== 'off') set.review = 'on'; if (set.angle !== 'off') set.angle = 'on'; if (!set.seen || typeof set.seen !== 'object') set.seen = {};
set.vol = cleanVolume(set.vol); set.prep = cleanPrep(set.prep); set.clubs = cleanClubs(set.clubs); if (!['short', 'off'].includes(set.intro)) set.intro = 'full'; // the two teams: [the others, yours]
set.game = { minutes: LENGTHS.includes(set.game?.minutes) ? set.game.minutes : 5, periods: set.game?.periods === 1 ? 1 : 3, away: !!set.game?.away, sky: outsideOf(set.game?.sky) };
if (!set.leagues) { set.level = Math.max(0, LEVELS.findIndex(l => l.key === set.level)); set.leagues = true; } if (!LEVELS[set.level]) set.level = 0; // versions before 0.10 had three levels
if (!set.average) { set.speed = 0.85 * (Number(set.speed) || 60); set.average = true; } for (const id in SPEEDS) set[id] = clampSpeed(id, set[id], set.level); // before 0.15 speed was the most, not the average: this shoots as hard as it did
for (const c of ['stand', 'power', 'screen', 'tips']) if (set.styles[c + ':']) { set.styles[c + ':usual'] ??= set.styles[c + ':']; delete set.styles[c + ':']; } // before 0.11 these had no formation to name
// every round played: a key of its own, so that the slider does not write it all again. Before 0.11 only set.best and set.goals were kept.
const BOOK = 'goalie-trainer-rounds'; let rounds = []; try { rounds = S.clean(JSON.parse(localStorage.getItem(BOOK))); } catch {}
const sums = new Map(), levelKey = i => (i == null ? null : LEVELS[i].key);
function tally(drill, level = null) { const k = drill + ':' + level; if (!sums.has(k)) sums.set(k, S.sum(rounds, drill, levelKey(level), set.best)); return sums.get(k); }
function addRound(o) { copyNow(); rounds = [...rounds, S.roundOf(o)].slice(-S.KEEP); sums.clear(); try { stash(BOOK, JSON.stringify(rounds)); } catch {} }
function keepRound(left) { // left: the player left before the last shot
  if (game.work?.bout || game.spree || game.moment) return; // a warm-up before a game counts for nothing, and the extras have records of their own
  if (game.log.length) addRound({ drill: game.match ? 'match' : set.drill, level: LEVELS[game.match?.level ?? set.level].key, kmh: Math.round(game.bout && game.match ? game.bout.kmh[0] : set.speed), log: game.log, left, seen: hides() ? seenNow() : null });
}
let reacts = []; try { reacts = cleanReact(JSON.parse(localStorage.getItem(REACT))); } catch {} // the reaction trainer
const kept3 = (k, clean) => { try { return clean(JSON.parse(localStorage.getItem(k))); } catch { return []; } }; let outs = kept3(OL.OUTLET, OL.cleanOut), reads2 = kept3(READS, cleanReads), climbs = kept3(RISE, cleanClimbs), days = kept3(DAILY, cleanDaily), routes2 = kept3(ROUTES, cleanRoutes), lessons = kept3(LS.LESSONS, LS.cleanLessons), juggles = kept3(JG.JUGGLE, JG.cleanJuggles), gazes = kept3(EYES, cleanEyes); let course = CO.cleanCourse(null); try { course = CO.cleanCourse(JSON.parse(localStorage.getItem(CO.COURSE))); } catch {}
// The four weeks: a part begins with a press on its page, and counts when it was played to the end.
const keepCourse = c => { course = c; try { stash(CO.COURSE, JSON.stringify(c)); } catch (e) { console.warn('four weeks:', e.message); } }, onCourse = () => (app.courseGo ? 'plan' : null);
function ticked(go, value = null) { if (app.courseGo !== go) return; app.courseGo = null; const was = course; keepCourse(CO.tick(course, go, value)); if (course !== was && CO.countOf(course)[0] > CO.countOf(was)[0]) sound('news'); }
function coursePress(what) {
  if (what === 'begin') { const Y = reads(); keepCourse(CO.begin({ vr: renderer.xr.isPresenting, weak: Y.spots.filter(o => Y.weak.includes(o.zone)).map(o => [o.zone, o.percent ?? 0]), old: course.old })); }
  if (what === 'stop') { if (app.sure !== 'course:stop') { app.sure = 'course:stop'; return redraw(); } app.sure = false; keepCourse({ at: null, old: course.old }); return redraw(); }
  const N = CO.nextOf(course); if (!N) return redraw(); const go = N.step.go[N.part]; press(go); app.courseGo = go; app.viaPlan = true;
} // reading the shot, and your level (reader.js); the shot of the day and the crease routes
const keepDay = e => { days = putDay(days, e); try { stash(DAILY, JSON.stringify(days)); } catch (x) { console.warn('shot of the day:', x.message); } };
const memo = {}, once = (k, by, f) => (memo[k]?.by.every((v, i) => v === by[i]) ? memo[k].v : (memo[k] = { by, v: f() }).v); // worked out again only when something in `by` has changed
const streak = () => once('streak', [rounds, reacts, reads2, climbs, routes2, lessons, juggles, outs, gazes, dayOf()], () => streakOf(rounds, Date.now(), [...reacts, ...gazes, ...reads2, ...climbs, ...routes2, ...lessons, ...juggles, ...outs].map(r => r[0]))), weeks = place => once('w' + place, [rounds, dayOf()], () => weeksOf(rounds, place)), records = () => once('rec', [rounds], () => recordsOf(rounds));
function allPlaces() { const n = { ...set.goals }, o = tally(null).places; for (const k in o) n[k] = (n[k] ?? 0) + o[k]; return n; }
const GAMES = 'goalie-trainer-games'; let games = []; try { games = S.cleanGames(JSON.parse(localStorage.getItem(GAMES))); } catch {} // won and lost
// the season that is played, how the next one is set, its teams, and how the ones before went
const YEAR = 'goalie-trainer-season'; let league = {}; try { league = JSON.parse(localStorage.getItem(YEAR)) || {}; } catch {}
// A career is a season too, kept next to your own one: `at` says which of the two is open, and `now` is that one.
const ROAD = 'goalie-trainer-career'; let road = {}; try { road = JSON.parse(localStorage.getItem(ROAD)) || {}; } catch {}
league = { plan: Y.cleanSetup(league.plan, set.level), clubs: Array.isArray(league.clubs) ? league.clubs : null, own: Y.cleanSeason(league.now), past: Y.cleanPast(league.past), at: 'season', career: CR.cleanCareer(road.career), cplan: CR.cleanPlan(road.plan), get now() { return this.at === 'career' ? this.career?.now ?? null : this.own; }, set now(S) { if (this.at !== 'career') this.own = S; else this.career = S ? { ...this.career, now: S } : null; } };
for (const S of [league.own, league.career?.now]) if (S?.star) { S.star = AS.cleanStar(S.star, S.clubs.length); if (!S.star) delete S.star; }
if (road.career && !league.career) console.warn('a career that could not be read'); // its copy stays (vault.js)
const saveLeague = () => { copyNow(); stale(); const { plan, clubs, own, past, career, cplan } = league; try { stash(YEAR, JSON.stringify({ plan, clubs, now: own, past })); stash(ROAD, JSON.stringify({ career, plan: cplan })); } catch {} }, teamsNow = () => league.now?.clubs ?? Y.leagueFor([{ ...set.clubs[1], level: league.clubs?.[0]?.level }, ...(league.clubs ?? []).slice(1)], league.plan).slice(0, league.plan.teams);
const cupOf = () => (league.career?.cup?.v ? league.career.cup : null), duelOf = () => (league.at === 'career' && league.career?.duel?.on ? league.career.duel : null); // the tournament you are at, and the other goalie of your team
// Games you left, to go on with (resume.js). A season that has moved on without its game: that game is gone, but its shots count.
let paused = cleanPaused(null); try { paused = cleanPaused(JSON.parse(localStorage.getItem(PAUSED))); } catch {}
const keyNow = slot => (slot === 'single' ? '' : slot === 'cup' ? cupOf() ? `${cupOf().seed}:${cupOf().day}` : '' : keyOf(slot === 'career' ? league.career?.now : league.own));
function setPaused(slot, p) { paused = { ...paused, [slot]: p }; try { stash(PAUSED, JSON.stringify(paused)); } catch (e) { console.warn('paused game:', e.message); } }
function giveUp(slot) { const p = paused[slot]; if (!p) return; setPaused(slot, null); if (p.log.length) addRound({ drill: 'match', level: LEVELS[p.match.level ?? p.bout.level?.[0]]?.key ?? LEVELS[set.level].key, kmh: Math.round(p.bout.kmh?.[0] ?? set.speed), log: p.log, left: true }); }
const stale = () => { for (const s of HALVES) if (paused[s] && paused[s].key !== keyNow(s)) giveUp(s); }; stale();
// what your coach asked and you did, and with that which prizes are yours
// The mask you painted (brushes.js). pen: what you paint with
let artWas = null; try { artWas = JSON.parse(localStorage.getItem(MASK)); } catch {} const art = makeArt(cleanArt(artWas, id => id !== 'own' && MASKS.some(m => m.id === id))), pen = { mode: 'shapes', big: 2, color: 7, size: 2, mirror: true, view: 'front', at: null }; setArt(art.list); if (set.mask === 'own' && painted()) wearAll();
const COACH = 'goalie-trainer-coach'; let coach = {}; try { coach = JSON.parse(localStorage.getItem(COACH)); } catch {} coach = cleanCoach(coach); let purse = null; try { purse = JSON.parse(localStorage.getItem(MO.PURSE)); } catch {} purse = MO.cleanPurse(purse); coach.goods = purse.has; // your money and what you bought (money.js)
coach.won ||= league.past.some(r => r[4]); if (!owns(coach, 'mask', set.mask)) { set.mask = 'usual'; wearAll(); }
const saveCoach = () => { try { stash(COACH, JSON.stringify(coach)); } catch {} };
// the goals to face again (tofix.js), and the records of puck storm and skills night (arcade.js)
let fix = cleanFix(null), arcade = cleanArcade(null); try { fix = cleanFix(JSON.parse(localStorage.getItem(TOFIX))); } catch {} try { arcade = cleanArcade(JSON.parse(localStorage.getItem(ARCADE))); } catch {}
let snipers = {}; try { snipers = SN.cleanBook(JSON.parse(localStorage.getItem(SN.SNIPERS))); } catch {}
let prizes = []; try { prizes = AW.cleanPrizes(JSON.parse(localStorage.getItem(AW.PRIZES))); } catch {} // won on awards night (awards.js)
let album = SG.cleanAlbum(null); try { album = SG.cleanAlbum(JSON.parse(localStorage.getItem(SG.ALBUM))); } catch {} // signature saves (signature.js)
let fansNow = KD.cleanFans(null), icejob = PO.cleanJob(null); try { fansNow = KD.cleanFans(JSON.parse(localStorage.getItem(KD.FANS))); } catch {} try { icejob = PO.cleanJob(JSON.parse(localStorage.getItem(PO.ICEJOB))); } catch {} // pucks given away (kids.js), and the ice machine (polish.js)
const put4 = (k, v) => { try { stash(k, JSON.stringify(v)); } catch (e) { console.warn(k, e.message); } };
const saveFix = () => { try { stash(TOFIX, JSON.stringify(fix)); } catch (e) { console.warn('goals to fix:', e.message); } }, saveArcade = () => { try { stash(ARCADE, JSON.stringify(arcade)); } catch (e) { console.warn('records:', e.message); } };
function toFix(o) { try { fix = addFix(fix, plain({ id: Date.now(), stops: 0, ...o })); saveFix(); } catch (e) { console.warn('goals to fix:', e.message); } } // never at the cost of the game
let you = null; const reads = () => (you?.of === rounds ? you : (you = { of: rounds, ...readYou(rounds) })); // what a scout sees in your last shots
const taskNow = () => { const S = league.now; return S && taskFor({ seed: S.seed, day: S.day + (S.playoff ? 100 + S.playoff.day : 0), minutes: S.setup.minutes, periods: S.setup.periods, weak: reads().weak, percent: reads().shots > 30 ? reads().percent : null }); };
// Your lucky ritual (rituals.js), what you said to the reporter (press.js), the finished careers (fame.js) and the last front page (paper.js).
const kept1 = (k, clean) => { try { return clean(JSON.parse(localStorage.getItem(k))); } catch { return clean(null); } }, put1 = (k, v) => { try { stash(k, JSON.stringify(v)); } catch (e) { console.warn(k + ':', e.message); } };
let luck = kept1(RITUALS, cleanRituals), talked = kept1(PR.PRESS, PR.cleanPress), fame = kept1(HF.FAME, HF.cleanFame), front = kept1(FRONT, cleanFront);
function develop() { if (!front?.photo || front.picture) return; const F = front, i = new Image(); i.onload = () => { F.picture = i; if (game.mode === 'menu') redraw(); }; i.src = F.photo; } // the photo of the front page: it is there a moment later
const hangUp = () => { try { banners.hang(fame, wear.home !== 0 && !wear.sky, topNow()); } catch (e) { console.warn('banners:', e.message); } }; // the numbers of your careers, only in your own hall
// what both teams wear: when they look alike the others put on their second jersey
let worn = null, housed = '', move = 0;
// home: whose hall it is (1: yours). While you choose colours in the menu, the hall follows a moment later: building it takes too long for every press.
const kits3 = clubs => (set.plain === 'on' ? easyKits(clubs) : clubs); let atMic = 'big'; // who calls the game in this hall (announcers.js)
function wear(clubs = [away(set.clubs[0], set.clubs[1]), set.clubs[1]], home = 1, now = false, sky = null) { // sky: a place outside, for one game
  clubs = kits3(clubs);
  if (!worn || !clubs.every((c, i) => sameKit(c, worn[i]))) { worn = clubs; bodies.kit(clubs); walls.paint(clubs); } const key = [hallKey(clubs[home], sky), hallKey(clubs[1 - home])].join('/'); wear.to = null; if (key === housed) return; const go = () => { wear.to = null; housed = key; atMic = announcerOf(hallOf(clubs[home], sky).kind); wear.sky = sky; if (oldNow() !== !!bodies.aged) try { bodies.era(oldNow()); wearAll(); score.aged(oldNow()); replay.aged(oldNow()); } catch (e) { console.warn('old days:', e.message); } world.home(clubs[home], clubs[1 - home], sky); walls.paint(clubs); wear.home = home; hangUp(); }; if (!housed || now || game.mode !== 'menu') return go(); wear.to = go; move = clock + 0.7;
} wear();
let weekly = []; try { weekly = WK.readWeek(localStorage); for (const o of weekly) if (!WK.fresh([o]).length) localStorage.removeItem(WK.WEEK + o.id); weekly = WK.fresh(weekly); } catch {} // plays of the week
let keeps = []; try { keeps = readKeeps(localStorage); } catch {} // the saves you kept
let notes = []; const readNotes = () => { try { notes = cleanNotes(JSON.parse(localStorage.getItem(NOTES))); } catch {} }, went = []; readNotes(); // went: what went wrong in the background
for (const k of ['error', 'warn']) { const was = console[k]; console[k] = (...a) => { went.push(a.map(String).join(' ').slice(0, 200)); went.splice(0, went.length - 8); was.apply(console, a); }; } addEventListener('error', e => { went.push(String(e.message).slice(0, 200)); });
// A training chooses the drill and the speed for you. What you had set yourself comes back afterwards, and only that is ever saved.
// Copies of all this, by themselves (vault.js, shelf.js). Nothing here may ever get in the way of the game.
const GAVE = 'goalie-gave', gave = () => { try { return +localStorage.getItem(GAVE) || 0; } catch { return 0; } };
const again2 = () => { for (const [k, v] of Object.entries(kept2.miss)) try { stash(k, v); } catch { return; } kept2.full = false; }, copyHere = () => { const c = VA.copyOf(localStorage, app.version); Object.assign(c.data, kept2.miss); return c; };
function copyNow(now = false) { try { const go = () => { const c = copyHere(); filed(c).catch(e => console.warn('copy:', e.message)); }; if (now) return go(); clearTimeout(copyNow.t); copyNow.t = setTimeout(go, 1500); } catch (e) { console.warn('copy:', e.message); } }
async function filed(c) { if (!Object.keys(c.data).length) return; const list = await SH.all(); if (list[0] && VA.same(list[0], c)) { kept2.list = list; return; } await SH.put(c); const all = [c, ...list], out = VA.thin(all); if (out.length) await SH.drop(out); kept2.list = all.filter(o => !out.includes(o)); if (game.mode === 'menu') redraw(); }
async function lookBack() { const list = await SH.all(), here = VA.copyOf(localStorage, '').data; kept2.list = list; kept2.lost = list.find(c => VA.lost(here, c, gave())) ?? null; copyNow(true); if (game.mode === 'menu') redraw(); else if (kept2.lost && !$('start').hidden) $('mine').textContent = 'Some of your progress is missing here. The game has a copy: Settings, Backup and move.'; }
async function goBackTo(at) { const c = kept2.list.find(o => o.at === at); if (!c) return; await filed(copyHere()); VA.putBack(localStorage, c); location.reload(); }
let lent = null; function lend(o) { lent ??= {}; for (const k in o) if (!(k in lent)) lent[k] = set[k]; Object.assign(set, o); } function giveBack() { if (lent) Object.assign(set, lent); lent = null; }
const save = () => { try { stash(KEY, JSON.stringify({ ...set, ...lent })); } catch {} };

/* ---------- sound (made in code, no files) ---------- */
let ac = null; const waves = {}, ear = new T.Vector3(); const RATE = 24000, MADE = { goal: [horn(RATE), 0.45], nice: [flourish(RATE), 0.5], murmur: [murmur(RATE), 0], wind: [wind(RATE), 0], cheer: [cheer(RATE), 0.5], groan: [cheer(RATE, false), 0.32], whistle: [whistle(RATE), 0.6], ...Object.fromEntries(Object.entries(ICE).map(([k, f]) => [k, [f(RATE), { skate: 0.16, pass: 0.4, post: 0.75, slap: 0.8 }[k] ?? 0.65]])) }; // made once, while loading: too slow for one frame
function wakeSound() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
// One gain for each kind of sound (volume.js), set with the sliders.
let room = null; const quieter = () => { if (!room) { room = ac.createGain(); room.connect(ac.destination); } return room; }; // the crowd goes through it: it steps back while the commentator speaks
const buses = {}; function bus(id) { if (!buses[id]) { buses[id] = ac.createGain(); buses[id].gain.value = gainOf(set.vol[id]); buses[id].connect(id === 'crowd' ? quieter() : ac.destination); } return buses[id]; }
// at: where it happens. Further away is softer, and it comes from that side.
const EXTRA = new Set(['skate', 'pass', 'post', 'cheer', 'groan']), SAME = new Set(['goal', 'nice', 'cheer', 'groan']), HALLS = new Set(['cheer', 'groan']);
// What the people in the hall shout, sing and drum, each made a little later: it takes a moment, and nobody needs it before the first game.
const SHOUT = { siren: [siren, 0.34], boo: [boo, 0.42], ooh: [ooh, 0.4], applause: [applause, 0.34], clap: [clap, 0.3], drum: [drum, 0.42], ...Object.fromEntries(VOWELS.map(v => ['sing' + v, [r => sung(r, v), 0.3]])) }; Object.entries(SHOUT).forEach(([k, [f, loud]], i) => setTimeout(() => { MADE[k] ??= [f(RATE), loud]; }, 900 + i * 90));
const FROM = [0, 0, -0.55]; // where they sit: the ultras straight ahead, the visitors on the left
function shout({ what, who, loud, v, step = 0 }) {
  const kind = what === 'sing' ? 'sing' + v : what; if (!ac || ac.state !== 'running' || set.sounds === 'few' || !MADE[kind]) return; const [wave, usual] = MADE[kind], b = waves[kind] ??= (() => { const b = ac.createBuffer(1, wave.length, RATE); b.copyToChannel(wave, 0); return b; })();
  const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = b; n.playbackRate.value = 2 ** (step / 12) * (0.985 + Math.random() * 0.03); g.gain.value = usual * loud * (who === 2 ? 0.7 : 1) * (game.sat ? 0.8 : 1); let out = n.connect(g); if (FROM[who] && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = FROM[who]; out = out.connect(p); } out.connect(bus('crowd')); n.start();
}
// The people in the hall, as long as a game lasts. loud: 0 is silence.
let hall = null; function crowd(loud) {
  try { if (!hall && loud > 0 && ac?.state === 'running' && set.sounds !== 'few') { const [wave] = MADE.murmur, b = ac.createBuffer(1, wave.length, RATE), n = ac.createBufferSource(), v = ac.createGain(); b.copyToChannel(wave, 0); n.buffer = b; n.loop = true; v.gain.value = 0; n.connect(v).connect(bus('crowd')); n.start(); hall = { n, v, loud: 0 }; }
    if (!hall || Math.abs(hall.loud - loud) < 0.004) return; hall.loud = loud; hall.v.gain.setTargetAtTime(loud, ac.currentTime, loud ? 0.8 : 0.15); if (!loud) { hall.n.stop(ac.currentTime + 1); hall = null; } } catch (e) { console.warn('crowd:', e.message); }
}
// The music of the show before a game: every note is a short sound of its own, handed over just before its turn, so nothing long is ever made at once.
const tune = { notes: song(), made: {}, next: 0, base: 0, out: null }; INSTRUMENTS.forEach((n, i) => setTimeout(() => { tune.made[n] ??= voice(n, RATE); }, 1500 + i * 120));
const SONG = 43.84; function music(t, loud = 0.62) { // t: seconds into the show; called in every frame. SONG: how long it is
  if (!ac || ac.state !== 'running' || set.sounds === 'few') return; const now = ac.currentTime;
  if (!tune.out) { tune.out = ac.createGain(); tune.out.gain.value = loud; const soft = ac.createDynamicsCompressor(); tune.out.connect(soft).connect(bus('music')); tune.base = now + 0.05 - t; tune.next = tune.notes.findIndex(n => n.at >= t - 0.01); if (tune.next < 0) tune.next = tune.notes.length; }
  if (Math.abs(now + 0.05 - t - tune.base) > 0.09) { tune.base = now + 0.05 - t; } // the picture stopped for a moment: the music waits for it
  for (let n; (n = tune.notes[tune.next]) && n.at < t + 0.35; tune.next++) { const at = tune.base + n.at; if (at < now - 0.05) continue; playNote(n, Math.max(now, at), tune.out); }
}
function playNote(n, at, out) { const b = tune['b' + n.what] ??= (() => { const w = tune.made[n.what] ??= voice(n.what, RATE), b = ac.createBuffer(1, w.length, RATE); b.copyToChannel(w, 0); return b; })(), s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.playbackRate.value = 2 ** (n.step / 12); v.gain.value = n.loud * LEVEL[n.what]; s.connect(v).connect(out); s.start(at); }
// Your goal song (songs.js): a few notes ahead, in every frame. loud: in a time-out it plays softly.
let jingle = null; function playSong(id, loud = 0.7, long = 99) { endSong(0.15); const S = SO.notesOf(id); if (!S.notes.length || set.sounds === 'few') return 0; jingle = { ...S, long: Math.min(S.long, long), next: 0, t: 0, loud, out: null, base: 0 }; return jingle.long; }
function endSong(fade = 0.5) { const J = jingle; jingle = null; if (!J?.out) return; try { J.out.gain.setTargetAtTime(0, ac.currentTime, fade / 3); setTimeout(() => J.out.disconnect(), fade * 1000 + 900); } catch {} }
function stepSong() {
  const J = jingle; if (!J || !ac || ac.state !== 'running' || set.sounds === 'few') return; const now = ac.currentTime; if (!J.out) { J.out = ac.createGain(); J.out.gain.value = J.loud; const soft = ac.createDynamicsCompressor(); J.out.connect(soft).connect(bus('music')); J.base = now + 0.06; }
  const t = now - J.base; for (let n; (n = J.notes[J.next]) && n.at < t + 0.3 && n.at < J.long; J.next++) if (J.base + n.at > now - 0.05) playNote(n, Math.max(now, J.base + n.at), J.out); if (t > J.long + 1.2) endSong(0.3);
}
const GOALSONG = 5.5; // seconds after a goal of your team before it is shown again: time for the song and the lights
// The lights with it, over the whole hall; not outside. Ends at the faceoff, and before anything else is shown.
const shineA = new T.Color(), shineB = new T.Color(); let shine = null;
function startShine(long, beat) { if (set.shine === 'off' || isOut() || oldNow() || intro.on) return; const p = worn?.[1]?.paint ?? set.clubs[1].paint, [a, b] = vivid(p); shineA.setHex(a); shineB.setHex(b); shine = { t: 0, long, beat }; }
function endShine() { if (!shine) return; shine = null; intro.undim(); }
function stepShine(dt) { const S = shine; if (!S) return; S.t += dt; if (game.mode !== 'play' || game.phase !== 'match' || !/^(goal|pre|over)$/.test(game.match?.phase) || game.paused || S.t > S.long + 0.6) return endShine(); const L = SO.lightAt(set.shine, S.t, S.long, S.beat); intro.dim(L.k, L.club ? aimC.copy(shineA).lerp(shineB, L.second) : null, L.club); }
const aimC = new T.Color(), vivid = p => { const l = p.map(hueOf).map(h => { const r = h >> 16 & 255, g = h >> 8 & 255, b = h & 255; return [Math.max(r, g, b) - Math.min(r, g, b) + 0.3 * Math.max(r, g, b), h]; }).sort((a, b) => b[0] - a[0]); return [l[0][1], l[1][0] > 60 ? l[1][1] : 0xffffff]; };
function silence(long = 0.3) { const { out } = tune; if (!out) return; tune.out = null; try { out.gain.setTargetAtTime(0, ac.currentTime, long / 3); setTimeout(() => out.disconnect(), long * 1000 + 900); } catch {} }
function sound(kind, at, loudness = 1) {
  if (EXTRA.has(kind) && set.sounds === 'few') return; if (kind === 'goal' && oldNow() && MADE.siren) kind = 'siren';
  if (!ac || ac.state !== 'running') return;
  const now = ac.currentTime, out = ac.createGain(); out.connect(bus(HALLS.has(kind) ? 'crowd' : 'play'));
  if (MADE[kind]) { const [wave, loud] = MADE[kind], b = waves[kind] ?? ac.createBuffer(1, wave.length, RATE), n = ac.createBufferSource(); waves[kind] ??= b; if (waves[kind] === b) b.copyToChannel(wave, 0); n.buffer = waves[kind]; if (!SAME.has(kind)) n.playbackRate.value = 0.94 + Math.random() * 0.12; // never twice quite the same
    let far = 1; if (at) { ear.set(at.x, at.y ?? 0, at.z); camera.worldToLocal(ear); const d = ear.length(); far = 1 / (1 + d / 7); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = 0.8 * ear.x / Math.max(1, d); n.connect(p).connect(out); } } if (!at || !ac.createStereoPanner) n.connect(out);
    out.gain.value = loud * loudness * far; n.start(); return; }
  const [len, vol] = { news: [0.7, 0.3] }[kind];
  out.gain.setValueAtTime(vol, now); out.gain.exponentialRampToValueAtTime(0.001, now + len);
  if (kind === 'news') { [660, 880].forEach((f, i) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(out); o.start(now + i * 0.16); o.stop(now + (i ? len : 0.16)); }); return; }
}

/* ---------- the commentator: recordings (announcer.js) ---------- */
const talk = buildAnnouncer({ url: id => new URL(`../assets/voices/${id}.bin`, import.meta.url).href, ac: () => ac, out: () => bus('voice'), duck: (on, at = 0, size = 1) => quieter().gain.setTargetAtTime(on ? [0.75, 0.62, 0.52, 0.5, 0.5][size] : 1, Math.max(at, ac.currentTime), on ? 0.06 : 0.4) }), hush = () => talk.hush();
const speak = line => { if (line && set.vol.voice && set.sounds !== 'few') { talk.use(atMic); talk.speak(line); } };
talk.use(atMic); setTimeout(() => { if (set.vol.voice) talk.load(); }, 4000); // after the rink itself
// How loud it is now, for the slider that was just let go.
function sample(id) {
  if (!ac || ac.state !== 'running') return; if (id === 'crowd') sound('cheer'); else if (id === 'play') sound('pad'); else if (id === 'voice') { const go = () => { hush(); speak({ bits: [ANNOUNCERS[atMic].save[2][0]], text: '', rank: 9, size: 2 }); }; talk.use(atMic); talk.load().then(go); }
  else if (set.sounds !== 'few') { const from = tune.notes.find(n => n.at >= 8)?.at ?? 0, out = ac.createGain(), t = ac.currentTime + 0.05; out.gain.value = 0.62; out.connect(bus('music')); for (const n of tune.notes) if (n.at >= from && n.at < from + 1.8) playNote(n, t + n.at - from, out); }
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
  aim.addEventListener('selectstart', () => { wakeSound(); if (game.mode === 'scene') return stage?.press?.(h); if (!menuOpen()) return; const id = pointAt(h); if (paintDown(h, id, ray.intersectObject(menu.mesh)[0]?.uv)) return; if (slides(id)) { h.slides = id; slideTo(id, uvAt(h), h); } else take(h, id, uvAt(h)); });
  aim.addEventListener('selectend', () => { letSlide(h); drop(h); paintUp(h); });
  return h;
});
const mitts = buildMitts(hands);
const uvAt = h => { pointAt(h); return ray.intersectObject(menu.mesh)[0]?.uv; };
function setShots(n, h) { // from the slider
  if (n == null || n === set.shots) return; set.shots = n; save(); redraw(); try { h?.src?.gamepad?.hapticActuators?.[0]?.pulse(0.25, 12); } catch {}
}
/* Painting your mask: the helmet in front of the menu (easel.js). Each hand and the mouse can paint, one at a time. */
const easel = buildEasel(scene, menu.mesh), canPaint = () => game.mode === 'menu' && app.page === 'brush' && !menu.covered;
function paintDown(h, id, uv) { // true: this press was for the helmet
  if (!canPaint() || !easel.open) return false; const at = easel.at(ray); if (at && !pen.by) {
    pen.by = h; h.brush = true; if (pen.mode === 'shapes') { const d = art.pick(at.u, at.v); if (d) { const e = art.sel; pen.color = e.c; pen.big = e.z; pen.mirror = !!e.m; h.up = easel.up(ray, at); h.near = [at.u, at.v]; easel.hold(art.list, e); pulse(h, 0.3, 15); } else h.brush = false; if (!h.brush) pen.by = null; easel.ring(art.sel); redraw(); if (h.brush) return true; }
    else { h.near = [at.u, at.v]; const d = art.begin(pen.color, pen.size, pen.mirror, at.u, at.v); if (d) { easel.add(d); pulse(h, 0.3, 15); } else redraw(); return true; }
  }
  if ((id === 'turnmask' || at && !pen.by) && uv) { h.turns = { x: uv.x, y: uv.y }; return true; } return at != null;
}
function paintMove(h, uv) { // the ray is already where this hand points
  if (!canPaint() || !easel.open) { if (h.brush || h.turns) paintUp(h); return; } if (h.turns) { if (uv) { easel.turn((uv.x - h.turns.x) * 7, (h.turns.y - uv.y) * 7); h.turns = { x: uv.x, y: uv.y }; pen.view = null; } return; } const at = easel.at(ray), draws = pen.mode === 'draw';
  if (h.brush && !draws) { if (at) { const up = easel.up(ray, at); h.near = closer(h.near, [at.u, at.v], h.src ? 0.3 : 1); if (art.move(...h.near, up - h.up)) { easel.held(art.sel); easel.ring(art.sel); } h.up = up; } }
  else if (h.brush) { if (!at) { art.end(); h.near = null; } else { h.near = h.near ? closer(h.near, [at.u, at.v], h.src ? 0.3 : 1) : [at.u, at.v]; easel.add(art.now ? art.to(...h.near) : art.full ? null : art.begin(pen.color, pen.size, pen.mirror, ...h.near)); } } // a hand in the air shakes: the brush follows it a little behind
  if (at || pen.tip === h) { pen.tip = at ? h : null; easel.tip(!!at && !h.brush | (!!at && draws), draws ? pen.size : 0, pen.color); }
}
function paintUp(h) { h.turns = null; if (!h.brush) return; h.brush = false; pen.by = null; art.end(); keepArt(); easel.hold(art.list, null); redraw(); }
function keepArt() { setArt(art.list); app.dirty = true; try { stash(MASK, JSON.stringify(compact(art.list))); } catch (e) { console.warn('your mask:', e.message); } if (set.mask === 'own') { if (!painted()) set.mask = 'usual'; wearAll(); } }
function penPress(id) {
  const [, what, to] = id.split(':'), own = f => { if (f) { keepArt(); easel.all(); } }; if (what === 'mode') { pen.mode = to; art.sel = null; } else if (what === 'view') { pen.view = to; easel.view(to); }
  else if (what === 'size') pen.size = +to; else if (what === 'color') { pen.color = +to; own(art.change({ c: pen.color })); } else if (what === 'mirror') { pen.mirror = !pen.mirror; own(art.change({ m: pen.mirror ? 1 : 0 })); }
  else if (what === 'big') { pen.big = Math.min(BIG.length - 1, Math.max(0, pen.big + +to)); own(art.change({ z: pen.big })); } else if (what === 'turn') own(art.sel && art.change({ t: art.sel.t + +to })); else if (what === 'drop') own(art.remove());
  else if (what === 'shape') { const at = easel.middle(camera.getWorldPosition(new T.Vector3()), (u, v) => art.free(u, v, pen.big)); if (at) { art.held = null; own(art.add(+to, pen.color, pen.big, at.up, pen.mirror, at.u, at.v)); } }
  else if (what === 'wear') { if (!painted()) { art.fill(pen.color); own(true); } set.mask = 'own'; app.tryMask = null; wearAll(); app.dirty = true; app.page = 'masks'; }
  else { if (what === 'undo') art.undo(); if (what === 'fill') art.fill(pen.color); if (what === 'base') { const l = MASKS.filter(m => m.id !== 'own' && owns(coach, 'mask', m.id)), i = l.findIndex(m => m.id === art.last()); art.base(l[(i + 1) % l.length].id); } own(true); }
  easel.ring(art.sel);
}
const slides = id => id === 'shots' || /^slide:/.test(id ?? '');
function slideTo(id, uv, h) {
  const n = menu.slide(uv, id); if (id === 'shots') return setShots(n, h); if (id === 'slide:pause') { if (n == null || n === set.pause) return; set.pause = n; save(); redraw(); if (h?.src) pulse(h, 0.25, 12); return; } const k = id.slice(6); if (n == null || n === set.vol[k]) return; set.vol[k] = n; if (buses[k]) buses[k].gain.value = gainOf(n); save(); redraw(); try { h?.src?.gamepad?.hapticActuators?.[0]?.pulse(0.25, 12); } catch {}
}
function letSlide(h) { const id = h.slides; h.slides = false; if (id && id !== 'shots' && id !== 'slide:pause') sample(id.slice(6)); }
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
  return menu.at(ray.intersectObject(menu.mesh)[0]?.uv) ?? into(ray);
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
  mouse.uv = menuOpen() ? ray.intersectObject(menu.mesh)[0]?.uv : null; return menu.at(mouse.uv) ?? into(ray);
}
renderer.domElement.addEventListener('pointermove', e => { if (renderer.xr.isPresenting) return; const id = readPointer(e); if (mouse.slides) slideTo(mouse.slides, mouse.uv); pull(mouse, mouse.uv); if (canPaint()) paintMove(mouse, mouse.uv); menu.hover(mouse.slides || id); den.hover(id, headPos()); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { mouse.held = false; letSlide(mouse); drop(mouse); paintUp(mouse); });
renderer.domElement.addEventListener('contextmenu', e => { if (game.mode === 'play') e.preventDefault(); });
renderer.domElement.addEventListener('pointerdown', e => { if (renderer.xr.isPresenting) return; wakeSound(); const id = readPointer(e); if (game.mode === 'scene') { e.preventDefault(); return stage?.press?.(null, e); } if (e.button === 2) { if (game.mode === 'play') clicked(); return; } if (inBrawl() && !game.paused && game.phase === 'match') { fists.tap = true; if (game.match.mad.press()) fists.at = clock; } if (game.phase === 'replay') { const hit = ray.intersectObject(replay.skip)[0], b = hit && replay.press(hit.uv); if (b) return b === 'stop' ? watch() : second(); } mouse.touch = e.pointerType !== 'mouse'; mouse.held = !mouse.touch; mouse.tap = true; if (paintDown(mouse, id, mouse.uv)) return; if (slides(id)) { mouse.slides = id; slideTo(id, mouse.uv); } else take(mouse, id, mouse.uv); });
addEventListener('keydown', e => {
  if (game.mode === 'menu' && app.page === 'keys' && document.activeElement !== say && !e.metaKey && !e.ctrlKey) { const k = { Enter: 'done', Escape: 'cancel', Backspace: 'erase', ' ': 'space' }[e.key] ?? (/^[\wåäöÅÄÖ!?,.-]$/.test(e.key) ? app.typing.max > 40 ? e.key : e.key.toUpperCase() : ''); if (k) { e.preventDefault(); key(k, true); save(); redraw(); } return; }
  if (e.key === 'Enter' && game.mode === 'play' && (game.match || game.phase === 'replay' || canWatch())) { e.preventDefault(); return watch(); }
  if (e.key === 'Enter' && game.mode === 'menu' && game.result) { e.preventDefault(); return watch(); }
  if (game.mode === 'show' && /^(Enter|Escape)$/.test(e.key)) { e.preventDefault(); return watch(); }
  if (game.mode === 'fame' && /^(Enter|Escape)$/.test(e.key)) { e.preventDefault(); return watch(); } if (e.code === 'KeyW' && canRite()) game.rites.next(); if (e.code === 'KeyT' && game.mode === 'play') timeOut(); if (e.code === 'KeyX' && game.mode === 'play' && !e.repeat) chop(); if (e.key === 'Escape' && game.mode === 'play') leave(); if (e.code === 'Space' && game.mode === 'play') { down.key = true; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code === 'Space') down.key = false; }); addEventListener('blur', () => { down.key = false; });

/* ---------- game ---------- */
const game = { mode: 'start', shots: 0, saves: 0, posts: 0, log: [], shot: null, t: 0, phase: '', result: null, standY: 1.6, yaw: 0, look: 0, lean: { x: 0, z: 0 }, before: null, fly: null, flown: 0, seen: 0, first: null, pos: new T.Vector3() };
const menuOpen = () => game.mode === 'menu' || game.phase === 'locker'; // the board with the buttons hangs there
const drill = () => L.DRILLS.find(d => d.id === set.drill), aimed = () => (game.work?.parts[game.work.i]?.zones ? { ...drill(), zones: game.work.parts[game.work.i].zones } : set.drill === 'weak' ? { ...drill(), zones: weak().zones } : drill().turns ? { ...drill(), zones: drill().turns[game.shots % drill().turns.length] } : drill()); // the corners this drill shoots at now
let spots = null; const weak = () => (spots?.of === rounds ? spots : (spots = { of: rounds, ...S.weakSpots(rounds) }));
const weakNote = () => { const { top, goals } = weak(), names = top.map(z => L.ZONE_NAMES[z]); return names.length ? `Most shots ${names.join(' and ')}: where you let in goals` : goals < S.FEW ? `Shoots everywhere until you have let in ${S.FEW} goals in the other drills` : 'You let in goals everywhere alike: so are the shots'; };
// The hidden puck: how much of its way it is seen at this level.
const hides = () => set.drill === 'hidden', seenNow = () => L.cleanSeen(set.seen[LEVELS[set.level].key]), unseen = () => hides() && game.phase === 'fly' && !game.fly.path && game.flown > seenNow() * game.fly.time;
const seenNote = () => { const k = Math.round(seenNow() * 100); return `${k ? `You see the puck for ${k}% of its way` : 'The puck vanishes as it leaves the blade'}: read the blade. Each save hides it sooner`; };
const app = { folder: null, shown: null, span: 'round', seen: null, about: 'all', tab: 'progress', part: 'all', area: 0, say: '', held: null, sure: false, typing: null, dirty: true, page: 'main', version: '', update: '', info: null, club: null, karea: 0, stab: 'table', lead: { by: 'points' } }; // update: the newer version's name, once there is one
// how each attacker of the chosen drill and formation plays: his own way, or like all the others
const formId = () => formOf(drill(), set.forms[set.drill])?.id, styleKey = (id = formId()) => set.drill + ':' + (id ?? ''), styleOf = i => set.styles[styleKey()]?.[i] ?? set.style;
const players = () => castOf(drill(), formId()).men.map((m, i) => ({ i, ...m.home, front: m.front, defend: m.defend, style: styleOf(i), walk: castOf(drill(), formId()).walk?.[i] }));
const redraw = () => { inRoom(); menu.draw({ ...set, ...app, snipers, purse, brush: { ...pen, by: null, tip: null, any: art.list.length > 0, full: art.full, sel: !!art.sel, base: art.last() }, pulls: set.coach, picNow: pictureOf(set.picture, set.fine), picAt: renderer.xr.isPresenting ? pic.at : null, picLate: pic.watch.share, smooth: Object.entries(smooth), picRate: renderer.xr.getSession()?.frameRate ?? null, copies: kept2.list, lost: kept2.lost, full: kept2.full, at: location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'Mac' : 'web', fix, arcade, album, given: fansNow, icejob, daily: days, routes: routes2, lessons, juggles, outs, gazes, course: { C: course, say: CO.sayOf(course) || (course.old.length ? 'Once more?' : 'New to you') }, floor: area.size ? `${area.size.w.toFixed(1)} by ${area.size.l.toFixed(1)} meters` : '', small2: scaleFor(area.size) < 1, week: weekly = WK.fresh(weekly), fame, front, bye: app.page === 'farewell' ? app.bye : null, shelf: { past: league.past, career: league.career, fame, arcade, stars: coach.stars, goals: coach.goals, courses: course.old, awards: prizes }, vr: renderer.xr.isPresenting, paused, talks: !talk.failed, mic: ANNOUNCERS[atMic], today: dayOf(), reacts, reads: reads2, climbs, weeks, records: records(), streak: streak(), kept: app.page === 'backup' ? BK.aboutText(BK.about(BK.from(localStorage))) : '', record: S.record(games), plan: league.plan, season: league.now, own1: league.own, mode: league.at, career: league.career, cplan: league.cplan, coach, you: reads(), aims: set.aims !== 'off', task: app.page === 'scout' && league.now ? taskText(taskNow()) : '', paints: PAINTS.map((_, i) => i).filter(i => owns(coach, 'paint', i)), past: league.past, league: teamsNow(), tally, notes: { weak: weakNote(), hidden: seenNote() }, trend: (d, l) => S.trend(rounds, d, levelKey(l)), places: allPlaces(), written: notes, keeps, speaks: !!renderer.xr.getSession()?.isSystemKeyboardSupported, forms: formsOf(drill()), form: formId(), men: players().filter(m => !m.defend && !m.front), own: players().filter(m => m.defend || m.front), result: game.result, space: !game.locker && renderer.xr.isPresenting && !area.ok && area.known && tooSmall(area.size) ? area : null, ...(game.locker ? { page: 'locker', locker: game.locker } : {}) }); };
// Your dressing room (room.js): there while its page is open. The rink goes out of sight, and what you wear stands on its stand.
// The menu hangs in it too, except on the pages where you choose something that you see on the ice.
let beardNow = 0; function grow(n) { beardNow = n; bodies.slice(SQUAD, REFS).forEach((b, i) => { b.grown = n; b.beard(n, HAIR[i % HAIR.length]); }); } // playoff beards (beards.js)
const HAIR = [0x3a2a1c, 0x14110f, 0xb98a4a, 0x6b3d22], mates = makeMates(), signOf = id => { const k = id.slice(id.indexOf(':') + 1); if (id === 'page:gear') return ['Your gear', 'Press to change it']; if (id === 'page:front') return [front.name, 'Press to read it']; if (id === 'go:career') { const D = league.career?.duel; return D && [`#${D.no} ${D.name}, the other goalie`, hisWords(D)]; } if (id === 'start') return app.page === 'main' ? ['To the ice', `${set.shots} shots: ${drill().name}`] : null; if (id.startsWith('mask:')) { const m = MASKS.find(m => m.id === k), mine = owns(coach, 'mask', k); return m && [m.name, mine ? k === set.mask ? 'You wear this one' : 'Press to wear it' : howToGet(coach, 'mask', k)]; } const s = keeps.find(s => String(s.id) === k); return s ? [titleOf(s), 'Press to watch it'] : null; };
const den = buildRoom(scene, signOf), onIce = () => /^(club|look|team)$/.test(app.page === 'keys' ? app.typing?.from : app.page), roomAt = r => (den.on && (game.mode !== 'menu' || /^(main|room|shop)$/.test(app.page)) && !ray.intersectObject(menu.mesh)[0] ? den.at(r) : null), into = r => { const id = roomAt(r); return id === 'start' && app.page !== 'main' ? null : id; }; let hid = null, noRoom = false;
function inRoom() {
  const rest = game.phase === 'locker'; if (!rest) beardNow = growthOf(league.now); if (!rest && (game.mode !== 'menu' || noRoom || onIce())) return leaveRoom(); // rest: between two periods, the game waits outside
  try {
    den.open({ club: { ...(league.career?.club ?? set.clubs[1]), paint: set.clubs[1].paint }, gear: set.gear, mask: set.mask, has: id => owns(coach, 'mask', id), trophies: trophiesOf({ past: league.past, career: league.career, fame, arcade, stars: coach.stars, goals: coach.goals, courses: course.old, awards: prizes }), saves: onWall(keeps), left: set.gloveLeft, goods: MO.inTheRoom(purse), mates: !rest, rival: !!rival(), front });
    if (rest && !hid) { const stay = [rig, menu.mesh, den.group]; hid = scene.children.filter(o => !stay.includes(o) && !o.isLight && o.visible); hid.forEach(o => { o.visible = false; }); bodies.forEach(b => b.show(false)); }
    const s = set.gloveLeft ? -1 : 1, { x, z, yaw } = STAND, turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw), tall = game.standY, at = (a, b, c) => new T.Vector3(a, b, c).applyQuaternion(turn).add(new T.Vector3(x, 0, z)), eyes = at(0, 1.56, 0); gear.hands(set.gloveLeft); gear.squeeze(0); gear.seeThrough(false); gear.bodied = true; gear.show(true);
    for (const [o, f, p] of [[gear.glove, FACE.glove, at(s * 0.42, 0.95, -0.27)], [gear.blocker, FACE.blocker, at(-s * 0.4, 0.84, -0.25)]]) { o.position.copy(p); o.quaternion.copy(f[o.scale.x]).premultiply(turn); }
    game.standY = 1.62; try { follow({ x: eyes.x, y: eyes.y, z: eyes.z }, 0, yaw, { x: 0, z: 0.04 }, wristsNow(), true); } finally { game.standY = tall; } den.stand(eyes, turn, stands.neck);
  } catch (e) { console.warn('dressing room:', e.message); noRoom = !rest; leaveRoom(); if (app.page === 'room') app.page = 'extras'; } // never at the cost of the picture: from then on the menu hangs in the rink
}
const rival = () => (league.career?.duel?.on ? league.career.duel : null); // the other goalie of your team, on his bench
function leaveRoom() { if (!hid && !den.on) return; den.close(); mike.visible = false; hid?.forEach(o => { o.visible = true; }); hid = null; bodies.forEach(b => b.rest(null)); gear.bodied = renderer.xr.isPresenting; gear.show(false); dress(); }
const atHome = () => den.on && game.mode === 'menu';
// The reporter with a microphone, beside the board while the interview is open.
const mike = new T.Group(); mike.add(new T.Mesh(new T.CylinderGeometry(0.017, 0.013, 0.17, 12).translate(0, 0.05, 0), new T.MeshLambertMaterial({ color: 0x1c2227 })), new T.Mesh(new T.SphereGeometry(0.034, 14, 10).translate(0, 0.155, 0), new T.MeshLambertMaterial({ color: 0x39424a })), new T.Mesh(new T.BoxGeometry(0.062, 0.05, 0.062).translate(0, 0.105, 0), new T.MeshBasicMaterial({ color: 0xffd447, fog: false }))); mike.visible = false; scene.add(mike);
const asked = { on: false }, SUIT = [0x66717c, 0x66717c, 0x1c2227, 0x1c2227];
function reporter(h) {
  const b = bodies[REFS - 1], P = game.result?.match?.press, on = atHome() && app.page === 'press' && !!P; if (!on) { if (asked.on) { asked.on = mike.visible = false; b.suit(null); b.show(false); b.shaft.visible = b.blade.visible = true; } return; }
  const x = 1.28, z = -1.42, yaw = Math.atan2(h.x - x, h.z - z), S = standing('point'), out = 0.03 * Math.sin(clock * 1.3), arms = { L: { x: 0.13, y: 1.12, z: 0.3 }, R: { x: -0.2, y: 1.34 + out * 0.3, z: 0.56 + out } }; if (!asked.on) { asked.on = true; b.suit(SUIT); b.near(0); b.show(true); b.shaft.visible = b.blade.visible = false; }
  if (!b.group.visible) b.show(true); b.shaft.visible = b.blade.visible = false; movePlayer(b, { ...S, x, z, yaw, tall: 1, straight: 1, lean: 0.02 * Math.sin(clock * 0.7), look: { x: h.x, y: h.y, z: h.z }, arms, stick: null }, clock); const s = Math.sin(yaw), c = Math.cos(yaw), a = arms.R; mike.visible = true; mike.position.set(x + a.x * c + (a.z + 0.05) * s, a.y - 0.03, z - a.x * s + (a.z + 0.05) * c); mike.rotation.set(0, yaw, 0); mike.rotateX(0.5);
}
function sitIn(dt) { // the men on the benches, each frame
  clock += dt; const h = headPos(), d = camera.getWorldDirection(aimV), D = rival(), poses = mates.step(dt, { x: h.x, y: h.y, z: h.z, dx: d.x, dz: d.z }); bodies.forEach((b, i) => { const k = i - SQUAD, on = k >= 0 && k < poses.length; if (b.group.visible !== on) b.show(on); if (!on) return; if (k === 1 && b.seat !== (D?.no ?? 0)) { b.seat = D?.no ?? 0; b.wear(D ? String(D.no) : null); } b.rest(HAIR[k]); if (b.grown !== beardNow) { b.grown = beardNow; b.beard(beardNow, HAIR[k]); } b.near(0); b.shaft.visible = b.blade.visible = false; movePlayer(b, poses[k], clock); }); reporter(h);
}
// The rink is not drawn while you are in there. Only for this picture: what is shown or built out there in the meantime stays as it is.
function draw() { const gone = atHome() ? building.filter(o => o.visible && !o.isLight) : []; for (const o of gone) o.visible = false; try { renderer.render(scene, camera); } finally { for (const o of gone) o.visible = true; } }
function setMode(m) { endSong(); litter.show([]); if (m !== 'play') { calmCrowd(); bottle.close(); mascot.show(false); game.rites = game.beast = null; if (game.glory) { game.glory = game.lift = null; chalice.hide(); rain.end(); gear.stick.visible = true; } } if (m !== 'fame') fameOff(); if (asked.on) { app.page = app.page === 'press' ? 'paper' : app.page; reporter(headPos()); }
  if (m !== 'menu') leaveRoom(); if (m !== 'play') iceOff();
  if (m !== 'play') { if (fists.on) { fists.on = false; mitts.show(false); fists.flat?.forEach(f => { f.visible = false; }); } $('rest').hidden = true; endSong(); endShine(); intro.close(); standOff(); if (game.work?.bout) { flock.close(); cast = null; } silence(); giveBack(); game.react = game.work = game.spree = game.locker = null; lights.close(); glass.close(); marks.close(); ghost3.hide(); game.ghost = null; } game.mode = m; dress(); menu.mesh.visible = m === 'menu'; gear.bodied = renderer.xr.isPresenting; gear.show(m === 'play'); score.mesh.visible = m === 'play' || m === 'show' || m === 'fame' || m === 'scene'; if (m !== 'scene') sceneOff(); replay.close(); if (m !== 'play') { game.match = null; show.close(); crowd(0); $('stop').textContent = 'Stop round'; $('again').textContent = 'Watch it again'; game.phase = ''; game.film = null; $('again').hidden = true; game.offered = false; }
  seat2(false); game.cut2 = null; intro.veil(0); rig.position.y = 0; down.ready = down.was = down.on = false; down.k = 0; hands.forEach(h => { h.line.visible = m === 'menu'; }); puck.show(false); $('stop').hidden = !(m === 'play' && !renderer.xr.isPresenting);
}
function toMenu(result = null) { if (!result && !app.back && !toMenu.fresh) { toMenu.fresh = true; let seen = null; try { seen = localStorage.getItem(SEEN); stash(SEEN, FRESH.v); } catch {} if (isFresh(seen, rounds.length > 0 || games.length > 0)) app.back = 'fresh'; } giveBack(); game.shownAt = clock; wear(); setCast(drill()); score.hint(''); if (!result) team.forEach(m => { m.play = null; }); game.result = result; say.blur(); Object.assign(app, { home: false, page: result?.match ? result.match.press ? 'press' : result.match.paper ? 'paper' : 'stars' : result?.session ? 'session' : result ? 'main' : app.back ?? 'main', back: null, span: 'round', say: '', held: null, sure: false, from0: 0 }); setMode('menu'); if (result?.match) mates.mood(Math.sign(result.match.score?.[1] - result.match.score?.[0]) || 0); redraw(); if (!result) score.draw('I Gooli!', 'Pick a drill to begin'); lookForUpdate(); }
// The keyboard page. done: what to do with the text.
function type(title, was, max, done) { app.typing = { title, text: was, max, done, from: app.page }; app.page = 'keys'; }
// The headset's own keyboard writes into a field of the page nobody sees; it also takes dictation. Not every browser has one in VR: then there is ours.
const say = $('say'); say.addEventListener('input', () => { if (!app.typing) return; app.typing.text = say.value.replace(/\s+/g, ' ').slice(0, app.typing.max); redraw(); });
function ownKeyboard() { say.value = app.typing.text; say.blur(); say.focus(); }
// Something is wrong or missing: what you write, and what was going on.
function keepNote(text) {
  if (!text) return; readNotes(); const { drill, level, speed, skate, pass, shots, style, replay, review, sounds, gloveLeft, tapDown } = set, r = rounds.at(-1);
  notes = addNote(notes, noteOf(text, { version: app.version, vr: renderer.xr.isPresenting, set: { drill, level: LEVELS[level].name, form: formId(), speed, skate, pass, shots, style, replay, review, sounds, gloveLeft, tapDown }, lastRound: r ? { drill: r[1], shots: r[4], saves: r[5] } : null, went: [...went], trace: trace.slice(-5) }));
  try { stash(NOTES, JSON.stringify(notes)); app.say = 'Saved.'; } catch { app.say = 'It could not be saved: the browser is full.'; }
}
function key(k, own = false) { // own: from a real keyboard, as it is
  const T = app.typing; if (!T) return; if (k === 'done' || k === 'cancel') { app.page = T.from; app.typing = null; say.blur(); if (k === 'done') T.done(T.text.trim()); }
  else if (k === 'headset') return ownKeyboard();
  else if (k === 'erase') T.text = T.text.slice(0, -1); else if (T.text.length < T.max) T.text += k === 'space' ? ' ' : !own && T.max > 40 && !/(^|[.!?] ?)$/.test(T.text) ? k.toLowerCase() : k; // a longer text is not all in capitals
}
function leave() { if (game.mode === 'scene') return endScene(); if (game.mode === 'fame') return endFame(); if (game.mode !== 'play') return; if (game.react) return toLights(false); if (game.work?.bout) { app.back = game.work.from; return toMenu(); } if (game.work) return endWork(); if (game.spree) return endSpree(); if (game.match) return leaveMatch(); if (game.back) app.back = game.back; if (game.shots >= game.total) return endRound(); keepRound(true); earnedIt(false); toMenu(); } // after the last shot the round is complete, also during its replay
function press(id) {
  if (game.phase === 'locker') return lockerPress(id); if (!id || game.mode !== 'menu') return; if (catchUp()) return;
  if (id.startsWith('copy:')) { const at = +id.slice(5); if (app.sure !== id) { app.sure = id; return redraw(); } app.sure = false; goBackTo(at).catch(e => { app.say = e.message; redraw(); }); return; } if (id === 'copies:no') { try { stash(GAVE, String(Date.now())); } catch {} kept2.lost = null; return redraw(); }
  if (id === 'space') { area.ok = true; return redraw(); }
  if (id === 'start') return startRound(); if (id === 'play' || id === 'solo') return toGame(quick(id === 'solo')); if (id === 'again') return again(); if (id === 'resume') return carryOn(app.page === 'cup' ? 'cup' : app.page === 'season' ? league.at : 'single');
  if (id.startsWith('say:')) return answered(+id.slice(4)); if (id.startsWith('bye:')) return byePress(id.slice(4)); if (id === 'countdown') return openShow('w' + (weekly.length - 1), true);
  if (id === 'ice:go') { sound('stick'); return openIceJob(); } if (id === 'kids:go') { sound('stick'); return openKids({ club: league.career?.club ? { ...league.career.club, paint: set.clubs[1].paint } : set.clubs[1] }); }
  if (id.startsWith('course:')) return coursePress(id.slice(7)); if (id !== 'again') app.courseGo = null; if (id === 'page:training' && app.viaPlan) id = 'page:plan'; if (id.startsWith('page:')) app.viaPlan = false; if (id === 'shots3') return openShots(); if (id === 'react') return startReact(); if (id === 'outlet') return startOut(); if (id.startsWith('moment:')) return startMoment(id.slice(7)); if (id.startsWith('spree:')) return startSpree(id.slice(6)); if (id === 'fix:clear') { if (app.sure !== 'fix') { app.sure = 'fix'; return redraw(); } fix = { ...fix, list: [] }; app.sure = false; saveFix(); return redraw(); } if (id.startsWith('train:')) return startWork(+id.slice(6)); if (id.startsWith('drillnow:')) return trainOne(id.slice(9), game.result?.match?.season ? 'season' : null);
  if (id.startsWith('place:')) app.place = id.slice(6);
  if (id.startsWith('len:')) set.game.minutes = +id.slice(4); if (id.startsWith('per:')) set.game.periods = +id.slice(4); if (id.startsWith('where:')) { set.game.away = id === 'where:away'; set.game.sky = outsideOf(id.slice(6)); }
  if (id.startsWith('prepmin:')) set.prep = cleanPrep({ ...set.prep, minutes: +id.slice(8) }); if (id.startsWith('prep:')) set.prep = cleanPrep({ minutes: set.prep.minutes || 5, kind: id.slice(5) });
  if (id === 'update') return getNew();
  const sure = app.sure; app.sure = false; app.say = ''; if (/^(club|team|clevel|kit|karea|kpaint|logo|arena|way|lead|lmine|lpo|intro|[sc]\.\w+|season|stab|go|career|offer|aims|mask|duel|cup|nation|star|trade|draft):|^to(season|cup|star)$/.test(id)) { if (leaguePress(id, sure)) return; }
  if (id.startsWith('page:')) { const to = id.slice(5); if (game.result && !/^(main|goals|where|map|bests|paper|stars|coach|sheet|session)$/.test(to)) game.result = null; /* something in the room: the result makes way */ if (to === 'speeds') app.from = ['settings', 'game'].includes(app.page) ? app.page : 'main'; if (to === 'notes') readNotes(); if (to === 'prep') app.from = app.page; if (to === 'shop' && app.page !== 'shop') app.shopFrom = app.page; app.home = to !== 'room' && (app.page === 'room' || app.home && /^(gear|masks|keeps)$/.test(to)); app.page = to; app.dirty = true; app.tryMask = null; if (to === 'masks') app.part = 'all'; }
  if (id.startsWith('pen:')) penPress(id); if (id.startsWith('buy:')) shopPress(id.slice(4), sure); if (id.startsWith('deal:')) app.deal = MO.dealOf(id.slice(5));
  if (id === 'note:new') type('What is wrong or missing?', '', NOTE_MAX, keepNote);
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
  if (/^(set|paint|make|name|key):/.test(id) && /^(gear|masks)$/.test(app.page)) { wearAll(); app.dirty = true; if (app.page === 'masks') app.say = 'You wear the full set now.'; }
  if (id.startsWith('folder:')) app.folder = id.slice(7) || null; // the open folder in the menu
  if (id.startsWith('shown:')) app.shown = app.shown === id.slice(6) ? null : id.slice(6); // and in the stats
  if (id.startsWith('drill:')) { set.drill = id.slice(6); setCast(drill()); }
  if (/^(less|more):/.test(id)) { const k = id.slice(5); set[k] = clampSpeed(k, set[k] + (id[0] === 'l' ? -1 : 1) * SPEEDS[k].step); }
  if (id.startsWith('level:')) set.level = +id.slice(6); if (id.startsWith('level:') || id === 'league') for (const k in SPEEDS) set[k] = LEVELS[set.level][SPEEDS[k].of]; // each league shoots, skates and passes as fast as it does; + and - change that
  if (id.startsWith('form:')) { set.forms[set.drill] = id.slice(5); setCast(drill()); }
  if (id.startsWith('all:')) { set.style = id.slice(4); delete set.styles[styleKey()]; }
  if (id.startsWith('man:')) { const i = id.slice(4); set.styles[styleKey()] = { ...set.styles[styleKey()], [i]: nextStyle(styleOf(i)) }; }
  if (id.startsWith('sounds:')) set.sounds = id.slice(7);
  if (id.startsWith('hand:')) set.gloveLeft = id === 'hand:left';
  if (id.startsWith('replay:')) set.replay = id.slice(7); if (id.startsWith('review:')) set.review = id.slice(7); if (id.startsWith('coach:')) set.coach = id.slice(6); if (id.startsWith('crease:')) set.crease = id.slice(7); if (id.startsWith('rest:')) set.rest = id.slice(5); if (id.startsWith('fists:')) set.fists = id.slice(6); if (id.startsWith('fights:')) set.fights = id.slice(7); if (id.startsWith('puck:')) { set.puck = id.slice(5); puckLook(set.puck, set.hoop === 'on'); } if (id.startsWith('hoop:')) { set.hoop = id.slice(5); puckLook(set.puck, set.hoop === 'on'); } if (id.startsWith('plain:')) { set.plain = id.slice(6); wear(); } if (id.startsWith('brisk:')) set.brisk = id.slice(6); if (id.startsWith('ghost:')) set.ghost = id.slice(6); if (id.startsWith('song:')) { set.song = SO.cleanSong(id.slice(5)); playSong(set.song); } if (id.startsWith('shine:')) set.shine = SO.cleanShow(id.slice(6)); if (id.startsWith('picture:')) { set.picture = id.slice(8); if (set.picture === 'auto') set.fine = null; drawn(); } if (id.startsWith('angle:')) set.angle = id.slice(6); if (id.startsWith('span:')) app.span = id.slice(5);
  if (id === 'hold' || id === 'tap') set.tapDown = id === 'tap';
  if (id === 'menu') { app.page = game.result?.back ?? 'main'; game.result = null; } // the page of the results that was open does not exist without them
  if (id.startsWith('keep:')) { const f = game.result?.best[+id.slice(5)]; if (f) app.say = keepFilm(f); }
  if (id.startsWith('drop:')) { if (sure !== id) app.sure = id; else { const k = id.slice(5); try { localStorage.removeItem(KEEPS + k); again2(); } catch {} keeps = keeps.filter(o => o.id !== k); game.result?.best.forEach(f => { if (f.kept === k) f.kept = null; }); } } // asked twice
  if (id.startsWith('from:')) app.from0 = +id.slice(5);
  if (id.startsWith('watch:')) return openShow(id.slice(6)); if (id === 'high') return openShow('h0', true); if (id === 'reel') return openShow(keeps[0]?.id, true);
  save(); redraw();
}
// Teams and seasons.
const file = () => { const S = league.now; if (S?.champion != null && !S.filed) { S.filed = true; if (league.at !== 'career') league.past = [...league.past, Y.pastOf(S)].slice(-50); if (S.champion === 0) { coach.won = true; saveCoach(); } } saveLeague(); };
function changeClub(f) { // the team that is open on its page
  const { i, league: L } = app.club; if (!L || i === 0 && !league.now) { f(set.clubs[L ? 1 : i]); wear(); if (!L) return; }
  const list = teamsNow().map(c => ({ ...c, paint: [...c.paint] })); f(list[i]); if (league.now) { league.now.clubs = list; if (league.at === 'career' && !i) league.career.club = { ...list[0], level: null }; } else league.clubs = [...list, ...(league.clubs ?? []).slice(list.length)]; saveLeague();
}
// Returns true when there is nothing left to do for the press.
function leaguePress(id, sure) { if (/^season:/.test(id) && (id === 'season:new' ? league.at === 'career' : !league.now)) return; /* nothing to play */
  const [what, to] = id.split(':'), n = +to; if (id === 'toseason') { game.result = null; app.page = 'season'; app.stab = 'table'; }
  else if (id === 'tocup') { game.result = null; app.page = 'cup'; } else if (id === 'tostar') { game.result = null; app.page = 'allstar'; }
  else if (what === 'star') { const S = league.now; if (to === 'go') { league.now = AS.goTo(S); saveLeague(); } else if (to === 'no') { if (!sure) app.sure = true; else { league.now = AS.sayNo(S); app.page = 'season'; saveLeague(); } } else if (to === 'contest' && AS.contestNow(S)) { contest(); return true; } else if (to === 'play' && AS.gameNow(S)) { startMatch(starGame()); return true; } }
  else if (id === 'duel:on' || id === 'duel:off') { league.career = { ...league.career, duel: { ...league.career.duel, on: to === 'on' } }; saveLeague(); }
  else if (id === 'duel:earn') { winBack(); return true; }
  else if (what === 'nation') { if (NATIONS[n]) { league.career = { ...league.career, nation: NATIONS[n].name }; saveLeague(); } }
  else if (what === 'cup') { const C = league.career; if (!C) return; if (to === 'go' && CR.invited(C)) { league.career = CR.goToCup(C); saveLeague(); } else if (to === 'no' && CR.invited(C)) { league.career = CR.sayNo(C); app.page = DR.canBe(league.career) ? 'draft' : 'career'; saveLeague(); } else if (to === 'play' && cupOf() && nextCup(cupOf())) { toGame(cupGame()); return true; } else if (to === 'skip' && cupOf()) { league.career = CR.afterCup(C, reportCup(C.cup)); saveLeague(); } }
  else if (id === 'club:name') type('Name of the team', app.club.league ? teamsNow()[app.club.i].name : set.clubs[app.club.i].name, CLUB_MAX, t => { if (t) changeClub(c => { Object.assign(c, selfOf(c)); c.name = t; }); }); // logo, hall and playstyle stay what they were
  else if (what === 'club' || what === 'team') { app.club = { i: n, league: what === 'team', from: what === 'team' ? 'league' : 'game' }; app.page = 'club'; }
  else if (what === 'clevel') { if (app.club.league) { const own = set.clubs[1].level; changeClub(c => { c.level = n; }); set.clubs[1].level = own; } else { set.clubs[1].level ??= set.level; if (app.club.i) set.clubs[1].level = n; else { set.level = n; for (const k in SPEEDS) set[k] = LEVELS[n][SPEEDS[k].of]; } } }
  else if (what === 'kit') changeClub(c => { c.paint = [...KITS[n].paint]; }); else if (what === 'kpaint') changeClub(c => { c.paint[app.karea] = n; }); else if (what === 'karea') app.karea = n; else if (what === 'logo') changeClub(c => { c.logo = to; }); else if (what === 'arena') changeClub(c => { c.arena = n; }); else if (what === 'way') changeClub(c => { c.style = to; });
  else if (what === 'lead') { app.lead = { ...app.lead, by: to, ...(app.page === 'season' ? { playoff: !!league.now?.playoff?.semis.some(s => s.games.length) } : {}) }; app.page = 'leaders'; } else if (what === 'lmine') app.lead = { ...app.lead, mine: !!n }; else if (what === 'lpo') app.lead = { ...app.lead, playoff: !!n };
  else if (what === 'go') { league.at = to; app.page = 'season'; app.stab = to === 'career' ? 'you' : 'table'; }
  else if (what.startsWith('c.')) { league.cplan = CR.cleanPlan({ ...league.cplan, [what.slice(2)]: n }); saveLeague(); }
  else if (id === 'career:new') { league.career = CR.newCareer(league.cplan, set.clubs[1], Math.floor(Math.random() * 2 ** 31)); app.page = 'season'; app.stab = 'you'; saveLeague(); }
  else if (what === 'offer') { const C = CR.sign(league.career, n, Date.now(), app.deal ?? league.career.deal); if (C !== league.career) { app.deal = null; league.career = C; app.page = 'season'; app.stab = 'you'; saveLeague(); if (C.level === CR.LAST && !coach.pro) { coach.pro = true; saveCoach(); } } }
  else if (what === 'trade') { const S = league.now, C = league.career; if (!C || !NW.takersOf(S, Y.table(S), CR.ratingOf(S).percent).some(o => o.t === n)) return; if (sure !== id) { app.sure = id; return; } giveUp('career'); /* a game you left was for your old team */ const now = NW.tradeYou(S, n), c = now.clubs[0]; league.now = now; league.career = { ...C, club: { ...c, level: null }, strong: Math.max(-1, Math.min(1, c.level - C.level)), now }; app.page = 'season'; app.stab = 'news'; sound('news'); saveLeague(); }
  else if (what === 'draft') { const C = league.career; if (!DR.canBe(C)) return; if (to === 'no') { league.career = DR.later(C); app.page = 'career'; saveLeague(); } else if (to === 'go') { openDraft(); return true; } }
  else if (what === 'aims') set.aims = to; else if (what === 'mask') { app.dirty = true; if (to === 'own' && !painted()) app.page = 'brush'; else if (owns(coach, 'mask', to)) { set.mask = to; app.tryMask = null; wearAll(); } else app.tryMask = to; }
  else if (what === 'intro') set.intro = to; else if (what === 'stab') app.stab = to;
  else if (what.startsWith('s.')) { const k = what.slice(2); league.plan = Y.cleanSetup({ ...league.plan, [k]: k === 'mix' ? to : n }); if (k === 'level' || k === 'mix') league.clubs = league.clubs?.map(c => ({ ...c, level: null })) ?? null; saveLeague(); }
  else if (id === 'season:new') { league.now = Y.newSeason(league.plan, teamsNow(), Math.floor(Math.random() * 2 ** 31)); app.stab = 'table'; saveLeague(); }
  else if (id === 'season:gala') { openAwards(); return true; } else if (id === 'season:play') { if (duelOf() && sits(duelOf())) { app.page = 'season'; return; } toGame(fixture()); return true; } else if (id === 'season:skip') { const was = league.now, N = Y.next(was); league.now = Y.report(was); if (duelOf() && N) { const o = lastOf(was, league.now), long = was.setup.minutes * was.setup.periods; league.career = { ...league.career, duel: hePlayed(duelOf(), { shots: 1.2 * long ** 0.75, goals: o }, was.seed + was.day * 31 + (was.playoff?.day ?? 0) * 977) }; } file(); }
  else if (id === 'season:drop' && league.at === 'career' && HF.worthy(league.career)) { app.bye = HF.lifeOf(league.career, { no: fame[0]?.no ?? 30, name: fame[0]?.name ?? '' }); app.page = 'farewell'; }
  else if (id === 'season:next' || id === 'season:drop' && sure) { try { stash(GAVE, String(Date.now())); } catch {} if (league.at !== 'career') league.clubs = league.now.clubs; league.now = null; saveLeague(); } else if (id === 'season:drop') app.sure = true;
}
// How many goals your team let in, in the game that was just worked out.
function lastOf(was, now) { if (was.day < was.rounds.length) { const m = now.rounds[was.day].find(m => m.a === 0 || m.b === 0); return m.score[m.a === 0 ? 1 : 0]; } const s = (now.playoff.final && (now.playoff.final.a === 0 || now.playoff.final.b === 0) && now.playoff.final.games.length ? [now.playoff.final] : now.playoff.semis).find(s => s.a === 0 || s.b === 0); return s?.games.at(-1)?.score[s.a === 0 ? 1 : 0]; }
// Twenty shots for the coach, to get your place back.
const setPurse = P => { purse = P; coach.goods = P.has; try { stash(MO.PURSE, JSON.stringify(P)); } catch (e) { console.warn('your money:', e.message); } };
function shopPress(id, sure) {
  const o = MO.goodOf(id); if (!o) return; if (!purse.has.includes(id)) { const P = MO.buy(purse, id); if (!P) { app.say = `You need ${MO.euro(o.price - purse.money)} more for this one.`; return; } if (sure !== 'buy:' + id) { app.sure = 'buy:' + id; return; } setPurse(P); app.say = o.kind === 'paint' ? `${o.name} is yours: find it in Your gear.` : `${o.name}: it is yours!`; sound('news'); if (o.kind !== 'cage') return; } else if (o.kind === 'room') return setPurse(MO.putAway(purse, id));
  if (o.kind === 'cage') { if (set.gear.cage === id) delete set.gear.cage; else set.gear.cage = id; wearAll(); app.dirty = true; }
}
function winBack() { const C = league.career, L = LEVELS[C.level]; lend({ drill: 'stand', shots: EARN.shots, level: C.level, speed: L.kmh, skate: L.skate, pass: L.pass, forms: {}, styles: {}, style: 'mixed' }); startRound(); Object.assign(game, { earn: true, back: 'season', redo: () => press('menu') }); score.draw(`Stop ${EARN.saves} of ${EARN.shots}`, 'and the net is yours again', '#ffd447'); }
function earnedIt(whole) { if (!game.earn || !game.shots) return null; game.earn = false; const D = earned(league.career.duel, whole ? game.shots - game.log.filter(e => !e.saved).length : 0); league.career = { ...league.career, duel: D }; saveLeague(); return D.turn === 'you'; }
// All-Star weekend (allstar.js): a contest is a round of skills night in the league of the season, a game is three on three. Nothing of it counts for the season.
function contest() { const S = league.now; lend({ level: S.setup.level }); startSpree(AS.contestNow(S)); Object.assign(game, { contest: true, back: 'allstar', redo: null }); }
function starGame() { const S = league.now, N = AS.gameNow(S), l = AS.levelFor(S), of = k => [LEVELS[l][k], LEVELS[l][k]]; return { star: true, threes: true, heat: 0.2, home: 1, minutes: AS.MINUTES, periods: 1, what: N.what, clubs: AS.clubsFor(N.them), rosters: AS.rostersFor(S, N.them), level: [l, l], kmh: of('kmh'), skate: of('skate'), pass: of('pass') }; }
// A big moment (moments.js): a game that has begun long ago. It counts for nothing but its medal.
function startMoment(id) {
  const K = momentOf(id); if (!K) return; const l = set.level, of = k => [LEVELS[l][k], LEVELS[l][k]], state = stateOf(K); startMatch({ moment: id, solo: !!K.shootout, minutes: TWENTY, periods: 3, heat: 0.6, home: 1, what: K.name, clubs: [away(set.clubs[0], set.clubs[1]), set.clubs[1]], level: [l, l], kmh: of('kmh'), skate: of('skate'), pass: of('pass') }, state && { match: state, log: [], judged: 'open' }); game.asked = true; say2(K.say, YELLOW);
}
function endMoment() {
  const K = game.moment, M = game.match; if (game.film && !game.film.tape) cutFilm(); const r = judgeMoment(K, M), k = keepMoment(arcade.moments, K.id, M.level, r.medal); if (k.first) { arcade = { ...arcade, moments: k.book }; saveArcade(); }
  const line = [wordsFor(K, r, M.score), K.name], { log } = game; score.hint(''); score.draw(...line); if (r.medal) sound('news'); toMenu({ fun: { id: 'moment', title: K.name, big: line[0], won: r.won, medal: r.medal, first: k.first, was: k.was, aims: K.aims, saves: r.saves }, line, saves: log.filter(e => e.saved && !e.post).length, log, speed: Math.round(log.reduce((s, e) => s + e.kmh, 0) / (log.length || 1)), level: LEVELS[M.level].name, gloveLeft: set.gloveLeft, aims: [], stood: [], seen: null, best: game.best, back: 'moments', redo: () => startMoment(K.id) });
}
// A game of the tournament with the national team.
function cupGame() { const T = cupOf(), N = nextCup(T), us = T.clubs[0], them = T.clubs[N.them], l = [them.level, us.level], of = k => l.map(i => LEVELS[i][k]); return { cup: true, heat: N.stage === 'group' ? 0 : 0.5, home: N.home ? 1 : 0, minutes: T.setup.minutes, periods: T.setup.periods, what: N.what, clubs: [away(them, us), us], rosters: [numbersOf(them.name), ROSTER[1]], level: l, kmh: of('kmh'), skate: of('skate'), pass: of('pass') }; }
// A game to play. clubs: [the others, you], as they are dressed; level, kmh, skate, pass: for both, in the same order.
function quick(solo) { // the speeds you set are those of the others; your men are as much faster or slower than usual
  const own = set.clubs[1].level ?? set.level, A = LEVELS[set.level], B = LEVELS[own]; return { solo, ...set.game, home: set.game.away && !set.game.sky ? 0 : 1, what: isOld(set.game.sky) ? `Saturday night, ${THEN}` : set.game.sky ? 'An outdoor game' : 'A friendly game', ...(isOld(set.game.sky) ? { heat: ROUGH } : {}), clubs: [away(set.clubs[0], set.clubs[1]), set.clubs[1]], level: [set.level, own], kmh: [set.speed, B.kmh], skate: [set.skate, B.skate * set.skate / A.skate], pass: [set.pass, B.pass * set.pass / A.pass] };
}
function fixture() { const S = league.now, N = Y.next(S), us = S.clubs[0], them = S.clubs[N.them], l = [them.level, us.level], of = k => l.map(i => LEVELS[i][k]), heat = heatOf(S, N.them, N.stage !== 'season'), { weak } = reads(), aims = set.aims !== 'off' && weak.length > 0; return { season: true, heat, zones: aims ? aimAt(weak, them.level) : undefined, plan: aims ? weak[0] : null, task: taskNow(), home: N.home ? 1 : 0, sky: N.sky ?? null, minutes: S.setup.minutes, periods: S.setup.periods, what: N.sky ? `Outdoor game! ${N.what}` : heat >= RIVAL ? `Rivals! ${N.what}` : N.what, clubs: [away(them, us), us], rosters: [NW.rosterOf(S, N.them), NW.rosterOf(S, 0)], own: [NW.numbersNow(S, N.them), NW.numbersNow(S, 0)], stars: SN.starsOf([them, us]).map((s, t) => (NW.starIn(S, t ? 0 : N.them) ? s : null)), level: l, kmh: of('kmh'), skate: of('skate'), pass: of('pass') }; }
const usual = () => (game.spree ? game.spree.hint() + (renderer.xr.isPresenting ? '    A or X: stop' : '') : game.work?.bout ? prepHint() : game.work ? `Part ${game.work.i + 1} of ${game.work.parts.length}, ${mmss(Math.max(0, game.work.parts[game.work.i].seconds - game.work.t))} left${renderer.xr.isPresenting ? '    A or X: stop' : ''}` : renderer.xr.isPresenting ? `Triggers: ${set.tapDown ? 'tap down / up' : 'go down'}, close catcher    A or X: menu` : ''); // the line below the score
function startRound() {
  Object.assign(game, { work: null, spree: null, moment: null, contest: false, earn: false, back: null, redo: null, practice: false, entry: null, total: set.shots, shots: 0, saves: 0, posts: 0, knocks: 0, knocker: '', knockAt: 0, miss: null, touched: null, log: [], result: null, before: null, standY: Math.max(1, headPos().y) }); try { if (haunted() && !ghost3.group) { ghost3.warm(); renderer.compile(ghost3.group, camera, scene); } } catch (e) { console.warn('the ghost:', e.message); }
  game.best = []; tape.clear(); setCast(drill()); team.forEach(m => { m.play = null; }); mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting);
  game.film = null; score.hint(usual()); setMode('play'); score.draw('Get ready', `${drill().name}, ${set.shots} shots`); game.phase = 'wait'; game.t = -1.2; game.last = -1;
}
// Once more, from the results: the same drill, training or kind of game.
function again() { const r = game.result, G = r?.match; if (!r) return; if (G) return G.star ? press('tostar') : G.cup ? press('tocup') : G.season ? press('toseason') : startMatch(quick(!G.periods)); (r.redo ?? startRound)(); }
/* Rounds with rules of their own: the goals to fix, puck storm and the three contests. They say what comes next (nextShot) and hear how it went (finish). */
const quickly = () => (game.spree ? !!game.spree.rapid : !!drill().rapid || !!game.work?.bout); // no rest between the shots
function startSpree(id) {
  if (/^(routes|eyes)$/.test(id) && !renderer.xr.isPresenting) { app.say = 'This one needs the headset.'; return redraw(); } const level = id === 'daily' ? DAYS : set.level, L = LEVELS[level], S = id === 'daily' ? makeDaily({ day: dayOf(), was: dayIn(days, dayOf()) }) : id === 'routes' ? makeRoutes({ level, size: area.size }) : id === 'lesson' ? LS.makeLesson({ level, vr: renderer.xr.isPresenting, k: scaleFor(area.size) }) : id === 'eyes' ? makeEyes({ level }) : id === 'juggle' ? JG.makeJuggle({ level, pause: set.pause }) : id === 'read' ? makeRead({ level }) : id === 'climb' ? makeClimb({ was: climbs.at(-1)?.[1] ?? null }) : id === 'fix' ? makeFix(fix.list) : id === 'storm' ? makeStorm({ level }) : makeSkill(id, { level }); if (id === 'fix' && !fix.list.length) { app.page = 'tofix'; return redraw(); } if (id === 'daily' && S.over()) return redraw();
  lend({ drill: id === 'fix' ? set.drill : S.now().drill, level, forms: {}, styles: {}, style: 'mixed', speed: L.kmh, skate: L.skate, pass: L.pass }); startRound(); S.was = fix; Object.assign(game, { spree: S, total: Infinity, t: -1.8, back: { fix: 'tofix', storm: 'storm', read: 'read', climb: 'climb', routes: 'routes', daily: 'daily', lesson: 'lesson', juggle: 'juggle', eyes: 'eyes' }[id] ?? 'skills', redo: () => startSpree(id) }); score.hint(usual()); score.draw(S.title, id === 'fix' ? 'The same shots again' : S.now().name, '#ffd447'); if (id === 'lesson') { if (set.vol.voice) { talk.use('coach'); talk.load(); } }
}
// The next goal to fix, just as it was: the same drill, or the shooter out of a game.
function nextFix() {
  const S = game.spree; for (let e; (e = S.next());) try {
    const { P, men, group } = shotOf(e); if (!men) lend({ drill: e.drill, forms: { [e.drill]: e.o.form } }); cast = null; if (men) { cast = { men, groups: [[0]] }; seat(men); } else setCast(drill()); team.forEach(m => { m.play = null; });
    game.last = group; for (const j in P.men) Object.assign(team[j], { play: P.men[j], t: -0.9 * P.rate }); Object.assign(game, { plan: P, active: team[P.shooter], shot: P.shot, miss: null, phase: 'rush', pass: -1 }); puck.show(true); puck.puck.rotation.set(0, 0, 0); score.hint(usual()); score.draw(placeName(e), fixText(e), '#ffd447'); return;
  } catch (err) { console.warn('a goal to fix:', err.message); S.skip(); } // an old one that cannot be planned any more
  endSpree();
}
function endSpree() {
  const S = game.spree, { back, redo, log } = game; cutFilm(); if (!log.length && !S.shots && !S.saves) { app.back = back; return toMenu(); } if (/read|climb|routes|lesson|juggle|eyes/.test(S.id)) return toReader(S); if (S.id === 'daily') { app.back = 'daily'; if (S.over()) sound('news'); return toMenu(); } if (game.contest) { league.now = AS.afterContest(league.now, S.result().value); saveLeague(); app.back = 'allstar'; sound('news'); return toMenu(); } let fun, line;
  if (S.id === 'storm' && S.over()) ticked('spree:storm'); if (S.id === 'fix') { fun = { id: 'fix', title: S.title, fixed: S.fixed(), queue: S.queue.filter(q => q.shots), left: fix.list.length }; line = [S.line(), 'Goals to fix']; }
  else { const r = S.result(), k = keepResult(arcade, r); arcade = k.book; saveArcade(); fun = { ...r, id: S.id, title: S.title, big: S.line(), first: k.first, was: k.was }; line = [S.line(), k.first ? 'A new record!' : S.title]; }
  score.hint(''); score.draw(...line); if (fun.first || fun.medal || fun.fixed) sound('news'); const on = log.filter(e => !e.post);
  toMenu({ fun, line, saves: on.filter(e => e.saved).length, log, speed: Math.round(log.reduce((s, e) => s + e.kmh, 0) / (log.length || 1)), level: LEVELS[set.level].name, gloveLeft: set.gloveLeft, aims: [], stood: [], seen: null, best: game.best, back, redo });
}
// The drill your coach chose, with its own number of shots. back: the page to return to.
function trainOne(id, back = null) { lend({ drill: id, shots: 20 }); startRound(); game.back = back; game.redo = () => trainOne(id, back); }
/* A training of several drills, one after the other, by the clock (session.js). Each part is kept as a round of its own. */
function startWork(minutes) {
  const { spots, weak } = reads(), parts = sessionFor(minutes, { weak, day: dayOf() }).map(p => ({ ...p, log: [] })); startRound(); game.work = { parts, i: 0, t: 0, minutes, best: [], speed: set.speed, before: Object.fromEntries(spots.filter(o => o.percent != null).map(o => [o.zone, o.percent])) }; startPart();
}
function startPart() {
  const W = game.work, p = W.parts[W.i], { best } = W; lend({ drill: p.drill, speed: clampSpeed('speed', W.speed * p.pace, set.level) }); W.t = 0; W.said = false;
  Object.assign(game, { total: Infinity, shots: 0, saves: 0, posts: 0, knocks: 0, miss: null, log: p.log, entry: null, film: null, best, before: null, practice: false, told: false, phase: 'wait', t: W.bout && W.i ? -4.5 : W.i ? -3.5 : -3, last: -1 }); tape.clear(); if (W.bout) callMen(); else { setCast(drill()); team.forEach(m => { m.play = null; }); } puck.show(false); score.hint(usual()); score.draw(p.title, p.note, '#ffd447'); if (W.i) { sound('news'); inHands('both', h => pulse(h, 0.4, 160)); }
}
const partOver = () => game.work && game.work.t >= game.work.parts[game.work.i].seconds;
function nextPart() { const W = game.work; W.best = game.best; keepRound(false); if (++W.i < W.parts.length) startPart(); else if (W.bout) endPrep(); else endWork(true); }
function endWork(whole = false) { // whole: all of its parts are played
  const plan = onCourse(); if (whole) ticked('train:' + game.work.minutes);
  const W = game.work; cutFilm(); keepWeek(); if (!whole) keepRound(true); const log = W.parts.flatMap(p => p.log), on = log.filter(e => !e.post), saves = on.filter(e => e.saved).length; if (!log.length) { app.back = plan ?? 'training'; return toMenu(); }
  const line = [`${S.percent(saves, on.length) ?? 0}%`, `${W.minutes} minutes, ${saves} saves of ${on.length}`]; score.hint(''); score.draw(...line);
  toMenu({ line, saves, log, session: sumUp(W.parts, W.before), back: plan ?? 'training', redo: () => startWork(W.minutes), speed: Math.round(log.reduce((s, e) => s + e.kmh, 0) / log.length), level: LEVELS[set.level].name, gloveLeft: set.gloveLeft, aims: S.aimsOf(log), stood: S.stoodOf(log), seen: null, best: game.best });
}
/* The warm-up before a game (prep.js): the same, but your own team shoots, nothing is replayed or kept, and then the game begins. */
function toGame(bout) {
  if (!set.prep.minutes || bout.solo) return startMatch(bout); const parts = prepFor(set.prep).map(p => ({ ...p, log: [] })), us = bout.level[1], from = bout.cup ? 'cup' : bout.season ? 'season' : 'game'; startRound(); talk.use(atMic); talk.load();
  bout = plainly(bout); lend({ level: us, skate: bout.skate[1], pass: bout.pass[1] }); wear(bout.clubs, bout.home, true, bout.sky); const nos = (bout.rosters ?? ROSTER).map(l => l.flat().slice(0, ALL));
  try { show.open(gearNow(), bout.clubs, true); show.officials.forEach(o => o.show(false)); flock.open(bout.clubs, nos); } catch (e) { console.warn('warm-up:', e.message); } // before your men get the bodies of the others
  bodies.kit([bout.clubs[1], bout.clubs[1]].map(c => kits3([c, c])[1])); worn = null; game.work = { nos: nos[1], hall: makeWarmup({ skate: bout.skate[1] }), ids: [], dress: [], bout, from, parts, i: 0, t: 0, minutes: set.prep.minutes, best: [], speed: bout.kmh[1], before: {} }; startPart(); prepButtons();
}
// The men for the next part come out of the others, another line each time: they skate to their places, and the ones before them go back to the rest.
function callMen() {
  const W = game.work, was = Object.fromEntries(W.ids.map((id, i) => [id, { x: team[i].pose.x, z: team[i].pose.z, yaw: team[i].pose.yaw }])), first = !W.i; cast = null; setCast(drill()); team.forEach(m => { m.play = null; }); const n = team.length;
  W.ids = team.map((_, i) => (W.i * 5 + i) % ALL); W.hall.call(W.ids, team.map(m => { const p = idlePose(m.man); return { x: p.x, z: p.z }; }), first, was); W.dress = team.map((m, i) => () => m.body.wear(W.nos[W.ids[i]])); if (first) W.dress.splice(0).forEach(f => f()); W.seated = first; if (!first) team.forEach(m => m.body.show(false)); return n;
}
function stepAll(dt) { // the whole hall: everybody who is not shooting at you
  const W = game.work; if (!W.seated && game.t > -0.12) { W.seated = true; W.dress.splice(0).forEach(f => f()); W.hall.seated(); team.forEach(m => m.body.show(true)); } W.dress.shift()?.();
  flock.work(); W.hall.step(dt, W.seated ? team.map(m => m.pose).filter(Boolean) : []); flock.step(W.hall.men); for (const m of team) if (m.pose) m.body.near(Math.hypot(m.pose.x, m.pose.z)); show.far(W.hall.far); for (const h of W.hall.heard) sound(h.k, h.at, h.loud);
}
const prepLeft = () => { const W = game.work; return W.parts.reduce((s, p, i) => s + (i < W.i ? 0 : p.seconds), 0) - W.t; }, prepHint = () => `${game.work.parts[game.work.i].title}, ${mmss(Math.max(0, prepLeft()))} left${renderer.xr.isPresenting ? '    B or Y: game    A or X: leave' : ''}`;
function prepButtons() { const xr = renderer.xr.isPresenting, a = $('again'); if (xr) return; $('stop').textContent = 'Leave'; a.textContent = 'Start the game'; a.hidden = false; }
function endPrep() { const { bout } = game.work; flock.close(); cutFilm(); silence(0.8); crowd(0); giveBack(); game.work = null; sound('goal'); inHands('both', h => pulse(h, 0.4, 250)); startMatch(bout); }
// The hall fills up, and the music plays round and round.
function stepPrep(dt) { const W = game.work; try { stepAll(dt); } catch (e) { if (!W.said2) { W.said2 = true; console.warn('warm-up:', e.message); } flock.close(); W.seated = true; team.forEach(m => m.body.show(true)); } // never at the cost of the picture
  W.all = (W.all ?? 0) + dt; const t = W.all % SONG; if (t < W.song) silence(0.1); W.song = t; music(t, 0.4); crowd(0.02 + 0.05 * Math.min(1, W.all / (W.minutes * 60))); W.tick = (W.tick ?? 0) - dt; if (W.tick <= 0) { W.tick = 1; score.hint(prepHint(), true); } }
/* The reaction trainer (react.js): no puck and no shooters, only you and the lights. */
const lights = buildLights(scene), glass = buildGlass(scene);
/* Read the shot (reader.js): the picture stands still as the puck leaves the blade. A hand on the glass and its trigger, or a press on a screen, is your answer; then the puck flies on. */
const handsNow = () => (renderer.xr.isPresenting ? [['glove', gear.glove, POCKET], ['blocker', gear.blocker, BOARD]].map(([name, o, p]) => ({ name, p: inGear(o, p) })) : [{ name: 'glove', p: pointedAt() }]), GLASS = new T.Plane(new T.Vector3(0, 0, 1), 0), pointedAt = () => { const { z } = game.ask; GLASS.constant = -z; ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(GLASS, hitP) ? { x: hitP.x, y: hitP.y, z } : { x: 0, y: 1, z }; };
const pressing = name => (renderer.xr.isPresenting ? !!handFor((name === 'glove') === set.gloveLeft ? 'left' : 'right')?.src.gamepad?.buttons?.[0]?.pressed : mouse.held || mouse.tap);
function freeze(s) { const z = renderer.xr.isPresenting ? READ.pane : READ.flat; game.phase = 'read'; mouse.tap = false; game.ask = { s, z, t: 0, done: null, held: { glove: true, blocker: true } }; glass.open(mouth(z)); if (!renderer.xr.isPresenting) gear.show(false); puck.set(s.from); sound('news'); score.draw('Where does it go?', renderer.xr.isPresenting ? 'Dot on that spot, and the trigger' : 'Press on that spot', YELLOW); }
function stepRead(dt) {
  const A = game.ask, S2 = game.spree; A.t += dt; if (A.fly != null) { A.fly += dt; puck.set(L.puckAt(A.s, Math.min(A.fly, A.s.time + 0.03))); if (A.fly > A.s.time + 0.5) { glass.close(); gear.show(true); nextUp(); } return; }
  if (A.done) { if (A.t > READ.show) { A.fly = 0; letGo(A.s.from); sound(A.s.type === 'slap' ? 'slap' : 'wrist', A.s.from); } return; }
  const list = handsNow().map(h => ({ ...h, at: onGlass(h.p, A.z) })); glass.dots(list.map(h => h.at)); for (const h of list) {
    const on = pressing(h.name); if (!on) A.held[h.name] = false; else if (!A.held[h.name]) { const j = S2.answer(A.s, h.at); mouse.tap = false; A.done = j; A.t = 0; glass.dots([h.at], j.ok ? 0x5fd38a : 0xff6b74); glass.answer(j.at, j.ok); sound(j.ok ? 'nice' : 'stick'); inHands(h.name, o => pulse(o, j.ok ? 0.7 : 0.3, j.ok ? 160 : 60)); score.draw(S2.line(), `${j.ok ? 'Right' : 'No'}: ${L.ZONE_NAMES[A.s.zone]}, ${j.cm} cm off`, j.ok ? GREEN : RED); score.hint(usual(), true); return; } }
}
// How a round of the two ended: each has a page of its own.
function toReader(S) {
  if (S.over()) ticked('spree:' + S.id, S.id === 'climb' ? S.result().level : null);
  const vr = renderer.xr.isPresenting; if (S.id === 'read') { app.back = 'read'; app.lastRead = S.list; const r = roundOfRead(S.list, set.level, vr); reads2 = [...reads2, r].slice(-500); try { stash(READS, JSON.stringify(reads2)); } catch {} }
  else if (S.id === 'routes') { app.back = 'routes'; app.lastRoutes = S.list; if (S.list.length) { routes2 = [...routes2, roundOfRoutes(S.list, set.level)].slice(-500); try { stash(ROUTES, JSON.stringify(routes2)); } catch {} } }
  else if (S.id === 'eyes') { app.back = 'eyes'; app.lastEyes = S.list.length ? sumEyes(S.list) : null; const r = roundOfEyes(S.list, set.level); if (r) { gazes = [...gazes, r].slice(-500); try { stash(EYES, JSON.stringify(gazes)); } catch {} } }
  else if (S.id === 'lesson') { app.back = 'lesson'; app.lastLesson = S.list; app.lastVr = S.vr; if (S.list.length) { lessons = [...lessons, LS.roundOfLesson(S.list, set.level, S.vr)].slice(-500); try { stash(LS.LESSONS, JSON.stringify(lessons)); } catch {} } toMenu(); if (S.over()) coachSpeaks(LS.lastWords(S.list)); return; }
  else if (S.id === 'juggle') { app.back = 'juggle'; app.lastJuggle = S.list.length ? JG.sumJuggle(S.list, S.pause) : null; if (S.list.length) { const best = JG.bestOf(juggles, set.level, S.pause)?.[1] ?? -1; juggles = [...juggles, JG.roundOfJuggle(S.list, S.gap, set.level, S.pause)].slice(-500); try { stash(JG.JUGGLE, JSON.stringify(juggles)); } catch {} if (S.over() && S.points > best) sound('news'); } }
  else { app.back = 'climb'; const r = S.result(); app.lastClimb = r; if (r.whole) { climbs = [...climbs, roundOfClimb(r, vr)].slice(-500); try { stash(RISE, JSON.stringify(climbs)); } catch {} if (r.was != null && r.level > r.was) sound('news'); } } toMenu();
}
function startReact() {
  Object.assign(game, { work: null, spree: null, back: null, redo: null, practice: false, total: Infinity, shots: 0, log: [], result: null, before: null, film: null, best: [], standY: Math.max(1, headPos().y) }); mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting); setMode('play'); bodies.forEach(b => b.show(false)); score.hint(renderer.xr.isPresenting ? 'A or X: stop' : ''); score.draw('Get ready', 'Touch each light with either hand'); game.phase = 'react'; game.react = makeReact({ places: placesFor(headPos(), game.standY, !renderer.xr.isPresenting) }); lights.open(game.react.places); game.reactEnd = null;
}
function stepReact(dt) {
  const R = game.react, inVR = renderer.xr.isPresenting; moveGear(dt); const now = shapes(dt); game.before = now; let hit = null;
  for (const e of R.step(dt, [['glove', gear.glove, POCKET], ['blocker', gear.blocker, BOARD]].map(([name, o, p]) => ({ name, ...(inVR ? inGear(o, p) : { x: o.position.x, y: o.position.y, z: o.position.z }) })))) {
    if (e.k === 'on') sound('stick', R.places[e.i], 0.7); // from its side: a light you do not see can be heard
    else if (e.k === 'hit') { hit = { i: e.i, ok: true }; sound('glove'); inHands(e.hand, h => pulse(h, 0.6, 60)); score.draw(`${e.ms} ms`, `${R.list.length} of ${R.n}, ${e.hand}`, GREEN); } else if (e.k === 'miss') { hit = { i: e.i, ok: false }; score.draw('Too late', `${R.list.length} of ${R.n}`, RED); } else if (e.k === 'done') game.reactEnd = 0.9;
  }
  lights.step(dt, R.now, hit); if (game.reactEnd != null && (game.reactEnd -= dt) <= 0) toLights(true);
}
function toLights(done) {
  const { list } = game.react, vr = renderer.xr.isPresenting; app.back = done ? 'react' : 'training'; if (done) { app.lights = { list, vr }; const r = reactRound(list, vr); if (r[1]) { reacts = [...reacts, r].slice(-500); try { stash(REACT, JSON.stringify(reacts)); } catch {} } ticked('react'); } toMenu();
}
// The same shot again, while its goal is shown: to get it this time. It counts for nothing.
function sameShot({ P, group }) {
  cutFilm(); replay.close(); gear.show(true); if (!renderer.xr.isPresenting) gear.seeThrough(true); team.forEach(m => { m.play = null; }); game.practice = true; game.last = group; const rate = rateOf(set.skate); for (const j in P.men) Object.assign(team[j], { play: P.men[j], t: -0.7 * rate });
  Object.assign(game, { plan: P, active: team[P.shooter], shot: P.shot, miss: null, before: null, phase: 'rush', pass: -1 }); puck.show(true); puck.puck.rotation.set(0, 0, 0); score.draw('Same shot again', 'For practice: it does not count', '#ffd447');
}
// A player or a group that is back in line gets the puck and starts after a random pause.
function nextShot() {
  game.practice = false; if (game.shots >= game.total) return endRound(); if (partOver()) return nextPart(); if (game.work) score.hint(usual(), true);
  const F = game.spree; if (F) {
    if (F.over()) return endSpree(); if (F.id === 'fix') return nextFix(); if (F.fresh) { F.fresh = false; const n = F.now(); if (set.drill !== n.drill) { lend({ drill: n.drill }); setCast(drill()); team.forEach(m => { m.play = null; }); } if (F.shots || F.saves) { score.draw(F.line(), n.name, '#ffd447', F.id === 'daily' ? `Shot ${F.marks.length + 1} of ${TEN}` : 'Faster now'); if (F.id !== 'daily') { sound('news'); inHands('both', h => pulse(h, 0.5, 160)); } game.t = -1.3; return; } } set.speed = F.kmh(); if (F.league && F.league() !== set.level) { const l = F.league(), { skate, pass } = LEVELS[l]; lend({ level: l, skate, pass }); set.speed = F.kmh(); } score.hint(usual(), true);
  }
  if (F?.id === 'juggle') return nextPair();
  const free = cast.groups.map((g, i) => i).filter(i => cast.groups[i].every(j => !team[j].play)), other = free.filter(i => i !== game.last), from = other.length ? other : free;
  if (!from.length) return;
  const same = F?.same?.(), i = game.last = same ? Math.floor(same.pick * cast.groups.length) : from[Math.floor(Math.random() * from.length)], rate = rateOf(set.skate), t = (quickly() ? -0.05 : -0.2 - Math.random() * (cast.zone ? 0.7 : 1.6)) * rate;
  const how = { group: cast.groups[i], level: set.level, kmh: set.speed, pass: set.pass, rate, gloveLeft: set.gloveLeft, form: formId(), iron: 0.07, styles: Object.fromEntries(cast.men.map((_, j) => [j, styleOf(j)])) }, D = F?.id === 'lesson' && F.zones() ? { ...drill(), zones: F.zones() } : aimed(), plan = seed => planScene({ ...how, drill: D, rnd: dice(seed) }); let seed = same?.seed ?? newSeed(), P = plan(seed);
  if (F?.exact) for (let n = 0; n < 9 && Math.abs(P.shot.kmh - set.speed) > 1.5; n++) { const s = newSeed(), Q = plan(s); if (Math.abs(Q.shot.kmh - set.speed) < Math.abs(P.shot.kmh - set.speed)) { P = Q; seed = s; } } // each one harder than the one before
  game.plan = P; game.recipe = { kind: 'drill', drill: set.drill, zones: D.zones, seed, o: how }; // the same seed gives the same shot again (tofix.js)
  if (F?.id === 'routes') { Object.assign(game, { active: team[P.shooter], shot: P.shot, miss: null, phase: 'route', rate }); marks.open(F.begin(P.shot.from)); return; } // first you move, then he shoots
  if (F?.id === 'lesson') { Object.assign(game, { active: team[P.shooter], shot: P.shot, miss: null, phase: 'route', rate }); const say = F.opens(); marks.open(F.begin(P.shot.from)); marks.stood(null); score.draw(F.line(), F.part().name, '#ffd447', F.vr ? 'Go and stand on the ring' : ''); coachSpeaks(say); return; }
  for (const j in P.men) Object.assign(team[j], { play: P.men[j], t });
  game.active = team[P.shooter]; game.shot = P.shot; game.miss = null; game.phase = 'rush'; puck.show(true); puck.puck.rotation.set(0, 0, 0);
}
/* Crease routes (routes.js): where your head is over the ice, and what the marks do. */
const marks = buildMarks(scene);
function stepRoute(dt) {
  const S = game.spree, h = headPos(); if (S.id === 'lesson') { const w = mentor.head; if (w && dt > 0) mentor.v += (Math.hypot(h.x - w.x, h.z - w.z) / dt - mentor.v) * Math.min(1, dt * 12); mentor.head = { x: h.x, z: h.z }; } for (const e of S.walk(dt, { x: h.x, z: h.z }, S.id === 'lesson' && talk.busy())) {
    if (e.k === 'on') sound('stick', { x: S.marks[e.i].x, y: 0.1, z: S.marks[e.i].z }, 0.8); else if (e.k === 'set') { sound('glove', null, 0.5); inHands('both', o => pulse(o, e.end ? 0.8 : 0.4, e.end ? 140 : 70)); if (e.end) score.draw(`${(e.ms / 1000).toFixed(1)} s`, 'You are there. Get set', GREEN); }
    else if (e.k === 'go') { const { men } = game.plan, tR = men[game.plan.shooter].tR; for (const j in men) Object.assign(team[j], { play: men[j], t: Math.min(0, tR - S.lead * game.rate) }); game.phase = 'rush'; game.pass = -1; puck.show(true); puck.puck.rotation.set(0, 0, 0); }
  }
  if (S.marks.length) marks.step(dt, S.marks, S.on, S.now2?.inTime);
}
/* The goalie coach (lesson.js): one of the bodies in a track suit, without a stick. He stands off to the side of your catcher, out of every lane, and stays there. */
const mentor = { x: 4.3, z: -0.7, head: null, v: 0, on: false, yaw: 0, arms: null, clapped: 0 }, TRACK = [0x18222d, 0xd8212f, 0x18222d, 0x2c2320];
const coachSpeaks = bits => { if (bits.length && set.vol.voice && set.sounds !== 'few') { talk.use('coach'); talk.speak({ bits, text: bits.join(' '), rank: 3, wait: false, size: 0 }); } };
function mentorStep(dt) {
  const b = bodies[REFS - 1], S = game.spree, on = game.mode === 'play' && S?.id === 'lesson'; if (!on) { if (mentor.on) { mentor.on = false; b.suit(null); b.show(false); b.shaft.visible = b.blade.visible = true; } return; }
  const x = mentor.x * (set.gloveLeft ? -1 : 1), z = mentor.z, h = headPos(), says = talk.busy(), good = game.phase === 'after' && S.word?.ok, him = game.active?.pose, watch = !says && him && /^(rush|fly)$/.test(game.phase) ? { x: him.x, y: 0.6, z: him.z } : { x: h.x, y: 1.3, z: h.z };
  const beat = Math.floor(clock / 1.5) % 3, way = good ? Math.sin(clock * 20) > 0 ? 'clap' : 'clap2' : says ? ['point', 'hips', 'write'][beat] : game.phase === 'route' && S.vr ? 'point' : 'crossed', P = standing(way), yaw = Math.atan2(watch.x - x, watch.z - z);
  if (!mentor.on) { mentor.on = true; mentor.yaw = yaw; mentor.arms = structuredClone(P.arms); b.suit(TRACK); b.near(0); b.show(true); b.shaft.visible = b.blade.visible = false; }
  const k = 1 - Math.exp(-dt * (good ? 24 : 7)); for (const n of ['L', 'R']) for (const c of ['x', 'y', 'z']) mentor.arms[n][c] += (P.arms[n][c] - mentor.arms[n][c]) * k; mentor.yaw += Math.atan2(Math.sin(yaw - mentor.yaw), Math.cos(yaw - mentor.yaw)) * (1 - Math.exp(-dt * 3));
  movePlayer(b, { ...P, x, z, yaw: mentor.yaw, tall: 1, straight: 1, lean: 0.03 * Math.sin(clock * 0.5), look: watch, arms: mentor.arms, stick: null }, clock);
}
const stanceNow = from => { const h = headPos(), S = game.spree; return S.vr ? LS.stance({ from, head: { x: h.x, y: h.y, z: h.z, speed: mentor.v }, tall: game.standY, hands: { glove: inGear(gear.glove, POCKET).y, blocker: inGear(gear.blocker, BOARD).y }, k: S.k }) : null; };
/* Two pucks (juggle.js): both shots are planned at once. The second man winds up while the first puck is on its way; when he lets go, his puck is the one that counts. */
const puck2 = buildPuck(scene); puck2.show(false);
function nextPair() {
  const F = game.spree, rate = rateOf(set.skate), side = F.list.length % 2 ? 1 : -1, of = s => cast.groups.map((_, i) => i).filter(i => cast.men[cast.groups[i][0]].home.x * s > 1.5), pick = l => l[Math.floor(Math.random() * l.length)];
  const plan = s => planScene({ group: cast.groups[pick(of(s))], level: set.level, kmh: set.speed, pass: set.pass, rate, gloveLeft: set.gloveLeft, form: formId(), iron: 0.04, styles: Object.fromEntries(cast.men.map((_, j) => [j, styleOf(j)])), drill: aimed(), rnd: dice(newSeed()) }), A = plan(side), B = plan(-side), a = A.men[A.shooter], b = B.men[B.shooter], wait = F.wait(A.shot.time) * rate;
  let ta = -0.3 * rate, tb = ta + b.tR - a.tR - wait; if (tb > 0) { ta -= tb; tb = 0; } for (const j in A.men) Object.assign(team[j], { play: A.men[j], t: ta }); for (const j in B.men) Object.assign(team[j], { play: B.men[j], t: tb });
  F.begin(side); Object.assign(game, { plan: A, recipe: null, active: team[A.shooter], shot: A.shot, miss: null, phase: 'rush', pass: -1, second: { P: B, m: team[B.shooter] } }); puck.show(true); puck2.show(true); puck.puck.rotation.set(0, 0, 0); score.hint(usual());
}
// Every frame while there is a second puck: it lies on his blade, and then it is the one you have to stop. The first one stays where it is for a moment.
function stepPair() {
  const Q = game.second; if (!Q) return; const { P, m } = Q, on = game.mode === 'play' && game.spree?.id === 'juggle'; if (!on || !m.play) { game.second = null; puck2.show(false); return; }
  if (m.t < m.play.tR) { puck2.set(P.puck(m.t)); return; } if (game.phase === 'rush') return; if (game.phase === 'fly') { finish(!!game.first, game.first ?? '', L.puckAt(game.fly, game.flown)); }
  const lies = puck.puck.position; if (game.part !== 'glove') { puck2.set({ x: lies.x, y: lies.y, z: lies.z }); game.lies = 0.9; } else puck2.show(false);
  Object.assign(game, { second: null, plan: P, active: m, shot: P.shot, miss: null, phase: 'rush', pass: -1, held: false, part: '' });
}
let clock = 0;
function moveTeam(dt) {
  clock += dt; if (game.match) return moveMatch(dt); if (game.mode === 'show' && shown?.high && game.replay?.now.more) sceneOf(game.replay.now.more);
  team.forEach((m, i) => {
    if (m.play && (m.t += dt * (m.play.rate ?? 1)) >= m.play.end) m.play = null;
    const now = game.phase === 'replay' ? game.replay.now.men[i] : m, { play } = now; if (now.pose && game.mode === 'show') m.body.show(now.pose.z < 40); // in a replay they do again what they did, while their own time goes on unseen
    m.pose = game.phase === 'replay' ? poseOf(now, m.man) : play ? samplePlay(play, m.t) : idlePose(m.man); movePlayer(m.body, m.pose, clock + i * 1.3);
    const push = Math.floor((m.pose.phase ?? 0) / Math.PI); if (push !== m.push && m.pose.stride > 0.25 && game.mode === 'play' && game.phase !== 'replay') sound('skate', m.pose, Math.min(1.4, 0.5 + m.pose.stride)); m.push = push; // one scrape for each push
  });
}
// The puck leaves the blade: where the goalie stands now is what counts for the angle.
const angles = () => set.angle === 'on';
function letGo(from) { game.eyes = headPos(); if (renderer.xr.isPresenting) gaze.start(from, game.eyes); game.stood = renderer.xr.isPresenting ? L.standing(from, game.eyes) : null; } // on a flat screen nobody can move
// Did your head follow the puck? Asked in every picture of its way, and once at the end.
function follows(dt, p) { if (renderer.xr.isPresenting) gaze.look(dt, headPos(), camera.getWorldDirection(aimV), p); }
function eyesNow(e) { const o = gaze.end(); if (o) { e.eyes = o.score; e.late = o.late; } return e; }
const tell = (what, color) => score.draw(game.practice ? 'Again' : game.spree ? game.spree.line() : `${game.saves} / ${game.shots - game.posts}`, what, color, game.told);
function finish(saved, part, point) {
  const s = game.shot, off = !saved && part, post = saved && part === 'post'; const real = !game.practice; if (real) { game.shots++; if (post) game.posts++; else if (saved) game.saves++; } // as in real statistics, off the post is not a shot on goal
  if (canRecord()) { // the save before a rebound is still on the tape
    if (game.film?.saved && !game.film.tape) { game.film.tape = tape.copy(); bank(game.film); }
    game.film = { saved, released: game.released, end: clock, from: s.from, stood: angles() ? game.stood : null, tape: null, men: cast.men, left: set.gloveLeft, standY: game.standY, vr: renderer.xr.isPresenting, drill: set.drill, level: LEVELS[set.level].key, kits: worn, practice: !real, plan: !saved && !game.spree && s === game.plan?.shot ? { P: game.plan, group: game.last } : null };
  }
  const spot = { at: s.target, from: (s.next ?? s).from, gloveLeft: set.gloveLeft }; // aim: where it was going, from where the goalie stood when it was shot
  if (hides() && !post && real && !game.spree) set.seen[LEVELS[set.level].key] = L.nextSeen(seenNow(), saved); puck.show(true); game.told = !real ? 'For practice: it does not count' : hides() ? seenNow() ? `Next: seen for ${Math.round(seenNow() * 100)}% of its way` : 'Next: gone as it leaves the blade' : angles() ? L.angleNote(game.stood) : '';
  game.entry = eyesNow({ aim: L.goalPlace({ ...spot, head: game.eyes, aim: true }), fx: +spot.from.x.toFixed(2), fz: +spot.from.z.toFixed(2), stood: game.stood, kmh: s.kmh, x: off ? point.x : s.target.x, y: off ? point.y : s.target.y, saved, post, part, zone: s.zone, type: s.type, place: saved ? null : L.goalPlace({ at: point, from: spot.from, off: off && part !== 'post', head: headPos(), gloveLeft: set.gloveLeft }) }); const along = haunted() ? game.ghost?.share() : null; if (along != null) { game.entry.ghost = along; game.told = ghostWord(along); } if (real) { game.log.push(game.entry); sign(game.entry, !!s.next && game.tipped === s); } if (angles() && game.entry.eyes != null && !game.spree) game.told = [game.told, `eyes ${game.entry.eyes}`].filter(Boolean).join(', ');
  if (!saved && real && !game.spree && !game.work?.bout && s === game.plan?.shot && game.recipe) toFix({ ...game.recipe, kmh: s.kmh, type: s.type, zone: s.zone, place: game.entry.place });
  if (game.spree) spreeHears({ saved, post, part, kmh: s.kmh, zone: s.zone, st: game.spree.st, eyes: game.entry.eyes, late: game.entry.late });
  if (game.film) { game.film.entry = game.entry; game.film.worth = worth({ kmh: s.kmh, time: clock - game.released, reach: (s.next ?? s).target.x - game.eyes.x, caught: part === 'glove' }); }
  tell(`${saved ? part === 'post' ? 'Off the post' : `Save: ${part}` : off ? `Goal off the ${part}` : `Goal: ${L.ZONE_NAMES[s.zone]}`}, ${s.type} ${Math.round(s.kmh)} km/h`, saved ? '#5fd38a' : '#ff8a91');
  if (!saved || part === 'glove') sound(!saved ? 'goal' : isNice(s.kmh, point, headPos(), set.speed) ? 'nice' : 'glove'); if (part === 'glove') buzz(part); else if (!saved && !off) inHands('both', h => pulse(h, 0.3, 250)); // any other touch was felt when it happened
  game.scored = saved ? null : clock; game.phase = 'after'; game.held = false; game.t0 = 0; game.again = real && saved && part !== 'glove' && !!drill().rebound && !partOver() && game.shots < game.total && (!game.spree || game.spree.id === 'storm' && !game.spree.over()); game.part = part; game.done = !saved || part === 'glove'; game.pos.set(point.x, point.y, point.z);
}
// A save gets a name a moment later, when the swing of the arm is over (signature.js). tip: somebody tipped it on its way.
let named = null, lastSave = -99, lastCard = null; /* the album before the last card: that save may still end in the net */ function sign(e, tip = false) { nameIt(true); if (e.saved && !e.post) { named = { e, tip, shot: game.released, saved: Math.min(clock, game.touched ?? clock), since: game.match || drill().rebound ? clock - lastSave : 99 }; lastSave = clock; } }
function nameIt(now = false) {
  const N = named; if (!N || !now && clock < N.saved + SG.WAIT) return; named = null; if (game.mode !== 'play') return;
  try {
    const ids = SG.judge({ ...N, look: t => (tape.from == null || t < tape.from - 0.05 ? null : tape.near(t).n), left: set.gloveLeft, tall: game.standY, vr: renderer.xr.isPresenting }); if (!ids.length) return; const r = SG.put(album, ids, N.e.kmh); lastCard = { e: N.e, was: album }; album = r.album; put4(SG.ALBUM, album); N.e.sig = r.fresh[0] ?? ids[0];
    if (now) return; const { text, fresh } = SG.sayOf(ids, r.fresh); if (game.match) say2(text, fresh ? YEL2 : GREEN2); else { game.told = fresh ? 'It is in your album: Extras, Signature saves' : ''; tell(text, fresh ? YEL2 : GREEN2); } if (fresh) { sound('news'); inHands('both', h => pulse(h, 0.4, 180)); }
  } catch (err) { console.warn('the name of a save:', err.message); }
}
const YEL2 = '#ffd447', GREEN2 = '#5fd38a';
function spreeHears(o) { const S = game.spree; game.told = S.shot(o); if (S.id === 'daily') keepDay(S.entry()); if (S.id === 'routes') marks.close(); if (S.id === 'lesson') { marks.stood(S.shown ? S.at : null); coachSpeaks(S.word.bits); } if (S.id === 'fix') { fix = S.after(S.was); saveFix(); } score.hint(usual()); }
// A save that leaves the puck in front: the nearest attacker shoots it again, and that counts as a shot of its own.
function looseShot() {
  game.again = false; if (!game.fly.path) return;
  const r = planRebound({ team, fly: game.fly, flown: game.flown, drill: drill(), level: set.level, kmh: set.speed, rate: rateOf(set.skate), gloveLeft: set.gloveLeft });
  if (r) { Object.assign(team[r.i], { play: r.play, t: 0 }); game.loose = r; game.knocks = 0; game.phase = 'loose'; }
}
// The puck met the catcher and was not caught: say by how much. miss: { at, held, say, told }, from the touch on.
function catchTiming() {
  const m = game.miss; if (!m || m.told) return; const gone = clock - m.at; if (!m.say) { if (m.after == null && grab.held > 0) m.after = gone;
    if (m.after != null ? gone > L.LATE + 0.05 : game.phase === 'after' && gone > 0.6) m.say = L.tooLate(m.after ?? null); } // inside LATE it can still become a catch
  if (m.say && game.phase !== 'fly') { m.told = true; tell(m.say, '#ffd447'); }
}
// The puck moves on from `seen` to `t` and bounces off whatever it meets. Returns what the glove or the net caught.
// The catcher closed on a puck that was stopped already, or came down on one that lies there.
function hold(point, word = 'Caught') {
  const e = game.entry, s = game.shot; Object.assign(game, { part: 'glove', done: true, held: false, t0: 0, miss: null }); if (e?.saved && word === 'Caught' && e.part === 'open glove') e.part = 'glove'; if (game.film && !game.film.tape) game.film.end = clock;
  tell(word, '#5fd38a'); sound(isNice(s.kmh, point, headPos(), set.speed) ? 'nice' : 'glove'); buzz('glove');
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
// Closing the catcher on a puck that lies in front of you covers it. On a flat screen the hands float at one depth, so there it reaches further.
const covering = p => { const xr = renderer.xr.isPresenting; return (grab.k > 0.8 || !xr && mouse.touch) && onPuck(p, Math.hypot(...Object.values(L.puckSpeed(game.fly, game.flown))), inGear(gear.glove, POCKET), xr ? 0 : 0.9); };
// Your stick on a puck he still has, or on its way to another one: the rush is over. It was no shot, so it does not count as one.
const REACHED = -3.4; function pokeAway(p) {
  const side = Math.sign(p.x - headPos().x) || 1; Object.assign(game, { phase: 'after', part: 'stick', done: false, held: false, again: false, scored: null, t0: 0, miss: null, entry: null, film: null, first: 'stick', knocks: 0, knocker: 'stick', knockAt: clock, seen: 0, flown: 0, released: clock, fly: L.freePath({ ...p }, { x: 4.5 * side, y: 0.3, z: -5 }) });
  game.told = ''; if (game.spree) spreeHears({ saved: true, part: 'stick', kmh: 0 }); tell('Poke check!', '#5fd38a'); sound('stick', p); buzz('stick', 12);
}
const NOTHING = { name: 'nothing', c: { x: 0, y: -9, z: 0 }, r: 0.01 };
function endRound() {
  cutFilm(); const on = game.shots - game.posts, pct = S.percent(game.saves, on) ?? 0; keepRound(false);
  keepWeek(); const line = [`${pct}%`, `${game.saves} ${game.saves === 1 ? 'save' : 'saves'}, ${on - game.saves} ${on - game.saves === 1 ? 'goal' : 'goals'}`], won = earnedIt(true); if (won != null) { line[0] = won ? 'The net is yours' : 'Not enough'; line[1] += won ? '. You start the next game' : '. The other one starts'; if (won) sound('news'); } score.hint(''); score.draw(...line);
  toMenu({ line, saves: game.saves, log: game.log, speed: Math.round(game.log.reduce((s, e) => s + e.kmh, 0) / (game.log.length || 1)), level: LEVELS[set.level].name, gloveLeft: set.gloveLeft, aims: S.aimsOf(game.log), stood: S.stoodOf(game.log), seen: hides() ? seenNow() : null, ghost: (l => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null))(game.log.map(e => e.ghost).filter(Number.isFinite)), earn: won == null ? '' : won ? 'The net is yours!' : `${game.saves} saves: not enough`, best: game.best, redo: game.redo, back: game.back });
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
const preview = buildPreview(menu.mesh, gear, FACE), ghost3 = buildGhost(scene, FACE), litter = buildLitter(scene);
// a point given in the model's space (left-hand catcher, right-hand blocker) -> world
const inGear = (o, p) => { off.set(p.x * o.scale.x, p.y, p.z).applyQuaternion(o.quaternion).add(o.position); return { x: off.x, y: off.y, z: off.z }; };
const turnOf = o => { const { x, y, z, w } = o.quaternion; return { x, y, z, w }; };
const down = { key: false, ready: false, was: false, on: false, k: 0 }; // on: on the pads, k: how far on the way
function goDown(dt) {
  if (game.phase === 'read') { down.was = true; return; } // there the triggers are your answer
  const stickHand = handFor(set.gloveLeft ? 'right' : 'left'), held = inBrawl() ? false : renderer.xr.isPresenting ? !!stickHand?.src.gamepad?.buttons?.[0]?.pressed : down.key;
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
    const go = (o, x, y) => { o.position.x += (x - o.position.x) * k; o.position.y += (y - o.position.y) * k; o.position.z = -0.8 - (inBrawl() && onGlove === (o === gear.glove) ? 0.3 * Math.max(0, 1 - (clock - (fists.at ?? -9)) / 0.25) : 0); o.quaternion.copy(FACE[o === gear.glove ? 'glove' : 'blocker'][o.scale.x]); };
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
  const mine = follow(head, down.k, game.yaw, game.lean, wrists), K = game.match?.stick; if (K && !K.on) { layStick(K); return out.concat(mine.filter(s => s.name !== 'stick'), L.POSTS); } return out.concat(mine, L.POSTS);
}
// Your stick, flat on the ice: it was knocked out of your hand. K: match.js.
const LIE = L.STICK.lie; function layStick(K) { const s = Math.sin(K.yaw), c = Math.cos(K.yaw), a = Math.cos(LIE), b = Math.sin(LIE), v = (k, n) => ({ x: s * k - c * n, y: 0, z: c * k + s * n }); gear.stick.position.set(K.x, K.broken ? -9 : 0.025, K.z); /* broken: litter.js shows the pieces */ gear.stick.quaternion.copy(L.quatOf(v(-a, b), v(b, a), { x: 0, y: 1, z: 0 })); }
// Stick, pads and body go where the hands and the head are. Returns their shapes. whole: with arms and body, as in VR and in a replay.
let stands = null; // the body as last worked out
function follow(head, close, yaw, lean, wrists = wristsNow(), whole = renderer.xr.isPresenting) {
  const st = L.stickPose(gear.blocker.position, turnOf(gear.blocker), gear.blocker.scale.x); gear.stick.position.copy(st.heel); gear.stick.quaternion.copy(st.q);
  const b = stands = goalieBody(head, game.standY, close > 0.99 ? 1 : close, whole ? wrists : null, yaw, lean);
  b.shapes.filter(s => s.name.endsWith('pad')).forEach((s, i) => { gear.pads[i].position.copy(s.c); gear.pads[i].quaternion.copy(s.q); }); if (whole) gear.body(b);
  return st.shapes.concat(b.shapes);
}
// the wrists: just inside the cuffs
function wristsNow(left = set.gloveLeft) { const worn = [gear.glove, gear.blocker].map(o => { const w = inGear(o, WRIST); return { ...w, arm: L.add(inGear(o, ABOVE), w, -1) }; }); return left ? worn : worn.reverse(); }

/* ---------- a goal or a save once more ---------- */
const HQ = new T.Quaternion(), wasAt = [new T.Vector3(), new T.Quaternion(), new T.Vector3(), new T.Quaternion()];
function record() {
  const { glove: a, blocker: b } = gear, h = headPos(), p = puck.puck.position; camera.getWorldQuaternion(HQ);
  tape.add(clock, { n: [...a.position, ...a.quaternion, ...b.position, ...b.quaternion, h.x, h.y, h.z, ...HQ, p.x, p.y, p.z, grab.k, game.yaw, game.lean.x, game.lean.z, down.k], ...(game.match ? { more: moreNow(), men: game.match.men.map(m => ({ no: m.no, pose: m.pose, ...(m.bare ? { bare: true } : {}) })) } : { men: team.map(m => ({ play: m.play, t: m.t })) }) });
}
let noReplay = false; const replays = () => set.replay !== 'off' && !noReplay && !drill().rapid && !game.work?.bout && (!game.spree || game.spree.id === 'fix'), canRecord = () => !noReplay; // noReplay: it went wrong once, so not again until the page is opened anew
const point = (n, i) => ({ x: n[i], y: n[i + 1], z: n[i + 2] });
// film: { saved, released, end, from, tape, ... }: one shot, on the game's clock. Its part of the tape is cut out as soon as something new is recorded.
const cutFilm = () => { if (game.film && !game.film.tape) { game.film.tape = tape.cut(); bank(game.film); } };
const partOf = film => clip(film.released, film.end, film.tape.from, film.tape.until, film.saved ? SHOW.saved : SHOW.after), poseOf = (m, man) => m.pose ?? (m.play ? samplePlay(m.play, m.t) : idlePose(man));
// The best saves of the round, to choose from in the results. Only the part that is shown stays in memory.
function bank(film) { if (film.practice || film.saved ? film.practice || film.entry.post : !film.goal || !game.match) return; if (film.tape.from == null) return; const c = partOf(film); film.tape = piece(film.tape.moments, c.from, c.to); if (film.saved) game.best = best(game.best, film); else game.scores = [...game.scores, film].slice(-REEL); } // and the goals of a game, for its highlights
// Keeps a save for good. Returns what to say.
function keepFilm(film) {
  if (film.kept) return ''; if (keeps.length >= MOST) return `You have ${MOST} saves. Delete one first.`;
  try { const { kmh, part, aim } = film.entry, o = pack(film, (m, i) => poseOf(m, film.men[i]), { drill: film.drill, level: film.level, kmh, part, place: aim, ...(film.entry.sig ? { sig: film.entry.sig } : {}) }); stash(KEEPS + o.id, JSON.stringify(o)); keeps = [o, ...keeps]; film.kept = o.id; return 'Kept.'; }
  catch (e) { console.warn('keep:', e.message); return 'It could not be kept: the browser is full.'; }
}
// The best saves of the last seven days keep themselves (week.js).
function keepWeek() {
  try {
    const films = game.best.filter(f => f.tape && f.worth >= WK.LEAST), { take, stay, drop } = WK.choose(weekly, films), now = Date.now(); for (const o of drop) localStorage.removeItem(WK.WEEK + o.id); weekly = stay;
    take.forEach((film, i) => { const { kmh, part, aim } = film.entry, o = pack(film, (m, k) => poseOf(m, film.men[k]), { drill: film.drill, level: film.level, kmh, part, place: aim, ...(film.entry.sig ? { sig: film.entry.sig } : {}), worth: Math.round(film.worth * 1000) / 1000, ...(film.drill === 'match' ? { vs: who(0) } : {}) }, now + i); stash(WK.WEEK + o.id, JSON.stringify(o)); weekly = [...weekly, o]; }); weekly.sort((a, b) => b.worth - a.worth || b.at - a.at);
  } catch (e) { console.warn('plays of the week:', e.message); } // the browser is full: the others stay
}
const hail = i => { try { if (!set.vol.voice || set.sounds === 'few') return; const l = ANNOUNCERS[atMic].save, size = Math.min(l.length - 1, [4, 3, 3, 2, 2][i] ?? 2), say = l[size][Math.floor(Math.random() * l[size].length)]; talk.use(atMic); talk.load()?.then?.(() => { if (shown?.week && shown.i === i) { hush(); speak({ bits: [say], text: say, rank: 9, size }); } }); shout({ what: i ? 'applause' : 'cheer', who: 0, loud: i ? 0.8 : 1.1 }); } catch (e) { console.warn('the show:', e.message); } };
function startReplay() {
  if (game.sat) { seat2(false); game.cut2 = { t: VEIL, on: false }; } cutFilm(); const film = game.film; game.film = null; if (film?.tape.from == null) return nextUp(); if (film.goal && !film.far && !film.goal.team) game.wasIn = film; // to look at again with the referee
  team.forEach(m => { if (game.phase === 'rush') m.play = null; }); // a rush that had begun starts anew
  roll(film);
}
function roll(film) { $('rest').hidden = true;
  game.rolled = clock;
  const T = film.tape, c = partOf(film), path = []; for (let t = c.shot; t <= c.to; t += Math.max(1 / 80, (c.to - c.shot) / 88)) path.push(point(T.at(t).n, AT.puck));
  game.replay = { c, film, s: 0, now: T.at(c.from), due: 0 }; game.phase = 'replay'; replay.open(path, film.stood ? film.from : null); otherAngle(); puck.show(true); gear.show(renderer.xr.isPresenting && game.mode === 'play'); if (!renderer.xr.isPresenting) gear.seeThrough(false);
}
// Saves to watch from the menu: one of the round that just ended ("r0", "r1"...), or one you kept. reel: all of them, one after the other.
let shown = null; // { i, reel, round, high }: which of the kept ones, or of the highlights ("h0", "h1"...)
function openShow(id, reel = false) {
  const high = /^h\d+$/.test(id ?? '') ? game.result?.high?.[+id.slice(1)] : null, round = /^r\d$/.test(id ?? '') ? game.result?.best[+id[1]] : null, wk = /^w\d$/.test(id ?? '') ? weekly[+id[1]] : null, i = high || wk ? +id.slice(1) : keeps.findIndex(o => o.id === id); if (!round && !high && !wk && i < 0) return; let film; try { film = high?.film ?? round ?? unpack(wk ?? keeps[i]); } catch (e) { console.warn('save:', e.message); app.say = 'This save cannot be shown.'; return redraw(); }
  const fresh = game.mode !== 'show'; shown = { i, reel, round: !!round, high: !!high, week: !!wk }; if (fresh) setMode('show'); cast = null; if (!high) wear(film.kits ? cleanClubs(film.kits) : undefined); else if (fresh) { wear(film.kits, game.result.match.home, true, outsideOf(game.result.match.sky)); show.open(gearNow(), film.kits); } seat(film.men); score.hint(''); if (high) score.draw(high.title, `${high.sub}   (${i + 1} of ${game.result.high.length})`); else if (round) score.draw(titleOf({ ...film.entry, place: film.entry.aim }), 'from this round'); else if (wk) { const c = WK.cardOf(wk, i); score.draw(c.title, c.sub); hail(i); } else score.draw(titleOf(keeps[i]), `${i + 1} of ${keeps.length}`);
  try { roll(film); } catch (e) { console.warn('save:', e.message); app.say = 'This save cannot be shown.'; closeShow(); }
}
function closeShow() { if (shown?.week) hush(); shown = null; game.shownAt = clock; cast = null; wear(); setCast(drill()); team.forEach(m => { m.play = null; }); if (game.result) score.draw(...game.result.line); setMode('menu'); redraw(); }
const nextShow = () => { if (shown.week) return shown.i ? openShow('w' + (shown.i - 1), true) : closeShow(); if (!shown.high) return openShow(keeps[(shown.i + 1) % keeps.length]?.id, shown.reel); if (shown.i + 1 < game.result.high.length) openShow('h' + (shown.i + 1), true); else closeShow(); };
// The other button under the replay: keeps a save, or goes on to the next one you kept.
function otherButton() {
  const { film, say } = game.replay, k = renderer.xr.isPresenting ? 'A or X: ' : '', T = s => (k ? k + s : s[0].toUpperCase() + s.slice(1));
  if (shown?.high) return { text: T(shown.i + 1 < game.result.high.length ? 'next' : 'the end') }; if (shown?.week) return { text: T(shown.i ? 'next' : 'the end') }; if (shown && !shown.round) return keeps.length > 1 ? { text: T('next save') } : null; if (!film.saved) return film.plan && game.mode === 'play' ? { text: T('same shot again') } : null; return film.kept ? { text: 'Kept', done: true } : { text: say || T('keep this save') };
}
function second() {
  const r = game.replay; if (game.phase !== 'replay' || !otherButton()) return; if (shown && !shown.round) return nextShow(); if (!r.film.saved) return sameShot(r.film.plan);
  if (!r.film.kept) { const s = keepFilm(r.film); if (r.film.kept) { sound('news'); inHands('both', h => pulse(h, 0.6, 120)); } else r.say = s; label(); }
}
// Every time from somewhere else, and not from where a player stands in the way.
// A goal begins through the eyes of the man who shot it, and comes back to them; of a save he is the second look. With one look only ("Once") it takes turns.
let hisTurn = true; function hisEyes() {
  const r = game.replay, { film } = r, n = r.looks = (r.looks ?? -1) + 1; if (film.far || film.bare || !film.from || game.match?.review && !shown) return false;
  const once = (shown ? shown.reel || shown.high || shown.week : set.replay === 'once') && !film.saved; /* shown one time only */ if (once) { hisTurn = !hisTurn; return !hisTurn; } return n % 4 === (film.saved ? 1 : 0);
}
// Whose eyes: the man closest to the puck as it left the blade. Until then the camera goes with his head, after that it stays.
function throughHis(t) {
  const r = game.replay, { film, c } = r; if (r.man == null) { const l = film.tape.at(c.shot).men.map((m, i) => { const p = poseOf(m, team[i]?.man); return p ? Math.hypot(p.x - film.from.x, p.z - film.from.z) : 9; }); r.man = l.indexOf(Math.min(...l)); r.gaps ??= asThen(film, film.tape.at(c.shot).n, s => GP.openings(film.from, s, { head: film.eyes ?? point(film.tape.at(c.shot).n, AT.head), gloveLeft: film.left })); replay.what2 = GP.wordsOf(r.gaps, film.entry?.aim); label(); }
  const late = t > c.shot, b = team[r.man]; if (b?.pose && (!late || !r.eye)) { const h = b.body.rig.pos.head, s = Math.sin(b.pose.yaw), k = Math.cos(b.pose.yaw), x = b.pose.x + h.x * k + h.z * s, z = b.pose.z - h.x * s + h.z * k, l = Math.hypot(x, z - L.GOAL_Z) || 1, to = { x: x * (1 - 0.3 / l), y: Math.max(1.2, h.y + 0.02), z: z + (L.GOAL_Z - z) * 0.3 / l }, q = r.eye ? 0.3 : 1; r.eye = r.eye ? { x: r.eye.x + (to.x - r.eye.x) * q, y: r.eye.y + (to.y - r.eye.y) * q, z: r.eye.z + (to.z - r.eye.z) * q } : to; }
  if (r.eye) replay.from(r.eye); replay.gaps(t >= c.shot - 0.04 ? r.gaps.cells : null);
}
function otherAngle() {
  replay.what2 = ''; if (hisEyes()) { const { film } = game.replay; game.replay.man = game.replay.eye = null; return replay.turn('eyes', film.from, shown?.week ? `Number ${shown.i + 1}` : film.saved ? 'Your save' : 'The goal', ...labels()); }
  const { c, film } = game.replay, men = [c.shot, (c.shot + c.to) / 2, c.to].flatMap(t => film.tape.at(t).men.map((m, i) => poseOf(m, team[i].man))).map(p => (film.far ? { x: -p.x, z: 2 * MID - p.z } : p));
  replay.turn(camera2(id => !hidden(id, film.from, men)), film.from, game.match?.review && !shown ? 'Video review' : shown?.week ? `Number ${shown.i + 1}` : film.saved ? 'Your save' : film.far ? `${worn[1].name} scores` : 'The goal', ...labels()); if (film.far) { const { eye } = replay; eye.position.set(-eye.position.x, eye.position.y, 2 * MID - eye.position.z); eye.quaternion.premultiply(HALF); eye.updateMatrixWorld(); }
}
const labels = () => { const { film } = game.replay, stop = shown ? 'back' : game.shots >= game.total ? 'results' : 'play on'; return [renderer.xr.isPresenting ? 'B or Y: ' + stop : stop[0].toUpperCase() + stop.slice(1), replay.what2 || (film.stood ? L.angleNote(film.stood) : ''), otherButton()]; }, label = () => replay.label(replay.what, ...labels());
// The last shot can be watched until the next one leaves the blade.
const canWatch = () => game.mode === 'play' && !game.work?.bout && (!game.spree || game.spree.id === 'fix') && set.review === 'on' && !noReplay && !!game.film && (game.match ? !!game.film.tape && /^(dead|pre|goal|over)$/.test(game.match.phase) && !game.due && game.phase !== 'replay' : /^(after|wait|rush)$/.test(game.phase)) && !(game.phase === 'after' && !game.film.saved && replays()); const HALF = new T.Quaternion(0, 1, 0, 0); // half a turn: the same view of the other net
// The button (B or Y): stops a replay, or shows the last shot.
function watch() { if (game.phase === 'locker') return outLocker(); if (game.phase === 'ice') return outIce(); if (game.mode === 'scene') return stage?.other?.(); if (game.mode === 'fame') return endFame(); if (game.mode === 'show') return closeShow(); if (game.mode === 'menu') { if (game.result && clock - game.shownAt > 0.8) again(); return; } if (game.mode !== 'play') return; if (game.phase === 'intro') return faceOff(); if (game.work?.bout) return endPrep(); if (game.phase === 'replay') nextUp(); else if (game.match && game.paused) pause(false); else if (partying()) enough(); else if (game.match?.phase === 'break') game.match.go(); else if (canAsk()) askVideo(); else if (!renderer.xr.isPresenting && mouse.touch && playable()) giveIt(); else if (canPull()) { const M = game.match; if (M.out[1]) game.stay = { late: M.late0, delayed: M.delayed }; M.bench(!M.out[1]); } else if (canWatch()) startReplay(); }
function offerFilm() { if (game.match) return; const can = canWatch(); if (can === game.offered) return; game.offered = can; $('again').hidden = !can || renderer.xr.isPresenting; if (renderer.xr.isPresenting) score.hint(can ? 'B or Y: watch it again' : usual(), true); }
function runReplay(dt) {
  const V = game.match?.review; if (V && (V.t += dt) > REVIEW.look + 1.5) return nextUp();
  const r = game.replay; if ((r.s += dt) >= r.c.long) { if (V) { r.s = 0; return otherAngle(); } if (shown?.reel) return nextShow(); if (!shown && (set.replay === 'once' || r.film.far)) return nextUp(); r.s = 0; otherAngle(); }
  const t = r.c.time(r.s); r.now = r.film.tape.at(t); r.due -= dt; puck.set(point(r.now.n, AT.puck)); replay.along((t - r.c.shot) / (r.c.to - r.c.shot));
}
// Your gear where it was, the picture for the screen, and your gear back in your hands (on a flat screen it would cover the picture: there it is gone until the next shot).
// On a flat screen the hands float far in front: there the goalie leans forward to them. Thirty pictures a second are enough.
function drawReplay() {
  const r = game.replay; if (r.film.bare) { r.due = 1 / 31; const seen = renderer.xr.isPresenting && game.mode === 'play'; gear.show(false); try { replay.draw(renderer, true); } finally { gear.show(seen); } return; }
  r.due = 1 / 31; const t = r.c.time(r.s), his = replay.view === 'eyes'; if (his) throughHis(t); const me = his && t > r.c.shot + 0.02 ? team[r.man] : null, on = me?.body.group.visible; /* he skates on, through the camera: he is not in his own picture then */
  try { if (on) me.body.show(false); asThen(r.film, r.now.n, () => { if (r.now.more?.stick?.on === false) layStick(r.now.more.stick); replay.draw(renderer); }); } finally { if (on) me.body.show(true); }
}
// Your gear as it was at a moment of a film (n), for as long as f takes: it gets the shapes that stop pucks.
function asThen(film, n, f) {
  const { glove: a, blocker: b } = gear, { left, vr: inVR } = film, tall = game.standY, eyes = point(n, AT.head), lean = { x: n[AT.leanX], z: n[AT.leanZ] }; if (!inVR) { eyes.y -= 0.08; eyes.z -= 0.5; lean.z = 0.42; } [a.position, a.quaternion, b.position, b.quaternion].forEach((v, i) => wasAt[i].copy(v));
  try {
    game.standY = film.standY; gear.hands(left); gear.bodied = true; gear.show(true); a.position.fromArray(n, AT.glove); a.quaternion.fromArray(n, AT.gloveQ); b.position.fromArray(n, AT.blocker); b.quaternion.fromArray(n, AT.blockerQ); gear.squeeze(n[AT.close]);
    const s = follow(eyes, n[AT.down], n[AT.yaw], lean, wristsNow(left), true); replay.head.put(eyes, HQ.fromArray(n, AT.headQ), stands.neck, stands.q);
    return f([{ name: 'glove', c: inGear(a, POCKET), r: POCKET.r }, { name: 'glove', c: inGear(a, CUFF), h: CUFF.h, q: turnOf(a) }, { name: 'blocker', c: inGear(b, BOARD), h: BOARD.h, q: turnOf(b) }, ...s]);
  } finally { const here = renderer.xr.isPresenting; game.standY = tall; gear.hands(set.gloveLeft); gear.bodied = here; gear.show(here && game.mode === 'play'); [a.position, a.quaternion, b.position, b.quaternion].forEach((v, i) => v.copy(wasAt[i])); gear.squeeze(grab.k); follow(headPos(), down.k, game.yaw, game.lean); if (game.match && !game.match.stick.on) layStick(game.match.stick); }
}
// The shot is over, and so is its replay: the next one, or the results.
function nextUp() { cutFilm(); replay.close(); gear.show(true); if (game.phase === 'replay' && !renderer.xr.isPresenting) gear.seeThrough(true); if (game.match) { if (game.phase === 'replay') { const d = clock - (game.rolled ?? clock); if (game.end) game.end += d; for (const l of game.lines) l.at += d; } game.phase = 'match'; game.before = null; return; } puck.show(false); if (game.shots >= game.total) endRound(); else if (partOver()) nextPart(); else { game.phase = 'wait'; game.t = quickly() ? -0.05 : -0.3 - Math.random() * 0.7; } }

/* ---------- a whole game ---------- */
const spray = buildSpray(scene), picSize = new T.Vector2(); function snowFlies(dt) { const M = game.match, on = game.mode === 'play' && !game.paused && !['replay', 'intro', 'locker', 'ice'].includes(game.phase), men = !on ? [] : M ? [...M.men, ...M.refs].filter(m => !m.on || m.on === 'ice').map(m => ({ key: m, x: m.x, z: m.z })) : team.filter(m => m.pose).map(m => ({ key: m, x: m.pose.x, z: m.pose.z })); spray.step(game.paused ? 0 : dt, men, pic.spray, renderer.getDrawingBufferSize(picSize).y); }
const flock = buildFlock(scene, bodies, renderer, camera), show = buildShow(scene, bodies, { glove: FACE.glove, blocker: FACE.blocker }, renderer), intro = buildIntro({ scene, hall: building, bodies, rig, camera, renderer, score: score.mesh }), who = t => game.bout.clubs[t].name, RED = '#ff8a91', GREEN = '#5fd38a', YELLOW = '#ffd447';
function carryOn(slot) { const p = paused[slot]; if (!p) return; try { startMatch(p.bout, p); } catch (e) { console.warn('paused game:', e.message); giveUp(slot); app.back = { single: 'game', cup: 'cup' }[slot] ?? 'season'; toMenu(); app.say = 'That game could not be opened.'; redraw(); } }
// At every whistle the game is kept as it stands: whatever happens then, you can go on from there.
function keepMatch() { if (!game.slot) return; const m = game.match.save(); if (m && begun(m)) setPaused(game.slot, { v: 1, key: keyNow(game.slot), at: Date.now(), bout: game.bout, match: { ...m, level: game.match.level }, log: game.log.map(e => ({ ...e })), judged: game.judged, rites: [...(game.rites?.done ?? [])] }); }
const plainly = bout => { const kits0 = bout.kits0 ?? bout.clubs; return { ...bout, kits0, clubs: kits3(kits0) }; }; // the easy colours, if you chose them; kits0: their own, for when you change your mind in the middle of a game
function startMatch(bout, back = null) { // back: a game you left (resume.js)
  bout = plainly(bout);
  const slot = bout.moment || bout.star ? null : bout.cup ? 'cup' : bout.season ? league.at : 'single'; if (!back && slot) giveUp(slot); // a big moment and an All-Star game are not kept
  const { solo, clubs, rosters, minutes, periods, level, kmh, skate, pass } = bout, M = makeMatch({ minutes, periods, level, kmh, skate, pass, rosters, gloveLeft: set.gloveLeft, shootout: solo, threes: !!bout.threes, tactics: clubs.map(c => selfOf(c).style), zones: bout.zones, heat: bout.heat, crowded: set.crease !== 'off', fists: set.fists !== 'off', fights: !bout.moment && !bout.star && (set.fights === 'many' ? 'many' : set.fights !== 'off'), brisk: set.brisk === 'on', stars: bout.stars ?? SN.starsOf(clubs), from: back?.match ?? null }); bodies.stars((bout.stars ?? SN.starsOf(clubs)).map(s => s?.no ?? '')); wear(clubs, bout.home, true, outsideOf(bout.sky));
  if (!back && !bout.moment && talked) { bout = { ...bout, mood: talked.mood, heat: Math.min(1, (bout.heat ?? 0) + talked.heat) }; startMatch.say = PR.startSays(talked); startMatch.talk = talked; } else { startMatch.say = ''; startMatch.talk = null; } /* it is used up at the first faceoff */
  Object.assign(game, { bout, total: Infinity, shots: 0, saves: 0, posts: 0, knocks: 0, knocker: '', knockAt: 0, miss: null, log: [], result: null, before: null, standY: Math.max(1, headPos().y), best: [], film: null, due: null, touched: null, stood: null, eyes: headPos(), paused: false, end: null, say: ['Get ready', '#fff'], roar: null, tints: null, told: false, scores: [], lines: [], asked: !!back, judged: back?.judged ?? 'open', stars: null, slot, moment: momentOf(bout.moment), sums: {}, locker: null, was: M.phase, late: false, worths: [], caller: makeCaller({ hall: atMic, names: clubs.map(c => c.name), home: bout.home }), work: null, spree: null, back: null, practice: false, party: null, glory: null, lift: null, takeOut: null, pulled: false, stay: null, warned: false, fans: makeFans({ home: bout.home, names: clubs.map(c => c.name), heat: bout.heat ?? 0, mood: bout.mood ?? 0 }) }); readyUp(bout, back);
  talk.use(atMic); if (set.vol.voice) talk.load(); if (!bout.solo && !bout.moment) later(4.5, `On the microphone: ${ANNOUNCERS[atMic].name}`, '#fff');
  if (back) { Object.assign(game, { log: back.log.slice(), shots: back.log.length, posts: back.log.filter(e => e.post).length, saves: back.log.filter(e => e.saved && !e.post).length }); game.say = ['On we go', '#fff']; }
  grow(bout.season ? growthOf(league.now) : 0); if (beardNow && !back) later(8, beardWord(beardNow), YEL2); tape.clear(); cast = null; mouse.on = false; gear.seeThrough(!renderer.xr.isPresenting); setMode('play'); show.open(gearNow(), clubs); game.match = M; game.phase = 'match'; bodies.forEach(b => b.show(false));
  team = M.men.map((m, i) => ({ man: { defend: m.team === 1, front: false, s: m.s, home: { x: 0, z: 60 } }, body: bodies[m.team ? SQUAD + i - 6 : i], play: null, t: 0 })); game.before = null; offerMatch(); try { replay.draw(renderer); } catch (e) { console.warn('replay:', e.message); } replay.close(); // the first picture of a replay takes long: better now than after a goal
  if (isOld(bout.sky) && !back) { later(0.8, `Saturday night, ${THEN}`, '#ffd596', () => playSong(songOf(set.song, true), 0.3, 9)); return; } /* no light show: an organ */ if (solo || back || set.intro === 'off') return; const [them, us] = clubs, xr = renderer.xr.isPresenting; game.phase = 'intro'; gear.show(false); puck.show(false); score.hint(xr ? 'B or Y: skip the show' : '');
  try { intro.open({ clubs, away: !bout.home, us: us.name, them: them.name, what: bout.what, short: set.intro === 'short', vr: xr, nos: M.men.map(m => m.no), men: CALLED.map(c => [M.men[SQUAD + c.slot].no, c.slot]) }); } catch (e) { console.warn('intro:', e.message); faceOff(); } // never at the cost of the game
}
function stepIntro(dt) {
  try {
    const { heard, done } = intro.step(dt); music(intro.t); for (const h of heard) if (h.words) score.draw(...h.words); else sound(h.what, null, h.loud); crowd(Math.min(0.11, 0.012 + intro.t * 0.0035));
    if (intro.inNet) inTheNet(dt); if ($('stop').textContent !== 'Skip') $('stop').textContent = 'Skip'; if (done) faceOff();
  } catch (e) { console.warn('intro:', e.message); faceOff(); }
}
// You are in the goal from the moment the rink is there. On a screen, where nobody moves you, you stand ready, and the cameras see you with your mask on.
let posed = false; function inTheNet(dt) {
  if (renderer.xr.isPresenting) { gear.show(true); moveGear(dt); game.before = shapes(dt); return; } if (intro.homing) { standOff(); return; }
  const s = set.gloveLeft ? -1 : 1, eyes = { x: 0, y: 1.54, z: 0.1 }; if (!posed) { posed = true; gear.hands(set.gloveLeft); gear.seeThrough(false); gear.bodied = true; gear.show(true); } gear.glove.position.set(s * 0.42, 0.92, -0.28); gear.blocker.position.set(-s * 0.4, 0.8, -0.26); for (const [o, f] of [[gear.glove, FACE.glove], [gear.blocker, FACE.blocker]]) o.quaternion.copy(f[o.scale.x]);
  follow(eyes, 0, 0, { x: 0, z: 0.1 }, wristsNow(), true); replay.head.put(eyes, HQ.set(0, 0, 0, 1), stands.neck, stands.q); replay.head.show(true);
}
function standOff() { if (!posed) return; posed = false; gear.bodied = renderer.xr.isPresenting; gear.show(false); gear.seeThrough(true); replay.head.show(false); }
// The show is over, or you skipped it: from where they stand now they skate to the first faceoff.
function faceOff() {
  const M = game.match, over = intro.t >= END - 0.1; intro.close(); standOff(); silence(over ? 1.6 : 0.3); score.hint(''); game.phase = 'match'; game.before = null; gear.show(true); M.wait = 0.8;
  for (const m of M.men) if (m.on === 'ice') Object.assign(m, m.team ? { x: CALLED.find(c => c.slot === m.slot).x, z: LINE.us, yaw: Math.PI } : { x: THEIRS[m.slot] ?? 0, z: LINE.them, yaw: 0 }); offerMatch();
}
// How everybody stands goes to their bodies. Far away a simpler body is enough, and there every second picture.
const sceneOf = more => { show.refs(more.refs, puck.puck.position, clock, true); show.far(more.far, more.far.off); litter.show(more.bits); }; // the officials and the other goalie
let odd = 0; function moveMatch(dt) {
  const again = game.phase === 'replay' ? game.replay.now : null, M = game.match, more = again?.more ?? M; let paint = again ? 11 : 1; odd ^= 1; // a new number has to be drawn: one for each picture
  team.forEach((m, i) => {
    const now = again ? again.men[i] : M.men[i], p = m.pose = now.pose, on = p.z < 40 && (again ? true : M.men[i].on !== 'bench'), d = Math.hypot(p.x - rig.position.x, p.z - rig.position.z), jumped = m.on !== on; m.body.show(on); if (!on) { m.on = on; return; } m.body.shaft.visible = m.body.blade.visible = !now.bare; if (!again) m.body.fists(!!M.men[i].fists);
    if (m.no !== now.no && paint-- > 0) m.body.wear(m.no = now.no); m.on = on; m.body.near(again ? 0 : d); if (again || jumped || d < 18 || (i & 1) === odd) movePlayer(m.body, p, clock + i * 1.3);
    const push = Math.floor((p.phase ?? 0) / Math.PI); if (push !== m.push && p.stride > 0.25 && !again && d < 16) sound('skate', p, Math.min(1.4, 0.5 + p.stride)); m.push = push;
  });
  sceneOf(more);
}
const moreNow = () => { const { far: f, refs } = game.match; return { far: { x: f.x, y: f.y, z: f.z, down: f.down, off: f.off, bare: !!f.bare, rock: f.rock ?? 0, glove: { ...f.glove }, blocker: { ...f.blocker } }, refs: refs.map(r => ({ x: r.x, z: r.z, yaw: r.yaw, lean: r.lean, pitch: r.pitch, stride: r.stride, phase: r.phase, arm: r.arm, drop: r.drop })), bits: game.match.bits.map(({ kind, x, z, yaw, k }) => ({ kind, x, z, yaw, k })), stick: (({ on, x, z, yaw, broken }) => ({ on, x, z, yaw, broken: !!broken }))(game.match.stick) }; };
function pause(on) { game.paused = on; if (on) { hush(); endSong(); $('rest').hidden = true; } game.before = null; offerMatch(); }
function leaveMatch() { const M = game.match; if (game.phase === 'locker') return outLocker(); if (game.phase === 'ice') return outIce(); if (game.phase === 'intro') return faceOff(); if (game.phase === 'replay') return nextUp(); if (M.phase === 'over') return endMatch(); if (!game.paused) return pause(true); hush(); if (!paused[game.slot]) keepRound(true); app.back = game.moment ? 'moments' : game.bout.star ? 'allstar' : game.bout.cup ? 'cup' : game.bout.season ? 'season' : paused.single ? 'game' : null; toMenu(); }
// The game for the statistics of the season (leaders.js): players by their place in the team, shots without those at an empty net.
function sheetOf(M, rosters) {
  const at = (t, no) => placeOf(rosters, t, no), so = M.how === 'shootout' ? 1 : 0, goals = [0, 1].map(t => M.score[t] - (so && M.winner === t ? 1 : 0)); return { goals: M.goals.filter(g => g.no !== 'you').map(g => ({ side: g.team, i: at(g.team, g.no), assists: g.assists.map(n => at(g.team, n)) })), fouls: M.pims.map(p => ({ side: p.team, i: at(p.team, p.no), ...(p.min ? { m: p.min } : {}) })), shots: [Math.max(goals[1] - M.theirNets, M.shots[1] - M.theirNets), M.shots[0] - M.nets], against: [goals[1] - M.theirNets, goals[0] - M.nets] };
}
function endMatch() {
  if (game.moment) return endMoment(); if (paused[game.slot]) setPaused(game.slot, null);
  const usually = reads().shots >= 20 ? reads().percent : null;
  if (game.film && !game.film.tape) cutFilm(); const stars = starsNow(), T = game.bout.task, asked = T && judge(T, game.log, true), done = asked?.state === 'done'; let prize = ''; if (T) { coach.tried++; if (done) { coach.done++; const p = PRIZES.find(p => p.at === coach.done); if (p) prize = prizeText(p); } }
  const M = game.match, on = M.shots[0] - M.nets, pct = S.percent(M.saves, on) ?? 0; keepRound(false); const { season, cup, star, clubs } = game.bout, before = season ? league.now : null; let pay = null; if (star) { league.now = AS.afterGame(league.now, { us: M.score[1], them: M.score[0], how: M.how }); if (!AS.open(league.now)) { coach.stars = [...coach.stars, AS.lineOf(league.now)]; saveCoach(); if (AS.wonIt(league.now.star)) prize = 'the mask All-Star'; } saveLeague(); } if (cup && cupOf()) { const medals = league.career.medals.length; league.career = CR.afterCup(league.career, reportCup(cupOf(), { us: M.score[1], them: M.score[0], how: M.how, shots: on, saves: M.saves })); if (league.career.medals.length > medals) { const n = MO.cupPay(league.career, league.career.medals.at(-1).place); if (n) { pay = { total: n, parts: [['The World Cup', n]] }; setPurse(MO.earn(purse, pay)); } } saveLeague(); } if (season) { if (duelOf()) league.career = { ...league.career, duel: played(duelOf(), { shots: on, saves: M.saves, won: M.winner === 1, pulled: !!game.pulled }) }; league.now = Y.report(league.now, { us: M.score[1], them: M.score[0], how: M.how, shots: on, saves: M.saves, scorers: M.goals.filter(g => g.team === 1 && g.no !== 'you').map(g => g.no), mine: M.goals.filter(g => g.no === 'you').length, sheet: sheetOf(M, game.bout.own ?? game.bout.rosters), rough: M.rough.map(o => ({ side: o.team, i: placeOf(game.bout.own ?? game.bout.rosters, o.team, o.no), name: o.name, you: !!o.you })), star: stars.some(o => o.you), task: done, top: topSave() }); if (league.at === 'career') { pay = MO.payFor(league.career, { won: M.winner === 1, shots: on, saves: M.saves, star: stars.some(o => o.you), task: done, title: league.now.champion === 0 && before.champion == null }); setPurse(MO.earn(purse, pay)); } const was = coach.won; file(); if (coach.won && !was) prize = 'the mask Champion'; saveCoach(); } games = S.cleanGames([...games, [Math.round(Date.now() / 60000), LEVELS[M.level].key, M.minutes, M.so && !M.byPeriod.length ? 0 : M.periods, M.score[1], M.score[0], M.how]]); try { stash(GAMES, JSON.stringify(games)); } catch {}
  const line = [`${M.score[1]} – ${M.score[0]}`, `You ${M.winner ? 'won' : 'lost'}${M.how ? ' in ' + (M.how === 'overtime' ? M.how : 'the ' + M.how) : ''}, ${pct}% saved`], so = M.so?.list ?? [[], []]; score.hint(''); score.draw(...line);
  const high = reelOf(game.best, game.scores).map(film => ({ film, ...(film.goal ? goalWords(film.goal) : { title: titleOf({ ...film.entry, place: film.entry.aim }), sub: film.period ? `Your save, ${inPeriod(film.period, M.periods)}` : 'Your save in the shootout' }) })), R = season && league.at === 'career' ? CR.ratingOf(league.now) : null;
  const match = { season, cup: !!cup, pulled: !!game.pulled, career: !!season && league.at === 'career', home: game.bout.home, sky: game.bout.sky ?? null, clubs, stars, task: T ? { text: taskText(T), ...asked, prize } : null, plan: game.bout.plan ? { zone: game.bout.plan, ...planWent(game.log, game.bout.plan) } : null, scouts: R?.stars ? `The scouts: ${R.stars} of 5 stars.` : '', pay, names: clubs.map(c => c.name), colors: clubs.map(c => bright(c.paint)), score: M.score, byPeriod: M.byPeriod, shots: M.shots, goals: M.goals, fouls: M.fouls, how: M.how, winner: M.winner, periods: M.byPeriod.length ? M.periods : 0, so: [1, 0].map(t => so[t].filter(Boolean).length), tries: so.map(l => l.length) };
  const won = M.winner === 1 && !game.bout.solo; if (star) match.star = true; keepWeek(); if (game.rites) { luck = afterGame(luck, game.rites.done, M.winner === 1); put1(RITUALS, luck); } if (!star && !game.bout.solo) { const mine = stars.some(o => o.you); try { match.paper = paperOf(before, M, { shots: on, star: mine }); hangPaper(match.paper, clubs[1]); } catch (e) { console.warn('morning paper:', e.message); } if (mine && match.paper) match.press = PR.makePress({ won: M.winner === 1, by: Math.abs(M.score[1] - M.score[0]), zero: !M.score[0] && on > 4, pct, saves: M.saves, shots: on, rival: (game.bout.heat ?? 0) >= RIVAL, how: M.how, ritual: !!game.rites?.done.includes('posts') }, Math.floor(Math.random() * 1e6)); }
  toMenu({ match, line, saves: game.log.filter(e => e.saved && !e.post).length, log: game.log, speed: Math.round(game.log.reduce((s, e) => s + e.kmh, 0) / (game.log.length || 1)), level: LEVELS[M.level].name, gloveLeft: set.gloveLeft, aims: S.aimsOf(game.log), stood: S.stoodOf(game.log), seen: null, best: game.best, high, report: reportOf(game.log, usually) });
  if (won) try { openKids({ club: clubs[1], pct, zero: !M.score[0] && on > 4, result: game.result, back: app.page }); } catch (e) { console.warn('fans:', e.message); } /* the fans at the glass come first, then the paper */
}
// The morning paper (paper.js), with a picture out of the films of the game: the best save, or on a bad night the last one that went in.
function paperOf(before, M, { shots, star }) {
  let a = 0, b = 0, behind = 0; for (const g of M.goals) { g.team ? b++ : a++; behind = Math.max(behind, a - b); } const told = { us: M.score[1], them: M.score[0], how: M.how, shots, saves: M.saves, pulled: !!game.pulled, behind, star, scored: M.goals.filter(g => g.no === 'you').length }, P = before ? makePaper(league.now, before, told) : makeNote(game.bout.clubs.map(c => c.name), Date.now(), told), bad = game.scores.filter(f => f.goal && !f.goal.team && !f.bare).at(-1), good = [...game.best].sort((x, y) => y.worth - x.worth)[0], film = P.save ? good ?? bad : bad ?? good; P.us = (s => s[0] + s.slice(1).toLowerCase())(game.bout.clubs[1].name);
  P.caption = !film ? 'No photo: our man was at the buffet.' : film.saved ? `The save of the night: ${film.entry.type}${/^(wrist|snap|slap)$/.test(film.entry.type) ? ' shot' : ''}, ${Math.round(film.entry.kmh)} km/h.` : 'One the goalie will not want on the wall.'; if (film) try { P.picture = photoOf(film); } catch (e) { console.warn('photo:', e.message); } return P;
}
// The page goes up on the wall of the dressing room, with a smaller photo that fits in the browser.
function hangPaper(P, club) {
  let photo = ''; if (P.picture) { const c = document.createElement('canvas'); c.width = 520; c.height = 292; c.getContext('2d').drawImage(P.picture, 0, 0, 520, 292); photo = c.toDataURL('image/jpeg', 0.7); } front = { ...frontOf(P, club, photo), ...(P.picture ? { picture: P.picture } : {}) }; storeFront();
}
const storeFront = () => { const { picture, ...o } = front; put1(FRONT, o); };
// Your answer to the reporter. After the last one it is in the paper, and everybody has read it.
function answered(n) {
  const G = game.result?.match; if (!G?.press || PR.isDone(G.press)) return; G.press = PR.answer(G.press, n); sound('news'); if (PR.isDone(G.press)) {
    const R = PR.sumPress(G.press); talked = PR.cleanPress(R); put1(PR.PRESS, talked); G.paper.quote = R.quote; if (front) { front = { ...front, quote: R.quote }; storeFront(); } if (G.career && league.career?.duel?.on) { league.career = { ...league.career, duel: talkedOf(league.career.duel, R.trust) }; saveLeague(); }
  } redraw();
}
/* ---------- the end of a career (fame.js, ceremony.js) ---------- */
function byePress(what) {
  const L = app.bye; if (!L || !league.career) return; if (what === '-' || what === '+') L.no = (L.no - 1 + (what === '+' ? 1 : 98)) % 99 + 1; else if (what === 'name') return type('The name on the banner', L.name, HF.NAME_MAX, t => { if (app.bye) app.bye.name = t; }), redraw(); else if (what === 'go') return sayGoodbye(); redraw();
}
// First everything is saved, then the show begins: it cannot get lost any more.
function sayGoodbye() {
  const L = { ...app.bye, at: Date.now() }, club = L.club; app.bye = null; fame = HF.cleanFame([L, ...fame]); put1(HF.FAME, fame); try { stash(GAVE, String(Date.now())); } catch {} league.at = 'career'; league.now = null; saveLeague();
  try {
    wear([away(set.clubs[0], club), club], 1, true); hangUp(); game.fame = { t: 0, lines: HF.linesOf(L), heard: [...HF.HEARD], said: -1 }; setMode('fame'); banners.begin(club); talk.use(atMic); score.hint(renderer.xr.isPresenting ? 'B or Y: skip' : ''); score.draw(`Number ${L.no}`, 'Tonight we say goodbye'); if (!renderer.xr.isPresenting) { $('stop').hidden = false; $('stop').textContent = 'Skip'; }
    game.fame.men = [[-4.2, 2.2], [-3.4, -0.8], [0, -3.2], [3.4, -0.8], [4.2, 2.2]].map(([u, v], i) => { const x = HF.SPOT.x + u, z = HF.SPOT.z + v, b = bodies[SQUAD + i]; b.wear(null); b.near(6); b.show(true); b.shaft.visible = b.blade.visible = true; return { b, x, z }; });
  } catch (e) { console.warn('ceremony:', e.message); endFame(); }
}
function stepFame(dt) {
  try {
    const F = game.fame; F.t += dt; if (game.match) clock += dt; const N = HF.nightAt(F.t, F.lines.length); intro.dim(N.k); banners.step(dt, F.t, N); crowd(0.05 + 0.05 * N.rise); if (N.line >= 0 && N.line !== F.said) { F.said = N.line; score.draw(...F.lines[N.line]); }
    while (F.heard.length && F.heard[0].t <= F.t) { const h = F.heard.shift(); if (h.what === 'horn') sound('goal', null, h.loud); else shout({ what: h.what, who: 0, loud: h.loud }) ; if (h.what === 'cheer') sound('cheer', null, h.loud); }
    const y = 2.15 + 5.6 * N.rise, bang = F.t > HF.NIGHT.up && F.t < HF.NIGHT.end - 2; F.men.forEach(({ b, x, z }, i) => movePlayer(b, { ...standing(bang && Math.sin(F.t * 13 + i) > 0.2 ? 'bang2' : bang ? 'bang' : 'stand'), x, z, yaw: Math.atan2(HF.SPOT.x - x, HF.SPOT.z - z), look: { x: HF.SPOT.x, y, z: HF.SPOT.z } }, clock + i));
    if (!renderer.xr.isPresenting) { const to = 1.7 + 0.72 * (y - 1.7); F.look = (F.look ?? to) + (to - (F.look ?? to)) * (1 - Math.exp(-dt * 2)); camera.position.set(0, 1.6, 0.2); camera.lookAt(HF.SPOT.x * 0.45, F.look, HF.SPOT.z); } if (N.done) endFame();
  } catch (e) { console.warn('ceremony:', e.message); endFame(); } // never at the cost of the picture
}
function fameOff() { if (!game.fame) return; const { men } = game.fame; game.fame = null; intro.undim(); banners.end(); hangUp(); men?.forEach(({ b }) => b.show(false)); crowd(0); if (!renderer.xr.isPresenting) { camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); } }
function endFame() { fameOff(); app.back = 'fame'; toMenu(); }
/* A place to be that is no game and no menu: the shots in the air, draft day, the kids at the glass, the ice machine. One at a time.
   stage: { step(dt), press(hand or null), other(): the button B or Y, close(), back: the page after it }. What goes wrong in one ends it, never the picture. */
let stage = null; function toScene(S, line = null) { // S: what the stage does
  try { setMode('scene'); bodies.forEach(b => { b.rest(null); b.show(false); }); stage = S; game.t = 0; S.open?.(); if (S.alone) { const stay = [rig, ...S.alone(), ...bodies.flatMap(b => [b.group, b.mesh])]; S.hid = scene.children.filter(o => !stay.includes(o) && !o.isLight && o.visible); S.hid.forEach(o => { o.visible = false; }); } /* alone: only these are there, the rink is not */ score.hint(S.hint ?? ''); mitts.show(!!S.mitts && renderer.xr.isPresenting, set.clubs[1]); if (line) score.draw(...line); if (!renderer.xr.isPresenting) { $('stop').hidden = false; $('stop').textContent = S.stop ?? 'Back'; $('again').hidden = !S.other; $('again').textContent = S.otherWord ?? 'Next'; } } catch (e) { console.warn('scene:', e.message); endScene(); }
}
function stepScene(dt) { try { if (game.match) clock += dt; /* else moveTeam has done it */ game.t += dt; const c = game.cut3; if (c) { c.t += dt; if (c.t >= VEIL && !c.done) { c.done = true; c.f(); if (!stage) return; } intro.veil(c.t < VEIL ? c.t / VEIL : Math.max(0, 1 - (c.t - VEIL - 0.05) / 0.35)); if (c.t > 0.7) { game.cut3 = null; intro.veil(0); } } stage?.step(dt); } catch (e) { console.warn('scene:', e.message); endScene(); } }
const veiled = f => { if (!game.cut3) game.cut3 = { t: 0, f }; };
function stand3(at, yaw, board = null) { rig.position.set(at.x, at.y, at.z); rig.rotation.y = yaw; const b = score.mesh, p = board ?? { x: 0, y: 4.4, z: -15, yaw: 0 }; b.position.set(p.x, p.y, p.z); b.rotation.y = p.yaw; rig.updateMatrixWorld(true); }
function sceneOff() { if (!stage) return; /* what it changed goes back */ const S = stage; stage = null; game.cut3 = null; intro.veil(0); mitts.show(false); try { S.hid?.forEach(o => { o.visible = true; }); S.close?.(); } catch (e) { console.warn('scene:', e.message); } stand3({ x: 0, y: 0, z: 0 }, 0); score.hint(''); $('again').hidden = true; $('stop').textContent = 'Stop round'; hands.forEach(h => { h.line.visible = false; }); if (!renderer.xr.isPresenting) { camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); } }
function endScene() { const S = stage, back = S?.back; sceneOff(); if (S?.after) return S.after(); if (S?.result) { game.result = S.result; setMode('menu'); app.page = back; score.draw(...S.result.line); return redraw(); } app.back = back ?? 'main'; toMenu(); }
// The shots of the round you just played, in the air.
// Start the attack (outlet.js): you stand behind your own net, stop the puck off the boards, and pass it to the free man.
function startOut() {
  const xr = renderer.xr.isPresenting, level = set.level, O = OL.makeOutlet({ level }), h = headPos(); let tap = 0, old = null, grip = true, clockT = 0; game.standY = Math.max(1, h.y); game.back = null; game.result = null; game.before = null;
  const left = () => `${Math.min(O.n, O.i + 1)} of ${O.n}, ${O.points} ${O.points === 1 ? 'point' : 'points'}`, pass = d => { for (const e of O.pass(d)) { sound('pass', e.at); inHands('blocker', q => pulse(q, 0.7, 60)); score.draw('On its way', left()); } };
  toScene({ name: 'Start the attack', O, back: 'outlet', stop: 'Stop', hint: xr ? 'A or X: stop' : '', open() {
    stand3(xr ? { x: -h.x, y: 0, z: OL.STAND - h.z } : { x: 0, y: 0, z: 4.7 }, 0); if (xr) gear.show(true); else { camera.position.set(0, 1.75, 0); camera.rotation.set(-0.4, 0, 0); } puck.puck.rotation.set(0, 0, 0); score.draw('Stop the puck', xr ? 'Then look at the free man: side button' : 'Click: stop. Then click on the free man', YELLOW); },
    step(dt) {
      if (!(dt > 0)) return; tap -= dt; let now = []; if (xr) { moveGear(dt); now = shapes(dt); game.before = now; } const s = now.find(o => o.name === 'stick'), c = s?.c, H = headPos();
      const hit = p => (xr ? now.some(o => L.touches(p, o)) || !!c && c.y < 0.3 && Math.abs(c.x - p.x) < 0.3 && Math.abs(c.z - p.z) < 0.3 : tap > 0 && Math.abs(p.x) < 0.45);
      for (const e of O.step(dt, { z: xr ? Math.min(3.45, Math.max(2.65, H.z - 0.75)) : 3.05, hit })) {
        if (e.k === 'rim') { sound('slap', e.at, 0.8); score.draw('Here it comes', `From the ${e.side < 0 ? 'left' : 'right'}. ${left()}`, '#fff'); } else if (e.k === 'stop') { sound('stick', e.at); inHands('blocker', q => pulse(q, 0.9, 90)); score.draw('Who is free?', left(), YELLOW); } else if (e.k === 'net') sound('post', e.at);
        else if (e.k === 'end') { const [a, b] = OL.WORDS[e.why], ok = e.points > 0; score.draw(a, ok ? `+${e.points}${e.why === 'free' && e.points < OL.MOST ? ', faster gives 3' : e.why === 'through' ? ', he was covered' : ''}. ${left()}` : `${b}. ${left()}`, e.points > 1 ? GREEN : ok ? YELLOW : RED); if (ok) { sound('stick', O.puck); shout({ what: 'applause', who: 0, loud: e.points > 1 ? 0.6 : 0.3 }); } else if (/late|cut/.test(e.why)) sound('stick', O.puck, 0.7); }
        else if (e.k === 'done') { app.lastOut = O.list; outs = [...outs, OL.roundOfOut(O.list, level, xr)].slice(-500); try { stash(OL.OUTLET, JSON.stringify(outs)); } catch {} ticked('outlet'); return endScene(); } }
      const [them, us] = O.poses(), draw = (b, p, i) => { b.show(true); b.near(Math.hypot(p.x - H.x, p.z - H.z)); movePlayer(b, p, clock + i * 1.3); }; them.forEach((p, i) => draw(bodies[i], p, i)); us.forEach((p, i) => draw(bodies[SQUAD + i], p, i + 5));
      puck.show(O.puck.on); puck.set(O.puck); const mine = O.phase === 'mine', ring = O.hint(); ringP.visible = mine; if (mine) { ringP.material.color.set(0x5fd38a); ringP.position.set(O.puck.x, 0.012, O.puck.z); } ringM.visible = !!ring; if (ring) ringM.position.set(ring.x, 0.014, ring.z); crowd(0.02);
      if (!xr) return; const k = handFor(set.gloveLeft ? 'right' : 'left'), down2 = !!k?.src?.gamepad?.buttons?.[1]?.pressed; if (down2 && !grip) pass(camera.getWorldDirection(aimV)); grip = down2;
      if (c) { if (old && mine && O.t > 0.25) { const vx = (c.x - old.x) / dt, vz = (c.z - old.z) / dt; if (Math.hypot(vx, vz) > 1.8 && Math.hypot(c.x - O.puck.x, c.z - O.puck.z) < 0.6) { if (++clockT > 1) pass({ x: vx, z: vz }); } else clockT = 0; } old = { x: c.x, z: c.z }; }
    },
    press(h2) { if (xr || h2) return; if (O.phase === 'mine') { const p = pointed(null); pass({ x: p.x - O.puck.x, z: p.z - O.puck.z }); } else tap = 0.22; },
    close() { game.shownAt = clock; ringP.visible = ringM.visible = false; puck.show(false); bodies.forEach(b => b.show(false)); gear.show(game.mode === 'play'); game.before = null; crowd(0); } });
}
function openShots() {
  const r = game.result, list = AR.fits(r?.log ?? []); if (!list.length) return; let at = 0, f = 0, now = [], said = ''; const ways = AR.filtersFor(list), xr = renderer.xr.isPresenting, goals = list.filter(e => !e.saved).length, head = () => [ways[f][1], `${AR.STANDS[at].name}. ${now.length} ${now.length === 1 ? 'shot' : 'shots'}`];
  const go = () => { const s = AR.STANDS[at], b = AR.boardAt(s); stand3(s.at, s.yaw, b); if (!xr) { camera.position.set(0, 1.6, 0); camera.rotation.set(-(s.down ?? 0.06), 0, 0); if (s.id === 'above') camera.position.z = -0.4; } score.draw(...head()); }, fill = () => { now = AR.pick(list, ways[f][0]); sky3.show(now); said = ''; score.draw(...head()); };
  toScene({ back: 'map', result: r, otherWord: 'Only some', hint: xr ? 'Point at a line. Trigger: move. B: which. A: back' : 'Point at a line. Click: stand elsewhere', open() { hands.forEach(h => { h.line.visible = true; }); fill(); go(); },
    step(dt) { sky3.step(dt); let i = -1; if (xr) { for (const h of hands) if (h.src && i < 0) { M.identity().extractRotation(h.aim.matrixWorld); i = AR.nearest(sky3.lines, new T.Vector3().setFromMatrixPosition(h.aim.matrixWorld), new T.Vector3(0, 0, -1).applyMatrix4(M)); } } else { ray.setFromCamera(ndc, camera); i = AR.nearest(sky3.lines, ray.ray.origin, ray.ray.direction, 0.02); } if (sky3.point(i) && i >= 0) { const e = now[i], w = AR.wordsOf(e, placeName(e) ?? ''); score.draw(...w, e.post ? '#fff' : e.saved ? GREEN : RED); said = 'x'; } else if (i < 0 && said) { said = ''; score.draw(...head()); } },
    press() { if (game.cut3) return; at = (at + 1) % AR.STANDS.length; veiled(go); }, other() { f = (f + 1) % ways.length; fill(); sound('stick'); }, close() { sky3.hide(); } });
}
// Your best save of this game, for awards night: [how good, km/h, where it was going, its name].
function topSave() { const f = game.best.filter(f => f.entry?.saved && !f.entry.post).sort((a, b) => b.worth - a.worth)[0]; return f ? [Math.round(f.worth * 1000) / 1000, Math.round(f.entry.kmh), f.entry.aim ?? '', f.entry.sig ?? ''] : null; }
// Awards night (awards.js, hall.js). Who wins is saved before the evening begins.
function openAwards() {
  const S = league.now; if (!AW.canGo(S)) return; const E = AW.eveningOf(S), got = AW.mineOf(E, S.setup.level), pay = league.at === 'career' ? AW.payOf(E) : 0; if (!E.length) return; league.now = { ...S, gala: 1 }; saveLeague(); if (got.length) { prizes = [...prizes, ...got]; put4(AW.PRIZES, prizes); } if (pay) setPurse(MO.earn(purse, { total: pay, parts: [['Awards night', pay]] }));
  const xr = renderer.xr.isPresenting, hosts = [bodies[REFS - 1], bodies[REFS - 2]]; let t = -5, at = 0, where = 'seat', was = '', joy = 0, want = 0, on = 0, drum = 0, cup = null, yours = 0; const now = () => E[at], win = () => now().three[now().won], foot = xr ? 'AWARDS NIGHT    B or Y: go on    A or X: leave' : 'AWARDS NIGHT';
  const cheer = (k, loud) => { want = k; shout({ what: 'applause', who: 0, loud }); if (k > 0.6) shout({ what: 'cheer', who: 0, loud }); }, sit = () => { stand3({ x: 0, y: 0, z: 0 }, 0); if (!xr) { camera.position.set(0, 1.55, 0.1); camera.rotation.set(0.08, 0, 0); } };
  const up = () => { where = 'stage'; on = 0; cup = DR.makeShirt(); stand3({ x: STAGE.x, y: 0, z: STAGE.z }, 0); if (!xr) { camera.position.set(0.1, 1.62, 0.75); camera.lookAt(GIVER.x, 1.4, GIVER.z); } gala.say(now().title, 'YOU', xr ? 'Take it, and lift it over your head' : 'Click: lift it up', S.clubs[0]); }, lifted = () => { where = 'mine'; on = 0; cup.state = 'on'; yours++; sound('goal', null, 0.8); playSong(set.song === 'none' ? 'brass' : set.song, 0.5); cheer(1, 1.3); rain.begin(S.clubs[0], { x: 0, z: -7 }); if (rain.mesh) rain.mesh.visible = true; inHands('both', h => pulse(h, 1, 600)); gala.say(now().title, 'YOU!', win().line, S.clubs[0]); };
  const nextUp2 = () => { const go = () => { rain.end(); gala.prize(null); cup = null; if (where !== 'seat') sit(); where = 'seat'; on = 0; was = ''; if (++at >= E.length) { at = E.length - 1; where = 'end'; gala.say('Good night', yours ? `${yours} ${yours === 1 ? 'PRIZE' : 'PRIZES'} FOR YOU` : 'THANK YOU', yours ? 'It stands on the shelf in your dressing room' : 'Next season it can be you'); cheer(0.5, 0.8); } else t = 0; }; if (where === 'mine') veiled(go); else go(); }, go = () => { if (game.cut3) return; if (where === 'seat' && was === 'you') { sound('stick'); veiled(up); } else if (where === 'stage' && !xr && cup.state === 'held') { cup.state = 'yours'; on = 0; } };
  toScene({ name: 'Awards night', back: 'season', mitts: true, stop: 'Leave', otherWord: 'Go on', alone: () => [gala.group, rain.mesh], open() { score.mesh.visible = false; gala.open(foot); hosts.forEach((b, i) => { b.suit(i ? [2, 2, 2, 2].map(() => 0x1c2227) : [0x7a1b26, 0x7a1b26, 0x1c2227, 0x1c2227], false); b.near(0); b.show(true); b.shaft.visible = b.blade.visible = false; }); sit(); gala.say('Good evening', 'AWARDS NIGHT', `The best of ${LEVELS[S.setup.level].name}`); },
    step(dt) {
      t += dt; on += dt; joy += (want - joy) * (1 - Math.exp(-dt * 3)); want = Math.max(where === 'mine' ? 0.7 : 0, want - dt * 0.45); gala.step(clock, joy); crowd(0.02 + 0.05 * joy); const h = headPos(), eye = { x: h.x, y: h.y, z: h.z }, hang = { x: GIVER.x, y: 1.3, z: GIVER.z + 0.46 };
      if (where === 'seat' && t >= 0 && was !== 'you') { const A = now(), P = AW.partAt(t, A.three.length), key = P.part + P.i, W = win(); if (key !== was) { was = key; if (P.part === 'title') { gala.say('The prize for', A.title.toUpperCase(), 'goes to one of these three'); cheer(0.3, 0.5); } else if (P.part === 'name') { gala.three(A.title, A.three, P.i + 1, null, S.clubs); const p = A.three[P.i]; if (p.mine) { cheer(0.5, 0.8); if (p.you) inHands('both', q => pulse(q, 0.5, 200)); } else shout({ what: 'applause', who: 0, loud: 0.35 }); } else if (P.part === 'drum') { gala.three(A.title, A.three, 3, null, S.clubs); drum = t; }
          else if (P.part === 'won') { gala.three(A.title, A.three, 3, A.won, S.clubs); cheer(W.mine ? 1 : 0.6, W.mine ? 1.2 : 0.8); if (W.you) { was = 'you'; on = 0; sound('news'); inHands('both', q => pulse(q, 1, 500)); } } else if (P.part === 'over') nextUp2(); }
        if (P.part === 'drum' && t >= drum) { shout({ what: 'drum', who: 0, loud: 0.45 + 0.6 * P.k }); inHands('both', q => pulse(q, 0.15 + 0.4 * P.k, 60)); drum = t + 0.42 - 0.26 * P.k; } }
      else if (where === 'seat' && was === 'you') { if (on > 2.2) gala.say(now().title, 'YOU!', xr ? 'Trigger: walk up to the stage' : 'Click: walk up to the stage', S.clubs[0]); }
      else if (where === 'stage') { if (xr) { const palms = [inGear(gear.glove, POCKET), inGear(gear.blocker, BOARD)], real = hands.filter(q => q.src).map(q => new T.Vector3().setFromMatrixPosition(q.grip.matrixWorld)), k = cup.step(dt, { here: hang, hands: real.length ? real : palms, eye }); if (k === 'take') { sound('post', null, 0.4); inHands('both', q => pulse(q, 0.6, 120)); } else if (k === 'on') lifted(); } else if (cup.state === 'yours') { const q = Math.min(1, on / 1.1); cup.at = { x: hang.x + (0.1 - hang.x) * q, y: 1.3 + 0.55 * q, z: hang.z + 0.1 * q }; if (q >= 1) lifted(); } else cup.at = hang; gala.prize(cup.at, clock * 0.4); }
      else if (where === 'mine') { rain.step(dt); if (xr) { const real = hands.filter(q => q.src).map(q => new T.Vector3().setFromMatrixPosition(q.grip.matrixWorld)), a = real.length ? real.reduce((a, b) => (a.y > b.y ? a : b)) : inGear(gear.glove, POCKET); gala.prize({ x: a.x, y: a.y + 0.12, z: a.z }, clock * 0.4); } if (on > 8) { on = -99; nextUp2(); } } else if (where === 'end' && on > 6) return endScene();
      const gives = where === 'stage' && cup.state === 'held', S0 = standing('stand'), P0 = standing('point'), claps = joy > 0.4; hosts.forEach((b, i) => { const spot2 = i ? GIVER : { x: DESK.x, z: DESK.z - 0.62 }, arms = i ? gives ? { L: { x: 0.16, y: 1.34, z: 0.44 }, R: { x: -0.16, y: 1.34, z: 0.44 } } : { L: { x: 0.2, y: claps ? 1.2 : 0.95, z: claps ? 0.32 + 0.04 * Math.sin(clock * 16) : 0.12 }, R: { x: claps ? -0.08 : -0.2, y: claps ? 1.2 : 0.95, z: claps ? 0.32 : 0.12 } } : { L: { x: 0.24, y: 1.1, z: 0.42 }, R: { x: -0.24, y: 1.1 + 0.05 * Math.max(0, Math.sin(clock * 2)), z: 0.42 } }; movePlayer(b, { ...(i ? S0 : P0), ...S0, x: spot2.x, z: spot2.z, yaw: Math.atan2(h.x - spot2.x, h.z - spot2.z) * (i ? 1 : 0.5), tall: 1, straight: 1, lean: 0.02 * Math.sin(clock * 0.8 + i), look: { x: h.x, y: h.y, z: h.z }, arms, stick: null }, clock + i); b.shaft.visible = b.blade.visible = false; });
    },
    press: go, other() { if (game.cut3) return; if (where === 'end') return endScene(); if (where === 'mine') { on = 0; return nextUp2(); } if (where === 'stage') return lifted(); if (was === 'you') return go(); if (t < 0) { t = 0; return; } const A = now(), P = AW.partAt(t, A.three.length); if (P.part === 'won') return nextUp2(); const to = P.part === 'drum' ? 'won' : 'drum'; for (let k = 0; k < 400 && AW.partAt(t, A.three.length).part !== to; k++) t += 0.1; },
    close() { gala.prize(null); gala.close(); rain.end(); endSong(); crowd(0); hosts.forEach(b => { b.suit(null); b.show(false); b.shaft.visible = b.blade.visible = true; }); } });
}
// Draft day (draft.js, hall.js). What happens is saved before the evening begins: it cannot get lost.
function openDraft() {
  const C = league.career, E = DR.eveningOf(C); if (!E) return; league.career = DR.keep(C, E); saveLeague(); setPurse(MO.earn(purse, { total: E.bonus, parts: [['Signing bonus', E.bonus]] }));
  const xr = renderer.xr.isPresenting, hosts = [bodies[REFS - 1], bodies[REFS - 2]], shirt = DR.makeShirt(); let t = 0, stage3 = 'seat', was = '', joy = 0, want = 0, on = 0, drum = 0; const clubCalls = E.calls;
  const cheer = (k, loud) => { want = k; shout({ what: 'applause', who: 0, loud }); if (k > 0.6) shout({ what: 'cheer', who: 0, loud }); }, up = () => { stage3 = 'stage'; on = 0; stand3({ x: STAGE.x, y: 0, z: STAGE.z }, 0); if (!xr) { camera.position.set(0.1, 1.62, 0.75); camera.lookAt(GIVER.x, 1.4, GIVER.z); } gala.dress(E.team, 1); gala.say(`${DR.th(E.no)} pick`, E.team.name, xr ? 'Take the jersey and pull it over your head' : 'Click: put it on', E.team); }, go = () => { if (stage3 === 'seat' && was === 'you') { sound('stick'); veiled(up); } else if (stage3 === 'stage' && !xr && shirt.state === 'held') { shirt.state = 'yours'; on = 0; } };
  const dressed = () => { stage3 = 'done'; on = 0; shirt.state = 'on'; gala.shirt(null); sound('goal', null, 0.8); cheer(1, 1.3); rain.begin(E.team, { x: 0, z: -7 }); if (rain.mesh) rain.mesh.visible = true; inHands('both', h => pulse(h, 1, 600)); gala.photo(E.team, 1, `No. ${E.no}, round ${E.round}`); };
  toScene({ name: 'Draft day', back: 'career', mitts: true, stop: 'Leave', otherWord: 'Go on', alone: () => [gala.group, rain.mesh], open() { score.mesh.visible = false; gala.open(xr ? 'DRAFT DAY    B or Y: go on    A or X: leave' : 'DRAFT DAY'); hosts.forEach((b, i) => { b.suit(i ? [0x2c3a4a, 0x2c3a4a, 0x1c2227, 0x1c2227] : [0x3b3f47, 0x3b3f47, 0x1c2227, 0x1c2227], false); b.near(0); b.show(true); b.shaft.visible = b.blade.visible = false; }); if (!xr) { camera.position.set(0, 1.55, 0.1); camera.rotation.set(0.08, 0, 0); } gala.say('Welcome', 'DRAFT DAY', 'The best young players of the world'); },
    step(dt) {
      t += dt; on += dt; joy += (want - joy) * (1 - Math.exp(-dt * 3)); want = Math.max(stage3 === 'done' ? 0.7 : 0, want - dt * 0.45); gala.step(clock, joy); crowd(0.02 + 0.05 * joy); const h = headPos(), eye = { x: h.x, y: h.y, z: h.z };
      if (stage3 === 'seat') { const P = DR.partAt(t, clubCalls.length), key = P.part + P.i; if (key !== was && !(was === 'you')) { was = P.part === 'you' ? 'you' : key; const c = clubCalls[P.i]; if (P.part === 'think') gala.say(`No. ${c.no}, round ${DR.roundOf(c.no)}`, c.team.name, 'is thinking…', c.team); else if (P.part === 'name') { gala.say(`No. ${c.no}, round ${DR.roundOf(c.no)}`, c.team.name, c.who, c.team); cheer(0.45, 0.7); } else if (P.part === 'yours') { gala.say(`No. ${E.no}, round ${E.round}`, E.team.name, 'a goalie from Finland…', E.team); drum = t; } else if (P.part === 'you') { gala.say(`No. ${E.no}, round ${E.round}`, 'YOU!', xr ? 'Trigger: walk up to the stage' : 'Click: walk up to the stage', E.team); cheer(1, 1.2); sound('news'); inHands('both', q => pulse(q, 1, 500)); } } if (P.part === 'yours' && t >= drum) { shout({ what: 'drum', who: 0, loud: 0.5 + 0.6 * P.k }); inHands('both', q => pulse(q, 0.2 + 0.4 * P.k, 60)); drum = t + 0.42 - 0.26 * P.k; } }
      else if (stage3 === 'stage') { const hang = { x: GIVER.x, y: 1.28, z: GIVER.z + 0.44 }; if (xr) { const now = [inGear(gear.glove, POCKET), inGear(gear.blocker, BOARD)], real = hands.filter(q => q.src).map(q => new T.Vector3().setFromMatrixPosition(q.grip.matrixWorld)), k = shirt.step(dt, { here: hang, hands: real.length ? real : now, eye }); if (k === 'take') { sound('stick'); inHands('both', q => pulse(q, 0.6, 120)); } else if (k === 'on') dressed(); } else if (shirt.state === 'yours') { const q = Math.min(1, on / 1.1); shirt.at = { x: hang.x + (0.1 - hang.x) * q, y: 1.28 + 0.75 * q, z: hang.z + (STAGE.z + 0.3 - hang.z) * q }; if (q >= 1) dressed(); } else shirt.at = hang; if (stage3 === 'stage') gala.shirt(shirt.at, 0); }
      else { rain.step(dt); if (on > 9) return endScene(); if (!xr) { camera.position.set(0.4, 1.75, 1.6); camera.lookAt(0, 3.4, -10.7); } }
      const free = shirt.state !== 'held', S0 = standing('stand'), P0 = standing('point'); hosts.forEach((b, i) => { const at = i ? { x: GIVER.x, z: GIVER.z } : { x: DESK.x, z: DESK.z - 0.62 }, arms = i ? free || stage3 === 'seat' ? { L: { x: 0.2, y: joy > 0.4 ? 1.2 : 0.95, z: joy > 0.4 ? 0.32 + 0.04 * Math.sin(clock * 16) : 0.12 }, R: { x: -0.2 + (joy > 0.4 ? 0.12 : 0), y: joy > 0.4 ? 1.2 : 0.95, z: joy > 0.4 ? 0.32 : 0.12 } } : { L: { x: 0.24, y: 1.52, z: 0.46 }, R: { x: -0.24, y: 1.52, z: 0.46 } } : { L: { x: 0.24, y: 1.1, z: 0.42 }, R: { x: -0.24, y: 1.1 + 0.05 * Math.max(0, Math.sin(clock * 2)), z: 0.42 } }; movePlayer(b, { ...(i ? S0 : P0), ...S0, x: at.x, z: at.z, yaw: Math.atan2(h.x - at.x, h.z - at.z) * (i ? 1 : 0.5), tall: 1, straight: 1, lean: 0.02 * Math.sin(clock * 0.8 + i), look: { x: h.x, y: h.y, z: h.z }, arms, stick: null }, clock + i); b.shaft.visible = b.blade.visible = false; });
    },
    press: go, other() { if (stage3 === 'done') return endScene(); if (stage3 === 'seat') { if (was === 'you') return go(); t = 0; for (let k = 0; k < 400 && DR.partAt(t, clubCalls.length).part !== 'you'; k++) t += 0.1; } else if (stage3 === 'stage') dressed(); },
    close() { gala.close(); rain.end(); crowd(0); hosts.forEach(b => { b.suit(null); b.show(false); b.shaft.visible = b.blade.visible = true; }); } });
}
// The ice machine (polish.js, machine.js): from the extras, or between two periods. D: { open, step, close, over, pct }
let hum = null; function engine(v) { // two low notes, a little out of tune; v: how fast, 0 to 1, or null to switch it off
  try { if (v == null) { if (hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); setTimeout(() => h.o.forEach(o => o.stop()), 900); } return; } if (!ac || ac.state !== 'running') return;
    if (!hum) { const g = ac.createGain(), f = ac.createBiquadFilter(), o = [47, 70.8].map(hz => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.connect(f); o.start(); return o; }); f.type = 'lowpass'; f.frequency.value = 170; g.gain.value = 0; f.connect(g).connect(bus('play')); hum = { g, f, o }; }
    const at = ac.currentTime; hum.g.gain.setTargetAtTime(0.1 + 0.07 * v, at, 0.2); hum.f.frequency.setTargetAtTime(150 + 190 * v, at, 0.25); hum.o.forEach((o, i) => o.frequency.setTargetAtTime([47, 70.8][i] * (1 + 0.35 * v), at, 0.3)); } catch (e) { console.warn('engine:', e.message); }
}
function iceDrive(club) {
  const J = PO.makeJob(), xr = renderer.xr.isPresenting, eye0 = xr ? headPos().y - rig.position.y : 1.6, up = Math.max(0, Math.min(1.35, SEAT - eye0)); let wheel = 0, hinted = false;
  const put = () => { rig.position.set(J.x, up, J.z); rig.rotation.y = J.yaw; rig.updateMatrixWorld(true); };
  return { J, over: null, open() { world.net.forEach(o => { o.visible = false; }); bodies.forEach(b => b.show(false)); puck.show(false); gear.show(false); zam.open(club); mitts.show(xr, club); score.mesh.visible = true; put(); score.draw('Clean the ice', xr ? 'Hands on the wheel. Trigger: go' : 'Move the mouse to steer'); if (!xr) { camera.position.set(0, 1.6, 0.1); camera.rotation.set(-0.3, 0, 0); } },
    step(dt) {
      let to = null, go = 0; if (xr) { const p = hands.map(h => (h.src ? rig.worldToLocal(new T.Vector3().setFromMatrixPosition(h.grip.matrixWorld)) : null)), at = { x: 0, y: SEAT - up - WHEEL.down, z: WHEEL.off }, on = p.map(q => (q && Math.hypot(q.x - at.x, q.y - at.y, q.z - at.z) < 0.55 ? q : null)); to = PO.wheelOf(...on); for (const h of hands) { const g = h.src?.gamepad; if (g?.buttons?.[0]?.pressed) go = 1; else if (g?.buttons?.[1]?.pressed && !go) go = -0.4; const a = g?.axes?.[2] ?? 0; if (Math.abs(a) > 0.2) to = a; } } else { to = Math.max(-1, Math.min(1, ndc.x * 1.5)); go = ndc.y < -0.85 ? 0 : 1; }
      if (to != null) wheel += (to - wheel) * (1 - Math.exp(-dt * 9)); else if (go) wheel *= Math.exp(-dt * 0.8);
      for (const e of J.step(dt, { wheel, go })) { if (e === 'bump') { sound('body', J, 0.7); inHands('both', h => pulse(h, 0.6, 120)); } else if (e === 'medal') { sound('cheer', null, 0.5); inHands('both', h => pulse(h, 0.8, 200)); } else if (e === 'soon') sound('news'); else if (e === 'over') this.end(); }
      put(); zam.step(dt, J, wheel); engine(this.over == null ? Math.abs(J.v) / PO.JOB.fast : 0); crowd(0.03); if (this.over != null) this.over -= dt;
    },
    end() { const m = PO.medalOf(J.pct), { k, first } = PO.keepJob(icejob, J.pct); icejob = k; put4(PO.ICEJOB, k); this.over = 3; score.draw(`${J.pct}% clean`, [`Next time, ${PO.AIMS[0]}% for bronze`, 'Bronze!', 'Silver!', 'Gold! Like a mirror'][m] + (first && m ? ' Your best so far' : ''), m ? GREEN : '#fff'); shout({ what: m ? 'cheer' : 'applause', who: 0, loud: 0.6 + 0.2 * m }); if (m > 1) sound('goal', null, 0.5); },
    close() { engine(null); crowd(0); zam.close(); mitts.show(false); world.net.forEach(o => { o.visible = true; }); } };
}
function openIceJob() { const D = iceDrive(set.clubs[1]); toScene({ name: 'Ice machine', back: 'extras', stop: 'Leave', hint: renderer.xr.isPresenting ? 'A or X: leave' : '', open: () => D.open(), step(dt) { D.step(dt); if (D.over != null && D.over <= 0) endScene(); }, press() {}, close: () => D.close() }); mitts.show(renderer.xr.isPresenting, set.clubs[1]); }
// Between two periods. The game waits in the dressing room (game.locker) until you are back.
function iceBreak() { leaveRoom(); menu.mesh.visible = false; hands.forEach(h => { h.line.visible = false; }); game.phase = 'ice'; game.ice = iceDrive(game.bout.clubs[1]); game.ice.open(); $('stop').textContent = 'Back to your team'; score.hint(renderer.xr.isPresenting ? 'A or B: back to your team' : ''); }
function stepIce(dt) { clock += dt; const D = game.ice; try { D.step(dt); } catch (e) { console.warn('ice machine:', e.message); D.over = 0; } if (D.over != null && D.over <= 0) outIce(); }
function outIce() { if (game.cut2) return; const D = game.ice, paid = D?.over != null && game.bout.season && league.at === 'career' ? PO.paysFor(D.J.pct) : 0; if (paid) setPurse(MO.earn(purse, { total: paid, parts: [['The ice machine', paid]] })); game.cut2 = { t: 0, f() { iceOff(); closeLocker(); if (paid) later(1.2, `Clean ice: ${MO.euro(paid)} for you`, GREEN); } }; }
function iceOff() { const D = game.ice; if (!D) return; game.ice = null; score.hint(''); try { D.close(); } catch (e) { console.warn('ice machine:', e.message); } stand3({ x: 0, y: 0, z: 0 }, 0); if (!renderer.xr.isPresenting) { camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); } }
// The children at the glass (kids.js, glassfans.js).
function openKids({ club, pct = null, zero = false, result = null, back = 'extras' }) {
  const K = KD.makeKids(), xr = renderer.xr.isPresenting, was = [null, null], way = [[], []], held = [false, false]; let next = 0.8;
  const v = new T.Vector3(), say = () => score.draw(K.given ? `${K.given} of ${KD.PUCKS} given away` : 'Your fans!', K.given >= KD.PUCKS ? 'They will never forget it' : xr ? 'Trigger: take a puck. Throw it over the glass' : 'Click on a child'), took = h => { sound('stick'); if (h) pulse(h, 0.5, 60); };
  toScene({ name: 'Fans', K, back, result, mitts: true, stop: 'Leave', hint: xr ? 'A or X: leave' : '', open() { fansNow = { ...fansNow, nights: fansNow.nights + (result ? 1 : 0) }; kids3.open(club, KD.signsFor({ club: club.name, pct, zero, given: fansNow.given, year: league.career?.year ?? 0 })); stand3({ x: KD.SPOT.x, y: 0, z: KD.SPOT.z }, -Math.PI / 2, { x: 18.4, y: 5.1, z: KD.SPOT.z, yaw: -Math.PI / 2 }); if (!xr) { camera.position.set(0, 1.65, 0); camera.rotation.set(0.05, 0, 0); } shout({ what: 'cheer', who: 0, loud: 0.8 }); say(); kids3.step(K, headPos(), clock); },
    step(dt) {
      if (xr) hands.forEach((h, i) => { if (!h.src) return; v.setFromMatrixPosition(h.grip.matrixWorld); const p = { x: v.x, y: v.y, z: v.z }, b = h.src.gamepad?.buttons, down = !!(b?.[0]?.pressed || b?.[1]?.pressed); if (was[i]) { way[i].push({ x: (p.x - was[i].x) / dt, y: (p.y - was[i].y) / dt, z: (p.z - was[i].z) / dt }); way[i].splice(0, way[i].length - 8); } was[i] = p; if (down && !held[i] && K.take(i, p)) took(h); K.move(i, p); if (!down && held[i] && K.held(i)) { K.toss(i, KD.throwOf(way[i])); sound('pass', p, 0.5); } held[i] = down; });
      for (const e of K.step(dt)) { if (e.k === 'glass') sound('post', e.at, 0.35); else if (e.k === 'ice') sound('stick', e.at, 0.5); else if (e.k === 'catch' || e.k === 'found') { fansNow = { ...fansNow, given: fansNow.given + 1 }; put4(KD.FANS, fansNow); shout({ what: 'cheer', who: 0, loud: 0.9 }); sound('news', e.at, 0.6); inHands('both', h => pulse(h, 0.7, 160)); say(); } else if (e.k === 'done') return endScene(); }
      if ((next -= dt) < 0) { next = 2.5 + Math.random() * 3; shout({ what: 'applause', who: 0, loud: 0.35 }); } crowd(0.03); kids3.step(K, headPos(), clock);
    },
    press(h) { if (h || xr) return; ray.setFromCamera(ndc, camera); let best = -1, near2 = 0.6; KD.ROW.forEach((k, i) => { const d = ray.ray.distanceToPoint(v.set(k.x, KD.BENCH + k.tall * 0.8, k.z)); if (d < near2) { near2 = d; best = i; } }); if (best < 0 || !K.take(1, KD.BUCKET)) return; const p = { x: KD.SPOT.x + 0.7, y: 1.5, z: KD.SPOT.z }; K.move(1, p); K.toss(1, KD.throwTo(p, best), 1); took(null); },
    close() { game.shownAt = clock; put4(KD.FANS, fansNow); kids3.close(); crowd(0); } });
}
function photoOf(film) { // the rink is still there: everybody goes back to where he was at that moment
  if (game.sat) { seat2(false); game.cut2 = null; } // from the bench there is no goalie to see
  try { roll(film); const { c } = game.replay, men = film.tape.at(film.end).men.map((m, i) => poseOf(m, team[i].man)), at = Math.max(c.shot, film.end - 0.03); game.replay.now = film.tape.at(at); replay.turn(['close', 'ice', 'left', 'right', 'front', 'top'].find(id => !hidden(id, film.from, men)), film.from, '', ''); replay.along(0); replay.band.visible = false; moveTeam(0); puck.set(point(game.replay.now.n, AT.puck)); drawReplay(); return replay.photo(renderer); } finally { replay.close(); game.phase = 'match'; game.replay = null; }
}
/* Between two periods: the dressing room, what the coach has seen, and what your team does next (talk.js). The game waits. */
const sumNow = () => { const M = game.match; return game.sums[M.period] ??= { bumps: 0, blocks: 0, fouls: 0, at: [...M.shots] }; };
function countIt(e) { if (e.k === 'bump') sumNow().bumps++; else if (e.k === 'block' && !e.team) sumNow().blocks++; else if (e.k === 'penalty' && e.team && e.min !== 5) sumNow().fouls++; else if (e.k === 'horn') { const o = sumNow(), M = game.match; o.shots = M.shots[0] - o.at[0]; o.theirs = M.shots[1] - o.at[1]; } }
const rests = () => { const M = game.match; return set.rest !== 'off' && !game.moment && !game.bout.star && !!M && M.phase === 'break' && !M.toSo && M.period > 0; };
function toLocker() { if (rests() && game.phase === 'match' && !game.paused && !game.cut2) { hush(); game.cut2 = { t: 0, f: openLocker }; } else if (rests() && game.cut2 && game.match?.phase === 'break') later(0.6, null, null, toLocker); } // you are still on your way back from the bench
function openLocker() {
  const M = game.match, p = M.period, now = sumNow(), was = game.sums[p - 1], list = fromWhere(game.log, p), lead = M.score[1] - M.score[0], A = advice({ shots: list, bumps: now.bumps, fouls: now.fouls, lead, last: p + 1 >= M.periods }); if (!rests()) return; seat2(false); game.film = game.cut = null;
  const n = {}; for (const e of list) n[areaOf(e)] = (n[areaOf(e)] ?? 0) + 1 + (e.saved ? 0 : 1); game.phase = 'locker'; game.locker = { ...A, title: p >= M.periods ? 'Before overtime' : `After period ${p}`, score: `${M.score[1]}–${M.score[0]}`, shots: [...M.shots], list, hot: Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null, left: REST, pick: M.talk, came: M.talk && was?.shots != null && now.shots != null ? cameOf(M.talk, was, now) : '' };
  menu.mesh.visible = true; hands.forEach(h => { h.line.visible = true; }); $('again').hidden = true; $('stop').textContent = 'Back on the ice'; ringP.visible = ringM.visible = false; redraw(); if (!den.on) return closeLocker(); LISTEN.forEach((_, i) => bodies[SQUAD + i].show(true)); listen();
}
// Four of your men stand around you and listen.
const LISTEN = [[-2.35, -0.55], [2.4, -0.75], [2.3, 0.45], [-2.45, 0.7]]; function listen() { LISTEN.forEach(([x, z], i) => { const b = bodies[SQUAD + i]; b.shaft.visible = b.blade.visible = true; b.near(0); movePlayer(b, build(i % 2 ? 1 : -1, { x, z }, { yaw: Math.atan2(-x * 0.8, -1 - z), lean: 0, pitch: 0.05, stride: 0, phase: 0 }, { ...CARRY }), clock + i * 1.3); }); }
function stepLocker(dt) { const L = game.locker, was = Math.ceil(L.left); if (!L.out) L.left -= dt; const n = Math.ceil(L.left); clock += dt; listen(); crowd(0.015); if (n !== was && (n < 10 || n % 5 === 0)) redraw(); if (L.left <= 0) outLocker(); }
function lockerPress(id) { const L = game.locker; if (!L || L.out || !id) return; if (id === 'call:go') return outLocker(); if (id === 'call:drive') { L.out = true; sound('stick'); game.cut2 = { t: 0, f: iceBreak }; return; } if (!callOf(id.slice(5)) || !id.startsWith('call:')) return; const to = id.slice(5); L.pick = L.pick === to ? null : to; sound('stick'); inHands('both', h => pulse(h, 0.4, 60)); redraw(); }
function outLocker() { const L = game.locker; if (!L || L.out) return; L.out = true; game.cut2 = { t: 0, f: closeLocker }; }
function closeLocker() {
  const M = game.match, L = game.locker; game.locker = null; game.phase = 'match'; leaveRoom(); menu.mesh.visible = false; hands.forEach(h => { h.line.visible = false; }); gear.show(true); gear.seeThrough(!renderer.xr.isPresenting); game.before = null; M.tell(L?.pick ?? null); M.go(); if (L?.pick) later(2.6, `Your team: ${callOf(L.pick).name.toLowerCase()}`, GREEN); offerMatch();
}
const inPeriod = (p, all) => (p > all ? 'overtime' : `period ${p}`), goalWords = o => ({ title: o.no === 'you' ? 'Your own goal, the whole length of the ice' : `Goal, ${who(o.team)} #${o.no}`, sub: o.solo ? 'Shootout' : `${o.score[1]}–${o.score[0]}, ${inPeriod(o.period, game.match.periods)}, ${mmss(o.clock)}${o.how ? ', ' + o.how : ''}` });
// Your team is behind and time runs out: you go to the bench, and a sixth attacker comes on. From there you watch the rest, and you can go back.
const canPull = () => { const M = game.match; return !!M && !game.takeOut && game.mode === 'play' && game.phase === 'match' && !game.paused && (M.out[1] ? M.swap?.on !== false && !/^(goal|over|break)$/.test(M.phase) : M.canLeave()); };
const PLACE = { x: BENCH.x + 0.75, y: 0.3, z: BENCH.us + 4.95 }; // the end of the bench, beside the last man
// The view goes there, turned to the ice, and the scoreboard turns with you. In the headset it only happens behind the veil.
function seat2(on) {
  if (on === !!game.sat) return; game.sat = on; const b = score.mesh; if (on) { rig.position.set(PLACE.x, PLACE.y, PLACE.z); rig.rotation.y = Math.PI / 2; b.position.set(1.5, 4.4, PLACE.z - 1); b.rotation.y = Math.PI / 2; if (!renderer.xr.isPresenting) camera.position.y = 1.6; }
  else { rig.position.set(0, 0, 0); rig.rotation.y = 0; b.position.set(0, 4.4, -15); b.rotation.y = 0; } rig.updateMatrixWorld(true); down.on = false; down.k = 0; game.before = null; gear.show(!on && game.mode === 'play');
}
const VEIL = 0.25; function moveView(dt) { const c = game.cut2; if (!c) return; c.t += dt; if (c.t >= VEIL) { if (!c.f) seat2(c.on); else if (!c.done) { c.done = true; try { c.f(); } catch (e) { console.warn('dressing room:', e.message); if (/^(locker|ice)$/.test(game.phase)) try { iceOff(); closeLocker(); } catch { game.phase = 'match'; game.locker = null; } } } } // f: what happens behind the veil instead
  intro.veil(c.t < VEIL ? c.t / VEIL : Math.max(0, 1 - (c.t - VEIL - 0.05) / 0.35)); if (c.t > 0.7) { game.cut2 = null; intro.veil(0); } }
const viewTo = on => { if (on !== !!game.sat || game.cut2) game.cut2 = { t: 0, on }; };
const say2 = (s, color = '#fff') => { game.say = [s, color]; };
// What the buttons do now: said on the scoreboard, and on a flat screen on the page.
function offerMatch() {
  const M = game.match, xr = renderer.xr.isPresenting, again = $('again'), stop = $('stop'), film = canWatch(), what0 = game.phase === 'replay' ? '' : game.paused ? 'Play on' : partying() ? 'Enough' : canAsk() ? 'Ask for a review' : xr || !mouse.touch || !playable() ? null : 'Pass it', what1 = what0 ?? (M?.phase === 'break' && M.period ? (M.toSo ? '' : 'Next period') : canPull() ? (M.out[1] ? 'Back to the net' : 'Pull the goalie') : film ? 'Watch it again' : ''), what = what1;
  if (!game.told && M && !M.out[1] && canPull() && M.late() && M.phase === 'live') { game.told = true; say2(xr ? 'Behind: B or Y pulls you for a sixth man' : 'Behind: you can go out for a sixth man', YELLOW); sound('news'); inHands('both', h => pulse(h, 0.4, 180)); }
  game.hint = !xr ? '' : game.paused ? 'B or Y: play on    A or X: leave the game' : what ? 'B or Y: ' + what.toLowerCase() : M?.t < 8 ? 'A or X: pause    Triggers: go down, close catcher' : canRest() && M.score[1] < M.score[0] ? 'Both gloves together in front of your mask: time-out' : M?.calm?.team ? `Your team is calm: ${Math.ceil(M.calm.left)} s` : ''; again.hidden = !what || xr; if (what && again.textContent !== what) again.textContent = what; const s = game.phase === 'replay' ? 'Play on' : game.paused ? 'Leave the game' : 'Pause'; if (stop.textContent !== s) stop.textContent = s;
}
function board() {
  const M = game.match, so = M.so, [say, color] = game.paused ? ['Paused', YELLOW] : game.say, n = [0, 1].map(t => M.allowed(t)), name = M.phase === 'break' && !M.period ? '' : so ? 'Shootout' : M.extra ? 'Overtime' : M.periods === 1 ? '' : `Period ${M.period}`;
  const tries = so ? [0, 1].map(t => { const l = so.list[t], from = Math.max(0, l.length - (so.now?.team === t ? 2 : 3)); return [0, 1, 2].map(i => l[from + i] ?? null); }) : null;
  score.game({ names: [who(0), who(1)], colors: game.tints ??= game.bout.clubs.map(c => bright(c.paint)), clock: so ? '' : mmss(M.clock), late: !so && M.clock < 60 && M.phase !== 'break', period: M.pen ? 'Penalty shot' : name, score: M.score.map((s, t) => (so ? s + (M.phase === 'over' ? 0 : 0) : s)), shots: so ? null : M.shots, box: [0, 1].map(t => M.calls.filter(c => c.team === t && c.left > 0).sort((a, b) => !!a.even - !!b.even).slice(0, 2).map(c => `#${c.no} ${mmss(c.left)}`)), tries, power: !so && M.phase !== 'over' && M.period && (n[0] !== n[1] || n[0] < 5) ? `${n[1]} on ${n[0]}` : '', say, color, hint: game.hint });
}
// One shot on the goalie's net, for the statistics. point: where the puck is now, place: null for a save.
function log2(s, saved, part, point) {
  const from = s?.from ?? { x: 0, z: -6 }, target = s?.target ?? point, eyes = game.eyes, spot = { at: target, from, gloveLeft: set.gloveLeft }, off = !saved && !!part;
  const e = eyesNow({ fx: +from.x.toFixed(2), fz: +from.z.toFixed(2), period: game.match.period, solo: !!(game.match.so || game.match.pen), aim: L.goalPlace({ ...spot, head: eyes, aim: true }), stood: s ? game.stood : null, kmh: s?.kmh ?? set.speed, x: off ? point.x : target.x, y: off ? point.y : target.y, saved, post: part === 'post' && saved, part, zone: s?.zone, type: s?.type ?? 'shot', place: saved ? null : L.goalPlace({ at: point, from, off: off && part !== 'post', head: headPos(), gloveLeft: set.gloveLeft }) });
  game.log.push(e); game.shots++; if (e.post) game.posts++; else if (saved) game.saves++; sign(e, !!s?.tipped); askCoach(); return e;
}
// What your coach asked for: said at the first faceoff and in the breaks, and as soon as you have done it.
const later = (wait, say, color, f) => { if (game.lines) game.lines.push({ at: clock + wait, say, color, f }); };
function askCoach() { const t = game.bout.task; if (!t) return; const j = judge(t, game.log); if (j.state === 'done' && game.judged === 'open') later(1.3, `Coach: well done! ${taskText(t)}`, GREEN, () => { sound('news'); inHands('both', h => pulse(h, 0.5, 160)); }); if (game.judged !== 'done') game.judged = j.state; return j; }
function sayLines() { const i = game.lines.findIndex(l => clock >= l.at); if (i < 0) return; const [l] = game.lines.splice(i, 1); if (l.say) say2(l.say, l.color); l.f?.(); }
// The three stars, once the game is over.
function starsNow() {
  const M = game.match, n = t => M.goals.filter(g => g.team === t).length, so = M.so?.list[1].filter(Boolean).length ?? 0; return game.stars ??= threeStars({ goals: M.goals, winner: M.winner, how: M.how, shots: [M.shots[0] - M.nets, M.shots[1] - M.theirNets], saves: [Math.max(0, M.shots[1] - n(1) - so), M.saves] });
}
const nameOfStar = o => (o.you ? 'you' : `${who(o.team)} ${o.no == null ? 'goalie' : '#' + o.no}`);
function filmOf(s, saved, end, entry, far = false) {
  const f = L.isFar ?? null, from = far ? { x: -s.from.x, y: s.from.y, z: 2 * MID - s.from.z } : s.from; return { saved, far, released: game.released, end, from, stood: !far && angles() ? game.stood : null, tape: null, men: team.map((m, i) => ({ ...m.man, no: game.match.men[i].no })), left: set.gloveLeft, standY: game.standY, vr: renderer.xr.isPresenting, drill: 'match', level: LEVELS[game.match.level].key, kits: worn, entry, worth: entry && saved ? worth({ kmh: s.kmh, time: end - game.released, reach: s.target.x - game.eyes.x, caught: entry.part === 'glove' }) : 0 };
}
const shotName = s => (s ? `${s.type} ${Math.round(s.kmh)} km/h` : '');
// Under the open sky it snows, everybody's breath shows, and the wind blows. Never at the cost of the picture.
let blows = null; function outThere() {
  try {
    const out = isOut() && game.mode !== 'menu' && game.mode !== 'start'; if (out !== !!blows && ac?.state === 'running' && (!out || set.sounds !== 'few')) { if (out) { const [wave] = MADE.wind, b = ac.createBuffer(1, wave.length, RATE), n = ac.createBufferSource(), v = ac.createGain(); b.copyToChannel(wave, 0); n.buffer = b; n.loop = true; v.gain.value = 0; n.connect(v).connect(bus('crowd')); n.start(); v.gain.setTargetAtTime(0.16, ac.currentTime, 1.5); blows = { n, v }; } else { blows.v.gain.setTargetAtTime(0, ac.currentTime, 0.3); blows.n.stop(ac.currentTime + 2); blows = null; } }
    if (!isOut() || /^(locker|ice)$/.test(game.phase)) return; const M = game.match, live = M && !['replay', 'intro'].includes(game.phase), men = live ? [...M.men.filter(m => m.on === 'ice'), ...M.refs].map(m => ({ x: m.x, z: m.z, vx: m.vx, vz: m.vz, yaw: m.yaw, hard: m.stride, up: M.refs.includes(m) })) : [], eye = headPos(); weather(clock, eye, live ? camera.getWorldDirection(aimV) : null, men);
  } catch (e) { if (!outThere.said) console.warn('weather:', e.message); outThere.said = true; }
}
// The benches: what happened, and how many have come off the ice between two periods. After a whistle the boards show other sponsors.
function benchesLive(dt, events) {
  const M = game.match, off = [0, 1].map(t => (M.phase === 'break' && M.period ? M.men.filter(m => m.team === t && m.on === 'bench').length : 0)); show.benches(dt, events, { phase: M.phase, period: M.period, puck: M.puck, wait: M.wait, so: !!M.toSo, came: off, sat: !!game.sat }); if (events.some(e => /^(whistle|horn|goal)$/.test(e.k))) later(1.2, null, null, turnBoards);
}
/* ---------- rituals and the mascot (rituals.js, antics.js) ---------- */
function readyUp(bout, back) {
  bottle.close(); game.rites = game.beast = null; mascot.show(false); if (bout.moment) return; game.rites = makeRituals({ lucky: luck.lucky, left: set.gloveLeft }); game.riteAt = -9; game.riteWait = 0; bottle.open(); const home = bout.clubs[bout.home]; try { mascot.wear(home); if (!isOld(bout.sky)) { game.beast = makeMascot({ home: bout.home }); game.beast.who = mascotOf(home); } mascot.show(false); } catch (e) { console.warn('mascot:', e.message); }
  if (back) { for (const k of Array.isArray(back.rites) ? back.rites : []) if (KINDS.includes(k)) game.rites.done.push(k); return; } const word = remind(luck); if (word) later(1.4, `${word}${luck.run > 1 ? ` (${luck.run} wins in a row)` : ''}`, YELLOW); else if ((readyUp.told ??= 0) < 2) { readyUp.told++; later(1.4, renderer.xr.isPresenting ? 'Tap your posts, scrape the ice, grab your bottle' : 'Press W at a whistle: posts, crease, bottle', YELLOW); } if (startMatch.say) later(7.5, startMatch.say, startMatch.say.includes('cold') ? RED : '#fff');
}
const canRite = () => game.mode === 'play' && game.phase === 'match' && !!game.rites && !game.paused && !game.sat && !!game.match && !/^(live|solo)$/.test(game.match.phase), tipAt = new T.Vector3();
function gameDay(dt, now, events) {
  const M = game.match, R = game.rites, sat = game.sat; if (R) {
    const free = canRite(), xr = renderer.xr.isPresenting, h = headPos(), eyes = camera.getWorldDirection(aimV), s = now?.find(o => o.name === 'stick'), mouth = { x: h.x + eyes.x * 0.1, y: h.y - 0.12, z: h.z + eyes.z * 0.1 }, B = R.bottle, G = !now || sat ? {} : { shapes: now, blade: xr && s && M.stick.on ? s.c : null, palm: xr ? inGear(gear.glove, POCKET) : null, shut: xr && grab.k > 0.7, mouth };
    for (const e of events) if (e.k === 'goal' && e.near && /H$|^TC$/.test(e.shot?.zone ?? '')) R.pop();
    for (const e of R.step(dt, free, G)) {
      if (/^(post|mark|squirt|take)$/.test(e.k)) game.riteAt = clock; if (e.k === 'post') { sound('post', e.at, 0.5); inHands('both', p => pulse(p, 0.35, 60)); } else if (e.k === 'scrape') { sound('scrape', e.at, 0.9); inHands('blocker', p => pulse(p, 0.15, 90)); } else if (e.k === 'mark') bottle.mark(e); else if (e.k === 'take') { sound('pass', B, 0.6); inHands('glove', p => pulse(p, 0.4, 60)); }
      else if (e.k === 'squirt') { sound('squirt', null, 0.7); if (e.at) { tipAt.set(e.at.x + eyes.x * 0.22, e.at.y + 0.1, e.at.z + eyes.z * 0.22); bottle.squirt(tipAt, e.at); } else bottle.squirt(bottle.top(B), { x: B.x * 0.4, y: B.y + 0.5, z: B.z - 0.5 }); }
      else if (e.k === 'done') { say2(e.left.length ? `Ritual: ${NAME[e.kind]}. Still to do: ${e.left.map(k => NAME[k]).join(', ')}` : 'All your rituals are done: you are ready', GREEN); if (!e.left.length) { shout({ what: 'applause', who: 0, loud: 0.7 }); inHands('both', p => pulse(p, 0.6, 200)); } } else if (e.k === 'lucky' && R.done.length < KINDS.length) say2('Your lucky ritual is done', GREEN);
    }
    if (B.at === 'hand') game.riteAt = clock; if (M.phase === 'pre' && M.clock >= M.minutes * 60 - 0.01 && R.done.length < KINDS.length && clock - game.riteAt < 1.2 && game.riteWait < 10) { game.riteWait += dt; M.t0 = Math.min(M.t0, 0.9); } // the linesman sees that you are busy, and waits a little
    bottle.step(dt, B, !sat || B.at === 'net');
  }
  const A = game.beast; if (!A || !mascot.mesh) return; const o = A.step(dt, events, { phase: M.phase, lead: M.score[game.bout.home] - M.score[1 - game.bout.home] }); mascot.put(A); mascot.show(true); if (o.bangs) sound('body', A, 1.1);
  if (o.says && M.phase !== 'live' && clock - (A.said ?? -99) > 45 && game.bout.home === 0) { A.said = clock; later(0.8, `${A.who.name} the ${A.who.kind} ${TEASES[Math.floor(Math.random() * TEASES.length)]}`, YELLOW); }
}
// The people in the hall: what happened, and where the puck is. They answer with their voices, and crowdMoves lets them stand up and jump.
function hallLives(dt, events) {
  const M = game.match, F = game.fans, h = F.home, P = M.puck; const told = events.map(e => (e.k === 'save' && isBig(game.film?.worth ?? 0, game.worths ?? []) ? { ...e, big: true } : e)); for (const o of F.step(dt, told, { phase: M.phase, clock: M.period === M.periods && !M.extra ? M.clock : null, lead: M.score[h] - M.score[1 - h], u: h ? MID - P.z : P.z - MID })) shout(o); crowd(F.loud); crowdMoves(F, F.t);
}
// A shot of their star goes into the book: after a few you know his trick. A save that ends in the net after all is a goal.
function faceStar(s, saved) {
  if (!s?.star || !s.near || game.moment || game.bout.star) return; const name = who(0), was = SN.knows(snipers, name); if (s.booked) { if (s.booked === 'save' && !saved) { const [n, k] = snipers[name]; snipers = { ...snipers, [name]: [n, Math.max(0, k - 1)] }; } s.booked = 'goal'; } else { snipers = SN.faced(snipers, name, saved); s.booked = saved ? 'save' : 'goal'; }
  try { stash(SN.SNIPERS, JSON.stringify(snipers)); } catch (e) { console.warn('the stars:', e.message); } if (!was && SN.knows(snipers, name)) { const R = SN.reportOf(snipers, name); later(2.2, `Now you know #${R.no}: ${R.title}`, YELLOW); }
}
const HAPPENS = {
  scrum({ no, by, at }) { sound('body', at, 1); say2(`#${by} and #${no}: pushing in front of you`, YELLOW); game.film && !game.film.tape && cutFilm(); }, jostle({ at }) { sound(Math.random() < 0.6 ? 'body' : 'stick', at, 0.55); },
  scrumend({ teams, yours }) { sound('whistle', game.match.refs[0], 0.7); if (!teams.length) say2(yours ? 'The linesman lets it go, this time' : 'The linesmen come between them'); else if (teams.length > 1) later(0.9, 'Roughing: one of each sits down', YELLOW); },
  snap({ team, no, how, at }) { sound('snap', at, 1.3); say2(how === 'slash' ? `Slashed! The stick of ${who(team)} #${no} is broken` : `${who(team)} #${no} breaks his stick`, team ? YELLOW : GREEN); },
  dirty({ team, no, on, name, at }) { sound('body', on === 'you' ? null : at, 1.4); if (on === 'you') inHands('both', h => pulse(h, 1, 350)); say2(on === 'you' ? `${who(team)} #${no} runs you over!` : `Late hit! ${who(team)} #${no} on #${on}`, RED); },
  grudge({ no, team, man, for: whom }) { say2(whom === 'you' ? `#${no} stands up for you!` : `${who(team)} #${no} goes after #${man}`, YELLOW); }, gloves({ at }) { sound('pad', at, 1); say2('The gloves are off!', RED); inHands('both', h => pulse(h, 0.4, 250)); }, punch({ hit, at, far }) { sound(hit ? 'body' : 'pad', at, (hit ? 1 : 0.3) * (far ? 0.5 : 1)); },
  line({ at }) { sound('body', at, 1.2); later(1.6, 'Line brawl! Everybody has somebody!', RED); shout({ what: 'cheer', who: 0, loud: 1.2 }); },
  // Their goalie comes for you (mad.js), and your own stick.
  mad({ at }) { sound('stick', at, 1); inHands('both', h => pulse(h, 0.7, 300)); later(game.match.fight ? 2.6 : 0.2, 'Their goalie is coming for you!', RED, () => shout({ what: 'cheer', who: 0, loud: 1.1 })); },
  madask() { sound('stick', { x: game.match.mad.x, y: 0.1, z: game.match.mad.z }, 1); say2(renderer.xr.isPresenting ? 'He wants to fight! Squeeze both triggers: gloves off' : 'He wants to fight! Click: gloves off', RED); later(3, 'Or just wait: he goes home', '#fff'); }, maddrop({ at, who: by }) { sound('pad', { x: at.x, y: 0.2, z: at.z }, 1); if (by === 'you') inHands('both', h => pulse(h, 0.6, 180)); },
  madgo() { game.lines = []; say2(renderer.xr.isPresenting ? 'Strike when he draws back. Hands up, or lean away' : 'Click when he draws back. Wait, and your hands are up', YELLOW); shout({ what: 'cheer', who: 0, loud: 1.3 }); }, madno() { game.lines = []; say2('You stay cool. He skates home', GREEN); shout({ what: 'boo', who: 1, loud: 0.4 }); }, madhome() {}, madwind() {},
  madhit({ how, i, at }) { const o = how === 'guard'; sound(o ? 'pad' : how === 'head' ? 'mask' : 'body', at, o ? 0.6 : 1); const h = handFor(i ? 'right' : 'left'); if (h) pulse(h, o ? 0.4 : 1, o ? 60 : 130); if (!o) madSays(); }, madblow({ how, at }) { if (how === 'hit') { sound('mask', null, 1.2); inHands('both', h => pulse(h, 1, 220)); madSays(); } else if (how === 'kept') { sound('pad', at, 0.9); inHands('both', h => pulse(h, 0.5, 80)); } else say2('You lean away!', GREEN); },
  madend({ won, points }) { sound('whistle', game.match.refs[0], 0.9); say2(won === 'you' ? `You win the fight, ${points[0]} to ${points[1]}!` : won === 'him' ? `He wins the fight, ${points[1]} to ${points[0]}` : 'The linesmen part you: a draw', won === 'you' ? GREEN : YELLOW); const by = game.match.mad?.men[1]?.no; later(1.9, `Five minutes for each goalie${by ? `. #${by} sits yours out` : ''}`, '#fff'); shout({ what: won === 'him' ? 'applause' : 'cheer', who: 0, loud: 1.3 }); },
  slash({ no, seen, by, at }) { sound('stick', at, 1); sound('body', at, 0.6); inHands('blocker', h => pulse(h, 0.9, 110)); say2(seen ? `You chop #${no} down, and the referee saw it` : `You chop #${no} down. Nobody saw it`, seen ? RED : GREEN); if (seen && by) later(1.6, `#${by} will sit it out`, '#fff'); },
  fightend({ team, no, teams, nos, minor, line }) { sound('whistle', game.match.refs[0], 0.8); say2(`${who(team)} #${no} wins it`, team ? GREEN : YELLOW); later(1.8, `${line ? 'Everybody off! ' : ''}Five minutes each. Two more for ${who(teams[0])} #${nos[0]}: ${minor.toLowerCase()}`, teams[0] ? RED : GREEN); },
  nostick({ no, at, broken }) { sound(broken ? 'snap' : 'stick', at, 1.2); buzz('stick', 20); say2(broken ? 'Your stick is broken! A new one is coming' : renderer.xr.isPresenting ? 'Your stick is gone! Reach down for it' : 'Your stick is gone! Go down to it', RED); }, stick({ how, no }) { if (how === 'you') { sound('stick'); inHands('blocker', h => pulse(h, 0.8, 140)); say2('You have your stick back', GREEN); } else if (how === 'mate') { sound('stick'); inHands('blocker', h => pulse(h, 0.8, 140)); say2(`#${no} gives you his stick`, GREEN); } },
  gold({ team: t, no }) { if (t) return; const R = SN.reportOf(snipers, who(0)); say2(`#${no}, the golden helmet: ${R.known ? R.title : 'watch him'}`, YELLOW); },
  shot({ shot: s }) { game.released = clock; game.touched = null; if (s.near) letGo(s.from); sound(s.type === 'slap' ? 'slap' : 'wrist', s.from); },
  touch({ part, at, speed }) { const b = !/^(post)$/.test(part); if (!b && at.z > -3 && game.match.puck.shot) game.touched ??= clock; if (b) game.touched ??= clock; if (speed > 1) { sound(hitSound(part), at, Math.min(1, 0.3 + speed / 20)); if (b) buzz(part, speed); } if (part.endsWith('glove') && game.match.puck.shot) say2(part === 'closed glove' ? L.tooEarly(grab.held) : 'Off the glove', YELLOW); },
  caught() { game.touched = clock; const s = game.match.puck.shot; sound(s && isNice(s.kmh, puck.puck.position, headPos(), set.speed) ? 'nice' : 'glove'); buzz('glove'); game.gripped = false; },
  save({ shot: s, part, at }) { faceStar(s, true); const e = log2(s, true, part, at), end = Math.min(clock, game.touched ?? clock); say2(`Save: ${part}, ${shotName(s)}`, GREEN); if (canRecord()) { game.film = filmOf(s, true, end, e); game.film.period = game.match.so ? 0 : game.match.period; game.cut = end + SHOW.saved + 0.05; } game.roar = null; },
  post({ shot: s, at }) { if (game.match.out[1]) return say2('Off your post', GREEN); log2(s, true, 'post', at); say2(`Off the post, ${shotName(s)}`, GREEN); },
  unsave() { const i = game.log.findLastIndex(e => e.saved && !e.post); if (i >= 0) { const [e] = game.log.splice(i, 1); game.shots--; game.saves--; game.best = game.best.filter(f => f.entry !== e); named = null; lastSave = -99; if (lastCard?.e === e) { album = lastCard.was; put4(SG.ALBUM, album); } } },
  tip({ at }) { sound('stick', at); }, block({ at }) { sound('pad', at); }, stop({ at }) { sound('pad', at); if (!game.match.so) say2('Their goalie saves'); }, check({ at }) { sound('stick', at, 0.8); }, cut({ at, yours }) { sound('stick', at, 0.7); if (yours) { say2('Your pass is cut off!', RED); inHands('both', h => pulse(h, 0.4, 200)); } }, play({ no, at }) { sound('pass', at); buzz('stick', 10); say2(no == null ? 'Your pass: nobody there' : `Your pass to #${no}`, no == null ? YELLOW : GREEN); }, order({ no, by }) { sound('stick', game.match.eye, 0.5); say2(`#${by} takes their #${no}`, GREEN); },
  bump({ no, at }) { sound('body', at, 0.9); inHands('both', h => pulse(h, 0.8, 160)); say2(renderer.xr.isPresenting ? `#${no} bumps you: push him out with the blocker` : `#${no} bumps you: push him out`, YELLOW); }, shove({ no, at }) { sound('body', at, 0.8); inHands('blocker', h => pulse(h, 0.8, 120)); say2(`You push #${no} away`, GREEN); },
  nogoal({ no }) { sound('goal', null, 0.3); game.roar = 1; inHands('both', h => pulse(h, 0.5, 200)); say2(`No goal: #${no} hit you`, GREEN); }, ask() { say2('The referee looks at the video', YELLOW); sound('whistle', game.match.refs[0]); },
  review({ ok, why, over, no }) {
    sound('whistle', game.match.refs[0]); if (!ok) return; endSong(); endShine(); say2(why === 'offside' ? `No goal: #${no} was ${Math.round(over * 100)} cm offside` : `No goal: #${no} was in your way`, GREEN); game.roar = 1; inHands('both', h => pulse(h, 0.6, 250));
    const i = game.log.findLastIndex(e => !e.saved); if (i >= 0 && game.lastIn && game.log[i] === game.lastIn) { game.log.splice(i, 1); game.shots--; } game.lastIn = null; const f = game.wasIn; game.scores = game.scores.filter(o => o !== f); game.wasIn = null; game.film = game.cut = null; if (game.fixed && fix.list[0]?.seed === game.fixed) { fix.list.shift(); saveFix(); } game.fixed = null;
  },
  penshot({ team, no, by, name }) { say2(`Penalty shot! ${who(1 - team)} #${by}: ${name.toLowerCase()}`, team ? GREEN : YELLOW); sound('whistle', game.match.refs[0]); },
  poke() { say2('Poke check!', GREEN); sound('stick', game.match.puck); buzz('stick', 12); }, cover() { game.touched ??= clock; game.gripped = false; say2('You cover it', GREEN); sound('glove'); buzz('glove'); },
  fist({ no, n, how, at }) { const own = how !== 'pads'; sound('pad', own ? null : at, own ? 0.9 : 0.6); if (own) inHands(atFists.by ?? 'both', h => pulse(h, 0.8, 110)); say2(`#${no} ${own ? '' : 'taps your pads'}${own ? '' : ': '}${NICE[(no * 3 + game.saves + n) % NICE.length]}`, GREEN); if (own) shout({ what: 'applause', who: 0, loud: 0.3 }); },
  tap({ no, n, how, team = 1 }) { if (!team) { sound('pad', null, 0.7); inHands('both', h => pulse(h, 0.5, 90)); return say2(`${who(0)} #${no}: ${SHAKES[(n * 3 + no) % SHAKES.length]}`); } const mask = how === 'mask', l = mask ? BUMPS : CHEERS; sound(mask ? 'mask' : 'pad', null, mask ? 0.8 : 1); inHands('both', h => pulse(h, mask ? 0.4 : 0.7, mask ? 160 : 90)); say2(`#${no}: ${l[(n * 5 + no) % l.length]}`, GREEN); if (n % 2) shout({ what: 'applause', who: 0, loud: 0.4 }); }, party({ team = 1 }) { say2(team ? 'What a team' : 'A good series', YELLOW); }, cup() { sound('pass'); }, myshot({ shot: s, at }) { game.released = clock; game.touched = null; sound('slap', at); buzz('stick', 18); say2('You shoot at the empty net…', YELLOW); }, pass({ at }) { sound('pass', at); }, boards({ at, speed }) { sound('body', at, Math.min(1.5, speed / 12)); },
  drop() { if (startMatch.talk) { if (talked === startMatch.talk) { talked = null; put1(PR.PRESS, null); } startMatch.talk = null; } sound('stick', game.match.at, 0.8); say2(''); game.roar = null; if (!game.asked && game.bout.task) { game.asked = true; later(0.8, `Coach: ${taskText(game.bout.task).toLowerCase()}`, YELLOW); } }, whistle({ why }) { sound('whistle', game.match.refs[0]); if (why) say2(why, YELLOW); }, delayed({ team }) { say2(`Penalty coming: ${who(team)}`, YELLOW); },
  penalty({ team, no, name, quiet, you }) { if (!quiet) say2(you ? `${name} by you, 2 minutes: #${no} sits it out` : name === 'Delay of game' ? `Good goal, and 2 minutes for you: #${no} sits it out` : `${who(team)} #${no}: ${name.toLowerCase()}, 2 minutes`, YELLOW); }, back({ team, no }) { say2(game.match.more ? `${who(team)} #${no} is back: even until the next whistle` : `${who(team)} #${no} is back`); }, sixth({ team, early }) { say2(team ? 'Six attackers. Your net is empty' : early ? `Penalty on you: ${who(0)} takes the goalie out` : `${who(0)} plays without a goalie: six attackers`, YELLOW); }, bench({ on, early, coach }) { if (on) { viewTo(true); game.film = null; game.cut = null; say2(early ? 'Penalty on them: out for a sixth man' : coach ? 'Coach: come out, we need a goal' : 'To the bench', YELLOW); } else say2('You skate back to your net', YELLOW); }, home() { viewTo(false); say2('You are back in the net'); },
  period({ period, extra }) { say2(extra ? 'Three against three. The next goal wins' : period === 1 ? 'Here we go' : `Period ${period}`); }, horn() { sound('goal'); say2(game.match.toSo ? 'Still a tie: shootout' : game.match.period < game.match.periods ? `End of period ${game.match.period}` : 'Time is up'); later(3.4, null, null, toLocker); const j = game.judged === 'open' && askCoach(); if (j && j.state === 'open' && game.match.period < game.match.periods) later(2.4, `Coach: ${taskText(game.bout.task).toLowerCase()}. ${j.say[0].toUpperCase() + j.say.slice(1)}`, YELLOW); },
  shootout() { say2('Shootout'); }, solo({ team, no }) { say2(`${who(team)} #${no} ${team ? 'shoots for you' : 'comes at you'}`); game.roar = null; }, tried({ team, in: goal }) { say2(`${who(team)}: ${goal ? 'goal' : 'no goal'}`, goal === !!team ? GREEN : RED); },
  goal({ team, at, shot, by, near, solo: alone, pen }) { if (near) faceStar(shot, false);
    const solo = alone && !pen, M = game.match, g = M.goals.at(-1); game.wasIn = game.lastIn = game.fixed = null; say2(by === 'you' ? 'YOU SCORE! The whole length of the ice!' : `Goal, ${who(team)} #${by}${!solo && g?.how ? ', ' + g.how : ''}`, team ? GREEN : RED); if (by === 'you') { coach.goals = [...coach.goals, [Math.round(Date.now() / 60000), who(0)]].slice(-20); saveCoach(); inHands('both', h => pulse(h, 1, 700)); shout({ what: 'cheer', who: 0, loud: 1.3 }); } if (!solo && g?.assists.length) game.say[0] += ` (${g.assists.join(', ')})`; game.roar = team; if (team === game.fans.home) sound('goal'); const last = M.phase === 'over', party = team === 1 && !M.review && !M.so && !pen && (set.song !== 'none' && set.sounds !== 'few' || set.shine !== 'off' && !isOut() && !oldNow()) ? SO.notesOf(songOf(set.song, oldNow())) : null; if (party) { M.wait = Math.max(M.wait, GOALSONG + 1.5); later(last && replays() ? 2.2 : 0.9, /* the winner in overtime: first the replay, then the song */ null, null, () => { if (!/^(goal|over)$/.test(game.match?.phase)) return; const long = playSong(songOf(set.song, oldNow())) || 6; startShine(long, party.beat); }); } if (!team) inHands('both', h => pulse(h, 0.3, 250)); let e = null; const bare = M.out[1]; if (near && !bare && shot?.again) game.fixed = shot.again.seed, toFix({ kind: 'game', seed: shot.again.seed, o: shot.again.o, from: shot.again.from, kmh: shot.kmh, type: shot.type, zone: shot.zone, place: null, vs: who(0) }); if (near && bare) return; if (near) { game.lastIn = e = log2(shot, false, game.touched && shot?.touched ? shot.touched : '', at); if (shot?.again && fix.list[0]?.seed === shot.again.seed) { fix.list[0].place = e.place; saveFix(); } }
    if (shot && canRecord()) { if (clock - (game.released ?? -9) > 4.5) return; game.film = filmOf(shot, false, clock, e, !near); game.film.bare = bare; game.film.goal = { team, no: by, solo: !!solo, how: solo ? '' : g?.how ?? '', period: M.period, clock: M.clock, score: [...M.score] }; game.cut = clock + SHOW.after + 0.05; /* at once: the tape only goes back a few seconds */ if (replays()) game.due = clock + (party && !last ? GOALSONG : 1.7); }
  },
  over({ winner, how }) { const l = game.moment ? [] : starsNow(), wait = how === 'overtime' && set.vol.voice && set.sounds !== 'few' ? 7 : 0; /* the announcer needs a while for that goal */ if (winner && !game.match.out[1]) { game.party = { at: clock + 1.4 }; game.glory = gloryTonight(game.match); } game.end = clock + wait + (l.length ? 3.2 + 1.9 * l.length : 5); l.map((o, i) => [o, i]).reverse().forEach(([o, i], k) => later(wait + 2.6 + 1.9 * k, `${STAR[i]}: ${nameOfStar(o)}, ${o.text}`, o.you ? YELLOW : '#fff', () => { speak(game.caller?.({ k: 'star', i, ...o }, {})); shout({ what: 'applause', who: 0, loud: o.you ? 1.1 : 0.6 }); if (o.you) { sound('news'); inHands('both', h => pulse(h, 0.6, 200)); } })); game.roar = winner; say2(`${winner ? 'You win' : who(0) + ' wins'}${how ? (how === 'overtime' ? ' in overtime' : ' the shootout') : ''}`, winner ? GREEN : RED); },
};
const madSays = () => { const G = game.match?.mad; if (G) say2(`You ${G.points[0]} – ${G.points[1]} him`, G.points[0] >= G.points[1] ? GREEN : RED); };
const SHAKES = ['good game', 'well played', 'you were a wall', 'win it all now', 'see you next season', 'I hate that glove of yours'];
const BUMPS = ['taps your mask', 'helmet to helmet: great game!', 'taps your mask: what a night!', 'head to head: you are the best!', 'taps your mask twice, for luck'];
const CHEERS = ['great game!', 'what a wall!', 'you won us that one!', 'nothing gets past you!', 'that glove!', 'same again next time!', 'best goalie in the hall!'];
const NICE = ['what a save!', 'great save!', 'you got us!', 'huge stop!', 'keep it up!', 'nothing gets by you!', 'that was robbery!'];
// A time-out, once a game, at a whistle: both gloves together in front of your mask, as in a T, for a moment. On a flat screen: the button, or T.
const canRest = () => !!game.match && game.mode === 'play' && game.phase === 'match' && !game.paused && !game.sat && !game.moment && game.match.canRest();
function timeOut() { if (game.match?.rest?.here > 1.5 && game.match.rest.team) { game.match.enough(); return true; } return canRest() && game.match.timeout(1); }
const TEE = { near: 0.33, high: -0.42, out: 0.12, hold: 0.9 }; /* how close the gloves are, how far below the eyes at most, how far in front of them, for how long */ let tee = 0;
function atRest(M, dt) {
  const xr = renderer.xr.isPresenting, can = canRest(), b = $('rest'), show2 = !xr && (can || M.rest?.team && M.rest.here > 1.5); if (b.hidden === !!show2) b.hidden = !show2; if (show2) { const t = can ? 'Time-out' : 'Play on'; if (b.textContent !== t) b.textContent = t; }
  if (!xr || !(can || M.rest?.team && M.rest.here > 1.5)) { tee = M.mad ? -1 : 0; /* after a fight your hands may still be up */ return; } const h = headPos(), p = inGear(gear.glove, POCKET), q = inGear(gear.blocker, BOARD), x = (p.x + q.x) / 2 - h.x, y = Math.min(p.y, q.y) - h.y, z = (p.z + q.z) / 2 - h.z, was = tee;
  tee = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < TEE.near && y > TEE.high && Math.hypot(x, z) > TEE.out && Math.hypot(x, z) < 0.75 ? tee < 0 ? tee : tee + dt : 0; /* below 0: they have to come apart first */ if (Math.floor(tee / 0.2) > Math.floor(was / 0.2)) inHands('both', h => pulse(h, 0.15 + 0.5 * Math.min(1, tee / TEE.hold), 60)); if (tee >= TEE.hold) { tee = -1; timeOut(); }
}
// What the coach says, and one of your men.
const CALM = [['Breathe. There is plenty of time.', 'Short passes, and somebody in front of our net.'], ['Everybody back, then out together.', 'Nobody does it alone.'], ['Good. Keep it simple now.', 'Win the next faceoff, then the next one.']], MATE = ['We have got you, goalie!', 'We clear the rebounds. You see the puck.', 'One minute, all of us!'];
Object.assign(HAPPENS, { timeout({ team }) { if (team) { sound('news'); playSong(set.song === 'none' ? 'organ' : set.song, 0.2); inHands('both', h => pulse(h, 0.6, 220)); game.rested = (game.rested ?? 0) + 1; } say2(team ? 'Time-out! Your team comes to your net' : `${who(0)} takes a time-out`, YELLOW); shout({ what: 'applause', who: 0, loud: 0.4 }); },
  huddle({ team }) { if (!team) return; const M = game.match, by = M.score[1] - M.score[0], [a, b] = CALM[by < 0 ? 0 : by ? 2 : 1]; say2(`Coach: ${a}`); later(3.4, `Coach: ${b}`, '#fff'); later(7, `#${M.men.find(m => m.team && m.on === 'ice')?.no}: ${MATE[(M.shots[0] + M.period) % MATE.length]}`, GREEN, () => { sound('stick', { x: 1, z: -2 }); sound('stick', { x: -1.2, z: -2 }); }); },
  rested({ team }) { game.lines = game.lines?.filter(l => !/^(Coach: |#)/.test(l.say ?? '')) ?? game.lines; say2(team ? 'Your team plays calmer for a minute' : `${who(0)} is back`, team ? GREEN : '#fff'); if (team) shout({ what: 'cheer', who: 0, loud: 0.5 }); }, calm({ team }) { if (team && game.match.phase === 'live') say2('The calm is over: back to a normal game'); } });
// After a save, at the whistle, one or two of your men hold out a fist (match.js, FIST): touch it with either glove. On a flat screen it goes by itself.
function atFists(M) {
  if (!M.fist || game.sat) return; const xr = renderer.xr.isPresenting; for (const w of M.fist.who) {
    if (w.done || w.t < 0.15) continue; if (!xr) { if (w.t > 0.55) M.knock(w.m); continue; } const b = team[M.men.indexOf(w.m)], n = w.m.s > 0 ? 'handR' : 'handL'; tapAt.copy(b.body.rig.pos[n]).applyAxisAngle(UPWARD, b.pose.yaw); tapAt.x += b.pose.x; tapAt.z += b.pose.z;
    for (const [o, at, side] of [[gear.glove, POCKET, 'glove'], [gear.blocker, BOARD, 'blocker']]) { const h = inGear(o, at); if (Math.hypot(h.x - tapAt.x, h.y - tapAt.y, h.z - tapAt.z) < 0.3) { atFists.by = side; M.knock(w.m); break; } }
  }
}
// After a win your men come to you, one after the other: touch his helmet or his gloves with either hand. On a flat screen it goes by itself.
const partying = () => !!game.match?.party && !game.match.party.done || !!game.lift && game.lift.state !== 'done', tapAt = new T.Vector3(), UPWARD = new T.Vector3(0, 1, 0);
// A title, or the end of a series: first you shake hands with the others, then your captain brings the cup (lift.js, chalice.js).
function gloryTonight(M) {
  try {
    const { season, cup } = game.bout, end = { us: M.score[1], them: M.score[0], how: M.how, shots: 1, saves: 1 }; let N = null, champion = false, gold = false; if (season && league.now) { N = Y.next(league.now); champion = Y.report(league.now, end).champion === 0; } if (cup && cupOf()) { const l = CR.afterCup(league.career, reportCup(cupOf(), end)).medals; gold = l.length > league.career.medals.length && l.at(-1).place === 1; } return gloryOf({ N, champion, gold, moment: game.moment?.id ?? '' });
  } catch (e) { console.warn('the cup:', e.message); return gloryOf({}); }
}
function enough() { if (game.lift) return void game.lift.end(); game.match.party.done = true; if (!game.glory?.hands && !game.glory?.cup) game.end = clock + 0.8; }
let gloryAt = 0; function glory(M, Y, xr) {
  const G = game.glory, dt = Math.min(0.05, Math.max(0, clock - gloryAt)); gloryAt = clock; const rest = wait => { if (!game.party.over) { game.party.over = true; game.end = Math.max(game.lift ? 0 : game.end ?? 0, clock + wait); } }; if (!G?.hands && !G?.cup) return rest(1.6); if (!game.party.over) game.end = Math.max(game.end ?? 0, clock + 2);
  if (G.hands) { G.hands = false; const h = xr ? headPos() : { x: 0, z: 0 }; if (M.celebrate({ x: h.x, z: h.z }, xr ? undefined : -1.75, xr ? 2.6 : 1.2, 0)) { say2('The series is over: shake hands with them', YELLOW); return; } } if (!game.lift) {
    const h = xr ? headPos() : { x: 0, z: -0.55 }, us = game.bout.clubs[1]; if (!M.present({ x: h.x, z: h.z })) { G.cup = false; return; } game.lift = makeLift(xr); chalice.show([[us.name, String(new Date().getFullYear())], ['CHAMPIONS', '1998'], ['CHAMPIONS', '2011'], ['CHAMPIONS', '2019']]); say2('Your captain has the cup!', YELLOW); shout({ what: 'cheer', who: 0, loud: 1 });
  }
  const K = game.lift, m = M.cup.man, s = Math.sin(m.yaw), c = Math.cos(m.yaw), left = inGear(set.gloveLeft ? gear.glove : gear.blocker, set.gloveLeft ? POCKET : BOARD), right = inGear(set.gloveLeft ? gear.blocker : gear.glove, set.gloveLeft ? BOARD : POCKET);
  for (const e of K.step(dt, { from: { x: m.x + s * 0.36, y: 1.32 - CUP.at, z: m.z + c * 0.36 }, here: M.cup.here, hands: xr ? [left, right] : null, eye: headPos() })) {
    if (e === 'take') { M.give(); gear.stick.visible = false; sound('post', K.at, 0.4); inHands('both', h => pulse(h, 0.8, 250)); say2(xr ? 'It is yours: lift it over your head!' : 'It is yours!', YELLOW); } else if (e === 'up') { sound('goal', null, 1); shout({ what: 'cheer', who: 0, loud: 1.4 }); shout({ what: 'applause', who: 0, loud: 1.2 }); rain.begin(game.bout.clubs[1], { x: 0, z: -5 }); inHands('both', h => pulse(h, 1, 900)); say2('CHAMPIONS!', YELLOW); game.roar = 1; } else if (e === 'again') { shout({ what: 'cheer', who: 0, loud: 1 }); inHands('both', h => pulse(h, 0.6, 250)); }
  }
  if (K.state === 'come' && M.cup.here && !game.glory.told) { game.glory.told = true; say2(xr ? 'Take the cup with both hands' : 'Your captain gives it to you', YELLOW); } chalice.put(K); rain.step(dt); if (K.state === 'done') rest(2.4);
}
function afterWin(M) {
  if (!game.party) return; const xr = renderer.xr.isPresenting, Y = M.party; if (!Y) { if (clock < game.party.at) return; const h = xr ? headPos() : { x: 0, z: 0 }; if (!M.celebrate({ x: h.x, z: h.z }, xr ? undefined : -1.75, xr ? 4 : undefined)) game.party = null; else say2(xr ? 'Your team is coming: tap gloves, or helmet to helmet' : 'Your team is coming to you', YELLOW); return; }
  if (Y.done) return glory(M, Y, xr); game.end = Math.max(game.end ?? 0, clock + 1); if (xr && !Y.t) { const h = headPos(); Y.you.x = h.x; Y.you.z = h.z; } if (Y.tapped || !Y.t) return; // he comes to where you are now, and stays when you reach for him
  if (!xr) { if (Y.t > 0.7) M.tap('mask'); return; }
  // a hand held out to him counts, one that hangs down does not
  const m = team[M.men.indexOf(Y.order[Y.i])], me = headPos(), hands = [inGear(gear.glove, POCKET), inGear(gear.blocker, BOARD)].filter(h => Math.hypot(h.x - me.x, h.z - me.z) > 0.3 && h.z < me.z); for (const n of ['head', 'handL', 'handR']) { tapAt.copy(m.body.rig.pos[n]).applyAxisAngle(UPWARD, m.pose.yaw); tapAt.x += m.pose.x; tapAt.z += m.pose.z; if (Y.team && n === 'head' && Math.hypot(me.x - tapAt.x, (me.y - tapAt.y) * 0.8, me.z - tapAt.z) < 0.4) { M.tap('mask'); break; } if (hands.some(h => Math.hypot(h.x - tapAt.x, h.y - tapAt.y, h.z - tapAt.z) < 0.3)) { M.tap(); break; } }
  if (!Y.tapped && Y.t > (Y.team ? 1.7 : 1.3)) M.tap(Y.team ? 'mask' : 'glove'); // you only stand there: he taps your mask himself, and the next one comes
}
// Your coach. Behind and late, or with a penalty on them coming, he waves you out for a sixth man; B or Y takes you back, and then he leaves you there.
// On a really bad day he sends in the other goalie at the next faceoff. You see it from the bench, and the rest is worked out.
function coachLooks(M) {
  if (set.coach !== 'off' && !game.takeOut && !M.out[1] && M.phase === 'live' && M.canLeave()) { const free = M.free() && M.delayed.t > 0.7 && game.stay?.delayed !== M.delayed, late = M.late() && !game.stay?.late && M.clock < PULL.them[M.score[0] - M.score[1]] && M.side === 1 && M.puck.z < MID + 4; if (free || late) M.bench(true, true); }
  const t = game.takeOut; if (t) { if (!t.done) { M.t0 = 0; if (clock >= t.at) { t.done = true; M.sub(); } } return; } const D = game.bout.season && duelOf(); if (game.moment || game.bout.star || set.coach !== 'on' || M.phase !== 'pre' || M.extra || M.so || M.out[1]) return;
  const shots = M.shots[0] - M.nets, goals = shots - M.saves, name = D ? D.name : 'The other goalie'; if (!pullNow({ shots, goals, behind: M.score[0] > M.score[1], left: (M.clock / 60 + (M.periods - M.period) * M.minutes) / (M.minutes * M.periods) })) { if (!game.warned && pullNow({ shots: shots + 1, goals: goals + 1, left: 1, behind: M.score[0] > M.score[1] })) { game.warned = true; later(0.6, `The coach looks at the bench: ${D ? D.name : 'the other goalie'} gets ready`, YELLOW); } return; }
  game.takeOut = { at: clock + 5 }; game.pulled = true; game.film = game.cut = null; viewTo(true); say2(`The coach takes you out. ${name} goes in`, YELLOW); sound('whistle', M.refs[0]);
}
// A loose puck at your feet, the first time: what you can do about it.
// What you do besides stopping pucks (match.js). A loose puck at your stick: the side button of the stick hand, or a quick sweep, sends it to the man you look at. The side button of the catcher hand,
// with the catcher pointed at one of them: your nearest defender takes him. On a screen the right mouse button does both: at the puck a pass to where you point, else that man. Your blocker pushes away who bumps you.
const ringOf = (r, c) => { const m = new T.Mesh(new T.RingGeometry(r * 0.8, r, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; }, ringP = ringOf(0.17, 0x5fd38a), ringM = ringOf(0.62, 0xffd447), aimV = new T.Vector3(), aimO = new T.Vector3(), ICE_AT = new T.Plane(new T.Vector3(0, 1, 0), -0.05), blade = { x: 0, y: 0, z: 0, vx: 0, vz: 0, v: 0, on: false }, palm = { x: 0, y: 0, z: 0, on: false };
const reachOf = () => (renderer.xr.isPresenting ? PLAY.reach : 1.5), bladeAt = () => (blade.on ? blade : { x: 0, z: 0 }), playable = () => game.phase === 'match' && !game.paused && !game.sat && !!game.match?.canPlay(bladeAt(), reachOf());
const canAsk = () => game.mode === 'play' && game.phase === 'match' && !game.paused && !game.due && !!game.match?.canAsk();
function askVideo() { if (!game.match.ask()) return; const f = game.wasIn ?? (game.film?.goal && game.film.tape ? game.film : null); game.film = f; if (f?.tape && !noReplay) startReplay(); }
// Where you point on the ice: the ray of a hand, or of the mouse. Far away when it does not come down.
function pointed(h) { if (h) { M.identity().extractRotation(h.aim.matrixWorld); ray.ray.origin.setFromMatrixPosition(h.aim.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(M); } else ray.setFromCamera(ndc, camera); aimO.copy(ray.ray.origin); aimV.copy(ray.ray.direction); if (!ray.ray.intersectPlane(ICE_AT, hitP)) hitP.copy(aimO).addScaledVector(aimV, 40); return hitP; }
// Which of them that is: the one the ray passes closest to.
function manAt(h) { pointed(h); let best = null, least = 0.16; for (const m of game.match.men) { if (m.team || m.on !== 'ice' || m.leave) continue; tapAt.set(m.x, 1, m.z).sub(aimO); const n = tapAt.length(), a = tapAt.normalize().angleTo(aimV), b = a - Math.min(0.12, 0.5 / n); if (b < least) { least = b; best = m; } } return best; }
function giveIt(to = null) { const d = to ? { x: to.x - game.match.puck.x, z: to.z - game.match.puck.z } : camera.getWorldDirection(aimV); return game.match.play({ x: d.x, z: d.z }, bladeAt(), reachOf()); }
function point2(h) { const m = manAt(h); if (m) game.match.order(m); }
function squeezed(h) { if (!game.match || game.phase !== 'match' || game.paused || game.sat) return; const stickHand = h === handFor(set.gloveLeft ? 'right' : 'left'); if (stickHand) { if (playable()) giveIt(); } else point2(h); }
function clicked() { if (!game.match || game.phase !== 'match' || game.paused || game.sat) return; if (playable()) giveIt(pointed(null)); else point2(null); }
function atTheNet(dt, sat) {
  const M = game.match, xr = renderer.xr.isPresenting; if (!M.stick.on && !sat && game.phase === 'match' && !game.paused) M.grab(gear.blocker.position, xr ? 0 : down.k > 0.6 ? 0.85 : -9); if (M.scrum && !sat && game.phase === 'match' && !game.paused) { ringP.visible = ringM.visible = blade.on = false; pushes(dt); return; }
  if (sat || game.phase !== 'match' || game.paused || M.phase !== 'live') { ringP.visible = ringM.visible = blade.on = palm.on = false; return; }
  { const s = game.gearNow?.find(s => s.name === 'stick'), at = xr && s ? s.c : { x: gear.stick.position.x, z: Math.min(-0.2, gear.stick.position.z) }, k = blade.on && dt > 0 ? 1 / dt : 0; const old = blade.v ?? 0, vy = xr && Math.abs(down.k - (blade.down ?? 0)) < 0.004 ? ((at.y ?? 0) - (blade.y ?? 0)) * k : 0; blade.down = down.k; blade.y = at.y ?? 0; blade.vx = (at.x - blade.x) * k; blade.vz = (at.z - blade.z) * k; blade.v = Math.hypot(blade.vx, vy, blade.vz); if (xr && old > SLASH.fast && blade.v > SLASH.fast) M.slash(at, { x: blade.vx, y: vy, z: blade.vz }); blade.x = at.x; blade.z = at.z; blade.on = true; }
  const P = M.puck, can = playable(); if (can && xr && Math.hypot(P.vx, P.vz) < 3 && blade.vz < -1.8 && Math.hypot(P.x - blade.x, P.z - blade.z) < 0.4) M.play({ x: blade.vx, z: blade.vz }, blade, PLAY.reach); // a sweep of the stick
  const far = can && M.canShoot(blade, reachOf()); ringP.visible = can; ringP.material.color.set(far ? 0xffd447 : 0x5fd38a); if (can) ringP.position.set(P.x, 0.012, P.z); if (far && clock - (atTheNet.far ?? -99) > 20) { atTheNet.far = clock; say2(xr ? 'Their net is empty! Look at it, squeeze the stick hand: shoot' : mouse.touch ? 'Their net is empty! Press Pass it: you shoot' : 'Their net is empty! Right click on it: shoot', YELLOW); } else if (can && !far && (atTheNet.told ?? 0) < 3 && clock - (atTheNet.at ?? -9) > 25) { atTheNet.told = (atTheNet.told ?? 0) + 1; atTheNet.at = clock; say2(xr ? 'Your puck: look at a teammate, squeeze the stick hand' : mouse.touch ? 'Your puck: press Pass it' : 'Your puck: right click where to pass', YELLOW); }
  const O = M.orders, told = O && M.t < O.until && O.who.on === 'ice'; ringM.visible = !!told; if (told) ringM.position.set(O.who.x, 0.014, O.who.z);
  pushes(dt);
}
// Goalie against goalie (mad.js): where your head and hands are. Your gloves lie on the ice then, and you see your bare hands.
const fists = { list: [], t: 0, on: false }, SKINNED = 0xffd0ad, inBrawl = () => game.match?.mad && /ask|fight/.test(game.match.mad.state);
function handsUp(dt) {
  const G = game.match.mad, xr = renderer.xr.isPresenting; if (!G) return; const both = xr && ['left', 'right'].every(s => handFor(s)?.src.gamepad?.buttons?.[0]?.pressed); fists.t = both ? fists.t + dt : 0;
  const list = xr ? ['left', 'right'].map((s, i) => { const h = handFor(s), p = (h ? h.grip : rig).getWorldPosition(new T.Vector3()), was = fists.list[i], k = was && dt > 0 ? 1 / dt : 0, e = 1 - Math.exp(-dt * 45), v = ['x', 'y', 'z'].map(c => (k ? (was['v' + c] ?? 0) + ((p[c] - was[c]) * k - (was['v' + c] ?? 0)) * e : 0)); return { x: p.x, y: p.y, z: p.z, vx: v[0], vy: v[1], vz: v[2] }; }) : []; fists.list = list;
  const h = headPos(); game.match.you = { head: { x: h.x, y: h.y, z: h.z }, hands: list, drop: xr ? fists.t > 0.2 : !!fists.tap }; if (G.state !== 'ask') fists.tap = false; /* a quick click counts as soon as he is ready */
}
function bareHands() { const G = game.match?.mad, on = !!G?.mine && /fight|over/.test(G.state) && !game.sat && game.phase === 'match', xr = renderer.xr.isPresenting; if (on && !xr) { fists.flat ??= [0, 1].map(() => { const f = new T.Mesh(new T.SphereGeometry(0.05, 14, 10).scale(0.9, 1, 1.15), new T.MeshLambertMaterial({ color: SKINNED })); scene.add(f); return f; }); [gear.glove, gear.blocker].forEach((o, i) => fists.flat[i].position.copy(o.position)); } fists.flat?.forEach(f => { f.visible = on && !xr; }); if (on) gear.glove.visible = gear.blocker.visible = gear.stick.visible = false; if (on === fists.on) return; fists.on = on; if (!on) { gear.glove.visible = gear.blocker.visible = gear.stick.visible = game.mode === 'play' && !game.sat; fists.list = []; } mitts.show(on && xr, null, SKINNED); }
// The nearest of them in your crease, for a key on a flat screen.
function chop() { const M = game.match, h = headPos(); if (!M || game.phase !== 'match' || game.paused || game.sat) return; const m = M.men.filter(m => !m.team && m.on === 'ice').sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; if (m) M.slash({ x: m.x, y: 0.2, z: m.z }, { x: 0, y: 0, z: -7 }); }
function pushes(dt) { const b = inGear(gear.blocker, BOARD), v = palm.on && dt > 0 ? Math.hypot(b.x - palm.x, b.y - palm.y, b.z - palm.z) / dt : 0; Object.assign(palm, b, { on: true }); if (v > 0.7) game.match.shove(b); }
let toldCover = 0; function sayCover(M) { const P = M.puck; if (toldCover > 1 || M.phase !== 'live' || M.owner || P.held || P.shot || P.y > 0.12 || P.z < -1.6 || P.z > 0.8 || Math.abs(P.x) > 1.5 || Math.hypot(P.vx, P.vz) > 3 || clock - (sayCover.at ?? -9) < 20) return; sayCover.at = clock; toldCover++; say2(renderer.xr.isPresenting ? 'Loose puck: catcher on it, and close' : 'Loose puck: catcher down on it, and press', YELLOW); }
// The commentator hears of everything that happens; caller.js decides what is worth a word.
function comment(events) {
  const M = game.match, S = { score: M.score, period: M.period, periods: M.periods, t: M.t, extra: M.extra && !M.so, speed: [game.bout.kmh].flat()[0] }; if (!game.late && M.period === M.periods && !M.extra && !M.so && M.phase === 'live' && M.clock < 60 && M.minutes > 1) { game.late = true; speak(game.caller({ k: 'late' }, S)); }
  for (const e of events) { if (e.k === 'post' && M.out[1]) continue; const w = game.film?.worth ?? 0; speak(game.caller(e.k === 'goal' && (!e.solo || e.pen) ? { ...e, how: M.goals.at(-1)?.how } : e, { ...S, worth: w, before: game.worths, high: /H$|^TC$/.test(game.log.at(-1)?.zone ?? ''), close: M.period === M.periods && M.clock < 120 && Math.abs(M.score[0] - M.score[1]) < 2 })); if (e.k === 'save') game.worths.push(w); }
}
function stepMatch(dt) {
  nameIt();
  if (game.phase === 'intro') return stepIntro(dt); moveView(dt); if (game.phase === 'locker') return stepLocker(dt); if (game.phase === 'ice') return stepIce(dt); const sat = game.sat; if (!sat) moveGear(dt); const now = game.gearNow = sat ? null : shapes(dt), M = game.match, P = M.puck; if (game.phase === 'replay') { moveTeam(dt); runReplay(dt); offerMatch(); board(); game.before = now; return; }
  if (!game.paused) {
    if (M.mad) try { handsUp(dt); } catch (e) { console.warn('goalie fight:', e.message); M.mad = null; M.far.bare = false; } if (P.held && grab.k > 0.9) game.gripped = true; const pocket = inGear(gear.glove, { x: POCKET.x - 0.03, y: POCKET.y, z: POCKET.z }), events = M.step(dt, sat ? null : { before: game.before ?? now, now, pocket, open: game.gripped && grab.k < 0.4, shut: grab.k > 0.8 || !renderer.xr.isPresenting && mouse.touch, reach: renderer.xr.isPresenting ? 0 : 0.9 }); if (!P.held) game.gripped = false;
    const K = game.moment; if (K && isOver(K, M)) { M.phase = 'over'; M.winner = 1; M.how = ''; sound('goal'); events.push({ k: 'over', winner: 1, how: '' }); } if (K && M.phase === 'break' && M.wait > 6) M.wait = 6; if (M.phase === 'live') sumNow();
    moveTeam(dt); puck.show(P.show); puck.set(P); if (P.shot && !P.shot.team && M.phase === 'live') follows(dt, P); if (!P.held && !M.owner) puck.puck.rotation.y += dt * Math.min(25, Math.hypot(P.vx, P.vz)); for (const e of events) { countIt(e); HAPPENS[e.k]?.(e); } if (K?.long && M.phase === 'over' && events.length && events.at(-1).k === 'over') say2(M.score[0] > K.score[0] ? 'It is over' : 'You survived it!', GREEN); comment(events); if (M.phase !== game.was || events.some(e => e.k === 'tried')) { game.was = M.phase; keepMatch(); }
    if (canRecord()) record(); const f = game.film; if (game.cut && clock >= game.cut) { game.cut = null; if (f) { f.tape = tape.copy(); bank(f); } }
    try { afterWin(M); atFists(M); atRest(M, dt); coachLooks(M); sayCover(M); } catch (e) { console.warn('after the game:', e.message); game.party = null; if (M.party) M.party.done = true; } // never at the cost of the picture
    sayLines(); try { gameDay(dt, now, events); } catch (e) { console.warn('rituals:', e.message); game.rites = game.beast = null; mascot.show(false); } hallLives(dt, events); benchesLive(dt, events); if (game.due && clock >= game.due) { game.due = null; startReplay(); } else if (game.end && clock >= game.end) return endMatch();
  } else crowd(0.02);
  try { atTheNet(dt, sat); } catch (e) { console.warn('at the net:', e.message); ringP.visible = ringM.visible = false; } try { bareHands(); } catch (e) { console.warn('bare hands:', e.message); } offerMatch(); board(); game.before = now;
}

// The ghost shows where to stand while the attackers come (ghost.js). Not where something else does, and never in a game.
const haunted = () => set.ghost === 'on' && renderer.xr.isPresenting && !game.match && !game.react && !/^(routes|lesson|read)$/.test(game.spree?.id ?? '') && !game.work?.bout;
function stepGhost(dt) {
  if (!haunted()) { if (game.ghost) { game.ghost = null; ghost3.hide(); } return; } const G = game.ghost ??= makeGhost(scaleFor(area.size)), m = game.active, h = headPos(), coming = game.phase === 'rush' && m, p = coming ? game.plan.puck(Math.max(0, m.t)) : null; if (coming && game.ghostOf !== game.plan) { game.ghostOf = game.plan; G.fresh(); }
  if (G.step(dt, p, h) === 'in') inHands('both', q => pulse(q, 0.15, 40)); ghost3.put(G, game.standY, set.gloveLeft, p ?? { x: 0, z: -8 });
}
function step(dt) {
  if (game.match) return stepMatch(dt); if (game.react) return stepReact(dt); if (game.work && game.phase !== 'replay') game.work.t += dt; if (game.work?.bout) stepPrep(dt); if (game.spree?.step && game.phase !== 'replay' && (game.spree.shots || game.phase !== 'wait')) { const S = game.spree, was = Math.ceil(S.t); S.step(dt); if (Math.ceil(S.t) !== was && S.skill === 'minute') score.hint(usual(), true); }
  moveGear(dt); const now = shapes(dt); game.t += dt; const s = game.shot;
  if (game.phase === 'wait' && game.t > 0 && !(game.spree?.id === 'lesson' && talk.busy() && game.t < 9)) nextShot();
  else if (game.phase === 'route') stepRoute(dt);
  else if (game.phase === 'rush') {
    const m = game.active; if (/^(routes|lesson)$/.test(game.spree?.id)) stepRoute(dt);
    if (m.t >= m.play.tR && game.spree?.id === 'read') { freeze(s); game.before = now; return; }
    if (m.t >= m.play.tR) { game.phase = 'fly'; game.film = null; game.fly = s; game.flown = (m.t - m.play.tR) / m.play.rate; game.released = clock - game.flown; game.seen = 0; game.first = null; game.knocks = 0; letGo(s.from); sound(s.type === 'slap' ? 'slap' : 'wrist', s.from); if (game.spree?.id === 'routes') game.spree.release(); if (game.spree?.id === 'lesson') { const h = headPos(); game.spree.at = { x: h.x, z: h.z }; game.spree.st = stanceNow(s.from); } if (game.spree?.id === 'daily') keepDay({ ...game.spree.entry(), marks: [...game.spree.marks, 0] }); /* it has been shot: no second look at it */ }
    const flying = game.plan.passes.findIndex(p => m.t > p.t0 && m.t < p.t1); if (flying !== game.pass) { const p = game.plan.passes[Math.max(flying, game.pass ?? -1)]; if (p && game.phase === 'rush') sound('pass', flying < 0 ? p.to : p.from); game.pass = flying; } // off one blade, onto the next
    if (m.pose) { const p = game.phase === 'fly' ? L.puckAt(s, game.flown) : game.plan.puck(m.t); puck.set(p); if (game.phase === 'rush' && m.t > 0 && p.z > REACHED && now.some(o => o.name === 'stick' && L.touches(p, o))) pokeAway(p); }
  } else if (game.phase === 'fly') {
    game.flown += dt; const tip = game.fly.next; if (tip && game.flown >= game.fly.time) { game.flown -= game.fly.time; game.fly = tip; game.tipped = game.shot; game.seen = 0; sound('stick', tip.from); } // off the blade of the player in front
    const caught = flyOn(dt, now, true), f = game.fly, p = L.puckAt(f, game.flown);
    if (caught) finish(true, 'glove', caught.point);
    else if (!f.path) { if (game.flown >= f.time) finish(false, '', L.puckAt(f, f.time + 0.02)); }
    else if (f.goal && game.flown >= f.goal.t) finish(false, game.first, L.puckAt(f, f.goal.t));
    else if (game.flown > 0.9 || (game.seen0 !== f && L.outcome(f, now) === 'clear')) finish(true, game.first, p); // it cannot go in any more
    if (game.again) looseShot(); game.seen0 = game.fly; if (game.phase === 'fly') { puck.show(!unseen()); puck.set(p); if (!f.path) follows(dt, p); puck.puck.rotation.y += dt * 25; }
  } else if (game.phase === 'read') stepRead(dt);
  else if (game.phase === 'loose') { // the puck lies in front and an attacker is on his way
    const r = game.loose, was = game.fly; game.flown += dt; const caught = flyOn(dt, now, true), p = L.puckAt(game.fly, game.flown);
    if (caught) { game.phase = 'after'; hold(caught.point); }
    else if (covering(p)) { game.phase = 'after'; hold(p, 'Covered'); }
    else if (game.fly !== was) { game.phase = 'after'; game.t0 = 0; game.done = false; } // the goalie got a pad or stick on it
    else if (team[r.i].t >= r.T) { game.phase = 'fly'; game.shot = game.fly = r.shot; game.flown = (team[r.i].t - r.T) / r.play.rate; game.released = clock - game.flown; game.miss = null; game.seen = 0; game.first = null; game.knocks = 0; letGo(r.shot.from); sound('wrist', r.shot.from); }
    puck.set(game.phase === 'fly' ? r.shot.from : p);
  } else if (game.phase === 'after') {
    game.t0 += dt; if (game.part === 'glove' && grab.k > 0.9) game.held = true;
    if (game.part === 'glove' && game.held && grab.k < 0.4) { game.part = 'dropped'; game.done = false; game.fly = L.freePath({ ...game.pos }, { x: 0, y: 0, z: 0 }); game.flown = game.seen = 0; game.knocks = 0; } // let go of the catcher and the puck falls out
    if (game.part === 'glove') game.pos.copy(inGear(gear.glove, { x: POCKET.x - 0.03, y: POCKET.y, z: POCKET.z }));
    else if (!game.done) { game.flown += dt; const caught = flyOn(dt, now, game.part !== 'dropped'); const at = L.puckAt(game.fly, game.flown); if (caught) hold(caught.point); else if (game.entry?.saved && game.part !== 'dropped' && covering(at)) hold(at, 'Covered'); const g = game.fly.goal; if (g && game.flown >= g.t) game.done = true; game.pos.copy(L.puckAt(game.fly, g ? Math.min(g.t - 0.01, game.flown) : game.flown)); }
    puck.set(game.pos);
    if (game.scored != null && replays()) { if (game.t0 > 0.8) startReplay(); } else if (game.second) { /* the other puck is on its way */ } else if (game.t0 > (game.shots >= game.total && canWatch() ? 3 : drill().rapid || game.spree?.rapid ? 0.55 : game.work?.bout ? 0.7 : 1.2)) nextUp(); // after the last shot there is time to press the button
  } else if (game.phase === 'replay') runReplay(dt);
  nameIt(); try { stepGhost(dt); } catch (e) { console.warn('the ghost:', e.message); set.ghost = 'off'; ghost3.hide(); } if (game.lies > 0 && (game.lies -= dt) <= 0) puck2.show(false); stepPair(); catchTiming(); offerFilm(); if (canRecord() && /^(rush|fly|loose|after)$/.test(game.phase)) record();
  game.before = now;
}

/* ---------- the headset's play area ---------- */
const area = { space: null, known: false, size: null, ok: false, t: 0 }; // ok: the player chose to play anyway
const edge = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffd447, side: T.DoubleSide })); edge.frustumCulled = false; edge.visible = false; scene.add(edge);
const trace = JSON.parse(localStorage.getItem('goalie-trace') || '[]'); // when the headset took the picture away, and where the head was
function note(what) {
  const h = headPos(); trace.push([new Date().toISOString().slice(0, 19), what, game.mode, ...[h.x, h.y, h.z].map(v => +v.toFixed(2)), area.size ? `${area.size.w.toFixed(1)}x${area.size.l.toFixed(1)}` : 'size unknown'].join(' '));
  trace.splice(0, trace.length - 40); try { stash('goalie-trace', JSON.stringify(trace)); } catch {}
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
// How sharp the picture is (picture.js). The number of points can only change when VR starts, the rest at once.
const pic = { now: pictureOf(set.picture, set.fine), at: null, mirrors: 5, spray: 1, watch: makeWatch(), last: 0 };
function drawn(ease) { // ease: it was too much for the headset, so go easy until VR starts again
  pic.now = pictureOf(set.picture, set.fine); const P = PICTURES[pic.now]; pic.mirrors = ease ? 2 : P.mirrors; pic.spray = ease ? 0.4 : P.spray; try { renderer.xr.setFoveation(ease ? 1 : P.blur); if (!renderer.xr.isPresenting) renderer.xr.setFramebufferScaleFactor(P.scale); } catch (e) { console.warn('picture:', e.message); }
}
const smooth = (() => { try { const o = JSON.parse(localStorage.getItem('goalie-trainer-smooth')); return o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => Number.isFinite(v))) : {}; } catch { return {}; } })();
function watchPlace(gap, xr) { // the same for the places that are no game: the page Picture tells how each of them went
  const name = stage?.name ?? (game.phase === 'ice' ? 'Ice machine' : null), W = pic.place; if (!name || !xr || xr.visibilityState !== 'visible') { if (W?.w.share != null) { smooth[W.name] = Math.round(W.w.share * 1000) / 1000; try { stash('goalie-trainer-smooth', JSON.stringify(smooth)); } catch {} if (W.eased) drawn(); } pic.place = null; return; }
  if (W?.name !== name) { pic.place = { name, w: makeWatch(), eased: false }; return; } if (W.w.step(gap, xr.frameRate || 72) === 'slow' && set.picture === 'auto') { W.eased = true; drawn(true); }
}
function watchPicture(ms, xr) { // only in a game or a drill, in VR
  const gap = (ms - pic.last) / 1000; pic.last = ms; watchPlace(gap, xr); if (game.phase === 'ice') return pic.watch.skip(); if (!xr || xr.visibilityState !== 'visible' || game.mode !== 'play' || game.paused) return pic.watch.skip(); const word = pic.watch.step(gap, xr.frameRate || 72); if (!word || set.picture !== 'auto') return;
  set.fine = learn(set.fine, word, Object.keys(PICTURES).indexOf(pic.at ?? pic.now)); save(); if (word === 'slow') drawn(true); console.info('picture:', word, 'next time', pictureOf('auto', set.fine));
}
drawn();
let last = 0;
function frame(ms, xrFrame) {
  const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; if (wear.to && clock > move) wear.to();
  const xr = renderer.xr.getSession(), paused = xr ? xr.visibilityState !== 'visible' : document.hidden; watchPicture(ms, xr);
  if (xr) {
    try { readArea(dt, xrFrame); } catch (e) { area.space = null; console.warn('play area:', e.message); } // never at the cost of the picture
    let over = null;
    for (const h of hands) {
      const down = !!h.src?.gamepad?.buttons?.[4]?.pressed; // A or X: leave the round, or the other button under a replay
      if (down && !h.wasDown) { if (game.phase === 'replay' && otherButton()) second(); else if (game.mode === 'play' || game.mode === 'scene') leave(); } h.wasDown = down;
      const pass = !!h.src?.gamepad?.buttons?.[5]?.pressed; if (pass && !h.wasPass) watch(); h.wasPass = pass; // B or Y
      const grip = !!h.src?.gamepad?.buttons?.[1]?.pressed; if (grip && !h.wasGrip) squeezed(h); h.wasGrip = grip; // the side button
      if (!menuOpen()) { h.slides = false; h.drag = null; }
      if (menuOpen() && h.src) { if (h.slides) { slideTo(h.slides, uvAt(h), h); over = h.slides; } else { if (h.drag) pull(h, uvAt(h)); over = pointAt(h) || over; if (canPaint()) paintMove(h, ray.intersectObject(menu.mesh)[0]?.uv); } }
    }
    if (menuOpen()) { menu.hover(over); den.hover(over, headPos()); }
  }
  if (!paused) { if (atHome()) { try { sitIn(dt); } catch (e) { if (!sitIn.said) console.warn('teammates:', e.message); sitIn.said = true; } } else if (!game.match) moveTeam(game.phase === 'read' && game.ask.fly == null ? 0 : dt); try { mentorStep(dt); } catch (e) { mentor.man = null; console.warn('the coach:', e.message); } if (game.mode === 'play') step(dt); else if (game.mode === 'show') runReplay(dt); else if (game.mode === 'fame') stepFame(dt); else if (game.mode === 'scene') stepScene(dt); }
  try { const on = canPaint(); if (on || easel.open) { easel.show(on, set.gear); easel.step(dt); } } catch (e) { console.warn('painting:', e.message); }
  try { stepSong(); stepShine(paused ? 0 : dt); } catch (e) { console.warn('goal song:', e.message); jingle = shine = null; intro.undim(); }
  preview.plane.visible = game.mode === 'menu' && /^(gear|masks)$/.test(app.page) && !menu.covered;
  if (preview.plane.visible && app.dirty) { app.dirty = false; try { preview.draw(renderer, set.gloveLeft, app.page === 'masks' ? 'mask' : app.part, set.gear, app.tryMask ?? set.mask); } catch (e) { console.warn('gear picture:', e.message); } } // never at the cost of the picture
  if (game.phase === 'replay' && game.replay.due <= 0) { try { drawReplay(); } catch (e) { console.warn('replay:', e.message); if (shown) { app.say = 'This save cannot be shown.'; closeShow(); } else { noReplay = true; nextUp(); } } }
  if (isOut() || blows) outThere(); try { snowFlies(dt); reflect(bodies, headPos(), den.on ? 0 : pic.mirrors); } catch (e) { console.warn('mirror:', e.message); } draw();
}
function resize() {
  if (renderer.xr.isPresenting) return;
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight;
  const need = 2 * Math.atan(0.42 / camera.aspect) * 180 / Math.PI; camera.fov = Math.min(100, Math.max(68, need)); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- start page ---------- */
// Everything in one file, and back again (backup.js).
$('keep').onclick = () => { try { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([BK.pack(localStorage, app.version)], { type: 'application/json' })); a.href = url; a.download = BK.fileName(); a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); $('msg').textContent = `Saved as ${a.download} in your downloads: ${BK.aboutText(BK.about(BK.from(localStorage)))}.`; } catch (e) { $('msg').textContent = 'The backup was not saved: ' + e.message; } };
let found = null; const ask = b => { found = b; $('ask').hidden = !b; $('files').hidden = !!b; }; $('load').onclick = () => $('file').click(); $('no').onclick = () => { ask(null); $('msg').textContent = 'Nothing was changed.'; };
const offerBackup = (b, whose) => { ask(b); $('msg').textContent = `${whose}: ${VA.wordsOf(VA.reach(b.data))}. It replaces what is here: ${mineNow()}.`; };
$('file').onchange = async () => { const [f] = $('file').files; $('file').value = ''; if (!f) return; try { const b = BK.read(await f.text()); offerBackup(b, `In the backup${b.at ? ` of ${new Date(b.at).toLocaleDateString()}` : ''}`); } catch (e) { ask(null); $('msg').textContent = e.message; } };
$('yes').onclick = async () => { try { await filed(copyHere()).catch(() => {}); BK.restore(localStorage, found.data); location.reload(); } catch (e) { ask(null); $('msg').textContent = e.message; } };
// The web and the Mac each keep their own. This page asks the other one, in a window of its own, and that one answers only to this address.
const other = VA.otherHome(location.origin), mineNow = () => { try { return VA.wordsOf(VA.reach(BK.from(localStorage))); } catch { return ''; } }; $('mine').textContent = `Saved here (${location.hostname === 'dooker.github.io' ? 'web' : 'Mac'}): ${mineNow()}.`; if (other) { $('fetch').hidden = false; $('fetch').textContent = `Get progress from ${other.name}`; }
$('fetch').onclick = () => { if (!window.open(other.url, '_blank')) { $('msg').textContent = 'The browser did not open the other window. Use “Save a backup” there and “Load a backup” here.'; return; } $('msg').textContent = `Asking ${other.name}…`; clearTimeout($('fetch').t); $('fetch').t = setTimeout(() => { if ($('msg').textContent.startsWith('Asking')) $('msg').textContent = other.from === VA.HOMES.mac ? 'The Mac did not answer. Start the game there (npm start) and connect the headset (npm run quest), then try again.' : 'The web did not answer. Is the headset online?'; }, 25000); };
addEventListener('message', e => { if (!other || e.origin !== other.from || e.data?.t !== VA.GIVE || !$('files') || $('start').hidden) return; try { offerBackup(BK.read(String(e.data.text)), `From ${other.name}`); } catch (x) { ask(null); $('msg').textContent = `${other.name}: ${x.message}`; } });
if (other && new URLSearchParams(location.search).has('give')) { if (window.opener) { try { window.opener.postMessage({ t: VA.GIVE, text: BK.pack(localStorage, app.version) }, other.from); } catch (e) { console.warn('give:', e.message); } } $('mine').textContent = 'Your progress was handed over. Close this window and go back to the other one.'; $('files').hidden = $('vr').hidden = $('screen').hidden = true; }
for (const [w, k] of [[document, 'visibilitychange'], [window, 'focus'], [window, 'pageshow']]) w.addEventListener(k, () => { if (document.visibilityState === 'visible') catchUp(); else copyNow(true); });
lookBack().catch(e => console.warn('copies:', e.message)); // a browser without a database: the game goes on without copies
setMode('start'); score.draw('I Gooli!', 'Pick a drill to begin');
V.running().then(v => { app.info = v; app.version = $('version').textContent = v.label; if (game.mode === 'menu') redraw(); }, () => { $('version').textContent = 'Version unknown'; });
$('version').onclick = () => { if (app.update) getNew(); };
async function getNew() { if (app.getting) return; app.getting = 'Getting the new version'; $('version').textContent = app.getting; redraw(); let ok = false; try { ok = await V.update(); } catch (e) { console.warn('update:', e.message); } if (ok) return; app.getting = ''; app.halfway = true; $('version').textContent = `Not all of ${app.update} is online yet: press here to try again`; if (game.mode === 'menu') redraw(); }
// A copy made of two versions (version.js) mends itself: at once when nothing is going on, else with the button. Not twice in a minute: it must never go round in circles.
V.repair?.().then(changed => { if (!changed) return; let last = 0; try { last = +sessionStorage.getItem('goalie-mend') || 0; sessionStorage.setItem('goalie-mend', Date.now()); } catch {} if (game.mode !== 'play' && !renderer.xr.isPresenting && Date.now() - last > 6e4) return location.reload(); app.update = 'The rest of this version'; $('version').textContent = `${app.update} is ready: press here to get it`; if (game.mode === 'menu') redraw(); }, () => {});
async function lookForUpdate() { // never during a round
  if (!app.info || app.getting || game.mode === 'play') return; const next = await V.newer(app.info), name = next && V.offer(app.info, next); if (!next || name === app.update) return;
  app.update = name; app.halfway = false; $('version').textContent = `${app.version}. ${name} is ready: press here to get it`; if (game.mode === 'menu') { redraw(); sound('news'); inHands('both', h => pulse(h, 0.6, 200)); }
}
setInterval(lookForUpdate, 15000);
$('screen').onclick = () => { wakeSound(); holdOn(); $('start').hidden = true; toMenu(); };
$('rest').onclick = () => { timeOut(); $('rest').blur(); }; $('stop').onclick = () => leave(); $('again').onclick = () => { watch(); $('again').blur(); };
const holdOn = () => { try { navigator.storage?.persist?.().catch(() => {}); } catch {} }; // the browser may not clear this on its own when the headset is full
async function enterVR() {
  wakeSound(); holdOn(); drawn(); pic.at = pic.now; pic.watch = makeWatch();
  const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['bounded-floor'] });
  s.addEventListener('end', () => { hush(); if (game.mode === 'show') closeShow(); if (game.mode === 'play') { if (game.match?.phase === 'over') endMatch(); else if (game.match ? !paused[game.slot] : !game.react) keepRound(!!game.match || game.shots < game.total); } game.result = null; area.space = null; edge.visible = false; setMode('start'); $('start').hidden = false; camera.position.set(0, 1.6, 0); camera.rotation.set(0, 0, 0); setTimeout(resize); });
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
develop();
window.goalie = { get course() { return course; }, get stage() { return stage; }, chalice, sky3, gaze, rig, score, watch, leave, press, toScene, endScene, banners, mascot, bottle, answered, sayGoodbye, get fame() { return fame; }, get front() { return front; }, get weekly() { return weekly; }, get luck() { return luck; }, get talked() { return talked; }, stepFame, earn: n => setPurse(MO.earn(purse, { total: n, parts: [['The game', n]] })), area, trace, app, copies: kept2, lookForUpdate, gear, puckObj: puck, bodies, get team() { return team; }, show, reflect, spray, pic, drawn, setCast, moveTeam, game, set, mouse, press, replay, tape, weak, watch, second, canWatch, get keeps() { return keeps; }, get notes() { return notes; }, hands, take, pull, drop, get rounds() { return rounds; }, get arcade() { return arcade; }, startMoment, toLocker, outLocker, get den() { return den; }, get days() { return days; }, get routes() { return routes2; }, set coach(v) { coach = v; }, set league2(f) { f(league); saveLeague(); redraw(); }, AS, intro, tune, faceOff, get league() { return league; }, get coach() { return coach; }, openShow, nextShow, taskNow, talk, speak, get paused() { return paused; }, get reacts() { return reacts; }, get lent() { return lent; }, leave, get shown() { return shown; }, get worn() { return worn; }, tally, step, menu, camera, renderer, scene, L, frame }; // handy in the browser console
