# Third-party notices

I Gooli!'s own code (everything outside `vendor/`) is under the [MIT License](LICENSE).
The only third-party code in this repository is three.js, in `vendor/`. The only third-party 3D model is
the shooters' head and neck, and the skeleton's proportions, in `assets/player.bin` and `assets/player.json`
(below). The shooters' clothes, skates and helmet, their movement, the goalie's gear, the rink and the
sounds are made in code. The commentator's voice is made with a speech model
(below). There are no other third-party fonts, photos or sounds.
The logo (`assets/logo.webp`, `assets/icon*.png`) was generated with Google Gemini from a written description made for this
project, then cut out. It shows no real person, club or brand.

## Included: three.js (`vendor/`)

| Package | License | What it is |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) r188, `build/three.module.js` and `build/three.core.js` | MIT, © 2010-2026 three.js authors | The 3D library that draws the rink and talks to the headset through WebXR. Included unmodified. |

The full MIT License text of three.js is in [`vendor/three-LICENSE`](vendor/three-LICENSE).

## Included: the shooters' head (`assets/player.bin`, `assets/player.json`)

| Model | License | What it is |
|---|---|---|
| [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) (Standard) by Quaternius, `Superhero_Male_FullBody` | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain) | A rigged human character. Changed: only the head, neck and joint positions are used, with colours stored per vertex; `tools/bake-player.mjs` adds the hockey gear. |

CC0 asks for no credit; it is given with thanks.

The shooters' jersey is drawn in code in the colours of the Finnish hockey club Kiekko-Vantaa. It uses no club
logo, sponsor logo or photo. This project is not connected to or endorsed by the club.

## Included: the voices of the announcers and the coach (`assets/voices`)

| Model | License | What it is |
|---|---|---|
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0 by hexgrad, with [kokoro-js](https://www.npmjs.com/package/kokoro-js) 1.2.1 | Apache-2.0 | A speech model. Only recordings made with it are in this repository, not the model: `tools/bake-voice.mjs` reads our own lines with mixes of its voices "Michael", "Fenrir", "Santa", "Onyx", "Puck", "Bella", "Heart", "George", "Fable" and "Eric". |

No real commentator's voice was used or imitated. Kokoro's training data includes the CC BY recordings [Koniwa](https://github.com/koniwa/koniwa) (CC BY 3.0) and
[SIWIS](https://datashare.ed.ac.uk/handle/10283/2353) (CC BY 4.0).

## Software I Gooli! runs with (not included)

| Software | License | How I Gooli! uses it |
|---|---|---|
| [Node.js](https://nodejs.org) | MIT | Installed separately by the user. Runs the small local web server (`serve.mjs`) and the tests. |
| [FFmpeg](https://ffmpeg.org) | LGPL-2.1 or later | Installed separately, only for rebuilding the shooter model with `tools/bake-player.mjs` and the commentator with `tools/bake-voice.mjs`. |
| Android Debug Bridge (`adb`), Android SDK Platform-Tools | Android Software Development Kit License Agreement | Installed separately by the user, only for running over USB. |
| [Meta Quest Bubblewrap](https://github.com/meta-quest/bubblewrap) (`@meta-quest/bubblewrap-core`) | Apache-2.0 | Fetched by `npm run app`, only for building the headset app. Its app template and Meta's `androidbrowserhelper` library end up in the built app, which is not in this repository. |
| Meta Quest Browser | Proprietary, © Meta | Opens the page on the headset and provides WebXR. |

## Fonts

The page and the boards use the system's own font (`system-ui`), named in CSS. No font files are included
or redistributed.

## Trademarks

"Meta", "Meta Quest", "Meta Horizon" and "Oculus" are trademarks of Meta Platforms, Inc. or its affiliates.
Other names may be trademarks of their respective owners. They are used here only to describe
compatibility. I Gooli! is not affiliated with, endorsed by or sponsored by any of them.
