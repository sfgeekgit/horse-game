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
