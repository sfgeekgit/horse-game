// A bot that plays one horse's encounter the way a careful person would, through the real
// pointer, and saves screenshots. It jumps straight to the encounter.
//   flock /tmp/ohp-browser.lock node tools/bot.mjs <horse id> [outDir] [baseUrl]
import { chromium } from 'playwright';
const [id = 'fancy_ivy', out = 'qa-out', base = 'http://127.0.0.1:8765/'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 700 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
await page.goto(base + '?tester', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.removeItem('ohp.save'));
await page.click('#cardGo'); await page.waitForTimeout(300); await page.click('#cardGo'); await page.waitForTimeout(300);
await page.evaluate((h) => { OHP.dev.setDone(['mylli']); OHP.dev.meet(h); }, id);
await page.waitForTimeout(500);
let shots = 0;
const shot = (n) => page.screenshot({ path: `${out}/bot-${id}-${String(++shots).padStart(2, '0')}-${n}.png` });
await shot('intro');
await page.click('#cardGo'); await page.waitForTimeout(400);

const S = () => page.evaluate(() => {
  const c = OHP.dev.cur(); if (!c) return null; const s = c.enc.st, v = {};
  for (const k in c.ctx.v) { const x = c.ctx.v[k]; if (typeof x === 'number') v[k] = +x.toFixed(2); else if (typeof x === 'boolean' || typeof x === 'string') v[k] = x; }
  return { step: c.stepId(), T: +s.T.toFixed(2), trust: +s.trust.toFixed(2), speed: Math.round(s.speed), ld: !!s.letdown, lds: s.letdowns, sniffed: s.sniffed, item: s.item, itemSniffed: s.itemSniffed,
    contact: s.contact, zone: s.zone, hold: s.hold, halter: c.horse.inp.halter, x: Math.round(c.horse.place.x), rub: Math.round(s.rub.shoulder + s.rub.neck + s.rub.mane), wiggle: +s.wiggle.toFixed(2), v,
    card: document.getElementById('card').className, cap: document.getElementById('caption').textContent.slice(0, 60) };
});
const pt = (name, who) => page.evaluate(([n, w]) => { const c = OHP.dev.cur(); const h = w ? c.ctx.v[w] : c.horse; return h.point(n); }, [name, who || '']);
const prop = (name) => page.evaluate((n) => { const p = OHP.dev.stage.props[n]; return p ? [p.x, p.y] : null; }, name);
let pos = [40, 620];
async function client(p) { const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }); return [r[0] + p[0] / 1200 * r[2], r[1] + p[1] / 675 * r[3]]; }
async function put(p) { pos = p; const c = await client(p); await page.mouse.move(c[0], c[1]); }
async function click() { await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(250); }
const sleep = (ms) => page.waitForTimeout(ms);
// straight line at a speed (scene units a second), by the clock
async function go(p, speed, until) {
  const from = pos, dist = Math.hypot(p[0] - from[0], p[1] - from[1]), total = dist / speed * 1000, t0 = Date.now(); let n = 0;
  for (;;) {
    const k = Math.min(1, (Date.now() - t0) / (total || 1)); await put([from[0] + (p[0] - from[0]) * k, from[1] + (p[1] - from[1]) * k]);
    if (k >= 1) return true;
    if (until && ++n % 3 === 0 && await until(await S())) return false;
    await sleep(12);
  }
}
// go toward a point that may move, stopping whenever she shows a sign, until within r of it
async function creep(target, speed, r = 14, limit = 90000, calm = .24) {
  const t0 = Date.now(); let last = Date.now();
  while (Date.now() - t0 < limit) {
    const s = await S(), now = Date.now(), dt = Math.min(.3, (now - last) / 1000); last = now;
    if (!s || s.hold) { await sleep(150); continue; }
    if (s.T >= calm || s.ld) { await sleep(120); last = Date.now(); continue; }
    const tg = await target(), d = Math.hypot(tg[0] - pos[0], tg[1] - pos[1]);
    if (d <= r) return true;
    const stepLen = Math.min(d, speed * dt); await put([pos[0] + (tg[0] - pos[0]) / d * stepLen, pos[1] + (tg[1] - pos[1]) / d * stepLen]);
    await sleep(25);
  }
  return false;
}
async function rub(center, secs, r = 14, speed = 110) { const t0 = Date.now(); while (Date.now() - t0 < secs * 1000) { const a = (Date.now() - t0) / 1000 * speed / r; await put([center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r * .7]); await sleep(12); } }
async function waitFor(fn, ms = 15000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await S(); if (s && fn(s)) return s; await sleep(120); } return await S(); }
async function clicksThrough(n) { for (let i = 0; i < n; i++) { await sleep(1100); await click(); } }
const log = async (label) => { const s = await S(); if (s) s.at = Math.round((Date.now() - started0) / 1000); console.log(label.padEnd(16), JSON.stringify(s)); };
const started0 = Date.now();
const steps = async (...ids) => waitFor((s) => ids.includes(s.step), 20000);

