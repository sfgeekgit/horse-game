// A phone on its side: screenshot of an encounter at iPhone landscape size.
//   flock /tmp/ohp-browser.lock node tools/side.mjs [out.png]
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 844, height: 340 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.tap('#cardGo'); await page.waitForTimeout(300); if (await page.$('#cardGo')) await page.tap('#cardGo');
await page.evaluate(() => OHP.dev.meet('mylli')); await page.waitForTimeout(300); await page.tap('#cardGo'); await page.waitForTimeout(700);
const b = await page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { stage: [Math.round(r.width), Math.round(r.height), Math.round(r.bottom)], view: [innerWidth, innerHeight], scroll: document.documentElement.scrollHeight, cap: getComputedStyle(document.getElementById('caption')).fontSize }; });
await page.screenshot({ path: process.argv[2] || 'qa-out/side.png' });
console.log(JSON.stringify({ b, errors })); await browser.close();
