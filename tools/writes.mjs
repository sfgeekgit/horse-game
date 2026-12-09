// What is being rewritten on the page while nothing is happening? Counts attribute writes per
// element over two seconds of an idle encounter.
//   flock /tmp/ohp-browser.lock node tools/writes.mjs <horse id>
import { chromium } from 'playwright';
const id = process.argv[2] || 'iskra';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300);
if (await page.$('#cardGo')) await page.click('#cardGo');
await page.evaluate((h) => OHP.dev.meet(h), id); await page.waitForTimeout(300); await page.click('#cardGo');
await page.mouse.move(260, 560); await page.waitForTimeout(4000);
const res = await page.evaluate(() => new Promise((ok) => {
  const counts = {}, orig = Element.prototype.setAttribute; let frames = 0;
  Element.prototype.setAttribute = function (n, v) { const k = (this.id || this.tagName + '.' + (this.getAttribute('class') || '')) + ' @' + n; counts[k] = (counts[k] || 0) + 1; return orig.call(this, n, v); };
  const f0 = OHP.dev.frames;
  setTimeout(() => { Element.prototype.setAttribute = orig; frames = OHP.dev.frames - f0; ok({ frames, top: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 14), total: Object.values(counts).reduce((a, b) => a + b, 0), st: (() => { const c = OHP.dev.cur(); return { step: c.stepId(), x: c.horse.place.x, walking: c.horse.walking, T: c.enc.st.T }; })() }); }, 2000);
}));
console.log(JSON.stringify(res, null, 1));
await browser.close();
