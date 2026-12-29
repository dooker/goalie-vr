# Goalie trainer for Quest 2

**Ice hockey goalie practice in VR: stand in the crease and stop the puck with glove, blocker, stick and pads.**

Five drills, ten shots each, from 40 to 140 km/h, with a map of what you saved.
Runs in the headset's own browser (WebXR). Nothing to compile, no store.

![A shot on its way to the net, in the on-screen mode](docs/screenshot.jpg)

> **Preview.** Checked on screen and in a Quest 2 emulator, not yet on a real headset.

> Unofficial, hobby project. Not made, endorsed or supported by Meta. "Meta Quest" is a trademark of Meta
> Platforms, Inc.

Clear plenty of space around you and use the wrist straps: saves are big, fast arm movements.

## See it on your computer

    npm start

Open http://localhost:8137 and choose "Play on screen". Needs Node only.

## Run it on the Quest over USB

One-time setup:

1. Register as a developer at https://developers.meta.com and verify the account.
2. Phone, Meta Horizon app: your headset > Headset settings > Developer mode > on. Restart the headset.
3. Install adb if `adb version` finds nothing: `brew install android-platform-tools`

Every time:

1. Connect the Quest with a USB-C data cable. Put it on and accept "Allow USB debugging".
2. `adb devices` should list one device.
3. Keep `npm start` running. In a second terminal: `npm run quest`
4. The page opens in the headset browser. Press "Enter VR".

`npm run quest` makes the headset's localhost:8137 point at this computer. That matters:
browsers allow VR only on https or localhost, so your computer's Wi-Fi address will not work.
After changing code, reload the page in the headset.

## Run it without cable or developer mode

Upload this folder to any https static host (for example Netlify Drop, https://app.netlify.com/drop)
and open the address in the Quest browser. Anyone with the address can open it.

## Controls

- Menu: point and pull the trigger
- A or X: leave the round
- Stand facing the shooters when you press Start; your standing height is measured then.
  Drop to your knees or crouch and the pads go into the butterfly.

## Where to tune

- `src/logic.js`: drills, shot zones, shooters, speeds, size of the save areas
- `src/world.js`: rink and gear looks
- `src/board.js`: menu, results, scoreboard
- `src/main.js`: controllers, sound, round flow

`npm test` checks the shot and save rules.

## Seeing errors from the headset

With the cable in, open chrome://inspect/#devices in Chrome on the computer and click "inspect".

## License

[MIT](LICENSE) © 2026 Ingmar Ross. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for three.js, the tools
Goalie trainer relies on and the trademarks mentioned here.
