// A closer view for hoof boots: two front legs from the elbow down, seen from her near side
// (she faces left). Each leg can fold at the knee to give the foot, and can wear a boot.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var NS = 'http://www.w3.org/2000/svg';
  var GROUND = 566, KNEE = 258;

  function legArt(c, far) {
    var upper = far ? c.upperFar : c.upper, lower = far ? c.lowerFar : c.lower, hoof = far ? c.hoofFar : c.hoof, line = c.line;
    // upper leg: forearm into the knee. lower leg: cannon, fetlock, pastern, hoof. Both around x = 0.
    return '<g class="lg-low">' +
        '<path d="M-24 ' + (KNEE - 6) + ' C-27 300 -23 380 -22 424 C-27 436 -27 452 -19 462 L-34 500 L22 500 L20 462 C27 452 27 436 21 424 C22 380 26 300 23 ' + (KNEE - 6) + ' Z" fill="' + lower + '"/>' +
        '<path d="M-12 ' + (KNEE + 10) + ' C-14 320 -12 390 -11 424" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>' +
        '<path d="M-19 462 C-6 468 8 468 20 462" fill="none" stroke="' + line + '" stroke-width="2" opacity=".35"/>' +
        '<g class="lg-hoof"><path d="M-36 500 L22 500 L30 ' + (GROUND - 4) + ' C10 ' + (GROUND + 4) + ' -40 ' + (GROUND + 4) + ' -58 ' + (GROUND - 4) + ' Z" fill="' + hoof + '"/>' +
        '<path d="M-34 506 L22 506" stroke="#000" stroke-width="2" opacity=".2"/><path d="M-44 530 L-30 506 M-22 560 L-14 506 M6 562 L6 506" stroke="#000" stroke-width="1.6" opacity=".15"/></g>' +
        '<g class="lg-boot" visibility="hidden"><path d="M-40 470 C-40 462 26 462 26 470 L34 ' + (GROUND - 6) + ' C12 ' + (GROUND + 8) + ' -46 ' + (GROUND + 8) + ' -64 ' + (GROUND - 6) + ' Z" fill="#2a2a2e"/>' +
        '<path d="M-64 ' + (GROUND - 12) + ' C-40 ' + (GROUND + 2) + ' 14 ' + (GROUND + 2) + ' 34 ' + (GROUND - 12) + ' L34 ' + (GROUND - 4) + ' C12 ' + (GROUND + 10) + ' -46 ' + (GROUND + 10) + ' -64 ' + (GROUND - 4) + ' Z" fill="#141417"/>' +
        '<path d="M-42 492 C-20 500 8 500 28 492" fill="none" stroke="#5a5a62" stroke-width="8" stroke-linecap="round"/><rect x="-12" y="488" width="16" height="10" rx="2" fill="#8b8b95"/></g>' +
      '</g>' +
      '<path d="M-48 -40 C-50 60 -40 170 -30 220 C-34 236 -32 262 -24 ' + (KNEE + 8) + ' L24 ' + (KNEE + 8) + ' C32 262 34 236 30 220 C40 170 50 60 48 -40 Z" fill="' + upper + '"/>' +
      '<path d="M-22 -20 C-26 80 -20 170 -16 216" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="' + (far ? .06 : .14) + '"/>' +
      '<path d="M-30 226 C-12 238 12 238 30 226" fill="none" stroke="' + line + '" stroke-width="2.4" opacity=".3"/>';
  }

  OHP.makeLegs = function (stage, colors) {
    var c = colors, root = document.createElementNS(NS, 'g');
    root.innerHTML =
      '<rect width="1200" height="675" fill="#86b257"/>' +
      '<path d="M0 520 C300 500 800 510 1200 494 L1200 675 L0 675 Z" fill="#b9a783"/>' +
      '<path d="M0 520 C300 500 800 510 1200 494" fill="none" stroke="#9cbf6b" stroke-width="10"/>' +
      '<g stroke="#5a8d3c" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M60 520l6-22M80 522l-3-18M240 512l7-24M900 506l6-22M1100 500l-4-20M1010 504l8-20M430 510l5-18"/></g>' +
      '<ellipse cx="700" cy="' + (GROUND + 10) + '" rx="210" ry="20" fill="#000" opacity=".16"/>' +
      '<path d="M380 -10 C420 60 520 90 700 84 C900 78 1040 40 1200 -10 Z" fill="' + c.belly + '"/>' +
      '<g class="lg" data-i="1" transform="translate(790 6) scale(.94)">' + legArt(c, true) + '</g>' +
      '<g class="lg" data-i="0" transform="translate(630 0)">' + legArt(c, false) + '</g>';
    stage.mid.appendChild(root);
    var legEls = root.querySelectorAll('.lg'), legs = [];
    // the near leg is listed first for play, though it is drawn last so it sits in front
    [legEls[1], legEls[0]].forEach(function (g, i) {
      legs.push({ g: g, low: g.querySelector('.lg-low'), boot: g.querySelector('.lg-boot'), x: i === 0 ? 630 : 790, y0: i === 0 ? 0 : 6, k: i === 0 ? 1 : .94, lift: 0, booted: false, lean: 0 });
    });
    var api = { el: root, legs: legs, GROUND: GROUND };
    // points down a leg, in scene units: top, knee, fetlock, hoof
    api.line = function (i) { var L = legs[i]; return [[L.x, L.y0 + 30 * L.k], [L.x, L.y0 + KNEE * L.k], [L.x - 1, L.y0 + 440 * L.k], [L.x - 12, L.y0 + 520 * L.k]]; };
    // where the hoof is now (it swings back and up as the knee folds)
    api.hoof = function (i, lift) {
      var L = legs[i], a = -62 * (lift === undefined ? L.lift : lift) * Math.PI / 180, dx = -8, dy = (530 - KNEE);
      return [L.x + (dx * Math.cos(a) - dy * Math.sin(a)) * L.k + L.lean, L.y0 + (KNEE + dx * Math.sin(a) + dy * Math.cos(a)) * L.k];
    };
    api.draw = function () {
      legs.forEach(function (L) {
        L.low.setAttribute('transform', 'rotate(' + (-62 * L.lift).toFixed(1) + ' 0 ' + KNEE + ')');
        L.boot.setAttribute('visibility', L.booted ? 'visible' : 'hidden');
        L.g.setAttribute('transform', 'translate(' + (L.x + L.lean).toFixed(1) + ' ' + L.y0 + ') scale(' + L.k + ')');
      });
    };
    api.remove = function () { if (root.parentNode) root.parentNode.removeChild(root); };
    api.draw();
    return api;
  };
})();