const play = {
  async mylli() {
    await put([40, 620]); await sleep(400);
    await creep(() => pt('neckA'), 130, 120, 40000); await waitFor((s) => s.step === 'sniff', 12000); await log('approached');
    await go(await pt('sniff'), 110); await waitFor((s) => s.sniffed, 8000); await log('sniffed');
    await go(await pt('maneBase'), 110); for (let i = 0; i < 10 && (await S()).step === 'scratch'; i++) await rub(await pt('maneBase'), 1.4); await log('scratched'); await shot('sweet');
    await go(await pt('faceB'), 110); for (let i = 0; i < 10 && !(await page.evaluate(() => OHP.dev.cur().enc.st.open.ears)); i++) await rub(await pt('faceB'), 1.2, 14, 110);
    await go(await pt('ears'), 100); for (let i = 0; i < 10 && (await S()).step === 'ears'; i++) await rub(await pt('ears'), 1.2, 12, 100); await log('ears');
    await go(await prop('hat'), 300); await click(); await log('picked');
    await go(await pt('sniff'), 150); await waitFor((s) => s.itemSniffed, 9000); await log('hat sniffed');
    await go(await pt('hatSpot'), 110); await waitFor((s) => s.T < .5, 6000); await click(); await sleep(1200); await shot('hat-on'); await waitFor((s) => s.card.includes('show'), 12000);
  },
  async fancy_ivy() {
    await put([300, 560]); await waitFor((s) => s.step === 'manners', 12000); await log('manners'); await shot('mugging');
    for (let i = 0; i < 6 && (await S()).step === 'manners'; i++) { await waitFor((s) => s.v.nosy < .1 && s.v.chew <= 0, 9000); if (i === 0) await shot('polite'); await click(); await log('carrot ' + i); await sleep(2600); }
    await waitFor((s) => s.step === 'boots', 6000); await sleep(400); await shot('legs');
    for (let foot = 0; foot < 2; foot++) {
      const line = await page.evaluate((f) => OHP.dev.cur().ctx.v.legs.line(f), foot);
      await go([line[0][0] - 120, line[0][1] + 60], 400); await go(line[0], 160); await go(line[2], 150); await log('at fetlock');
      await waitFor((s) => s.v.phase === 'boot', 8000); await shot('foot-up-' + foot);
      await go(await prop('boot' + foot), 420); await click(); await log('boot picked');
      await go(await page.evaluate((f) => OHP.dev.cur().ctx.v.legs.hoof(f), foot), 300); await click(); await log('boot on');
      for (let lf = .9; lf >= -.05; lf -= .1) await go(await page.evaluate(([f, l]) => OHP.dev.cur().ctx.v.legs.hoof(f, Math.max(0, l)), [foot, lf]), 130);
      await sleep(600); await log('foot down');
    }
    await waitFor((s) => s.step === 'banana', 6000); await sleep(500); await shot('banana'); await clicksThrough(1); await shot('banana2'); await clicksThrough(2); await shot('spat');
    await sleep(1200); await click();
  },
  async bachelors() {
    const charlie = async () => { await log('charlie needs'); const p = await pt('neckA', 'charlie'); await go(p, 170); for (let i = 0; i < 12 && (await S()).v.needs; i++) await rub(await pt('neckA', 'charlie'), 1.2, 12, 110); await log('charlie done'); };
    const guard = async () => { if ((await S()).v.needs) await charlie(); };
    await put([60, 620]); await creep(() => pt('sniff'), 110, 20); await waitFor((s) => s.sniffed, 8000); await log('sniffed');
    await creep(() => pt('maneBase'), 110, 10); for (let i = 0; i < 10 && (await S()).step === 'meet'; i++) await rub(await pt('maneBase'), 1.2); await log('met'); await shot('buckeye-scratch');
    await sleep(600); await shot('charlie-frets'); await charlie(); await shot('charlie-scratched');
    await steps('pick'); await go(await prop('halter'), 380); await click(); await log('picked');
    await guard(); await creep(() => pt('sniff'), 120, 20); await waitFor((s) => s.itemSniffed || s.v.needs, 9000); await guard(); await waitFor((s) => s.itemSniffed, 9000); await log('halter sniffed');
    for (const [stp, where, n] of [['rope', 'neckTop', 1], ['nose', 'muzzle', 2], ['crown', 'hatSpot', 3]]) {
      for (let tries = 0; tries < 8 && (await S()).halter < n; tries++) { await guard(); await creep(() => pt(where), 100, 16, 20000, .45); await waitFor((s) => s.T < .45 || s.v.needs, 6000); await guard(); await click(); }
      await log(stp); await shot('halter-' + n);
    }
    await steps('lead'); await go([110, 560], 320); await sleep(1500); await shot('leading'); await waitFor((s) => s.card.includes('show'), 16000);
  },
  async iskra() {
    const nose0 = await pt('nose'); await put([nose0[0] - 140, nose0[1] + 10]); await waitFor((s) => s.step === 'lead', 12000); await log('came'); await shot('came');
    const t0 = Date.now(); let n = 0, seenWorry = false;
    while (Date.now() - t0 < 150000) {
      const s = await S(); if (!s || s.step !== 'lead') break;
      if (s.hold || s.T >= .26 || s.ld) { await sleep(150); if (++n % 12 === 0) await log('waiting'); if (s.T > .4 && !seenWorry) { seenWorry = true; await shot('gate-worry'); } continue; }
      const nose = await pt('nose'); const want = [Math.max(120, nose[0] - 150), nose[1] + 10];
      const d = want[0] - pos[0]; await put([pos[0] + Math.sign(d) * Math.min(Math.abs(d), 7), want[1]]); await sleep(60);
    }
    await log('end'); await shot('touched'); await waitFor((s) => s.card.includes('show'), 12000);
  },
  async hawkeye() {
    const n0 = await pt('nose'); await put([n0[0] - 230, n0[1] + 20]); await waitFor((s) => s.step === 'ask', 20000); await log('crowded'); await shot('crowding');
    for (let i = 0; i < 9 && (await S()).v.respect < 3; i++) {
      const t0 = Date.now(), c0 = pos.slice();
      while (Date.now() - t0 < 5000) { const s = await S(); if (s.v.stepping) break; const a = (Date.now() - t0) / 1000 * 30; await put([c0[0] + Math.sin(a) * 16, c0[1]]); await sleep(15); }
      await put(c0); await log('asked ' + i); if (i === 0) await shot('stepping-back'); await sleep(3400);
    }
    await log('respected'); await shot('standing-off');
    await steps('pick'); await go(await prop('halter'), 420); await click(); await go(await pt('sniff'), 220); await waitFor((s) => s.itemSniffed, 9000); await log('sniffed');
    for (const [where, n] of [['neckTop', 1], ['muzzle', 2], ['hatSpot', 3]]) { for (let t = 0; t < 8 && (await S()).halter < n; t++) { await go(await pt(where), 130); await waitFor((s) => s.T < .5, 6000); await click(); } await log('halter ' + n); }
    await shot('haltered');
    await go([110, 560], 320); await sleep(1200); await shot('leading'); await waitFor((s) => s.card.includes('show'), 16000);
  },
  async reya() {
    const retreat = async (name, next) => {
      await go([pos[0] - 60, 640], 90); await go([260, 630], 200);
      await waitFor((s) => s.step === next, 30000); await sleep(1200); await shot(name);          // if she left, she has to come back first
      for (let i = 0; i < 6 && (await S()).hold; i++) { await click(); await sleep(900); }
    };
    await put([40, 640]); await sleep(500); await shot('start');
    await creep(() => pt('shoulder'), 42, 60, 150000); await log('near'); await shot('near');
    for (let i = 0; i < 40 && (await S()).step === 'approach'; i++) { await creep(() => pt('shoulder'), 22, 8, 12000, .3); const s = await S(); if (s.contact) await rub(await pt('shoulder'), 1.0, 7, 40); else await sleep(300); if (i % 6 === 0) await log('touching'); }
    await log('touched'); await shot('touched'); await retreat('walked-away', 'pick');
    await steps('pick'); await go(await prop('halter'), 300); await click(); await log('picked');
    await creep(() => pt('sniff'), 40, 30, 150000); await waitFor((s) => s.itemSniffed, 20000); await log('halter sniffed'); await shot('halter-sniff');
    await creep(() => pt('shoulder'), 36, 12, 120000);
    for (let i = 0; i < 40 && (await S()).step === 'rubwith'; i++) { await creep(() => pt('shoulder'), 20, 8, 8000, .3); const s = await S(); if (s.contact) await rub(await pt('shoulder'), 1.0, 7, 40); else await sleep(300); }
    await log('rubbed with');
    for (let t = 0; t < 12 && (await S()).halter < 1; t++) { await creep(() => pt('neckTop'), 30, 14, 60000, .3); await waitFor((s) => s.T < .4, 8000); await click(); }
    await log('rope'); await shot('rope'); await retreat('rope-off', 'rope2');
    for (const [where, n] of [['neckTop', 1], ['muzzle', 2], ['hatSpot', 3]]) { for (let t = 0; t < 14 && (await S()).halter < n; t++) { if (n === 1) { await go([pos[0], 640], 150); await go([(await pt('chest'))[0], 640], 150); await creep(() => pt('shoulder'), 60, 30, 40000, .3); } await creep(() => pt(where), 30, 14, 60000, .3); await waitFor((s) => s.T < .4, 8000); await click(); } await log('halter ' + n); await shot('halter-' + n); }
    await sleep(1800); await shot('choice'); const btns = await page.$$('.choices button'); if (btns[1]) await btns[1].click(); await clicksThrough(3); await shot('banana-face'); await sleep(800);
    await waitFor((s) => s.card.includes('show'), 12000);
  }
};
const started = Date.now();
try { await play[id](); } catch (e) { console.log('BOT ERROR', String(e).slice(0, 300)); }
await sleep(800); await shot('end');
const fin = await S();
console.log(JSON.stringify({ id, secs: Math.round((Date.now() - started) / 1000), finished: !!(fin && fin.card.includes('done')), step: fin && fin.step, errors }));
await browser.close();
