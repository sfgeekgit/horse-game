# Orinda Horseplay

A small browser game about the Orinda Horse Association herd. Live at https://orindahorseplay.org

- `site/` is the whole website: plain HTML, CSS and JavaScript, no build step.
- `tools/deploy.sh` copies `site/` to `/var/www/orindahorseplay.org`.
- `tools/stats.js` (also `~/horse-stats`) reads the play log: who opened the game and how far they got.
- `tools/shot.mjs` takes a screenshot of a page in headless Chromium. Run it through
  `flock /tmp/ohp-browser.lock` so only one browser runs at a time on this small server.
- `docs/research/` holds the research the game is built on.
- `handoff/` (not in git) is the original brief and the source photos.
- `WORKLOG.md` is the running log of what was done and when.

The play log is Caddy's access log for this site (`/var/log/caddy/orindahorseplay.log`). The game sends
small requests to `/api/log`; nothing else runs on the server. Open the site once with `?tester` to mark
your own browser as a test browser, and with `?tester=off` to undo that.
