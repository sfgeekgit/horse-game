// The scene the horse stands in, the player's hand, and the pointer that moves it.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1200, H = 675;

  var BACKDROP =
'<defs>' +
  '<linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3d3e6"/><stop offset="1" stop-color="#e9f2ea"/></linearGradient>' +
  '<linearGradient id="st-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dbb5c"/><stop offset="1" stop-color="#679a43"/></linearGradient>' +
  '<linearGradient id="st-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa867"/><stop offset="1" stop-color="#6c9a5e"/></linearGradient>' +
  '<linearGradient id="st-post" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a4a"/><stop offset=".5" stop-color="#a5825c"/><stop offset="1" stop-color="#6f543a"/></linearGradient>' +
'</defs>' +
'<rect width="1200" height="675" fill="url(#st-sky)"/>' +
// far ridge, then the nearer hill with its oaks
'<path d="M0 250 C120 214 230 232 340 204 C470 172 560 196 700 168 C860 138 1010 160 1200 120 L1200 400 L0 400 Z" fill="#a9c7a4" opacity=".7"/>' +
'<path d="M0 318 C140 270 260 290 400 256 C540 224 660 236 800 200 C940 166 1070 176 1200 150 L1200 430 L0 430 Z" fill="url(#st-hill)"/>' +
'<path d="M0 318 C140 270 260 290 400 256 C540 224 660 236 800 200 C940 166 1070 176 1200 150" fill="none" stroke="#a8c77c" stroke-width="5" opacity=".5"/>' +
'<g fill="#557f4c">' +
  '<circle cx="96" cy="296" r="24"/><circle cx="128" cy="286" r="30"/><circle cx="164" cy="292" r="22"/>' +
  '<circle cx="452" cy="250" r="26"/><circle cx="486" cy="238" r="32"/><circle cx="524" cy="244" r="24"/>' +
  '<circle cx="300" cy="276" r="18"/><circle cx="322" cy="270" r="22"/>' +
'</g>' +
'<g fill="#4a7143" opacity=".55"><ellipse cx="128" cy="306" rx="56" ry="9"/><ellipse cx="488" cy="258" rx="60" ry="9"/><ellipse cx="312" cy="286" rx="34" ry="7"/></g>' +
// pasture, with a fence line running back toward the hill
'<path d="M0 404 C180 380 420 392 700 372 C900 360 1060 366 1200 356 L1200 675 L0 675 Z" fill="url(#st-grass)"/>' +
'<g stroke="#7a6248" stroke-width="5" stroke-linecap="round"><path d="M40 378 L40 414"/><path d="M170 372 L170 408"/><path d="M300 369 L300 404"/><path d="M430 366 L430 400"/></g>' +
'<g stroke="#e9e4d6" stroke-width="2" fill="none" opacity=".9"><path d="M0 386 L40 384 L170 378 L300 375 L430 372 L560 370"/><path d="M0 398 L40 396 L170 390 L300 387 L430 384 L560 382"/></g>' +
'<g stroke="#5a8d3c" stroke-width="2.4" stroke-linecap="round" opacity=".75">' +
  '<path d="M60 470l5-16M74 474l-2-13M210 520l6-17M224 522l-1-12M380 560l5-14M110 590l4-14M330 500l5-13M470 610l5-15M486 612l-2-11M30 630l5-15M270 640l4-13M540 520l4-13"/>' +
'</g>' +
// the near fence post where the elf hat hangs
'<g id="st-post">' +
  '<path d="M0 520 L112 508 L112 532 L0 546 Z" fill="#8a6a4a"/><path d="M0 520 L112 508" stroke="#b39672" stroke-width="3"/>' +
  '<rect x="98" y="430" width="34" height="260" rx="5" fill="url(#st-post)"/>' +
  '<path d="M98 436 C108 428 124 428 132 436" fill="none" stroke="#b9996f" stroke-width="3"/>' +
  '<g stroke="#5e4630" stroke-width="1.6" opacity=".6" fill="none"><path d="M108 450 C106 500 112 560 108 675"/><path d="M121 446 C124 520 119 600 122 675"/></g>' +
