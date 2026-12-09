// Smoken Charlie: red dun tobiano/overo paint gelding, older, solid and friendly. A pale red-dun
// coat, a mostly white face with a pink muzzle, a red-dun patch around his eye running up over the
// ear, and a cream to flaxen mane and forelock.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.smoken_charlie = {
    id: 'smoken_charlie',
    headScale: 1.33, neckLen: 328, neckArch: .95, neckThick: .5, eyeScale: 1.35, brow: .2,
    colors: {
      coatTop: '#ddb085', coatMid: '#c9966a', coatLow: '#9a6a44',
      hi: '#efd6b4', detail: '#d6ae84', muzzle: '#cf9a90',
      earNear: '#c8996c', earFar: '#a5774f', earIn: '#8c6a58',
      forelock: ['#dcc193', '#efdfbc', '#b89a6c'],
      lipDark: '#b5847c', lipLight: '#f1e4da', lipPink: '#e3a99d',
      iris: ['#6a4428', '#341e10', '#1a0e07']
    },
    headMarks: [
      // white over the front of the face and the whole muzzle, leaving the cheek tan
      { d: 'M-10 30 C40 10 120 -10 200 -8 C206 4 198 14 196 26 C192 38 184 48 178 58 C170 68 160 70 154 78 C148 86 150 94 142 100 C134 106 126 104 120 112 C114 120 112 126 104 130 L-10 140 Z', fill: '#f6efe6' },
      // red-dun patch around the eye and up over the ear
      { d: 'M124 34 C126 26 138 22 150 18 C162 14 174 4 190 0 C206 -2 216 10 210 22 C204 32 196 38 192 48 C188 60 176 66 162 64 C152 63 144 58 136 52 C128 48 122 42 124 34 Z', fill: '#b86a38' },
      // pink skin showing through on the muzzle and lips
      { d: 'M-6 70 C2 62 14 60 24 64 C34 68 40 78 46 88 C52 98 56 110 48 118 C38 126 20 124 8 118 C-2 112 -8 96 -6 70 Z', fill: '#e2b0a4', opacity: .55 }
    ],
    mane: { split: 2, dark: '#dcc193', strandDark: '#b8956a', strandLight: '#f3e5c8', len: [62, 52, 18], wave: 8, scallop: .5 },
    halter: { rope: '#8c6136', dark: '#3e2914', light: '#e6cc9e', lead: '#2f6fbf', leadDark: '#1a3f72' }, halterOn: false
  };
})();
