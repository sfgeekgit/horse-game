// Frames per second in each encounter, hand still and hand moving. Headless Chromium here has no
// graphics card, so these are pessimistic; use them to compare scenes with each other.
//   flock /tmp/ohp-browser.lock node tools/bench.mjs [ids,comma,separated]
import { chromium } from 'playwright';
const ids = (process.argv[2] || 'mylli,fancy_ivy,bachelors,iskra,hawkeye,reya').split(',');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300);
if (await page.$('#cardGo')) await page.click('#cardGo');
const raf = () => page.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok((n / 2).toFixed(0)); } requestAnimationFrame(f); }));
for (const id of ids) {
  await page.evaluate((h) => OHP.dev.meet(h), id); await page.waitForTimeout(300); await page.click('#cardGo');
  await page.mouse.move(260, 560); await page.waitForTimeout(3500);
  const still = await raf();
  let on = true; const mover = (async () => { let t = 0; while (on) { t += .25; await page.mouse.move(260 + Math.cos(t) * 40, 560 + Math.sin(t) * 30); await page.waitForTimeout(15); } })();
  const moving = await raf(); on = false; await mover;
  console.log(id.padEnd(10), 'hand still:', still, ' hand moving:', moving);
}
await browser.close();
