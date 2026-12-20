# Orinda Horseplay

A small browser game about the Orinda Horse Association herd. Live at https://orindahorseplay.org

The player gets seven horses ready for the Jingle Bell ride. The pointer is the player's hand; a
horse reads how close it is and how fast it moves. Six encounters (Mylli; Fancy Ivy; Buckeye with
Smoken Charlie; Iskra; Hawkeye; Reya), a map of the place, a herd gallery of all 31 horses, and
the ride at the end. Plain HTML, CSS and JavaScript: no build step, no server code.

## Where things are

- `site/` is the whole website.
  - `js/horse.js`: the drawing. One rig poses every horse; a "look" file gives colours, markings and build.
  - `js/encounter.js`: the mechanic. Tension from hand distance and speed, the let-down, trust.
  - `js/horses/<id>.js`: one encounter each: its numbers, its steps and every word it says.
    `js/horses/<id>.look.js`: how that horse is drawn (the art brief in `docs/` explains the format).
  - `js/stage.js` (scenes, props, the hand), `js/kit.js` (haltering steps), `js/legs.js` (hoof boots),
    `js/map.js` (the map and its one-liners), `js/herd.js` (the gallery), `js/main.js` (the run of play),
    `js/audio.js`, `js/log.js`.
- `docs/` (not in git): research notes, the art brief and the two review passes.
- `handoff/` (not in git): the original brief and source photos. It holds owners' names.
- `assets-src/sounds/raw/` (not in git): the downloaded recordings. `tools/sounds.sh` cuts the clips.
- `WORKLOG.md`: what was done and when.

## Tools

| Command | What it does |
|---|---|
| `tools/deploy.sh` | Runs the checker, then copies `site/` to `/var/www/orindahorseplay.org` |
| `node tools/check.js` | Every horse complete, every sound and photo present, no owner's name on the site |
| `node tools/words.js [horse]` | Prints every line a player can read, for proofreading |
| `~/horse-stats` (`tools/stats.js`) | Who has played and how far they got. `--all` includes test browsers, `--events` lists everything |
| `node tools/bot.mjs <horse>` | A bot plays one encounter through the real pointer and saves screenshots to `qa-out/` |
| `node tools/flow.mjs` | Tests the map, the clue trail, the ride, the gallery and saved progress |
| `node tools/live.mjs` | Smoke-tests the live site under its real security policy |
| `node tools/tour.mjs <screen> <out.png>` | Photographs one screen |
| `node tools/bench.mjs` | Frames per second in each encounter |
| `tools/pose.html?look=<id>`, `tools/looks.html` | Pose sheets for checking a horse's drawing |

The browser tools need a local copy of the site: `python3 -m http.server 8765 --bind 127.0.0.1 -d site`.
Run each through `flock /tmp/ohp-browser.lock` so only one browser runs at a time on this small server.

## The play log

The game sends small requests to `/api/log`; Caddy answers 204 and writes them to its access log for
this site (`/var/log/caddy/orindahorseplay.log`). Nothing else runs on the server. Each browser gets
a random id (no names, no accounts). Open the site once with `?tester` to mark your own browser as a
test browser, and with `?tester=off` to undo that.

## Rules the content keeps to

- No owner is named anywhere, and the person the game was made for is not named.
- Nothing is invented about a real horse, person or place: every fact traces to the brief or the
  research. Barley, who has left the herd, is not in it.
- Treats appear only with Fancy Ivy and Reya, because feeding other people's horses is not done.
- American spelling. Short, plain captions. Every encounter says outright what makes its horse different.

## Licence

The code is under the MIT licence (see `LICENSE`). That licence does not cover the sounds or the photos:

- **Sounds.** Two recordings are used under Creative Commons Attribution 4.0 and stay under that
  licence, edited for the game: "Horse Nicker 2" by GoodListener (https://freesound.org/s/322449)
  and "horse snort 7.wav" by ERH (https://freesound.org/s/32044). The other recordings are public
  domain: CC0 uploads by Freesound contributors, and one from the US National Park Service.
- **Photos.** The photos of the horses are used with permission and are not licensed for reuse.
