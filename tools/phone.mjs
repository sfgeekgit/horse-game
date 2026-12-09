import { chromium, devices } from 'playwright';
const [out = '../qa-out/phone.png', land = ''] = process.argv.slice(2);
const browser = await chromium.launch();
const d = devices['Pixel 7'];
const ctx = await browser.newContext(land ? { ...d, viewport: { width: d.viewport.height, height: d.viewport.width }, screen: { width: d.viewport.height, height: d.viewport.width } } : d);
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.tap('#cardGo'); await page.waitForTimeout(400); await page.tap('#cardGo'); await page.waitForTimeout(600);
const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
// a finger put down far from him, then dragged in
await page.touchscreen.tap(r[0] + r[2] * .1, r[1] + r[3] * .8);
await page.waitForTimeout(800);
await page.screenshot({ path: out });
console.log(JSON.stringify({ errors, scene: r.map(Math.round), step: await page.evaluate(() => OHP.dev.cur().stepId()) }));
await browser.close();
