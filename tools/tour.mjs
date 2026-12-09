// Open the game, jump straight to a screen, and take a picture of it.
//   flock /tmp/ohp-browser.lock node tools/tour.mjs <what> <out.png> [done,ids]
//   what: title | map | herd | ending | meet:<id> | play:<id>
import { chromium } from 'playwright';
const [what = 'map', out = 'qa-out/tour.png', doneIds = ''] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.evaluate((ids) => { localStorage.removeItem('ohp.save'); if (ids) OHP.dev.setDone(ids.split(',')); }, doneIds);
if (what !== 'title') {
  await page.click('#cardGo'); await page.waitForTimeout(300);
  if (await page.$('#cardGo')) { await page.click('#cardGo'); await page.waitForTimeout(300); }
  if (doneIds) await page.evaluate((ids) => { OHP.dev.setDone(ids.split(',')); OHP.dev.map(); }, doneIds);
}
if (what === 'herd') { await page.click('#herdBtn'); await page.waitForTimeout(800); }
if (what === 'ending') { await page.evaluate(() => OHP.dev.ending()); await page.waitForTimeout(600); }
if (what.startsWith('meet:') || what.startsWith('play:')) {
  await page.evaluate((id) => OHP.dev.meet(id), what.split(':')[1]); await page.waitForTimeout(500);
  if (what.startsWith('play:')) { await page.click('#cardGo'); await page.mouse.move(300, 560); await page.waitForTimeout(2500); }
}
await page.waitForTimeout(400);
await page.screenshot({ path: out });
console.log(JSON.stringify({ what, errors }));
await browser.close();
