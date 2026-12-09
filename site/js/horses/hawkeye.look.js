// Hawkeye: tall chestnut gelding, possibly a Tennessee Walker, the biggest horse in the game.
// Bright orange-red chestnut coat, mane and forelock about the same chestnut, and a wide white
// blaze that runs down the face onto the nose, with pale pink-grey skin at the muzzle under it.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.hawkeye = {
    id: 'hawkeye',
    headScale: 1.32, neckLen: 345, neckArch: 1.15, neckThick: .9, eyeScale: 1.35, brow: .2,
    colors: {
      coatTop: '#d37d3e', coatMid: '#b6602a', coatLow: '#723618',
      hi: '#eaa462', detail: '#dc9052', muzzle: '#c29a90',
      earNear: '#a85828', earFar: '#7c3c1a', earIn: '#6a3a2a',
      forelock: ['#b25e2e', '#d28448', '#7a3a18'],
      lipDark: '#7a5650', lipLight: '#ead8cc', lipPink: '#e3a99a',
      iris: ['#6a4426', '#33200f', '#160c06']
    },
    headMarks: [
      // the wide blaze: broad on the forehead, down the front of the face, over the nose (a soft warm fringe, then the white)
      { d: 'M194 -8 C176 -4 157 0 140 6 C119 14 91 23 61 33 C37 40 14 46 -8 52 L-8 104 C3 102 10 95 11 88 C11 82 16 78 23 75 C32 71 42 71 53 66 C66 61 78 60 92 54 C104 50 116 49 125 44 C134 40 142 37 150 33 C159 29 168 30 176 22 C185 15 192 7 194 -8 Z', fill: '#efdcc8', opacity: .45 },
      { d: 'M192 -6 C175 -2 157 2 141 8 C120 16 92 25 62 35 C38 42 15 48 -6 54 L-6 100 C2 98 7 92 8 86 C8 80 13 76 20 72 C29 68 39 68 50 63 C63 58 75 57 89 51 C101 47 113 46 122 41 C131 37 139 34 146 30 C155 26 164 27 172 20 C181 13 189 6 192 -6 Z', fill: '#f6eee2' },
      // pale pink-grey skin showing through at the front of the nose and upper lip
      { d: 'M-6 70 C4 68 12 72 14 80 C16 88 12 96 4 100 L-6 102 Z', fill: '#d9b3a6', opacity: .55 }
    ],
    mane: { split: 2, dark: '#c06a32', strandDark: '#924a22', strandLight: '#e2a262', len: [66, 58, 18], wave: 7, scallop: .5 },
    halter: { rope: '#1e1c1c', dark: '#0c0b0b', light: '#4a4646', lead: '#c8302a', leadDark: '#7a1a16' }, halterOn: false
  };
})();
