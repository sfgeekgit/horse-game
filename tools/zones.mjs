// Picture of where a horse's touch zones are, drawn over the horse.
//   flock /tmp/ohp-browser.lock node tools/zones.mjs [horse] [out.png]
import { chromium } from 'playwright';
const id = process.argv[2] || 'mylli', out = process.argv[3] || 'qa-out/zones-' + id + '.png';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1496, height: 850 } });
await page.goto('http://127.0.0.1:8765/?tester', { waitUntil: 'networkidle' });
await page.click('#cardGo'); await page.waitForTimeout(300);
if (await page.$('#cardGo')) await page.click('#cardGo');
await page.evaluate((h) => OHP.dev.meet(h), id); await page.waitForTimeout(300); await page.click('#cardGo'); await page.waitForTimeout(900);
const info = await page.evaluate(() => {
  const c = OHP.dev.cur(), svg = document.getElementById('scene'), NS = 'http://www.w3.org/2000/svg';
  const col = { ears: '#ff3b30', muzzle: '#ff9500', face: '#ffd60a', mane: '#34c759', neck: '#0a84ff', shoulder: '#bf5af2' };
  const zs = c.horse.zones();
  zs.forEach((z) => {
    const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.setAttribute('fill', 'none'); e.setAttribute('stroke', col[z.kind]); e.setAttribute('stroke-width', 3); svg.appendChild(e); };
    mk('circle', { cx: z.a[0], cy: z.a[1], r: z.r });
    if (z.b) { mk('circle', { cx: z.b[0], cy: z.b[1], r: z.r }); mk('line', { x1: z.a[0], y1: z.a[1], x2: z.b[0], y2: z.b[1] }); }
  });
  const pts = {}; ['forehead', 'eye', 'poll', 'ears', 'hatSpot', 'faceA', 'faceB', 'muzzle', 'sniff', 'maneBase', 'chin'].forEach((n) => { if (c.horse.A[n]) { const p = c.horse.point(n); pts[n] = p.map(Math.round);
    const e = document.createElementNS(NS, 'text'); e.setAttribute('x', p[0]); e.setAttribute('y', p[1]); e.setAttribute('font-size', 13); e.setAttribute('fill', '#000'); e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', .6); e.textContent = '+' + n; svg.appendChild(e); } });
  return { zones: zs.map((z) => [z.name, z.a.map(Math.round), z.b ? z.b.map(Math.round) : null, Math.round(z.r)]), pts };
});
console.log(JSON.stringify(info));
await page.screenshot({ path: out });
await browser.close();
