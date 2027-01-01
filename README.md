<p align="center"><img src="assets/logo.webp" width="360" alt="I Gooli!: a huge, angry goalie in his net, chewing on a puck"></p>

# I Gooli!

Ice hockey goalie trainer for Quest 2.

**Ice hockey goalie practice in VR: stand in the crease and stop the puck with glove, blocker, stick and pads.**

Human shooters skate in, deke, fake and shoot. The stick blade shows where the puck is going, if you read it in time.
Play whole games, seasons and a goalie's career with teams in your own colours, referees, penalties, overtime and a shootout, or train: twenty-six drills in five folders, formations you can change by dragging the players, six levels from U16 to SM-liiga, 5 to 100 shots a
round, goals again in slow motion, save percentages for each place in the net, and gear in your own colours.
Runs in the headset's own browser (WebXR). Nothing to compile, no store.

![A game as the goalie sees it: two teams, the officials, the benches and the scoreboard](docs/screenshot.jpg)

![The benches after a goal, a team leaving through its tunnel, the crowd after a big save and after a soft goal](docs/benches.jpg)

![The show before a game: both teams in the dark arena, their names on the ice](docs/show.jpg)

![The scouting report before a game, the offers after a season, the three stars, and the masks you can win](docs/career.jpg)

![The warm-up before a game: choosing one, and your own team shooting at you](docs/warmup.jpg)
![Both whole teams warm up, and you stand in your net during the show](docs/warmup-teams.jpg)
![Your dressing room: your gear, your masks, your cups and medals, and your best saves on the wall](docs/room.jpg)

![Your team comes to you after a win, puck storm, goals to fix, and the national team](docs/extras.jpg)

![New in 0.32: a star with his golden helmet, the goalie coach with his rings, two pucks, your own mask, a furnished dressing room, and the shop](docs/money.jpg)

![New in 0.41: one game in 1974, with wire netting, leather pads, the old mask, no helmets and replays in brown and white](docs/oldtime.jpg)

![New in 0.40: their goalie against your bare hands, a line brawl, the free man from behind your own net, and the easy colours with an orange puck](docs/brawl.jpg)

![New in 0.39: a fight after a late hit, the same from your net, your own stick in two pieces, and the gloves on the ice](docs/fight.jpg)

![New in 0.38: a goal through the shooter's eyes, the ghost goalie, signature saves, a time-out, the lights after a goal, a playoff beard, and awards night](docs/seven.jpg)

![New in 0.37: teammates bump your fist after a save](docs/fists.jpg)

![New in 0.36: the cup, draft day, fans at the glass, the ice machine, every shot in the air, and the plan for four weeks](docs/nine.jpg)

![New in 0.35: the mascots, the interview after a game, your number going up in the roof, and the other goalie with the paper on the wall](docs/gameday.jpg)

![New in 0.34: the main menu is a locker room, with your teammates on the benches and a door to the ice](docs/locker.jpg)

![New in 0.33: the goalie coach off to the side, shapes for your own mask, and the slider for the second puck](docs/shapes.jpg)

![Your coach pulls you: late for a sixth attacker, or for the other goalie; the others do it when a penalty is coming; and the setting](docs/coach.jpg)

![Big moments, the dressing room between two periods, a scrum, and a stick on the ice](docs/moments.jpg)

![The morning paper, All-Star weekend, the shot of the day, and crease routes](docs/weekend.jpg)

![Outdoor games: on a frozen lake and in an open stadium](docs/outdoors.jpg)

![In your crease: a man who bumps you, a puck to play, a goal under video review and a penalty shot](docs/crease.jpg)

![Read the shot, and your level week by week](docs/reader.jpg)

![Quick training, the coach after a game, a save percentage week by week, and the reaction lights](docs/training.jpg)

![The four kinds of hall: a big arena, an old barn, a small hall and a glass hall](docs/halls.jpg)

> **Preview.** Runs at 90 frames per second on a real Quest 2. Still being tuned.

> Unofficial, hobby project. Not made, endorsed or supported by Meta. "Meta Quest" is a trademark of Meta
> Platforms, Inc.

Clear plenty of space around you and use the wrist straps: saves are big, fast arm movements.

**Draw a room-sized boundary, 2 × 2 m or more.** With the small standing one (about 1 × 1 m) the headset turns the
picture off as soon as you lean out of it, and no web page can prevent that. The menu warns when the area is too
small, and a yellow line on the ice shows its edge. A shot that is cut off this way does not count.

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

`npm run quest` makes the headset's localhost:8137 point at this computer (it picks the device on the cable,
so a running Android emulator does not get in the way). That matters:
browsers allow VR only on https or localhost, so your computer's Wi-Fi address will not work.

