// A scratch probe: jump into the middle of an encounter and watch its state.
//   flock /tmp/ohp-browser.lock node tools/probe.mjs
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300);
if (await page.$('#cardGo')) await page.click('#cardGo');
await page.evaluate(() => OHP.dev.meet('reya')); await page.waitForTimeout(300); await page.click('#cardGo');
const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
const to = (x, y) => page.mouse.move(r[0] + x / 1200 * r[2], r[1] + y / 675 * r[3]);
const S = () => page.evaluate(() => { const c = OHP.dev.cur(), s = c.enc.st; return { step: c.stepId(), T: +s.T.toFixed(2), hold: s.hold, extra: +s.extraPush.toFixed(2), floor: +s.floor.toFixed(2), item: s.item, halter: c.horse.inp.halter, trust: +s.trust.toFixed(2), cap: document.getElementById('caption').textContent.slice(0, 50) }; });
await to(400, 600); await page.waitForTimeout(500);
await page.evaluate(() => { const c = OHP.dev.cur(); c.enc.st.trust = .7; c.enc.pickUp('halter', OHP.halterArt(c.horse.look.halter)); c.enc.st.itemSniffed = true; c.enc.st.itemTrust = 1; c.horse.inp.halter = 1; c.ctx.go('quit2'); });
await page.waitForTimeout(900); console.log('in quit2      ', JSON.stringify(await S()));
for (let x = 400; x >= 150; x -= 10) { await to(x, 600); await page.waitForTimeout(30); }
await page.waitForTimeout(1500); console.log('at the gate   ', JSON.stringify(await S()));
await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(800); console.log('after a click ', JSON.stringify(await S()));
const tgt = await page.evaluate(() => OHP.dev.cur().horse.point('neckTop'));
console.log('neckTop at', tgt.map(Math.round));
let x = 150, y = 600;
for (let i = 0; i < 400; i++) {
  const st = await S();
  if (i % 12 === 0) console.log('creep', Math.round(x), Math.round(y), JSON.stringify(st).slice(0, 150));
  if (st.T < .3) { const d = Math.hypot(tgt[0] - x, tgt[1] - y); if (d < 14) break; x += (tgt[0] - x) / d * 6; y += (tgt[1] - y) / d * 6; await to(x, y); }
  await page.waitForTimeout(60);
}
console.log('arrived       ', JSON.stringify(await S()));
await page.waitForTimeout(1500); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(500);
console.log('clicked       ', JSON.stringify(await S()));
console.log(JSON.stringify({ errors }));
await browser.close();
