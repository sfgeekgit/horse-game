// How does a person's rubbing fare? Jumps to Mylli's "face, then ears" step and rubs the way
// people do (quick little strokes, slow strokes, small circles) on several spots, then reports
// how much of it counted, how often he refused, and how tense it made him.
//   flock /tmp/ohp-browser.lock node tools/rub.mjs [url]
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://127.0.0.1:8765/?tester';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1496, height: 850 } });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300);
if (await page.$('#cardGo')) await page.click('#cardGo');
const r = await page.evaluate(() => { const b = document.getElementById('scene').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
const px = r[2] / 1200;                                   // screen pixels per scene unit
const to = (x, y) => page.mouse.move(r[0] + x * px, r[1] + y * px);
console.log('stage is', Math.round(r[2]), 'px wide;', px.toFixed(2), 'px per scene unit');

let setup = async function () {
  await page.evaluate(() => OHP.dev.meet('mylli')); await page.waitForTimeout(300); await page.click('#cardGo');
  await to(150, 600); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const c = OHP.dev.cur(), s = c.enc.st; window.__ref = { ears: 0, face: 0, muzzle: 0, slap: 0, spook: 0 };
    const on = OHP.horses.mylli.on;
    if (!on.__wrapped) { const r0 = on.refuse, s0 = on.slap, k0 = on.spook; on.__wrapped = 1;
      on.refuse = function (c, k) { window.__ref[k] = (window.__ref[k] || 0) + 1; r0(c, k); };
      on.slap = function (c) { window.__ref.slap++; s0(c); }; on.spook = function (c) { window.__ref.spook++; k0(c); }; }
    s.trust = .68; s.letdowns = 1; s.sniffed = true; s.joy = 1; s.concerned = false; s.T = .1; c.ctx.go('ears');
  });
  await page.waitForTimeout(300);
};
const point = (name) => page.evaluate((n) => OHP.dev.cur().horse.point(n), name);
// walk the hand slowly to a spot, the way a careful player would
async function walkTo(x1, y1) {
  const h = await page.evaluate(() => [OHP.dev.stage.hand.x, OHP.dev.stage.hand.y]);
  const d = Math.hypot(x1 - h[0], y1 - h[1]), n = Math.max(2, Math.round(d / 4));
  for (let i = 1; i <= n; i++) { await to(h[0] + (x1 - h[0]) * i / n, h[1] + (y1 - h[1]) * i / n); await page.waitForTimeout(25); }
}
// rub for secs: strokes of the given length (screen px, end to end) and rate (strokes there-and-back per second)
async function rub(name, off, lenPx, hz, secs, circle) {
  await setup();
  const p0 = await point(name);
  await walkTo(p0[0] + off[0], p0[1] + off[1]); await page.waitForTimeout(600);
  const t0 = Date.now(); let contact = 0, n = 0, maxT = 0, zones = {};
  const before = await page.evaluate(() => { const s = OHP.dev.cur().enc.st; return { face: s.rub.face, ears: s.rub.ears }; });
  while (Date.now() - t0 < secs * 1000) {
    const t = (Date.now() - t0) / 1000, ph = 2 * Math.PI * hz * t, a = lenPx / 2 / px;
    const p = await point(name);                              // follow his head, as a hand would
    const x = p[0] + off[0] + a * Math.cos(ph), y = p[1] + off[1] + (circle ? a * Math.sin(ph) : a * .35 * Math.sin(ph));
    await to(x, y);
    const s = await page.evaluate(() => { const s = OHP.dev.cur().enc.st; return [s.contact, s.T, s.zone, s.speed]; });
    n++; if (s[0]) contact++; if (s[1] > maxT) maxT = s[1]; zones[s[2]] = (zones[s[2]] || 0) + 1;
    await page.waitForTimeout(8);
  }
  const after = await page.evaluate(() => { const c = OHP.dev.cur(), s = c.enc.st; return { face: s.rub.face, ears: s.rub.ears, step: c.stepId(), earsOpen: s.open.ears, ref: window.__ref, cap: document.getElementById('caption').textContent.slice(0, 60) }; });
  const speed = Math.round(2 * lenPx * hz * (circle ? Math.PI / 2 : 1));
  console.log(`${name}${off[0] || off[1] ? '+' + off : ''}  ${lenPx}px x ${hz}/s ${circle ? 'circles' : 'strokes'} (~${speed} px/s):  face +${Math.round(after.face - before.face)}  ears +${Math.round(after.ears - before.ears)}  touching ${Math.round(100 * contact / n)}%  maxT ${maxT.toFixed(2)}  refused ${JSON.stringify(after.ref)}  over ${JSON.stringify(zones)}  step ${after.step}`);
}

const which = process.argv[3] || 'face';
if (which === 'face') {
  for (const spot of [['faceB', [0, 0]], ['faceA', [0, 0]], ['forehead', [0, 0]], ['eye', [0, 0]], ['muzzle', [0, 0]]]) {
    await rub(spot[0], spot[1], 60, 1, 6);                    // slow and careful
    await rub(spot[0], spot[1], 60, 2.5, 6);                  // an ordinary rub
    await rub(spot[0], spot[1], 90, 3.5, 6);                  // a brisk rub
    await rub(spot[0], spot[1], 40, 1.5, 6, true);            // small circles
  }
}
if (which === 'quick') {
  for (const spot of ['faceB', 'forehead', 'faceA', 'muzzle']) { await rub(spot, [0, 0], 60, 2.5, 5); await rub(spot, [0, 0], 90, 3.5, 5); }
}
if (which === 'ears' || which === 'quick') {
  const open = () => page.evaluate(() => { OHP.dev.cur().enc.st.open.ears = true; });
  const setup0 = setup; setup = async () => { await setup0(); await open(); };
  for (const spot of ['ears', 'earB', 'earA']) { await rub(spot, [0, 0], 50, 1, 5); await rub(spot, [0, 0], 60, 2.5, 5); await rub(spot, [0, 0], 90, 3.5, 5); }
}
console.log(JSON.stringify({ errors }));
await browser.close();
