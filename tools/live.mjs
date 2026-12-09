// Smoke test of the live site under its real security policy: load, start, see the horse, move the hand.
//   flock /tmp/ohp-browser.lock node tools/live.mjs [out.png]
import { chromium } from 'playwright';
const out = process.argv[2] || 'qa-out/live.png';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = [], failed = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('requestfailed', (r) => failed.push(r.url()));
page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto('https://orindahorseplay.org/?tester', { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(400); await page.click('#cardGo'); await page.waitForTimeout(600);
for (let x = 200; x <= 560; x += 6) { await page.mouse.move(x, 520); await page.waitForTimeout(16); }
await page.waitForTimeout(1500);
const info = await page.evaluate(() => { const c = OHP.dev.cur(); return { step: c.stepId(), T: +c.enc.st.T.toFixed(2), frames: OHP.dev.frames, font: getComputedStyle(document.querySelector('.brand-t')).fontFamily, fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family), hand: getComputedStyle(document.querySelector('.hand')).visibility, caption: document.getElementById('caption').textContent }; });
await page.screenshot({ path: out });
console.log(JSON.stringify({ info, errors, failed }, null, 1));
await browser.close();