### Without the cable

The easiest way needs no computer at all: [play it from the web](#play-it-from-the-web). When a new version is out, the menu there shows a yellow button that gets it.
Its results are its own; bring yours along once with a [backup](#backup).

To open the version on your computer over Wi-Fi instead:

    npm run quest:wifi

Run it once with the cable in; the Mac and the headset must be on the same Wi-Fi. Take the cable off when it says so.
From then on `npm run quest` works over Wi-Fi. After a restart of the headset, run it with the cable once more.
It opens the headset's debugging port on your network (only computers you allowed can use it), so do this at
home, not on a public network. Restarting the headset closes it. All worktrees of the project use the same saved address.

## Watch what the goalie sees

    npm run quest:view

shows one eye in a window on this computer, over the cable or Wi-Fi. Needs `brew install scrcpy`. If the picture is
off centre, change the crop in `tools/quest.mjs`.

On a TV, either:

- in the headset, press the Meta button, open the quick controls, choose Cast and pick the TV (it needs Google Cast), or
- connect the Mac to the TV (Control Centre > Screen Mirroring), then `npm run quest:tv`: it opens on the TV.

Without any of this project's tools: open https://horizon.meta.com/casting in Chrome or Edge on a computer in the same
Wi-Fi, sign in with the headset's account, and choose Cast > Computer in the headset. The steps are in the menu too:
Settings > Show the game on another screen.

## Which version is where

The start page and the VR menu show it: `v0.3.0 from Mac, 29.12. 15:45` is the version, where it came from and
when the code last changed. When a newer one is ready, the menu says so with a yellow button, a sound and a buzz:
press it, then "Enter VR".

    npm run versions

lists what is on this computer, on GitHub, on the web and in the headset. The number lives in `package.json`;
raise it, and add an entry to `CHANGELOG.md`, for every version you share.

## Feedback from the headset

Write it in the game: Settings > Feedback. It stays in the headset until you copy it: connect the headset (cable, or `npm run quest:wifi`),
open the game and run

```bash
npm run feedback
```

It prints every open note with the version, the settings and the last round, and keeps them in `.git/feedback.json` (never committed).
`npm run feedback done <id>` closes one.

## What changed in each version

- [Releases](https://github.com/dooker/goalie-vr/releases): one page for each version, with a link to every code change
- [CHANGELOG.md](CHANGELOG.md): all versions in one list, the newest first

## Release a version

1. Work on a branch: `git switch -c my-change`.
2. Raise `version` in `package.json` and write what changed under the same number in `CHANGELOG.md`.
3. Try it on the headset, then commit.
4. `npm run release`

It runs the tests, pushes the branch, opens a pull request, waits for the tests on GitHub and merges into `main`. GitHub
then tags the version and publishes it with its part of the changelog. `npm run release:check` only looks whether
everything is ready.

## Play it from the web

Open https://dooker.github.io/goalie-vr/ in the Quest browser and press "Enter VR". No cable, no developer mode.

## An app icon in the headset

A small app that opens the web address straight in VR. Developer mode must be on (see "Run it on the Quest over USB").

1. `npm run app` builds and signs `.app/I-Gooli.apk`. It needs Java 21 (`brew install openjdk@21`) and the Android SDK.
2. Connect the headset with the cable: `npm run app:install`
3. In the headset: App library, the filter at the top, Unknown Sources, I Gooli!

The game is not inside the app, so a new version on the web needs no new app. Install again only for a new icon, name or
address. Results are kept apart from the ones you played from the Mac.

The app only opens in VR when the web address vouches for it: `/.well-known/assetlinks.json` on the same host must hold
the fingerprint of the signing key. `npm run app` writes that file to `.app/`. The key is made on the first run, in
`~/.i-gooli-key`; keep a copy, never put it in git. To publish your own copy, change `HOST`, `PATH` and `ID` in `tools/app.mjs`.

## Controls

- Menu: point and pull the trigger
- Left and right controller: catcher and blocker, each on its own hand. On screen the mouse moves the nearest one.
- Trigger of the stick hand (space bar on screen): down on the pads. "Go down" in Settings sets how: hold it to stay
  down, or tap once for down and once more for up
- Trigger of the catcher hand (mouse button on screen): closes the catcher while you hold it, opens it when you let go. You
  have to close it to catch: just before the puck arrives or just after it lands. Open, the puck falls out in front of you.
  Shut too early (more than a quarter of a second), it bounces off. Open it after a catch and the puck falls out.
- The body turns with your hands: chest, hips and pads. Reach to one side and it also moves there, up to 40 cm. The head is
  your own.
- The controllers shake when you make a save. A catch is a long slap and then a second one, the blocker one long hit, the stick a
  crack that shivers. Pads and body are duller, in both hands.
- The scoreboard says by how much you closed the catcher too early or too late.
- After a goal you see it again in slow motion, over and over, each time from another side. B or Y: play on. After a save, B or Y shows
  the save the same way, until the next shot. Settings > Goal replay (off, once, until I stop it) and Save replay. On screen: the buttons, or Enter.
- Keep a save to watch it again later: A or X while it is shown, or Saves in the results, where the six best of the round are. Saves in
  the menu has all you kept (up to 24): watch one, watch all, or delete. They stay in this browser.
- Settings > Picture: how sharp the picture is in the headset. Automatic finds what yours can keep up with; choose Smooth if it stutters.
- Some replays are seen through the shooter's eyes: green is where the net was open, and the line under it says how much and where most.
- Settings > In drills: a ghost shows where to stand for each shot, and is gone once you stand there.
- Settings > Speeds: how fast they shoot, skate and pass, in km/h, on average. Each league brings its own.
- Settings > Feedback: write down what is wrong or missing, without taking the headset off.
- Same shot again: A or X while a goal of a drill is shown. It is for practice and does not count. In the results, B or Y (Enter on screen) starts the same again.
- Settings > Sound: how loud the crowd, the music, the shots and the announcer are.
- Side button of the stick hand, in a game: pass the puck in front of you to where you look; a quick sweep of the stick does it too. Side button of the catcher hand: point at an
  attacker, and your nearest defender takes him. On screen the right mouse button does both, on a phone "Pass it".
- B or Y while a goal against you is shown in a game: ask for a video review, once a game.
- A or X: leave the round. In a game: pause, and once more to leave; you can carry on with it later
- B or Y in a game: play on after a pause, start the next period, or see your last save again after a whistle
- In Tips and rebounds, Behind the net, 3 on 1 and 3 on 2, a rebound shot counts as a shot of its own. Catch the loose puck and it is dead.
- Stand facing the shooters when you press Start; your standing height is measured then.
  Lean down or drop to your knees and the pads tilt with the skates sliding out: the gap between the knees stays, and
  there is room under the pads. The go-down button lays them flat and closes the gap.

## A game

"Game" in the menu. You are the goalie of your team; press one of the two teams to change its name, colours and level.

- **Teams:** eight ready sets of colours, or one each for jersey, stripes, pants and helmet. They count in the drills too. When both look alike, the
  others wear a second jersey. Each team has its own level: the better one has the puck more and shoots more.
- **The hall reacts:** the benches follow the puck, bang their sticks and jump up; between two periods the teams leave through their tunnels. The home crowd claps and cheers
  for a big save, and boos after a soft goal or in a bad game.
- **Logo, arena and playstyle** (a button on the team's page): twelve logos, four kinds of hall with their own made-up sponsors, and six ways to play. The playstyle sets
  how much they shoot, pass and hit, how they defend and how their power play stands: the picture on the page shows it.
- **Where:** your ice, theirs, a frozen lake, an open stadium, or a small wooden rink in 1974. It snows outside, the sun is low, and it is your ice. In 1974 both goalies wear brown leather and the old mask, nobody has a helmet, and replays are in brown and white; your own gear is not changed. The crowd is for the home team: it cheers, boos and sings, and the ultras stand behind the far net.
- **Show first:** the tunnel, the dark arena and the line-ups with music (45 seconds), only the end of it (10), or none. B or Y skips it, on screen the button or Enter.
- **Length:** periods of 5, 10, 15 or 20 minutes, one or three of them. The clock stops at every whistle, so three times 5 minutes takes about 20.
- **Rules:** offside, icing, and two minutes for a penalty: the referee's arm goes up, and he blows once the other team loses the puck. A goal
  against the smaller team ends its penalty. Never fewer than three players.
- **Your part:** close the catcher on the puck and hold it for a second for a whistle, or open it and play goes on. Cover a puck that lies still
  in front of you. Your stick can poke it away from an attacker who comes too close.
- **Playing the puck:** a slow puck near your stick gets a green ring: pass it to a teammate, or cover it. A pass they can reach is theirs, and your net is open.
- **Your crease:** attackers stand in your way and bump you. Push them out with the blocker. When one hit you up to three seconds before a goal, the referee may wave it off, and
  otherwise a review will. Settings > My crease: "They stay out" ends all of it.
- **Video review:** they look for a man in your crease and for offside, while you see the goal again. Right: no goal. Wrong: two minutes for your team, and no second time.
- **Penalty shots:** a foul on a player who is alone with the goalie. One man against you, or one of yours against theirs.
- **An empty net:** one to three goals behind in the last two and a half minutes, B or Y takes you to the bench and a sixth attacker comes on. Press it again
  to go back. Goals in the empty net do not count in your save percentage. The others do the same when they are behind.
- **Your coach** does it for you: behind and late he waves you out, and on a bad day he sends in the other goalie for the rest of the game. Settings > Pull me: never, for a
  sixth man, also on a bad day.
- **A penalty coming:** the team that gets the power play takes out its goalie until the whistle. It cannot go wrong: play stops as soon as the others have the puck.
- **A tie:** 5 minutes of three against three, the next goal wins, then a shootout: three shots each, and on until one scores and the other does not.
  "Only a shootout" goes straight there.
- The level sets how fast they skate, pass and shoot and how well they do it; Speeds changes the first three. Drill formations play no part.

- **Three stars** at the end, on the scoreboard and in the results. "Watch the highlights" there shows the goals at both ends and your best saves.

- **The coach** in the results: one thing that went well, one to work on, and a button that starts 20 shots of the drill for it.
- **The announcer** of the hall calls the game: Mike in a big arena, Old Eddie in an old barn (he loves the home team), Benny in a small hall, Stella in a glass hall, Arthur on the frozen lake, Rex in the stadium.
  A routine save gets two quiet words, a great one is screamed, and a winner in overtime gets the works. The lines are recorded, so they sound the same on the headset and on a computer. They know the 30 teams of the game; a team
  with a name you typed is "the home team" or "the visitors".
- **A warm-up before it**, if you like: 5, 7 or 10 minutes, the way a goalie coach, a team or a college does it. Your own team shoots at you, a new line in each part, and all the others are on the ice too: both teams warm up, each in its own half. Nothing counts, and B or Y starts the game at once. Choose it on the page of the game, or in the scouting report before a game of a season.
- **Between two periods** you sit in the dressing room for up to 30 seconds: where the shots came from, a tip from the coach, and one change for your team. Each has a price, which is written on it. B or Y, or the red button, takes you back. Settings > Breaks turns it off.
- **Scrums:** cover the puck with an attacker close and your defenders may step in. Push along with the blocker; more than two pushes, and your team may pay for it.
- **Stick gone?** A bump can knock it out of your hand. Reach down and touch it with the blocker (on a computer: go down), or wait for a teammate to give you his.
- **Loose puck?** Put the catcher down on it and close it: a whistle, and a face-off. Your stick can knock the puck off an attacker who comes close.
- **You won:** your team skates to you one by one and taps your mask. Lean in for helmet to helmet, or hold out a hand. B or Y ends it; on a computer the taps go by themselves.
- **Rituals:** while the puck is not in play, tap both posts, scrape the ice in your crease with your stick, or close the catcher on the water bottle on the net and bring it to your mouth.
  What you did before a win becomes your lucky ritual. On a computer: W.
- **One of the three stars?** A reporter asks two questions. Your answers change the crowd and the other team in your next game, your coach's trust and the paper.
- **Fist bumps:** after a save, at the next whistle, a teammate comes by and holds out his fist, two of them after a big one. Touch it with a glove. Settings > At a whistle.
- **Broken sticks:** a stick breaks about once a game. He plays on without until he can fetch a new one. When yours breaks, a teammate brings you one.
- **Late hits and fights:** a dirty hit is a penalty, and now and then the gloves drop after the whistle. Five minutes each. Settings > At a whistle switches the fights off.
- **Goalie fights and line brawls:** rare. Their goalie skates to you: squeeze both triggers and box with your own hands, or wait and he goes home. Settings > At a whistle: fights some, many or off.
- **Your own stick:** a hard chop puts the man in your crease down. If the referee sees it, a teammate sits it out. In a season dirty hits can cost a player the next games.
- **Start the attack** (Quick training): stop the puck behind your net and pass to the one man nobody covers.
- **Easier to see:** Settings > Picture has a bright puck, a ring round it, and blue against orange for the teams.
- **Time-out:** once a game, at a whistle, hold both gloves together in front of your mask. Your five come to you, and for a minute they play calmer. On a computer: the button, or T.
- **Your team scores:** the hall plays your goal song and the lights change. Choose both under Extras > Goal song.
- **Shorter stops:** Settings > At a whistle > Get on with it.
- **Leave and carry on:** a game is kept at every whistle. "Carry on" on the same page goes on from the last one, also after you closed the browser. Its highlights begin
  where you came back. A new game replaces it; its shots still count in Stats.

Shots, saves and places count in Stats, under Games.

## A season

"Season" in the menu. Choose 4 to 10 teams, 5 to 44 games, the periods, the level and the playoffs, and change any team you like. Then play the games
one by one, or skip those you have no time for: the game works out a result from both levels. A win gives 3 points, after overtime or a shootout 2, and losing there 1.
The first four play semifinals and a final. "Leaders" shows the best of the league in points, goals, save percentage and penalty minutes; press a list to see all of it. Games you
did not play are worked out, scorers too, and those you skip do not count for your own save percentage. In a season of ten games or more, one home game near the middle is played outside. The season stays in this browser; a game you leave halfway waits at its last whistle, until you skip it.

Before each game, also in a career:

- **The scouting report:** how they play, who scores for them and how it went lately. Their coach reads up on you too: from 20 shots on (drills count) they
  aim more at the places where you save least, so you train what you miss. "Aims at you" turns it off.
- **Rivals:** one team from the start, others after close games, in the playoffs or when you used to play there. A louder crowd, more hits, more penalties.
- **Your coach's challenge**, such as "Save 5 shots in a row". Doing it counts towards a prize: masks, colors and full sets, all listed under
  Settings > Your gear > Mask. You need not win the game for it.

After each game, also in a career, **the morning paper** says what they think of you, with a picture from the game.

**Awards night:** when the season is over, "Tonight: awards night" on its page. The save, the player and the goalie of the season. Your best save counts, and your save percentage against the other goalies. What you win stands
on the shelf in your dressing room.

**Playoff beards:** in the playoffs nobody in your team shaves.

**All-Star weekend:** in a season of ten games or more, three stars from the scouts by the middle get you an invitation on the season's page. Three contests against three other goalies, then a semifinal and a final, five minutes each, three on
three against the league's best scorers. It does not count for the season. Winning on Sunday gives a mask and a trophy.

## A career

"Career" in the menu. You are 16 and play in U18. When a season is over, scouts have seen how much you saved, how often you were a star and where your team came,
and teams make their offers: press the one you sign for. Good seasons take you to SM-liiga in two to four years, poor ones keep you where you are. Skipped
games show the scouts nothing. A career stands next to your own season; neither changes the other.

- **Hall of Fame:** end a career of at least one season, and your number goes up in the roof in a show of its own. It hangs there in every home game after that.
- **The other goalie:** your team has a second one, and he wants to play. Good games make the coach trust you, bad ones do not. After a very bad start he takes you out in
  the middle of a game. When the other one is to start, stop 15 of 20 shots in training to win your place back, or sit the game out. "Duel on" turns all of this off.
- **The national team:** after a good season you are called up to the World Cup: U18, U20 or the real one, by your age. Choose one of eight countries. Two groups of four, then semifinals and
  games for the medals. A medal goes into your dressing room.

## Quick training

"Quick training" in the menu. Press 5, 10 or 15 minutes and it starts: a warm-up a little slower than you set, about half of the shots to the place where you save least
(after 20 shots the game knows it), and a hard finish a little faster. It goes on by itself; replays do not use up the time. The results show each part, and
what you saved at your weak spot before.

**Reaction lights**, on the same page: 20 lights, one at a time, round you. Touch each with the catcher or the blocker. They can all be seen when you look a little down, and
each is heard from its side. The results show milliseconds for each hand and place, and your last rounds.

**Read the shot:** a shooter comes, and the picture freezes as the puck leaves the blade. A glass net shows up: touch it where you think the puck goes. Within 30 cm is right. Twelve
shots, and a score for wrist, snap, slap and backhand shots.

**My level:** 20 shots. Each save makes the next one a little faster, each goal a good deal slower, until you stop about 85 of 100. That speed is your level; the page shows it
week by week, and which league shoots like that.

**Goalie coach:** he stands on the ice, off to the side of your catcher, and talks. A ring shows the right spot; after each shot he says the one thing that matters most, and a red ring shows where you really stood. Twelve
shots: your angle, being still, high shots, low shots. On a screen he judges only hands and timing.

**Two-puck juggle:** a shot from one side, and at once one from the other. Ten pairs: 3 points for both, 1 for one of them. A slider sets how soon the second one comes (0.1 to 2 seconds after the first is there). It shows which side you are slower to.

**Crease routes**, in the headset only: marks light up on the ice, two and later three for each shot. Go to each one and stand still on it. The last one is on the line of the shot, which comes at once: 2.7 seconds after the mark in U16,
1.7 in SM-liiga. Best with 2.1 by 2.1 meters; with less room the marks move closer together.

**Week by week**, a button in Stats: twelve weeks of save percentages, for all shots or for one place in the net, your records, and your days in a row.

## Extras

"Extras" in the menu. None of these count in Stats.

- **Big moments:** six games that begin when it counts: one goal up with a minute left, five on three, game seven in overtime, a last penalty kill, one goal down, and a shootout for the cup. Three medals each, in every league.
- **Shot of the day:** ten shots, the same for everyone on that date, at the same speed. One try; when you leave you may go on later the same day with the shot you had come to. A save is worth 100 points and its speed, a catch 50 more.
- **Goals to fix:** the goals you let in, in drills and games, wait in a list, up to 30. The same shots come back, at most ten in a round and three times each, until you have
  stopped each one twice. A goal from a game comes back with the shooter and the man who passed to him. Rebounds, and tips in games, are not kept.
- **Signature saves:** twelve saves with a name, such as Windmill, No-look and Paddle down. Make one in a drill or a game and it goes in the album, with how often and the hardest shot.
- **Goal song:** five songs and three light shows for when your team scores. Press one to hear it.
- **Puck storm:** every shot a little faster, and every 8 saves from somewhere new. Saves in a row count up to five times. Three goals and it is over.
- **Skills night:** eight breakaways, the hardest shot you can stop, and as many saves as you can in 60 seconds. Bronze, silver and gold in each league.
- **Ice machine:** clean your end of the ice in 100 seconds. Hold the wheel with both hands, trigger to go, side button to go back. 60, 78 and 92 percent for the medals. Also between two periods.
- **Fans at the glass:** three pucks for the children behind the glass. Take one with the trigger or the side button and throw it over. Also after every game you win; A or X skips it.
- **Your dressing room**, where the main menu hangs: four teammates on the benches, a door to the ice (it starts the chosen drill), what you wear on a stand, twelve masks in the cabinet (dark: not won yet; the last one you paint yourself), cups and medals, and your four hardest kept saves on the wall. Point at a mask
  and press to wear it, at your gear to change it, or at a save to watch it.

## Backup

Everything is saved by itself after every game and round, in the browser you play in.

- **Copies:** the game keeps copies as well: the newest five, one for each of the last ten days, and the one that got furthest in each season and career. When a season is gone,
  the menu offers it back. Settings > Backup and move shows them all; press one to go back to it.
- **The web and the Mac version each have their own progress.** The top right corner of the menu says which one you play. To bring it over, leave VR and press "Get progress from
  the web" (or "from the Mac") on the first page. For the Mac, `npm start` must be running.
- Clearing the browser's data deletes all of it, copies too. Only a file is safe from that.

On the first page, outside VR, "Save a backup" writes
all of it to a file, and "Load a backup" puts it in place of what is there, after asking. A backup is read before anything changes; a broken one changes nothing.

## Drills

| Drill | What comes at you |
|---|---|
| **Basics** | |
| Warm-up, Glove side, Blocker side, Butterfly, Top shelf | One shooter at a time, to the corners in the name |
| Up and down | Low, then high, then low again, without a rest |
| **One shooter** | |
| Mixed | One shooter at a time, to anywhere |
| Breakaway | One on one with dekes in close |
| Standing shot | Five shooters who shoot from where they stand |
| Sharp angles | From the side, near the goal line: close the near post |
| Slap shots | From the blue line, a fifth harder than you set |
| **Rushes** | |
| 1 on 1 | He has one of your defenders to get past |
| 2 on 0 | Two players alone, passes across |
| Power play | Your team lost the puck: 2 on 1 the other way |
| 3 on 1 | Three of them and one defender. They shoot pucks you leave lying |
| 3 on 2 | Two wings and a middle man against two of your defenders. He drives to the net or comes late. They shoot pucks you leave lying |
| **In your zone** | |
| Screen | Long shots with a player in front blocking your view |
| Tips and rebounds | The player in front redirects shots, and shoots pucks you leave lying |
| One-timers | A pass across and a shot at once |
| Behind the net | Look over your shoulder: a player comes round the net, or passes out front |
| Penalty kill | 5 on 4 against you: passes, one-timers and a screen |
| 5 on 3 | Two of yours in the box: more passes and more room |
| **Sharpen up** | |
| Weak spots | One shooter at a time. Most shots go where you let in goals in the other drills; the menu says where |
| Hidden puck | One shooter at a time. The puck vanishes on its way: read the blade. Each save hides it sooner, each goal later |
| Quick release | The blade shows the corner later than usual |
| Rapid fire | Five shooters without a rest. Goals are not replayed by themselves; B or Y still shows them |

About one shot in ten goes to top center, just under the bar, except in Warm-up, Glove side, Blocker side and Butterfly. In Top shelf it is one in five.

## Players

- **Level:** U16, U18, U20, Suomi-sarja, Mestis, SM-liiga. The names only say how hard it is; the steps are estimates.
  Choosing one sets the shot speed too, and + and - change that.
- **Formation and players:** choose the formation, then press a player in the drawing. Red shoots early, blue is mixed,
  green waits for the perfect shot.
- **Your own formation:** point at a player, hold the trigger and drag him. The ready-made formation stays; you get a copy with
  a name of your own, up to three for each kind of drill. In a rush this is where they start, and everybody keeps his side.
  The attacker in front of the net (F) and the man behind it stay where they are.

## Stats

The menu shows the save percentage of each drill at the level you have chosen. **Stats** lists rounds, shots, save percentage and
best round for every folder; press one for its drills, and a drill for its progress, its save percentages, its goals and your position. A shot off the post is not a shot on
goal. A round you leave early counts for the percentage, not as a best round. The results stay in the browser of the headset:
clearing its data deletes them.

**Save %:** how many of the shots to each place you saved, such as 9 of 10 high glove: 90%. Red is below your own average, green above; a
place gets a color after 5 shots. It shows after each round and in Stats. A goal off your pads counts where the shot was going. Rounds from before
0.16 kept only the goals and are not in it.

**Position:** the angle is the line from the puck to the middle of the net. When a shot leaves the blade, the game measures how far your head is from
that line; within 15 cm is on it. The scoreboard says it after each shot, a replay shows the angle as a blue band on the ice, and the page
compares your saves on and off it. "After a shot: Say nothing" on that page hides both. Only in VR: on a computer you cannot move. Shots
from right beside the net are left out.

## Your gear

Settings > Your gear. Choose a piece (pads, catcher, blocker, stick, jersey) or all of them, and then:

- **Brand:** four made-up ones, each with its own shapes and pictures. They only look different; pucks bounce off them the same way.
- **Name on it:** the brand's, one you type, or none.
- **Colors:** ready sets, or press an area and then a color. Each piece has up to eight areas. "Auto" lets an area follow the others.

**Mask** shows the masks and all prizes, also those you have not won yet. In the headset you see your own in replays and highlights only.
**Paint your own:** press a shape and it is on the helmet, pull it where you want it, then color, turn or resize it. You can also draw by hand.

No real brands are included. What you type stays in the headset.

## Where goals go in

| | |
|---|---|
| High glove, bardown / top center, high blocker | Over 60 cm |
| Far glove, far blocker | Low, across from the other side of the ice |
| Low glove, 5-hole, low blocker | Low, on the near side, or right through the middle |
| Off pad / body | It touched you first |
| Out of position | It went past more than 85 cm from your head |

## Where to tune

- `src/logic.js`: drills, shot zones, speeds, size of the body and pads
- `src/play.js`: how shooters skate, deke, fake and shoot, the levels (`LEVELS`) and shooting early or late (`STYLES`)
- `src/team.js`: drills with several players: who stands where, passes, one-timers, screens and defenders; formations in `FORMS`
- `src/match.js`: the game: rules, clock, what every player does with and without the puck, the other goalie, the officials; `src/show.js`: their bodies; `src/sitters.js`: what those on the benches do, `src/bench.js` draws them
- `src/picture.js`: how sharp the picture is (`PICTURES`) and how automatic decides; `src/mirror.js`: what the ice mirrors; `src/net.js`, `src/tunnels.js`, `src/ads.js`, `src/spray.js`: nets, tunnels, the pictures of the sponsors, snow
- `src/brain.js`: what a player sees and decides: which pass is safe, where the free ice is, how to get open, when to take risks
- `src/outdoors.js`: the open sky: sun, snow, woods, masts and breath
- `src/reader.js`: reading the shot, and my level; `src/vault.js`: which copies of your progress are kept, `src/shelf.js`: where
- `src/clubs.js`: the teams: names, colours, ready sets, the second jersey; `src/season.js`: fixtures, table, playoffs, results of skipped games; `src/leaders.js`: who scored, helped, sat and saved
- `src/tactics.js`: the playstyles (`TACTICS`) and the power plays (`POWER`); `src/halls.js`: halls and sponsors; `src/crests.js`: the logos; `src/fans.js`: what the crowd does and sings
- `src/career.js`: what the scouts think (`ratingOf`) and who makes an offer (`offersOf`); `src/scout.js`: your weak spots and how much more they shoot there (`aimAt`); `src/rivals.js`: who is a rival and how rough it gets
- `src/tasks.js`: the coach's challenges and the prizes (`PRIZES`); `src/masks.js`: the masks; `src/stars.js`: the three stars and the order of the highlights; `src/gamepages.js`: the pages of all these
- `src/opening.js`: the show before a game: who, what and where at each beat; `src/intro.js` draws it; `src/anthem.js`: its music
- `src/snipers.js`: the star of each team and his trick; `src/lesson.js`: the goalie coach; `src/juggle.js`: two pucks; `src/coachpages.js`: the pages of these two
- `src/room.js`: the locker room with the menu, `src/mates.js`: the teammates in it
- `src/lift.js`, `src/chalice.js`: the cup; `src/gaze.js`: eyes on the puck; `src/arcs.js`, `src/shotmap.js`: the shots in the air; `src/course.js`: four weeks; `src/news.js`: injuries and trades; `src/draft.js`, `src/hall.js`: draft day; `src/kids.js`, `src/glassfans.js`: the fans; `src/polish.js`, `src/machine.js`: the ice machine
- `src/rituals.js` and `src/bottle.js`: posts, crease and water bottle; `src/press.js`: the interview; `src/week.js`: plays of the week; `src/fame.js` and `src/ceremony.js`: the end of a career; `src/antics.js` and `src/mascot.js`: the mascots; `src/newsprint.js`: the front page
- `src/brushes.js`: the mask you paint yourself, `src/easel.js`: the big helmet you paint on; `src/money.js`: contract, pay and shop, `src/moneypage.js`: its page
- `src/pose.js`: how the body follows the skates and the stick
- `src/body.js`: your own chest, arms and thighs, worked out from the head and the hands
- `src/stats.js`: what is kept of each round, and the sums
- `ON_ANGLE` in `src/logic.js`: how close to the line counts as on it; `SEEN`: how the hidden puck gets harder
- `src/paint.js`: colours, areas, ready sets and brands of your gear; `src/makes.js`: the shapes and pictures of each brand
- `src/ice.js`, `src/horn.js`, `src/flourish.js`, `src/crowd.js`: the sounds, made in code
- `src/notes.js`: the feedback you write in the game
- `src/feel.js`: what each save feels like in the controllers
- `src/tape.js`: records the last seconds and sets the pace of the replay; `src/replay.js`: its screen and cameras (`VIEWS`); `src/head.js`: the goalie's head in it
- `src/keeps.js`: the saves you keep, and which ones of a round are the best (`worth`)
- `src/gear.js`: catcher, blocker and stick, and where they stop the puck
- `src/player.js`, `tools/bake-player.mjs`: the shooters' looks
- `src/world.js`: the ice and the nets; `src/arena.js`: boards, glass, stands, lights and roof of the four halls (`KINDS`)
- `src/board.js`: menu, results, scoreboard; `src/pages.js`: stats, formations, gear and keyboard; `src/leaguepages.js`: games, teams and seasons; `src/preview.js`: the picture of the gear
- `src/area.js`: size and edge of the play area
- `src/version.js`: which version is running, and getting a newer one
- `src/main.js`: controllers, sound, round flow

`npm test` checks the shot and save rules.

## Seeing errors from the headset

With the cable in, open chrome://inspect/#devices in Chrome on the computer and click "inspect".

## License

[MIT](LICENSE) © 2026 Ingmar Ross. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for three.js, the
shooters' head (CC0, Quaternius), the tools I Gooli! relies on and the trademarks mentioned here.
