// The scene the horse stands in, the things lying about in it, the player's hand, and the
// pointer that moves the hand.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1200, H = 675;

  // ------------------------------------------------------------------ backdrops
  var SKY = {
    day: ['#b3d3e6', '#e9f2ea'], gold: ['#a9c6dc', '#f3e6c4'], dusk: ['#2f3a66', '#f0a868']
  };
  function oaks(list, fill, shade) {
    var s = '<g fill="' + fill + '">', sh = '<g fill="' + shade + '" opacity=".55">';
    list.forEach(function (o) {
      var x = o[0], y = o[1], k = o[2] || 1;
      s += '<circle cx="' + (x - 32 * k) + '" cy="' + (y + 8 * k) + '" r="' + 24 * k + '"/><circle cx="' + x + '" cy="' + (y - 2 * k) + '" r="' + 30 * k + '"/><circle cx="' + (x + 36 * k) + '" cy="' + (y + 6 * k) + '" r="' + 22 * k + '"/>';
      sh += '<ellipse cx="' + x + '" cy="' + (y + 18 * k) + '" rx="' + 58 * k + '" ry="' + 9 * k + '"/>';
    });
    return s + '</g>' + sh + '</g>';
  }
  function tufts(col) {
    return '<g stroke="' + col + '" stroke-width="2.4" stroke-linecap="round" opacity=".75">' +
      '<path d="M60 470l5-16M74 474l-2-13M210 520l6-17M224 522l-1-12M380 560l5-14M110 590l4-14M330 500l5-13M470 610l5-15M486 612l-2-11M30 630l5-15M270 640l4-13M540 520l4-13"/></g>';
  }
  function efence(y0, slope, to) {
    var posts = '', i, x;
    for (i = 0; i < 5; i++) { x = 40 + i * 130; if (x > to) break; posts += '<path d="M' + x + ' ' + (y0 - 8 + x * slope) + ' L' + x + ' ' + (y0 + 28 + x * slope) + '"/>'; }
    return '<g stroke="#7a6248" stroke-width="5" stroke-linecap="round">' + posts + '</g>' +
      '<g stroke="#e9e4d6" stroke-width="2" fill="none" opacity=".9"><path d="M0 ' + y0 + ' L' + to + ' ' + (y0 + to * slope) + '"/><path d="M0 ' + (y0 + 12) + ' L' + to + ' ' + (y0 + 12 + to * slope) + '"/></g>';
  }
  var NEAR_POST =
'<g>' +
  '<path d="M0 520 L112 508 L112 532 L0 546 Z" fill="#8a6a4a"/><path d="M0 520 L112 508" stroke="#b39672" stroke-width="3"/>' +
  '<rect x="98" y="430" width="34" height="260" rx="5" fill="url(#st-post)"/>' +
  '<path d="M98 436 C108 428 124 428 132 436" fill="none" stroke="#b9996f" stroke-width="3"/>' +
  '<g stroke="#5e4630" stroke-width="1.6" opacity=".6" fill="none"><path d="M108 450 C106 500 112 560 108 675"/><path d="M121 446 C124 520 119 600 122 675"/></g>' +
