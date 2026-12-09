#!/usr/bin/env node
// Who has played Orinda Horseplay, and how far they got.
//   ~/horse-stats            summary, one block per browser, testers hidden
//   ~/horse-stats --all      include test browsers and this server's own checks
//   ~/horse-stats --events   also list every event
// Reads Caddy's access log for the site (needs sudo to read it).
'use strict';
const { execFileSync } = require('child_process');

const LOG_GLOB = '/var/log/caddy/orindahorseplay*.log*';
const args = new Set(process.argv.slice(2));
const SHOW_ALL = args.has('--all');
const SHOW_EVENTS = args.has('--events');
const OWN_IPS = new Set(['143.110.158.60', '127.0.0.1', '::1']);

// The six encounters, by the number the game logs when one is finished ("horse1" ... "horse6").
// After Mylli the next three can be done in any order, so what matters is which, not how far.
const HORSES = { horse1: 'Mylli', horse2: 'Fancy Ivy', horse3: 'Buckeye and Smoken Charlie', horse4: 'Iskra', horse5: 'Hawkeye', horse6: 'Reya' };

function readLog() {
  const sh = `for f in ${LOG_GLOB}; do [ -e "$f" ] || continue; case "$f" in *.gz) zcat "$f";; *) cat "$f";; esac; done`;
  return execFileSync('sudo', ['sh', '-c', sh], { encoding: 'utf8', maxBuffer: 1 << 30 });
}

