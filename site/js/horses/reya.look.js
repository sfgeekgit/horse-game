// Reya: black and white tobiano mare. A white blaze, wide on the forehead and narrowing to a
// strip down the nose, a pink and white lower lip, and a mane that is black near the poll and
// white the rest of the way, falling over a white patch on her withers and shoulder.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.reya = {
    id: 'reya',
    headScale: 1.24, neckLen: 330, eyeScale: 1.4, brow: .55,
    colors: {
      coatTop: '#3a373f', coatMid: '#232127', coatLow: '#141317',
      hi: '#5f5c69', detail: '#63606c', muzzle: '#2e2c33',
      earNear: '#1c1a20', earFar: '#121115', earIn: '#43383e',
      forelock: ['#17141a', '#2b2328', '#0d0c0f'],
      lipDark: '#1b191e', lipLight: '#f3ebe4', lipPink: '#e9b9a8',
      iris: ['#5a3a22', '#2a180e', '#140b06']
    },
    headMarks: [
      { d: 'M184 2 C170 2 152 6 138 10 L58 33 C38 39 20 44 4 54 L2 64 C18 56 38 51 58 46 L102 34 C116 30 124 36 140 34 C156 32 170 26 176 14 Z', fill: '#f7f3eb' }
    ],
    neckMarks: [
      { pts: [[.6, -.05], [.82, -.05], [1.04, -.05], [1.2, .08], [1.16, .46], [1.0, .62], [.84, .44], [.7, .2]], fill: '#f1ede4' }
    ],
    bodyMarks: [
      { d: 'M396 800 C404 742 430 700 470 690 C520 682 560 716 574 800 Z', fill: '#f1ede4' }
    ],
    mane: { split: .3, dark: '#17141a', light: '#f3eee3', gray: '#b9b2a6', strandDark: '#3b3641', strandLight: '#d3ccbb', len: [70, 62, 13] },
    halter: { rope: '#3f7f8f', dark: '#1f4852', light: '#9fd0da', lead: '#3f7f8f', leadDark: '#1f4852' }, halterOn: false
  };
})();
