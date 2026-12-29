# Third-party notices

Goalie trainer's own code (everything outside `vendor/`) is under the [MIT License](LICENSE).
The only third-party code in this repository is three.js, in `vendor/`. There are no third-party fonts,
images, 3D models or sounds: the rink, the players and the gear are built from simple shapes in code, and
the sounds are generated in code.

## Included: three.js (`vendor/`)

| Package | License | What it is |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) r188, `build/three.module.js` and `build/three.core.js` | MIT, © 2010-2026 three.js authors | The 3D library that draws the rink and talks to the headset through WebXR. Included unmodified. |

The full MIT License text of three.js is in [`vendor/three-LICENSE`](vendor/three-LICENSE).

## Software Goalie trainer runs with (not included)

| Software | License | How Goalie trainer uses it |
|---|---|---|
| [Node.js](https://nodejs.org) | MIT | Installed separately by the user. Runs the small local web server (`serve.mjs`) and the tests. |
| Android Debug Bridge (`adb`), Android SDK Platform-Tools | Android Software Development Kit License Agreement | Installed separately by the user, only for running over USB. |
| Meta Quest Browser | Proprietary, © Meta | Opens the page on the headset and provides WebXR. |

## Fonts

The page and the boards use the system's own font (`system-ui`), named in CSS. No font files are included
or redistributed.

## Trademarks

"Meta", "Meta Quest", "Meta Horizon" and "Oculus" are trademarks of Meta Platforms, Inc. or its affiliates.
Other names may be trademarks of their respective owners. They are used here only to describe
compatibility. Goalie trainer is not affiliated with, endorsed by or sponsored by any of them.
