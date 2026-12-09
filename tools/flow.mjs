// Walk the parts of the game that are not encounters: title, the how-it-works card, the map, the
// small things on it, the Hawkeye clue trail, the ride at the end and the herd gallery.
//   flock /tmp/ohp-browser.lock node tools/flow.mjs [outDir] [baseUrl]
import { chromium } from 'playwright';
const [out = 'qa-out', base = 'http://127.0.0.1:8765/'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = [], notes = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
const cap = () => page.evaluate(() => document.getElementById('caption').textContent);
const shot = (n) => page.screenshot({ path: `${out}/flow-${n}.png` });
const expect = (ok, what) => { notes.push((ok ? 'ok   ' : 'FAIL ') + what); };
await page.goto(base + '?tester', { waitUntil: 'networkidle' });
await page.evaluate(() => OHP.dev.fresh()); await page.reload({ waitUntil: 'networkidle' });
await shot('1-title');
await page.click('#cardGo'); await page.waitForTimeout(300); await shot('2-how');
await page.click('#cardGo'); await page.waitForTimeout(400);
expect(await page.$('.map.show'), 'map shows after the two cards');
// every detail dot says something
const dots = await page.$$('.map .detail'); let said = 0;
for (const d of dots) { await d.click(); await page.waitForTimeout(60); if ((await cap()).length > 20) said++; }
expect(said === dots.length && dots.length >= 12, `${said} of ${dots.length} details have something to say`);
// other horses are locked until Mylli is done
await page.click('[data-horse="iskra"]'); await page.waitForTimeout(100);
expect(/Start with Mylli/.test(await cap()) && await page.$('.map.show'), 'other horses wait until Mylli is done');
await page.click('[data-horse="mylli"]'); await page.waitForTimeout(500);
expect(await page.$('.card.show.intro'), 'clicking Mylli opens his card'); await shot('3-mylli-card');
await page.click('#cardGo2'); await page.waitForTimeout(300);
expect(await page.$('.map.show'), '"Back to the map" works');
// four done: Hawkeye is missing, and the clues lead to the Plateau
await page.evaluate(() => { OHP.dev.setDone(['mylli', 'fancy_ivy', 'bachelors', 'iskra']); OHP.dev.map(); }); await page.waitForTimeout(200);
expect(await page.$('.map .missing'), 'Hawkeye is marked missing after the first four');
for (let i = 0; i < 3; i++) { const b = await page.$(`[data-clue="${i}"]`); expect(!!b, `clue ${i} can be clicked`); if (b) { await b.click(); await page.waitForTimeout(250); } if (i === 1) await shot('4-clues'); }
expect(await page.$('[data-horse="hawkeye"]'), 'the clue trail ends with Hawkeye on the Plateau'); await shot('5-found');
await page.evaluate(() => { OHP.dev.setDone(['hawkeye']); OHP.dev.map(); }); await page.waitForTimeout(200);
expect(await page.$('[data-horse="reya"]'), 'Reya appears once Hawkeye is done');
await page.evaluate(() => { OHP.dev.setDone(['reya']); OHP.dev.map(); }); await page.waitForTimeout(200);
expect(await page.$('#rideGo'), 'the ride can start when all are ready'); await shot('6-all-ready');
const prog = await page.evaluate(() => document.getElementById('progText').textContent); expect(/7 of 7/.test(prog), 'progress reads ' + prog);
// reload keeps progress
await page.reload({ waitUntil: 'networkidle' }); expect(/Carry on/.test(await page.evaluate(() => document.getElementById('cardGo').textContent)), 'a reload offers "Carry on"');
await page.click('#cardGo'); await page.waitForTimeout(300); await page.click('#rideGo'); await page.waitForTimeout(700); await shot('7-ride');
for (let i = 0; i < 4; i++) { await page.mouse.click(683, 400); await page.waitForTimeout(350); }
expect(await page.$('.card.show'), 'the ride ends on a card'); await shot('8-end-card');
await page.click('#cardGo'); await page.waitForTimeout(700);
expect((await page.$$('.herd-item')).length === 31, 'the gallery shows 31 horses'); await shot('9-herd');
const text = await page.evaluate(() => document.getElementById('herd').textContent);
expect(!text.replace('(or Raisin)', '').includes('('), 'gallery text has no bracketed owner names');
await page.click('#herdX'); await page.waitForTimeout(200); await page.click('#cardGo2'); await page.waitForTimeout(400);
expect(/0 of 7/.test(await page.evaluate(() => document.getElementById('progText').textContent)), '"Play it again" resets progress');
console.log(notes.join('\n')); console.log(JSON.stringify({ errors }));
await browser.close();
