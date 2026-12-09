// Is sound on for a first-time visitor? Opens the live site as a brand new browser, clicks
// through to Mylli and reports: the mute button's label, whether the audio engine is running,
// its master volume, and which clips were actually started.
//   flock /tmp/ohp-browser.lock node tools/soundcheck.mjs [url]
import { chromium } from 'playwright';
const url = process.argv[2] || 'https://orindahorseplay.org/?tester';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
await page.addInitScript(() => {
  const W = window; W.__snd = { ctxs: [], started: 0, gains: [] };
  const AC = W.AudioContext;
  W.AudioContext = function () {
    const c = new AC(); W.__snd.ctxs.push(c);
    const mk = c.createBufferSource.bind(c);
    c.createBufferSource = function () { const s = mk(); const st = s.start.bind(s); s.start = function (t) { W.__snd.started++; return st(t); }; return s; };
    const mg = c.createGain.bind(c);
    c.createGain = function () { const g = mg(); W.__snd.gains.push(g); return g; };
    return c;
  };
});
await page.goto(url, { waitUntil: 'networkidle' });
const before = await page.evaluate(() => ({ label: document.getElementById('mute').textContent, muted: OHP.audio.muted, stored: localStorage.getItem('ohp.mute'), engines: __snd.ctxs.length }));
await page.click('#cardGo'); await page.waitForTimeout(300); await page.click('#cardGo'); await page.waitForTimeout(400);
await page.click('[data-horse="mylli"]'); await page.waitForTimeout(400); await page.click('#cardGo'); await page.waitForTimeout(500);
for (let x = 200; x <= 520; x += 6) { await page.mouse.move(x, 520); await page.waitForTimeout(16); }
await page.waitForTimeout(2500);
const after = await page.evaluate(() => ({ label: document.getElementById('mute').textContent, muted: OHP.audio.muted, engines: __snd.ctxs.length, state: __snd.ctxs[0] && __snd.ctxs[0].state, master: __snd.gains[0] && __snd.gains[0].gain.value, clipsStarted: __snd.started }));
await page.evaluate(() => OHP.dev.fresh());
console.log(JSON.stringify({ before, after }, null, 1));
await browser.close();
