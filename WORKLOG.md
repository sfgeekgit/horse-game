# Orinda Horseplay: work log

Times are Pacific. Newest at the bottom.

## 2026-12-08

- 21:06 Go from the user for steps 1–3 (research, report, hosting and logging). Step 4 (first horse) starts
  at about 01:07 on Dec 9 if the user has not replied (one-shot check-in scheduled in the session).
- 21:07 Handoff bundle unpacked to `handoff/` (not in git: it holds owners' names and the raw transcript).
- 21:08 Three Opus research agents started: horsemanship, the OHA website, licensed sounds.
  They write to `docs/research/`.
- 21:09 Placeholder site deployed to `/var/www/orindahorseplay.org` with `tools/deploy.sh`.
- 21:12 Caddy block added (backup: `/etc/caddy/Caddyfile.bak_orindahorseplay_20261208_2109*`).
  First reload failed: `sudo caddy validate` had created the new log file owned by root, so the running
  Caddy could not open it. Fixed with `chown caddy:caddy`, then `sudo caddy reload` directly.
  LESSON: never run `caddy validate` as root on a config that names a new log file; create and chown
  the log file first.
- 21:13 Live checks pass: HTTPS on apex, www redirects, /api/log answers 204, other sites on the box
  still answer 200. Play log read back with `~/horse-stats` (`--all --events` for everything).
  The owner's test link is `https://orindahorseplay.org/?tester` (hides that browser from the stats).
- 21:16 Horsemanship research done: `docs/research/horsemanship.md`.
- 21:18 OHA website read: `docs/research/oha-site.md`, raw copies in `docs/research/oha-site-raw/`.
- 22:00 Sound sourcing done: 69 recordings in `assets-src/sounds/raw/` (not in git), notes and
  credits in `docs/research/sounds.md`. Nobody has listened to them.
- Steps 1–3 complete. Reported to the user. Step 4 waits for a reply or the 01:07 check-in.
- 22:02 User said "Do it now": step 4 started. The 01:07 check-in was cancelled.
- 22:35 First playable piece live: Mylli's encounter (approach, sniff, scratch, face and ears, elf hat).
  - `site/js/horse.js`: one rig for every horse, posed live; a "look" gives colours, mane, marks, tack.
  - `site/js/encounter.js`: the mechanic. Tension from hand distance and hand speed; let-down; trust.
  - `site/js/horses/mylli.js`: his look, his numbers, his steps and every word he gets.
  - `site/js/stage.js`, `audio.js`, `main.js`: scene and hand, sound, the run of play.
  - `tools/play.mjs` plays the encounter through the real pointer and saves screenshots to `qa-out/`;
    `tools/live.mjs` smoke-tests the live site under its real CSP; `tools/bench.mjs` measures frame rate;
    `tools/pose.html` is a pose sheet for checking a horse's drawing; `tools/sounds.sh` cuts the clips.
  - Rendering: blur filters replaced by gradients, attributes only written when changed, hand on its own
    layer. Headless software rendering went from about 12 to about 40 frames a second.
  - NOT DONE: nobody has heard the sounds; no person has played it; feel numbers are first guesses.
- 22:50 User played Mylli ("That's awesome. Proceed."). Building the rest.
- 23:00 Rig extended (`site/js/horse.js`): face, neck and body markings, dapples, neck arch and thickness,
  halter in stages, a lead rope that can run to the hand, a movable and walking horse. Reya's look
  written from the approved reference. `docs/ART_BRIEF.md` describes the look format.
- 23:10 Three Opus agents drew Fancy Ivy and Smoken Charlie, Buckeye and Hawkeye, and Iskra, from their
  photos (`site/js/horses/*.look.js`). All five came back in about five minutes.

- 23:20 Written: `stage.js` (backdrops per place, props, hand items), `map.js` (the map, its details,
  the Hawkeye clue trail, the riders at the end), `main.js` (runner, cards, gallery, ending, saved
  progress), `kit.js` (haltering steps), `legs.js` (the hoof-boot view), `herd.js` (31 horses, no
  owners), and encounters for Fancy Ivy, the bachelors, Iskra, Hawkeye and Reya.
- 23:25 `tools/check.js`: content checker (also run by `tools/deploy.sh`). Checks for 43 owner and
  other names that must not appear on the site. `tools/bot.mjs <id>` plays one encounter;
  `tools/tour.mjs` photographs a screen.
- 23:32 All six encounters play through with the bots (`tools/bot.mjs mylli|fancy_ivy|bachelors|iskra|hawkeye|reya`),
  the flow test passes (`tools/flow.mjs`: map, details, clue trail, ride, gallery, saved progress), and
  the live site loads every encounter with no errors (`tools/live.mjs`). Deployed.
  Engine changes found by the bots: creeping under the "still" speed no longer counts as standing
  still (it defeated Reya entirely); a hand hurrying away is tolerated; repeat sniffs do not add trust.
- 23:35 Two Opus reviewers started: accuracy (report only, `docs/review-accuracy.md`) and tone (edits the
  text in place, `docs/review-tone.md`).

## 2026-12-09

- 00:05 Both reviews back. Accuracy (`docs/review-accuracy.md`): 7 must-fix items and 20 doubtful ones, all
  dealt with: Hawkeye now gets the whole haltering order (rope over the neck first); Reya's lead rope
  no longer stays on her when the player walks away; invented details removed (a route for the ride,
  how Hawkeye "learned" to crowd, Iskra and turkeys, the website "not being told"); several claims
  softened back to what the sources say. Tone (`docs/review-tone.md`): American spelling throughout,
  repeated jokes removed, each horse's difference said at least twice.
- 00:20 Found by the bots after that: creeping in below the "still" speed used to count as standing still;
  walking the hand away from Reya across her face lost her (walking away now means getting well clear
  of her in any direction, and she is gentler about it); Iskra crept forever at a crawl, which redrew
  her every frame (6 frames a second in the test browser, now 17).
- 00:30 Added: a "Stuck? Let a friend finish this one." button, shown only long after the hint, so nobody
  is shut out of the ending. A walking horse now bobs as a whole (cheaper to draw).
- 00:45 Full regression passes: six encounter bots, the flow test (18 of 18), the checker. Deployed.
  STILL TRUE: nobody has heard the sounds, and no person has played the five newer encounters.
