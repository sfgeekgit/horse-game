// A bot that plays Mylli's encounter the way a careful person would, through the
// real pointer, and saves screenshots along the way.
//   flock /tmp/ohp-browser.lock node tools/play.mjs [baseUrl] [outDir] [width] [height]
import { chromium } from 'playwright';
const [base = 'http://127.0.0.1:8765/', out = 'qa-out', w = '1366', h = '700'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
await page.goto(base + '?tester', { waitUntil: 'networkidle' });
const shot = (n) => page.screenshot({ path: `${out}/play-${n}.png` });
const st = () => page.evaluate(() => { const c = OHP.dev.cur(); if (!c) return null; const s = c.enc.st; return { step: c.stepId(), T: +s.T.toFixed(2), trust: +s.trust.toFixed(2), dmin: Math.round(s.dmin), speed: Math.round(s.speed), letdowns: s.letdowns, ld: !!s.letdown, sniffed: s.sniffed, joy: +s.joy.toFixed(2), enjoy: +s.enjoy.toFixed(2), zone: s.zone, contact: s.contact, item: s.item, itemSniffed: s.itemSniffed, earsOpen: s.open.ears, rubFace: Math.round(s.rub.face), rubEars: Math.round(s.rub.ears) }; });
const pt = (name) => page.evaluate((n) => n === 'hatHome' ? [OHP.dev.stage.hatHome[0], OHP.dev.stage.hatHome[1] - 20] : OHP.dev.cur().horse.point(n), name);
let pos = [40, 620];
async function client(p) { const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }); return [r[0] + p[0] / 1200 * r[2], r[1] + p[1] / 675 * r[3]]; }
async function jump(p) { pos = p; const c = await client(p); await page.mouse.move(c[0], c[1]); }
// move in a straight line at a given speed (scene units per second), by the clock, so a slow
// machine does not turn a walk into a crawl; stop early if `until` says so
async function go(p, speed, until) {
  const from = pos, dist = Math.hypot(p[0] - from[0], p[1] - from[1]), total = dist / speed * 1000, t0 = Date.now(); let n = 0;
  for (;;) {
    const k = Math.min(1, (Date.now() - t0) / (total || 1)), q = [from[0] + (p[0] - from[0]) * k, from[1] + (p[1] - from[1]) * k], c = await client(q);
    await page.mouse.move(c[0], c[1]); pos = q;
    if (k >= 1) return true;
    if (until && ++n % 3 === 0 && await until(await st())) return false;
    await page.waitForTimeout(12);
  }
}
async function rub(center, secs, r = 16, speed = 120) {
  const t0 = Date.now();
  while (Date.now() - t0 < secs * 1000) { const a = (Date.now() - t0) / 1000 * speed / r, q = [center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r * .7], c = await client(q); await page.mouse.move(c[0], c[1]); pos = q; await page.waitForTimeout(12); }
}
async function waitFor(fn, ms = 12000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await st(); if (fn(s)) return s; await page.waitForTimeout(100); } return await st(); }
const log = async (label) => console.log(label.padEnd(18), JSON.stringify(await st()));

await shot('01-title');
await page.click('#cardGo'); await page.waitForTimeout(500); await shot('02-intro');
await page.click('#cardGo'); await page.waitForTimeout(300);
await jump([40, 620]); await page.waitForTimeout(400);
{ const f0 = await page.evaluate(() => OHP.dev.frames); await page.waitForTimeout(2000); const f1 = await page.evaluate(() => OHP.dev.frames); console.log('frames per second (headless, no GPU):', ((f1 - f0) / 2).toFixed(1)); } await shot('03-start'); await log('start');

// approach: go until the first sign, then hold still for the let-down, repeat
for (let tries = 0; tries < 6; tries++) {
  const target = await pt('neckA');
  const arrived = await go(target, 130, (s) => s.T >= .25 || s.step !== 'approach');
  await log(arrived ? 'arrived' : 'first sign');
  if ((await st()).step !== 'approach') break;
  if (!arrived) { await page.waitForTimeout(350); await shot('04-first-sign-' + tries); const s = await waitFor((x) => !x.ld && x.T < .2 && x.letdowns > tries, 9000); await log('after wait'); if (tries === 0) { /* mid let-down picture is taken below */ } }
  else await page.waitForTimeout(600);
}
await waitFor((s) => s.step === 'sniff', 6000); await log('step sniff');
await go(await pt('sniff'), 110); await page.waitForTimeout(700); await shot('05-sniffing'); await waitFor((s) => s.sniffed, 6000); await log('sniffed');
await page.waitForTimeout(500);
// scratch: first the shoulder (less liked), then the base of the mane
await go(await pt('shoulder'), 120); await rub(await pt('shoulder'), 2); await shot('06-rub-shoulder'); await log('rub shoulder');
await go(await pt('maneBase'), 120); await rub(await pt('maneBase'), 2.5); await shot('07-sweet-spot'); await log('rub mane');
for (let i = 0; i < 8 && (await st()).step === 'scratch'; i++) await rub(await pt('maneBase'), 1.5);
await log('after scratch');
// up to the face, then the ears
await go(await pt('faceB'), 110); for (let i = 0; i < 10 && !(await st()).earsOpen; i++) await rub(await pt('faceB'), 1.2, 14, 110);
await shot('08-face'); await log('face');
await go(await pt('ears'), 100); for (let i = 0; i < 10 && (await st()).step === 'ears'; i++) await rub(await pt('ears'), 1.2, 12, 100);
await shot('09-ears'); await log('ears');
// the hat
await go(await pt('hatHome'), 260); await page.waitForTimeout(300); await shot('10-hat-on-post');
await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(300); await log('picked');
await go(await pt('sniff'), 150); await page.waitForTimeout(500); await shot('11-hat-sniff'); await waitFor((s) => s.itemSniffed, 6000); await log('hat sniffed');
await page.waitForTimeout(400);
await go(await pt('hatSpot'), 110); await page.waitForTimeout(500); await shot('12-hat-over-ears'); await log('over ears');
await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(1500); await shot('13-hat-on'); await log('placed');
await page.waitForTimeout(4200); await shot('14-done-card');
console.log(JSON.stringify({ errors, card: await page.evaluate(() => document.getElementById('card').className) }));
await browser.close();