function device(ua, q) {
  ua = ua || '';
  let os = 'unknown';
  if (/CrOS/.test(ua)) os = 'Chromebook';
  else if (/iPhone/.test(ua)) os = 'iPhone';
  else if (/iPad/.test(ua)) os = 'iPad';
  else if (/Android/.test(ua)) os = /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
  else if (/Windows/.test(ua)) os = 'Windows PC';
  else if (/Macintosh/.test(ua)) os = 'Mac';
  else if (/Linux/.test(ua)) os = 'Linux PC';
  let br = 'browser';
  if (/Edg\//.test(ua)) br = 'Edge';
  else if (/Firefox\//.test(ua)) br = 'Firefox';
  else if (/Chrome\//.test(ua)) br = 'Chrome';
  else if (/Safari\//.test(ua)) br = 'Safari';
  else if (/curl|bot|spider|crawl|python|Go-http|HeadlessChrome/i.test(ua)) br = 'bot/script';
  const scr = q.get('scr') ? `, screen ${q.get('scr')}` : '';
  return `${os}, ${br}${scr}`;
}

const when = (ts) => new Date(ts * 1000).toLocaleString('en-US', {
  timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

const browsers = new Map();
let pageHits = 0, otherIps = new Set();

for (const line of readLog().split('\n')) {
  if (!line) continue;
  let d; try { d = JSON.parse(line); } catch { continue; }
  const r = d.request; if (!r) continue;
  const ip = r.client_ip || r.remote_ip;
  const ua = (r.headers && r.headers['User-Agent'] && r.headers['User-Agent'][0]) || '';
  const [path, query = ''] = r.uri.split('?');
  if (path !== '/api/log') {
    if (path === '/' && !OWN_IPS.has(ip)) { pageHits++; otherIps.add(ip); }
    continue;
  }
  const q = new URLSearchParams(query);
  const id = q.get('id') || '(none)';
  const tester = q.get('tester') === '1' || OWN_IPS.has(ip) || /HeadlessChrome|curl/.test(ua);
  let b = browsers.get(id);
  if (!b) browsers.set(id, b = { id, tester: false, first: d.ts, last: d.ts, ips: new Set(), visits: new Set(), dev: '', tz: '', lang: '', events: [], done: new Set(), started: false, finished: false, looks: 0, herd: 0, secs: 0 });
  b.tester = b.tester || tester;
  b.last = Math.max(b.last, d.ts); b.first = Math.min(b.first, d.ts);
  b.ips.add(ip);
  if (q.get('v')) b.visits.add(q.get('v'));
  if (q.get('scr') || !b.dev) b.dev = device(ua, q);
  if (q.get('tz')) b.tz = q.get('tz');
  if (q.get('lang')) b.lang = q.get('lang');
  const ev = q.get('e') || '?';
  const extra = [...q.entries()].filter(([k]) => k.startsWith('d_')).map(([k, v]) => `${k.slice(2)}=${v}`).join(' ');
  b.events.push({ ts: d.ts, ev, extra, s: Number(q.get('s') || 0), v: q.get('v') });
  if (ev === 'step') b.lastStep = `${q.get('d_h')}: ${q.get('d_s')}`;
  if (ev === 'hint') b.hints = (b.hints || 0) + 1;
  if (ev === 'quit') b.quits = (b.quits || 0) + 1;
  if (ev === 'skip') b.skips = (b.skips || 0) + 1;
  if (ev === 'leave' && q.get('d_at')) b.leftAt = q.get('d_at');
  if (HORSES[ev]) b.done.add(ev);
  if (ev === 'start') b.started = true;
  if (ev === 'finish') b.finished = true;
  if (ev === 'look' || ev === 'clue') b.looks++;
  if (ev === 'herd') b.herd++;
}

const list = [...browsers.values()].filter((b) => SHOW_ALL || !b.tester).sort((a, b) => a.first - b.first);
const hidden = browsers.size - list.length;

console.log(`Orinda Horseplay: ${list.length} browser(s) have opened the game` + (hidden ? ` (${hidden} test browser(s) hidden; --all shows them)` : ''));
console.log(`Front-page requests from outside this server: ${pageHits}, from ${otherIps.size} address(es) (includes bots that never ran the game)\n`);

for (const b of list) {
  // Time played: for each visit, the largest "seconds since page load" seen.
  const perVisit = new Map();
  for (const e of b.events) perVisit.set(e.v, Math.max(perVisit.get(e.v) || 0, e.s));
  const secs = [...perVisit.values()].reduce((a, n) => a + n, 0);
  const did = [...b.done].sort().map((k) => HORSES[k]);
  // Scanners that watch for new sites load the page once, run its script and leave.
  const scanner = !b.started && secs < 5 && b.visits.size <= 1 && !/^America\//.test(b.tz);
  console.log(`${b.id}${b.tester ? '  [test]' : ''}`);
  console.log(`  device:   ${b.dev}${b.tz ? ', ' + b.tz : ''}${b.lang ? ', ' + b.lang : ''}`);
  console.log(`  address:  ${[...b.ips].join(', ')}`);
  console.log(`  seen:     ${when(b.first)} to ${when(b.last)}, ${b.visits.size || 1} visit(s), about ${Math.round(secs / 60)} min with the page open`);
  console.log(`  played:   ${b.finished ? 'the whole game, to the ride at the end' : did.length ? `${did.length} of 6 encounters: ${did.join(', ')}` : b.started ? 'started, no horse finished yet' : 'opened the page, did not start'}${scanner ? '  (probably an automated scanner)' : ''}`);
  if (b.looks || b.herd) console.log(`  also:     looked at ${b.looks} thing(s) on the map${b.herd ? `, opened the herd gallery ${b.herd} time(s)` : ''}`);
  if (b.lastStep) console.log(`  last step: ${b.lastStep}${b.hints ? `, needed ${b.hints} hint(s)` : ''}${b.quits ? `, went back to the map mid-horse ${b.quits} time(s)` : ''}${b.skips ? `, let a friend finish ${b.skips} horse(s)` : ''}${b.leftAt ? `, closed the page at ${b.leftAt}` : ''}`);
  if (SHOW_EVENTS) for (const e of b.events) console.log(`     ${when(e.ts)}  +${e.s}s  ${e.ev}${e.extra ? '  ' + e.extra : ''}`);
  console.log('');
}
if (!list.length) console.log('Nobody yet.');