'</g>';

  function backdrop(kind) {
    var sky = kind === 'dusk' ? SKY.dusk : kind === 'plateau2' ? SKY.gold : SKY.day;
    var grass = kind === 'dusk' ? ['#4c6a4a', '#33492f'] : kind === 'plateau2' ? ['#9bbd5e', '#6f9a44'] : ['#8dbb5c', '#679a43'];
    var hill = kind === 'dusk' ? ['#43614f', '#35503f'] : ['#7fa867', '#6c9a5e'];
    var far = kind === 'dusk' ? '#5b6f86' : '#a9c7a4';
    var s = '<defs>' +
      '<linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>' +
      '<linearGradient id="st-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + grass[0] + '"/><stop offset="1" stop-color="' + grass[1] + '"/></linearGradient>' +
      '<linearGradient id="st-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hill[0] + '"/><stop offset="1" stop-color="' + hill[1] + '"/></linearGradient>' +
      '<linearGradient id="st-post" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a4a"/><stop offset=".5" stop-color="#a5825c"/><stop offset="1" stop-color="#6f543a"/></linearGradient>' +
      '<linearGradient id="st-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc3d6"/><stop offset="1" stop-color="#6f9cb4"/></linearGradient>' +
      '</defs><rect width="1200" height="675" fill="url(#st-sky)"/>';

    if (kind === 'plateau' || kind === 'plateau2' || kind === 'dusk') {
      // high ground: the long view east. Mount Diablo's two summits on the horizon, the reservoirs below.
      var blue = kind === 'dusk' ? ['#4c5a86', '#56648c', '#3f5573'] : ['#b9cfe0', '#a5c2cf', '#8fb0a6'];
      var water = kind === 'dusk' ? '#f2b98a' : '#cfe3ee';
      if (kind === 'dusk') s += '<circle cx="250" cy="300" r="150" fill="#ffd9a0" opacity=".25"/><circle cx="250" cy="300" r="70" fill="#ffe7bd" opacity=".35"/>' +
        '<g fill="#fff" opacity=".8"><circle cx="820" cy="60" r="1.6"/><circle cx="960" cy="110" r="1.3"/><circle cx="1090" cy="50" r="1.8"/><circle cx="640" cy="90" r="1.2"/><circle cx="1140" cy="170" r="1.2"/><circle cx="730" cy="150" r="1"/></g>';
      s += '<path d="M0 282 L90 268 L150 236 L196 252 L236 222 L300 262 L420 276 L600 268 L800 280 L1200 262 L1200 420 L0 420 Z" fill="' + blue[0] + '"/>' +
        '<path d="M0 312 C160 290 300 306 470 292 C640 280 820 300 1200 284 L1200 430 L0 430 Z" fill="' + blue[1] + '"/>' +
        '<path d="M70 330 C150 318 250 322 330 334 C260 344 140 344 70 330 Z" fill="' + water + '" opacity=".9"/>' +
        '<path d="M430 322 C500 312 600 316 660 326 C590 334 490 334 430 322 Z" fill="' + water + '" opacity=".8"/>' +
        '<path d="M0 352 C200 330 420 350 640 336 C860 324 1040 340 1200 326 L1200 450 L0 450 Z" fill="' + blue[2] + '"/>' +
        oaks([[900, 352, .6], [1040, 344, .7], [330, 356, .5]], kind === 'dusk' ? '#2f4638' : '#5d8a58', '#2e4a35') +
        '<path d="M0 420 C220 386 480 404 760 384 C960 372 1090 380 1200 370 L1200 675 L0 675 Z" fill="url(#st-grass)"/>' +
        efence(404, -.03, 520) + tufts(kind === 'dusk' ? '#2c4229' : '#5a8d3c') + NEAR_POST;
      return s;
    }

    s += '<path d="M0 250 C120 214 230 232 340 204 C470 172 560 196 700 168 C860 138 1010 160 1200 120 L1200 400 L0 400 Z" fill="' + far + '" opacity=".7"/>' +
      '<path d="M0 318 C140 270 260 290 400 256 C540 224 660 236 800 200 C940 166 1070 176 1200 150 L1200 430 L0 430 Z" fill="url(#st-hill)"/>' +
      '<path d="M0 318 C140 270 260 290 400 256 C540 224 660 236 800 200 C940 166 1070 176 1200 150" fill="none" stroke="#a8c77c" stroke-width="5" opacity=".5"/>';
    if (kind === 'pasture') s += oaks([[128, 286], [486, 238], [312, 272, .7], [700, 214, .8], [220, 250, .6]], '#557f4c', '#4a7143');
    else s += oaks([[128, 286], [486, 238], [312, 272, .7]], '#557f4c', '#4a7143');
    s += '<path d="M0 404 C180 380 420 392 700 372 C900 360 1060 366 1200 356 L1200 675 L0 675 Z" fill="url(#st-grass)"/>';

    if (kind === 'paddock') {
      // the pipe-rail paddock by the Pavilion, and a corner of its roof
      s += '<path d="M0 232 L230 196 L250 214 L0 256 Z" fill="#8c8f93"/><path d="M0 256 L250 214 L250 226 L0 270 Z" fill="#6d7074"/>' +
        '<path d="M214 222 L214 420" stroke="#7b7e83" stroke-width="9"/>' +
        '<g stroke="#9a9da2" stroke-width="6" stroke-linecap="round"><path d="M0 366 L600 352"/><path d="M0 398 L600 384"/><path d="M0 430 L600 416"/></g>' +
        '<g stroke="#7b7e83" stroke-width="8" stroke-linecap="round"><path d="M60 356 L60 442"/><path d="M330 350 L330 436"/><path d="M600 344 L600 430"/></g>';
    } else if (kind === 'pond') {
      // the pond, its reeds, and a heron standing around
      s += '<path d="M120 420 C240 398 470 400 560 418 C500 446 220 452 120 420 Z" fill="url(#st-water)"/>' +
        '<path d="M150 422 C260 410 440 410 530 420" fill="none" stroke="#e8f3f6" stroke-width="2" opacity=".7"/>' +
        '<g stroke="#5d7d3a" stroke-width="3" stroke-linecap="round"><path d="M132 428l-6-40M142 430l2-46M152 430l8-38M520 424l6-42M532 424l-2-36M544 422l10-34M400 440l-3-30M410 440l5-34"/></g>' +
        '<g stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"><path d="M126 388l0-9M144 384l0-10M526 382l0-9M553 388l1-9"/></g>' +
        '<g fill="#8e9aa6"><path d="M452 396 C458 380 470 376 478 386 C484 396 478 410 466 412 C458 412 452 406 452 396 Z"/><path d="M474 384 C478 370 480 356 486 348 L490 350 C486 360 484 374 480 386 Z"/><path d="M486 348 L506 350 L488 354 Z" fill="#c9a84a"/></g>' +
        '<g stroke="#6f7a84" stroke-width="2"><path d="M462 410 L460 430"/><path d="M470 410 L472 430"/></g>';
    } else {
      s += efence(386, -.028, 560);
    }
    s += tufts('#5a8d3c');
    if (kind !== 'paddock' && kind !== 'pond') s += NEAR_POST;
    return s;
  }

  // ------------------------------------------------------------------ things
  // Each is drawn around its own origin. `hand` gives where it sits when carried.
  function halterArt(c) {
    c = c || { rope: '#a8744a', dark: '#5f3d24', lead: '#c8372f', leadDark: '#7d1f1a' };
    var rope = function (d, w) { return '<path d="' + d + '" fill="none" stroke="' + c.dark + '" stroke-width="' + (w + 2.2) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + c.rope + '" stroke-width="' + w + '" stroke-linecap="round"/>'; };
    var lead = function (d) { return '<path d="' + d + '" fill="none" stroke="' + c.leadDark + '" stroke-width="7.5" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + c.lead + '" stroke-width="5" stroke-linecap="round"/>'; };
    return lead('M4 26 C-18 44 -22 78 -2 96 C18 110 34 92 26 72 C20 56 4 58 4 76') +
      rope('M-22 -6 C-26 -30 -6 -44 12 -36 C28 -28 30 -6 18 6 C6 16 -14 14 -22 -6 Z', 4) +
      rope('M18 6 C30 14 34 30 24 40 C14 48 0 42 4 26', 4) +
      '<circle cx="4" cy="26" r="5" fill="' + c.rope + '" stroke="' + c.dark + '" stroke-width="1.4"/>';
  }
  var ART = {
    hat:
'<path d="M-30 10 C-22 -34 10 -66 44 -60 C58 -58 66 -44 62 -30 C54 -40 42 -44 32 -36 C20 -26 22 -6 30 10 Z" fill="#2f7d3b"/>' +
'<path d="M44 -60 C58 -58 66 -44 62 -30 C56 -38 48 -42 40 -40 C44 -46 46 -54 44 -60 Z" fill="#256a30"/>' +
'<path d="M-14 -16 C-6 -34 10 -48 26 -50" fill="none" stroke="#58ad63" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#8f241b" stroke-width="15" stroke-linecap="round"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#c23a2e" stroke-width="12" stroke-linecap="round"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#f4ead2" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>' +
'<g transform="translate(62 -24)"><circle cx="0" cy="8" r="8" fill="#e2b23c" stroke="#9a7417" stroke-width="1.5"/><path d="M-5 10 L5 10" stroke="#7a5a10" stroke-width="1.8" stroke-linecap="round"/><circle cx="-3" cy="5" r="2" fill="#fff3c4"/></g>',
    carrot:
'<path d="M-34 6 C-10 -8 20 -12 40 -6 C46 -2 46 6 40 9 C20 14 -10 14 -34 6 Z" fill="#e98a2b"/>' +
'<path d="M-20 2 C-8 -4 8 -6 24 -5" fill="none" stroke="#f6b25c" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
'<g stroke="#c56f17" stroke-width="1.6" stroke-linecap="round"><path d="M-8 8l2-5M8 9l2-6M22 8l1-5"/></g>' +
'<g fill="#4f9a3f"><path d="M40 0 C52 -16 62 -18 66 -12 C58 -8 50 -2 44 4 Z"/><path d="M42 2 C58 -2 70 2 70 9 C60 8 50 8 44 6 Z"/><path d="M40 4 C50 12 58 20 54 26 C48 20 44 12 40 8 Z"/></g>',
    cookie:
'<path d="M-18 -4 C-20 -16 -8 -22 2 -20 C14 -22 22 -12 20 -2 C24 10 14 20 2 18 C-10 22 -22 12 -18 -4 Z" fill="#8a5a34"/>' +
'<path d="M-12 -6 C-12 -13 -4 -16 2 -15" fill="none" stroke="#b07c4c" stroke-width="3" stroke-linecap="round"/>' +
'<g fill="#e0c79a"><circle cx="-6" cy="2" r="2.4"/><circle cx="6" cy="-6" r="2"/><circle cx="8" cy="7" r="2.6"/><circle cx="-2" cy="11" r="1.8"/><circle cx="-10" cy="-10" r="1.6"/></g>',
    banana:
'<path d="M-44 -8 C-30 14 10 26 46 4 C50 0 48 -4 44 -4 C20 8 -14 4 -36 -14 C-42 -16 -46 -12 -44 -8 Z" fill="#f2cf3b"/>' +
'<path d="M-36 -12 C-14 6 18 10 42 -2" fill="none" stroke="#fbe57a" stroke-width="3" stroke-linecap="round"/>' +
'<path d="M-44 -8 C-48 -12 -48 -18 -44 -20 L-38 -14 Z" fill="#7a6a2a"/><path d="M44 -4 L52 -8 L50 0 Z" fill="#5d4f1e"/>',
    boot:
'<path d="M-26 -30 C-26 -38 26 -38 26 -30 L30 8 C32 22 24 30 0 30 C-24 30 -32 22 -30 8 Z" fill="#2a2a2e"/>' +
'<path d="M-30 12 C-20 22 20 22 30 12 L30 18 C26 30 -26 30 -30 18 Z" fill="#18181b"/>' +
'<path d="M-27 -14 C-10 -8 10 -8 27 -14" fill="none" stroke="#5a5a62" stroke-width="7" stroke-linecap="round"/>' +
'<rect x="-8" y="-17" width="16" height="9" rx="2" fill="#8b8b95"/>' +
'<path d="M-20 -30 C-10 -26 10 -26 20 -30" fill="none" stroke="#4a4a52" stroke-width="2.5"/>',
    table:
'<path d="M-78 -8 L78 -14 L86 4 L-86 12 Z" fill="#a5825c"/><path d="M-86 12 L86 4 L86 16 L-86 24 Z" fill="#7a5d40"/>' +
'<path d="M-70 22 L-74 140" stroke="#6f543a" stroke-width="10" stroke-linecap="round"/><path d="M72 14 L76 132" stroke="#6f543a" stroke-width="10" stroke-linecap="round"/>',
    // a ranch gate dressed up for the ride: tinsel wound along the top bar, a wreath, and bells
    tinsel:
'<g stroke="#8a6a4a" stroke-linecap="round"><path d="M-70 -150 L-70 120" stroke-width="16"/><path d="M70 -160 L70 110" stroke-width="16"/><path d="M-70 -120 L70 -130" stroke-width="10"/><path d="M-70 -50 L70 -60" stroke-width="10"/><path d="M-70 20 L70 10" stroke-width="10"/><path d="M-70 -120 L70 10" stroke-width="7"/></g>' +
'<path class="st-tinsel" d="M-74 -132 C-56 -116 -44 -146 -26 -128 C-10 -112 2 -148 18 -130 C34 -114 48 -150 74 -138" fill="none" stroke="#d94a3a" stroke-width="9" stroke-linecap="round" stroke-dasharray="3 7"/>' +
'<path d="M-74 -132 C-56 -116 -44 -146 -26 -128 C-10 -112 2 -148 18 -130 C34 -114 48 -150 74 -138" fill="none" stroke="#f3d36b" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>' +
'<circle cx="0" cy="-86" r="26" fill="none" stroke="#2f7d3b" stroke-width="13"/><circle cx="0" cy="-86" r="26" fill="none" stroke="#4fa35a" stroke-width="4" stroke-dasharray="3 8"/>' +
'<path d="M-10 -64 L0 -58 L10 -64 L8 -50 L-8 -50 Z" fill="#c23a2e"/>' +
'<g class="st-bells"><circle cx="-36" cy="-98" r="8" fill="#e2b23c" stroke="#9a7417" stroke-width="1.5"/><circle cx="38" cy="-104" r="8" fill="#e2b23c" stroke="#9a7417" stroke-width="1.5"/><circle cx="-54" cy="-28" r="7" fill="#e2b23c" stroke="#9a7417" stroke-width="1.5"/></g>'
  };
  OHP.art = ART; OHP.halterArt = halterArt;

  // A leather work glove, seen from the back of the hand, fingers leading. Its origin is the fingertips.
  var GLOVE =
'<g transform="rotate(-14)">' +
  '<path d="M-250 30 C-210 8 -170 0 -128 -4 L-124 44 C-170 52 -210 64 -246 86 Z" fill="#40584a"/>' +
  '<path d="M-250 30 C-210 8 -170 0 -128 -4" fill="none" stroke="#5a7765" stroke-width="3" opacity=".8"/>' +
  '<rect x="-136" y="-10" width="30" height="60" rx="9" fill="#8a5a3c"/>' +
  '<path d="M-112 -6 C-96 -14 -70 -16 -52 -12 L-6 -10 C4 -10 4 2 -6 3 L-40 4 L-2 8 C8 9 8 21 -2 21 L-40 20 L-6 25 C3 26 2 38 -8 37 L-44 34 L-18 40 C-9 42 -11 53 -20 51 L-60 44 C-82 50 -100 50 -112 46 Z" fill="#c9955a"/>' +
  '<path d="M-96 -10 C-92 -30 -72 -40 -58 -34 C-50 -30 -52 -20 -60 -18 C-70 -16 -74 -12 -76 -6 Z" fill="#b98548"/>' +
  '<g fill="none" stroke="#8f6534" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M-42 4 L-70 6"/><path d="M-42 20 L-72 21"/><path d="M-46 34 L-72 33"/><path d="M-112 -6 C-108 14 -108 30 -112 46"/></g>' +
  '<path d="M-108 -4 C-94 -10 -72 -12 -54 -9" fill="none" stroke="#e3b783" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>' +
'</g>';
  // where each thing sits in the hand
  var IN_HAND = {
    hat: 'translate(14 -10) rotate(8) scale(.95)', halter: 'translate(-6 14) scale(.8)', carrot: 'translate(-8 2) rotate(-8) scale(.85)',
    cookie: 'translate(2 4) scale(.9)', banana: 'translate(-6 6) rotate(-10) scale(.75)', boot: 'translate(4 30) scale(.8)'
  };

  OHP.makeStage = function (svg) {
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    function g(parent, html) { var e = document.createElementNS(NS, 'g'); if (html) e.innerHTML = html; (parent || svg).appendChild(e); return e; }
    var back = g(svg), mid = g(svg), horseLayer = g(svg), front = g(svg);

    // The hand is a separate small picture laid over the scene and slid about by the
    // compositor, so moving it does not make the browser repaint the horse.
    var handSvg = document.createElementNS(NS, 'svg');
    handSvg.setAttribute('viewBox', '-270 -120 360 260'); handSvg.setAttribute('class', 'hand'); handSvg.setAttribute('aria-hidden', 'true');
    var handItem = g(handSvg), glove = g(handSvg, GLOVE);
    svg.parentNode.appendChild(handSvg);
    var box = { w: 1, h: 1 }, shown = null, lastT = '';
    function measure() { var r = svg.getBoundingClientRect(); box.w = r.width || 1; box.h = r.height || 1; }
    measure(); window.addEventListener('resize', measure);

    var stage = {
      svg: svg, W: W, H: H, back: back, mid: mid, horseLayer: horseLayer, front: front, props: {},
      hand: { x: 60, y: 600, present: false, moved: 0, jumped: false, clicks: [] }
    };
    stage.setBackdrop = function (kind) { back.innerHTML = backdrop(kind || 'saddling'); stage.kind = kind; };
    stage.setBackdrop('saddling');

    // A thing in the scene. where: 'front' (default) or 'mid' (behind the horses).
    stage.prop = function (name, art, x, y, opts) {
      opts = opts || {};
      if (stage.props[name]) stage.props[name].remove();
      var e = g(opts.where === 'mid' ? mid : front, typeof art === 'string' && ART[art] ? ART[art] : art);
      e.setAttribute('class', 'st-prop');
      var p = { el: e, x: x, y: y, name: name, r: opts.r || 70, visible: true };
      p.set = function (nx, ny, rot, sc) { p.x = nx; p.y = ny; e.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ')' + (rot ? ' rotate(' + rot + ')' : '') + (sc ? ' scale(' + sc + ')' : '')); };
      p.show = function (on) { p.visible = !!on; e.setAttribute('visibility', on ? 'visible' : 'hidden'); };
      p.glow = function (on) { e.setAttribute('class', on ? 'st-prop st-glow' : 'st-prop'); };
      p.hit = function (pt) { return p.visible && Math.abs(pt[0] - p.x) < p.r && Math.abs(pt[1] - p.y) < p.r; };
      p.remove = function () { if (e.parentNode) e.parentNode.removeChild(e); delete stage.props[name]; };
      p.set(x, y, opts.rot, opts.scale);
      stage.props[name] = p;
      return p;
    };
    stage.clearProps = function () { for (var n in stage.props) stage.props[n].remove(); while (mid.firstChild) mid.removeChild(mid.firstChild); };
    stage.clearHorses = function () { while (horseLayer.firstChild) horseLayer.removeChild(horseLayer.firstChild); };
    stage.setHandItem = function (name, art) {
      handItem.innerHTML = name ? (art || ART[name] || '') : '';
      if (name) handItem.setAttribute('transform', IN_HAND[name] || '');
      stage.handItem = name || null;
    };

    function toScene(ev) {
      var m = svg.getScreenCTM();
      if (!m) return null;
      var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      var q = p.matrixTransform(m.inverse());
      return [q.x, q.y];
    }
    function move(ev) {
      var p = toScene(ev); if (!p) return;
      var h = stage.hand;
      if (h.present) { var dx = p[0] - h.x, dy = p[1] - h.y; h.moved += Math.sqrt(dx * dx + dy * dy); h.dx = (h.dx || 0) + dx; h.dy = (h.dy || 0) + dy; }
      else { h.present = true; h.jumped = true; }
      h.x = p[0]; h.y = p[1];
    }
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', function (ev) {
      move(ev);
      stage.hand.clicks.push([stage.hand.x, stage.hand.y]);
      if (ev.pointerType !== 'mouse' && svg.setPointerCapture) { try { svg.setPointerCapture(ev.pointerId); } catch (e) {} }
    });
    function gone() { stage.hand.present = false; }
    svg.addEventListener('pointerleave', gone);
    svg.addEventListener('pointercancel', gone);
    svg.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') gone(); });

    // called every frame
    stage.drawHand = function (tilt) {
      var h = stage.hand;
      var vis = h.present && !h.hidden;                      // hidden: put away while a little scene plays
      if (shown !== vis) { shown = vis; handSvg.style.visibility = shown ? 'visible' : 'hidden'; }
      if (!vis) return;
      var t = 'translate(' + ((h.x - 270) / W * box.w).toFixed(1) + 'px,' + ((h.y - 120) / H * box.h).toFixed(1) + 'px) rotate(' + (Math.round((tilt || 0) * 2) / 2) + 'deg)';
      if (t !== lastT) { lastT = t; handSvg.style.transform = t; }
    };
    stage.measure = measure;
    return stage;
  };
})();