'</g>';

  // The elf hat as a thing you can pick up: on the post, or in the hand.
  var HAT_PROP =
'<path d="M-30 10 C-22 -34 10 -66 44 -60 C58 -58 66 -44 62 -30 C54 -40 42 -44 32 -36 C20 -26 22 -6 30 10 Z" fill="#2f7d3b"/>' +
'<path d="M44 -60 C58 -58 66 -44 62 -30 C56 -38 48 -42 40 -40 C44 -46 46 -54 44 -60 Z" fill="#256a30"/>' +
'<path d="M-14 -16 C-6 -34 10 -48 26 -50" fill="none" stroke="#58ad63" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#8f241b" stroke-width="15" stroke-linecap="round"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#c23a2e" stroke-width="12" stroke-linecap="round"/>' +
'<path d="M-32 12 C-12 4 12 4 32 12" fill="none" stroke="#f4ead2" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>' +
'<g class="st-bell" transform="translate(62 -24)"><circle cx="0" cy="8" r="8" fill="#e2b23c" stroke="#9a7417" stroke-width="1.5"/><path d="M-5 10 L5 10" stroke="#7a5a10" stroke-width="1.8" stroke-linecap="round"/><circle cx="-3" cy="5" r="2" fill="#fff3c4"/></g>';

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

  OHP.makeStage = function (svg) {
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    function g(parent, html) { var e = document.createElementNS(NS, 'g'); if (html) e.innerHTML = html; (parent || svg).appendChild(e); return e; }
    var back = g(svg, BACKDROP), horseLayer = g(svg), front = g(svg);
    var hatProp = g(front, HAT_PROP); hatProp.setAttribute('class', 'st-hatprop');
    // The hand is a separate small picture laid over the scene and slid about by the
    // compositor, so moving it does not make the browser repaint the horse.
    var handSvg = document.createElementNS(NS, 'svg');
    handSvg.setAttribute('viewBox', '-270 -120 360 260'); handSvg.setAttribute('class', 'hand'); handSvg.setAttribute('aria-hidden', 'true');
    var handItem = g(handSvg, HAT_PROP), glove = g(handSvg, GLOVE);
    handItem.setAttribute('transform', 'translate(14 -10) rotate(8) scale(.95)');
    handItem.setAttribute('visibility', 'hidden');
    svg.parentNode.appendChild(handSvg);
    var box = { w: 1, h: 1 }, shown = null, lastT = '';
    function measure() { var r = svg.getBoundingClientRect(); box.w = r.width || 1; box.h = r.height || 1; }
    measure(); window.addEventListener('resize', measure);

    var stage = {
      svg: svg, W: W, H: H, horseLayer: horseLayer, front: front,
      hatHome: [116, 420],
      hand: { x: 60, y: 600, present: false, moved: 0, jumped: false, clicks: [] }
    };
    function placeHatProp() { hatProp.setAttribute('transform', 'translate(' + stage.hatHome[0] + ' ' + stage.hatHome[1] + ') rotate(-6)'); }
    placeHatProp();
    stage.showHatProp = function (on) { hatProp.setAttribute('visibility', on ? 'visible' : 'hidden'); };
    stage.setHandItem = function (name) { handItem.setAttribute('visibility', name ? 'visible' : 'hidden'); };
    stage.setHatGlow = function (on) { hatProp.setAttribute('class', on ? 'st-hatprop st-glow' : 'st-hatprop'); };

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
      if (h.present) { var dx = p[0] - h.x, dy = p[1] - h.y; h.moved += Math.sqrt(dx * dx + dy * dy); }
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
      if (shown !== h.present) { shown = h.present; handSvg.style.visibility = shown ? 'visible' : 'hidden'; }
      if (!h.present) return;
      var t = 'translate(' + ((h.x - 270) / W * box.w).toFixed(1) + 'px,' + ((h.y - 120) / H * box.h).toFixed(1) + 'px) rotate(' + (Math.round((tilt || 0) * 2) / 2) + 'deg)';
      if (t !== lastT) { lastT = t; handSvg.style.transform = t; }
    };
    stage.measure = measure;
    return stage;
  };
})();
