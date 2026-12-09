// Buckeye: bay quarter horse gelding, one of the seniors. Dark bay coat, a lighter, warmer brown
// over the lower face and muzzle, black mane and forelock, and a very small white star.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.buckeye = {
    id: 'buckeye',
    headScale: 1.32, neckLen: 312, neckArch: 1.1, neckThick: .8, eyeScale: 1.4, brow: .45,
    colors: {
      coatTop: '#5e3420', coatMid: '#3f2214', coatLow: '#22130b',
      hi: '#8a5236', detail: '#7e4a2e', muzzle: '#3a2a22',
      earNear: '#3d2214', earFar: '#26150c', earIn: '#4a3028',
      forelock: ['#151112', '#262022', '#0b0909'],
      lipDark: '#2a201c', lipLight: '#4a3a32', lipPink: '#5a443a',
      iris: ['#6a4426', '#33200f', '#160c06']
    },
    headMarks: [
      // the warmer, lighter brown over the lower face and above the nostril
      // (stacked soft layers so the edge fades instead of ending in a line)
      { d: 'M-6 40 C32 30 84 38 114 58 C134 76 128 104 104 116 C76 126 40 116 20 100 C2 86 -8 66 -6 40 Z', fill: '#84512e', opacity: .1 },
      { d: 'M-4 44 C30 35 78 42 106 60 C124 76 120 100 98 110 C74 118 42 110 24 97 C6 85 -6 66 -4 44 Z', fill: '#8c5631', opacity: .12 },
      { d: 'M-2 48 C28 41 70 46 96 62 C112 75 108 95 90 104 C70 110 44 104 28 94 C10 84 -2 68 -2 48 Z', fill: '#935c33', opacity: .13 },
      { d: 'M0 51 C26 45 62 49 86 63 C100 73 98 90 82 98 C62 103 40 98 25 90 C9 81 0 68 0 51 Z', fill: '#9a6236', opacity: .14 },
      { d: 'M2 54 C24 49 54 52 74 64 C86 72 84 86 70 92 C54 96 36 92 22 85 C9 78 2 68 2 54 Z', fill: '#a16a3a', opacity: .15 },
      { d: 'M5 57 C22 53 44 55 60 65 C70 72 68 82 58 86 C45 89 30 86 19 80 C9 74 5 66 5 57 Z', fill: '#a8723f', opacity: .16 },
      // the reddish brown around the eye and cheek, also in soft layers
      { d: 'M110 36 C134 24 176 30 192 56 C200 80 182 100 156 98 C128 96 108 72 110 36 Z', fill: '#74401f', opacity: .2 },
      { d: 'M122 42 C140 34 170 38 182 58 C188 76 174 90 154 88 C136 86 122 68 122 42 Z', fill: '#7e4626', opacity: .25 },
      // a very small star, a little off-centre as in the photo
      { d: 'M142 27 C145 22 152 21 156 24 C159 27 156 32 151 34 C146 35 140 32 142 27 Z', fill: '#efe6d8', opacity: .85 },
      { d: 'M145 27 C147 24 151 24 153 26 C154 28 152 31 149 31 C146 31 144 29 145 27 Z', fill: '#f7f1e8' }
    ],
    mane: { split: 2, dark: '#171314', strandDark: '#2c2426', strandLight: '#3a3033', len: [56, 44, 14], wave: 5, scallop: .6 },
    halter: { rope: '#7a5232', dark: '#4a3020', light: '#a8805c', lead: '#c9a46a', leadDark: '#8a6a3c' }, halterOn: false
  };
})();
