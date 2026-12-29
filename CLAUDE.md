# Goalie trainer
WebXR ice hockey goalie trainer, target device Meta Quest 2 with Touch controllers. Public repo (MIT), not for the store yet.
- Plain ES modules and vendored three.js in `vendor/`. No build step; keep it that way unless asked.
- `src/logic.js` is pure and has no three.js import. Run `npm test` after changing it.
- Units are metres; the goalie looks towards -z, goal line at z=0.9, left is -x.
- Quest cannot track legs: pads and body are estimated from head height. The stick is estimated from the blocker hand.
- Performance budget is tight on Quest 2: no shadows, few draw calls, instanced crowd.
- Third-party code goes in `vendor/` with its license, and is listed in `THIRD_PARTY_NOTICES.md`.
- Checked in an emulator only. Glove and blocker angles in `buildGear` and `shapes()` still need tuning on the real headset.
