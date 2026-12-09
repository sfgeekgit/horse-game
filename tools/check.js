#!/usr/bin/env node
// Checks that would otherwise only be found by playing: every horse has what the game needs,
// every sound and photo it names exists, captions are short enough to read, and nothing on the
// site names an owner or the person the game is for.
//   node tools/check.js
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), site = path.join(root, 'site');
const errors = [], warns = [];
const err = (m) => errors.push(m), warn = (m) => warns.push(m);

// ---- load the game's data files with a stand-in for the browser
const window = { OHP: {} }; global.window = window;
const load = (f) => { try { new Function('window', fs.readFileSync(path.join(site, 'js', f), 'utf8'))(window); } catch (e) { err(`${f}: ${e.message}`); } };
window.OHP.util = { clamp: (x) => x, lerp: (a) => a };
['kit.js', 'herd.js', 'horses/mylli.js', 'horses/reya.look.js', 'horses/fancy_ivy.look.js', 'horses/smoken_charlie.look.js', 'horses/buckeye.look.js',
  'horses/hawkeye.look.js', 'horses/iskra.look.js', 'horses/fancy_ivy.js', 'horses/bachelors.js', 'horses/iskra.js', 'horses/hawkeye.js', 'horses/reya.js'].forEach(load);
const OHP = window.OHP;

// ---- sounds
const audioSrc = fs.readFileSync(path.join(site, 'js/audio.js'), 'utf8');
const sounds = {}; for (const m of audioSrc.matchAll(/(\w+): '(audio\/[\w.]+)'/g)) sounds[m[1]] = m[2];
for (const [n, f] of Object.entries(sounds)) if (!fs.existsSync(path.join(site, f))) err(`sound "${n}" points at ${f}, which does not exist`);
const allJs = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) allJs.push(p); } })(path.join(site, 'js'));
for (const p of allJs) {
  const src = fs.readFileSync(p, 'utf8');
  for (const m of src.matchAll(/(?:audio|A)\.(?:play|loop|loopVol)\('(\w+)'/g)) if (!sounds[m[1]]) err(`${path.relative(site, p)} plays "${m[1]}", which audio.js does not know`);
  for (const m of src.matchAll(/snd: '(\w+)'/g)) if (!sounds[m[1]]) err(`${path.relative(site, p)} names sound "${m[1]}", which audio.js does not know`);
}

// ---- horses
const ORDER = ['mylli', 'fancy_ivy', 'bachelors', 'iskra', 'hawkeye', 'reya'];
let captions = 0, longest = 0;
const textOf = [];
for (const id of ORDER) {
  const d = (OHP.horses || {})[id];
  if (!d) { err(`horse "${id}" is missing`); continue; }
  for (const k of ['name', 'trait', 'where', 'look', 'place', 'backdrop', 'cfg', 'intro', 'steps']) if (d[k] === undefined) err(`${id}: no ${k}`);
  if (!d.look || !d.look.colors) err(`${id}: its look did not load`);
  const cards = d.cards || (d.card ? [d.card] : []);
  if (!cards.length) err(`${id}: no herd card`);
  for (const c of cards) { if (!fs.existsSync(path.join(site, c.photo))) err(`${id}: card photo ${c.photo} does not exist`); textOf.push(c.line, ...c.facts); }
  const ids = new Set();
  (d.steps || []).forEach((s, i) => {
    if (!s.id) err(`${id}: step ${i} has no id`); if (ids.has(s.id)) err(`${id}: two steps called "${s.id}"`); ids.add(s.id);
    if (!s.say) err(`${id}: step "${s.id}" says nothing`);
    if (i < d.steps.length - 1 && !s.until) err(`${id}: step "${s.id}" has no way to finish`);
    if (i < d.steps.length - 1 && !s.hint && !s.quiet) warn(`${id}: step "${s.id}" has no hint for a stuck player`);
    for (const t of [s.say, s.hint]) if (t) { captions++; longest = Math.max(longest, t.length); textOf.push(t); if (t.length > 290) warn(`${id}: "${s.id}" caption is ${t.length} characters`); }
  });
  textOf.push(d.intro.title, d.intro.tag, d.intro.text);
}

// ---- herd gallery
for (const h of OHP.herd || []) { if (!fs.existsSync(path.join(site, 'img/herd', h.id + '.jpg'))) err(`herd: no photo for ${h.name}`); }
if ((OHP.herd || []).length !== 31) warn(`herd has ${(OHP.herd || []).length} horses; expected 31`);

// ---- nobody's name who should not be named
const banned = (() => { try { return fs.readFileSync(path.join(root, 'tools/private-names.txt'), 'utf8').split(/\s+/).filter(Boolean); } catch (e) { return []; } })();   // kept out of git
try {
  const raw = JSON.parse(fs.readFileSync(path.join(root, 'handoff/OHA_game_handoff/horses/OHA_horses/horses.json'), 'utf8'));
  for (const h of raw) { const m = h.description.match(/\(([^)]*)\)/g) || []; for (const g of m) for (const w of g.replace(/[()]/g, '').split(/[\s&/]+/)) if (/^[A-Z][a-zé]{2,}$/.test(w) && !['Raisin', 'or'].includes(w)) banned.push(w); }
} catch (e) { warn('could not read the handoff herd list, so owner names were not checked'); }
const ok = new Set(['Charlie', 'Mack', 'Louie', 'Harley', 'Misty', 'Maggie']);               // horses who share a name with a person
const names = [...new Set(banned)].filter((n) => !ok.has(n));
(function scan(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { scan(p); continue; }
    if (!/\.(js|html|css|txt|json)$/.test(f)) continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const n of names) { const re = new RegExp('\\b' + n + '\\b'); if (re.test(src)) err(`${path.relative(site, p)} contains the name "${n}"`); }
  }
})(site);

// ---- style: plain punctuation in what the player reads
for (const t of textOf) if (t && /[—–]/.test(t)) warn(`dash in text: "${t.slice(0, 60)}..."`);

console.log(`${ORDER.length} encounters, ${captions} captions (longest ${longest} characters), ${(OHP.herd || []).length} herd entries, ${Object.keys(sounds).length} sounds, ${names.length} names checked for`);
for (const w of warns) console.log('  warning: ' + w);
for (const e of errors) console.log('  ERROR: ' + e);
console.log(errors.length ? `${errors.length} error(s)` : '0 errors');
process.exit(errors.length ? 1 : 0);
