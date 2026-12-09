// Open a page in headless Chromium and save a screenshot.
//   node tools/shot.mjs <url> <out.png> [width] [height]
// Always run through the shared lock so only one browser runs on this small box:
//   flock /tmp/ohp-browser.lock node tools/shot.mjs ...
import { chromium } from 'playwright';
const [url, out, w = '1366', h = '768'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(800);
await page.screenshot({ path: out, fullPage: false });
console.log(JSON.stringify({ title: await page.title(), errors }));
await browser.close();
