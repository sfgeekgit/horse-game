// How long does a frame take, and which part of the drawing costs it?  (software rendering, so pessimistic)
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
const raf = () => page.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else ok((n / 2).toFixed(1)); } requestAnimationFrame(f); }));
console.log('title card, nothing moving:', await raf());
await page.click('#cardGo'); await page.waitForTimeout(300); await page.click('#cardGo'); await page.waitForTimeout(500);
await page.mouse.move(300, 560);
await page.waitForTimeout(4000);
console.log('encounter, hand still and far off:', await raf());
let on = true; (async () => { let t = 0; while (on) { t += .25; await page.mouse.move(300 + Math.cos(t) * 40, 560 + Math.sin(t) * 30); await page.waitForTimeout(15); } })();
console.log('encounter, hand circling far off:', await raf());
on = false; await page.waitForTimeout(100);
await browser.close();
