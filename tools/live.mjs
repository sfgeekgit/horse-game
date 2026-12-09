// Smoke test of the live site under its real security policy: load it, get to the map, open
// Mylli, move the hand, then jump to each other encounter and to the ending to see that every
// script, picture and sound loads there too.
//   flock /tmp/ohp-browser.lock node tools/live.mjs [out.png]
import { chromium } from 'playwright';
const out = process.argv[2] || 'qa-out/live.png';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = [], failed = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('response', (r) => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto('https://orindahorseplay.org/?tester', { waitUntil: 'networkidle' });
await page.evaluate(() => OHP.dev.fresh()); await page.reload({ waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300); await page.click('#cardGo'); await page.waitForTimeout(400);
const mapOk = !!(await page.$('.map.show'));
await page.click('[data-horse="mylli"]'); await page.waitForTimeout(400); await page.click('#cardGo'); await page.waitForTimeout(500);
for (let x = 200; x <= 520; x += 6) { await page.mouse.move(x, 520); await page.waitForTimeout(16); }
await page.waitForTimeout(1200);
const info = await page.evaluate(() => { const c = OHP.dev.cur(); return { step: c.stepId(), T: +c.enc.st.T.toFixed(2), frames: OHP.dev.frames, fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family), hand: getComputedStyle(document.querySelector('.hand')).visibility }; });
await page.screenshot({ path: out });
const seen = [];
for (const id of ['fancy_ivy', 'bachelors', 'iskra', 'hawkeye', 'reya']) {
  await page.evaluate((h) => OHP.dev.meet(h), id); await page.waitForTimeout(350); await page.click('#cardGo'); await page.mouse.move(300, 560); await page.waitForTimeout(900);
  seen.push(id + ':' + await page.evaluate(() => OHP.dev.cur().stepId()));
}
await page.evaluate(() => OHP.dev.ending()); await page.waitForTimeout(600);
await page.evaluate(() => OHP.dev.fresh());
console.log(JSON.stringify({ mapOk, info, seen, errors, failed: failed.filter((f) => !f.includes('/api/log')) }, null, 1));
await browser.close();
