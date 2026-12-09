#!/usr/bin/env node
// Print every line the player can read, horse by horse, for proofreading.
//   node tools/words.js [horse id]
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'site', 'js');
const only = process.argv[2];
const files = ['horses/mylli.js', 'horses/fancy_ivy.js', 'horses/bachelors.js', 'horses/iskra.js', 'horses/hawkeye.js', 'horses/reya.js', 'kit.js', 'map.js', 'main.js'];
for (const f of files) {
  if (only && !f.includes(only)) continue;
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  console.log('\n=== ' + f);
  // any single- or double-quoted string of some length that reads like a sentence
  const re = /'((?:[^'\\\n]|\\.){24,})'|"((?:[^"\\\n]|\\.){24,})"/g;
  let m; const seen = new Set();
  while ((m = re.exec(src))) {
    const t = (m[1] || m[2]).replace(/\\'/g, "'");
    if (/^[<#MmLCQ0-9 .,\-]+$/.test(t) || /[<>{}=]|stroke|fill|translate|\.js|\bpath\b|opacity|\bd=/.test(t) || !/[a-z] [a-z]/.test(t)) continue;
    if (seen.has(t)) continue; seen.add(t);
    const line = src.slice(0, m.index).split('\n').length;
    console.log(String(line).padStart(4) + '  ' + t);
  }
}
