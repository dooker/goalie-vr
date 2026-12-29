# I Gooli!
WebXR ice hockey goalie trainer, target device Meta Quest 2 with Touch controllers. Public repo (MIT), not for the store yet.
- Plain ES modules and vendored three.js in `vendor/`. No build step; keep it that way unless asked.
- The app is called "I Gooli!" (with the exclamation mark). The repo stays `goalie-vr`, and the storage key keeps its old name so results survive.
- `src/logic.js`, `src/play.js` and `src/team.js` are pure, with no three.js import. Run `npm test` after changing them or `src/pose.js`.
- A rush is planned up front (`makePlay`) and read at any time (`samplePlay`). In its last `tell` seconds the blade must face the real target: that is the point of the training, and a test guards it.
- Drills with several players are planned in `src/team.js` (`CASTS`: who stands where; `makeScene`: passes backwards from the shot). Power play and penalty kill are named from the goalie's team: the first is a 2 on 1 against, the second 5 on 4 against. A tip is a shot with a second leg (`shot.next`). `planRebound` is planned live, from where the saved puck really goes and from the attacker's pose at that moment. Nobody may stand in a passing or shooting lane; tests guard it. Planning runs inside one frame: keep it cheap.
- `src/pose.js` turns that into bones. `HOLD` was found by search; the hands-on-the-stick test guards it. Every step must change smoothly: stills hide jitter, the 72 Hz test catches it. The hold follows photos of real players: top hand over the butt end (back of the glove to the goalie, fingers down), bottom hand from below (palm up), puck out in front until the shot. `GRIP` (where the stick runs through the fist) is shared with the bake tool, so rebuild `assets/` after changing it.
- Catcher and blocker are modelled in WebXR grip space (-y fingers, +y wrist, -z thumb), mirrored for the other hand.
- The shooters' kit: colours and stripes in `tools/bake-player.mjs` (`paint`, `patch`; run it to rebuild `assets/`), number and name in `src/player.js` (`NUMBERS`, `NAME`; no rebuild). No club or sponsor logos: the repo is public.
- The version lives in `package.json` (shown in the menu by `src/version.js`). Raise it with a `CHANGELOG.md` entry of the same number for every version that is shared; a test checks they match. `npm run versions` shows what runs where.
- Work on a branch. `npm run release` brings the version to `main` (tests, pull request, merge) and `.github/workflows/release.yml` tags and publishes it. Run it only when the user asks for a release.
- Outside the headset's boundary the picture goes dark; no web page can prevent that. `src/area.js` warns about a small one. Nothing in the frame loop may throw: a thrown frame is a black frame. `goalie.trace` lists when the headset took the picture away and where the head was.
- Units are metres; the goalie looks towards -z, goal line at z=0.9, left is -x.
- Quest cannot track legs: pads and body are estimated from head height. A pad keeps its size (`PAD`) and only tilts (`padPose`). The stick is one stiff piece fixed in the blocker hand (`STICK`, `stickPose` in `src/logic.js`) with the sizes of a real senior stick; only the ice turns it. `src/gear.js` draws it from the same numbers the bounces use.
- After a touch the puck flies on by `bounce` and `freePath`; a save counts once `outcome` says it cannot go in. `BOUNCE` holds estimates, not measurements.
- The stick hand's trigger (held or tapped, `set.tapDown`) sinks the `rig` (eyes and hands) to butterfly height.
- Performance budget is tight on Quest 2: no shadows, few draw calls, instanced crowd.
- Third-party code goes in `vendor/` with its license, and is listed in `THIRD_PARTY_NOTICES.md`.
- First run on a real Quest 2: 2026-12-29, over USB (`npm run quest`). 90 fps, and the catcher and blocker (`src/gear.js`) sit right on the hands: do not change how they sit unless asked.
