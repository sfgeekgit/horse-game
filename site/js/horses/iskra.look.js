// Iskra: Warlander mare (Friesian x Iberian). A dapple grey with darker legs, a dark charcoal
// muzzle and a long, thick, wavy charcoal mane with silver through it. Tall, high-set arched neck,
// elegant head, big soft eye.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.iskra = {
    id: 'iskra',
    headScale: 1.3, neckLen: 340, neckArch: 1.3, neckThick: .15, eyeScale: 1.55, brow: .25,
    longForelock: true,
    colors: {
      coatTop: '#a9acb3', coatMid: '#83878f', coatLow: '#50535a',
      hi: '#c9ccd2', detail: '#b3b6bd', muzzle: '#3a3b40',
      earNear: '#6a6d74', earFar: '#4c4e54', earIn: '#5a5357',
      forelock: ['#2b2c31', '#4b4d54', '#1d1d21'],
      lipDark: '#2a2a2f', lipLight: '#45454b', lipPink: '#55494c',
      iris: ['#5a3a22', '#2a180e', '#140b06']
    },
    dapples: { fill: '#c9ccd2', opacity: .3, seed: 11, density: .78, r: [6, 10.5] },
    mane: { over: '#41434b', split: .5, dark: '#2b2c31', gray: '#3c3d43', light: '#50525a', strandDark: '#74767d', strandLight: '#9a9da4', len: [140, 62, 15], wave: 14, scallop: .35, lean: -1.2 },
    halter: { rope: '#5a3a24', dark: '#36220f', light: '#8a6446', lead: '#2f6a42', leadDark: '#1a3a25' }, halterOn: false
  };
})();
