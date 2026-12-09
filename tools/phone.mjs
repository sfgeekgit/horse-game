// How the game looks on a phone: the map, a card, and an encounter being played by touch.
//   flock /tmp/ohp-browser.lock node tools/phone.mjs [outPrefix] [land]
import { chromium, devices } from 'playwright';
const [prefix = 'qa-out/phone', land = ''] = process.argv.slice(2);
const browser = await chromium.launch();
const d = devices['Pixel 7'];
const ctx = await browser.newContext(land ? { ...d, viewport: { width: d.viewport.height, height: d.viewport.width }, screen: { width: d.viewport.height, height: d.viewport.width } } : d);
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.evaluate(() => OHP.dev.fresh()); await page.reload({ waitUntil: 'networkidle' });
await page.screenshot({ path: `${prefix}-1-title.png` });
await page.tap('#cardGo'); await page.waitForTimeout(300); await page.tap('#cardGo'); await page.waitForTimeout(400);
await page.screenshot({ path: `${prefix}-2-map.png` });
await page.tap('[data-horse="mylli"]'); await page.waitForTimeout(400);
await page.screenshot({ path: `${prefix}-3-card.png` });
await page.tap('#cardGo'); await page.waitForTimeout(500);
const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
// a finger put down far from him and dragged in
const cdp = await ctx.newCDPSession(page);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await touch('touchStart', r[0] + r[2] * .08, r[1] + r[3] * .85);
for (let k = .08; k < .42; k += .01) { await touch('touchMove', r[0] + r[2] * k, r[1] + r[3] * (.85 - (k - .08) * .5)); await page.waitForTimeout(40); }
await page.waitForTimeout(600);
await page.screenshot({ path: `${prefix}-4-play.png` });
const st = await page.evaluate(() => { const c = OHP.dev.cur(); return { step: c.stepId(), T: +c.enc.st.T.toFixed(2), hand: getComputedStyle(document.querySelector('.hand')).visibility }; });
await touch('touchEnd', 0, 0);
console.log(JSON.stringify({ errors, scene: r.map(Math.round), st }));
await browser.close();
