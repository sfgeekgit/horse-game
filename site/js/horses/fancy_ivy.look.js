// Fancy Ivy: bay tobiano paint mare, 14.2 hands, a fancy pony. Rich red-brown coat, black mane
// and forelock, a star that runs down as a narrow uneven strip and widens into a snip over a
// dark muzzle, and a white tobiano patch over her withers and shoulder.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.fancy_ivy = {
    id: 'fancy_ivy',
    headScale: 1.33, neckLen: 302, neckArch: 1.05, neckThick: .3, eyeScale: 1.38, brow: .45,
    colors: {
      coatTop: '#8c4a2b', coatMid: '#6c331d', coatLow: '#431d10',
      hi: '#b86f44', detail: '#9c5835', muzzle: '#2b1f1b',
      earNear: '#4a2618', earFar: '#2e170e', earIn: '#5a3a30',
      forelock: ['#17120f', '#2c211c', '#0c0908'],
      lipDark: '#221816', lipLight: '#3a2c28', lipPink: '#4a3632',
      iris: ['#5a3a22', '#2a180e', '#140b06']
    },
    headMarks: [
      // star, then a narrow uneven strip down the face, widening into a snip over the nose
      { d: 'M152 12 C142 12 134 18 133 25 C126 27 116 29 106 31 C96 33 86 37 74 39 C64 41 56 45 46 46 C38 47 30 47 22 50 C12 54 8 60 10 66 C12 72 18 76 26 74 C32 72 34 68 37 64 C42 58 46 57 50 55 C58 51 64 50 72 47 C82 44 92 40 102 39 C112 37 118 34 128 35 C134 40 140 43 148 41 C158 39 166 32 165 23 C164 16 160 12 152 12 Z', fill: '#f5efe4' }
    ],
    neckMarks: [
      { pts: [[.74, -.08], [.9, -.08], [1.08, -.08], [1.26, .02], [1.24, .22], [1.16, .4], [1.1, .58], [1.0, .5], [.96, .34], [.86, .26], [.8, .12]], fill: '#f3ece1' }
    ],
    bodyMarks: [
      { d: 'M588 384 C630 370 690 374 742 394 C756 414 744 432 752 452 C760 476 740 486 738 508 C736 534 718 560 694 562 C672 564 664 588 644 584 C620 578 628 548 612 532 C596 516 584 500 590 470 C594 444 584 420 588 384 Z', fill: '#f3ece1' }
    ],
    mane: { split: 2, dark: '#18120f', strandDark: '#2e231e', strandLight: '#3c2f28', len: [58, 46, 12], wave: 3 },
    halter: { rope: '#8646bf', dark: '#4b2270', light: '#c9a2ec', lead: '#8646bf', leadDark: '#4b2270' }, halterOn: false
  };
})();
