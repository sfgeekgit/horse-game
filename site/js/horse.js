// A horse drawn in SVG and posed live.
//
// One drawing serves every horse: a "look" (colours, mane, markings, tack) is
// applied to the same rig. The rig is the approved Reya illustration test,
// widened to show the withers, shoulder and the start of the back.
//
// The encounter code sets horse.inp each frame (how tense she is, where the
// hand is, whether she is being scratched) and calls horse.update(dt).
// Every part eases toward its target, so nothing snaps.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var NS = 'http://www.w3.org/2000/svg';

  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(x, a, b) { if (a === undefined) { a = 0; b = 1; } return x < a ? a : x > b ? b : x; }
  function seg(t, pts) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      if (t <= b[0]) return lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0])));
    }
    return pts[pts.length - 1][1];
  }
  function f(n) { return n.toFixed(1); }
  function P(p) { return f(p[0]) + ' ' + f(p[1]); }
  function bez(p0, p1, p2, p3, u) {
    var m = 1 - u;
    return [m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
            m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1]];
  }
  OHP.util = { lerp: lerp, clamp: clamp, seg: seg };

  // Head outline in its own frame: nose to the left, poll at the right.
  var HEAD_D = 'M214 30 C206 12 186 4 166 8 C148 12 128 20 108 27 L46 44 C30 48 16 50 8 58 C-2 66 -6 82 -2 94 C0 100 4 104 8 106 C12 116 26 122 38 116 C46 112 52 106 62 104 C92 104 114 108 132 116 C154 128 192 124 207 98 C215 78 218 52 214 30 Z';

  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (.299 * (n >> 16 & 255) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; }

  function template(k, c, look) {
    var sh = look.shade === undefined ? clamp(1.12 - lum(c.coatMid) * 1.45, .3, 1) : look.shade;
    var blaze = look.blaze ? '<path d="' + look.blaze + '" fill="' + (c.blaze || '#f7f3eb') + '"/>' : '';
    var halter = '';
    if (look.halter) {
      var h = look.halter;
      var strands = ['M74 36 C82 58 80 86 66 106', 'M78 70 C112 80 150 90 178 98', 'M178 98 C150 122 104 116 66 108'], crown = 'M178 98 C196 78 210 54 213 30';
      var rope = function (d) {
        return '<path d="' + d + '" stroke="' + h.dark + '" stroke-width="5.2"/><path d="' + d + '" stroke="' + h.rope + '" stroke-width="3.4"/>' +
          '<path d="' + d + '" stroke="' + h.light + '" stroke-width="1.2" stroke-dasharray="2 5" opacity=".8"/>';
      };
      halter = '<g id="' + k + 'halter" fill="none" stroke-linecap="round">' + strands.map(rope).join('') +
        '<g id="' + k + 'crown">' + rope(crown) + '</g>' +
        '<circle cx="78" cy="70" r="5.2" fill="' + h.rope + '" stroke="' + h.dark + '" stroke-width="1.4"/>' +
        '<circle cx="178" cy="98" r="5.6" fill="' + h.rope + '" stroke="' + h.dark + '" stroke-width="1.4"/>' +
        '<path d="M60 104 C58 112 64 118 70 112 C72 106 66 102 60 104 Z" fill="' + h.rope + '" stroke="' + h.dark + '" stroke-width="1.4"/>' +
        '</g>';
    }
    // white (or other) markings on the face, clipped to the head: blaze, star, snip, a pink nose
    var headMarks = (look.headMarks || []).map(function (m) {
      return '<path d="' + m.d + '" fill="' + m.fill + '"' + (m.opacity ? ' opacity="' + m.opacity + '"' : '') + '/>';
    }).join('');
    return '' +
'<defs>' +
  '<linearGradient id="' + k + 'coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.coatTop + '"/><stop offset=".55" stop-color="' + c.coatMid + '"/><stop offset="1" stop-color="' + c.coatLow + '"/></linearGradient>' +
  '<linearGradient id="' + k + 'coatN" gradientUnits="userSpaceOnUse" x1="260" y1="240" x2="760" y2="700"><stop offset="0" stop-color="' + c.coatTop + '"/><stop offset=".5" stop-color="' + c.coatMid + '"/><stop offset="1" stop-color="' + c.coatLow + '"/></linearGradient>' +
  '<radialGradient id="' + k + 'iris" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="' + c.iris[0] + '"/><stop offset=".7" stop-color="' + c.iris[1] + '"/><stop offset="1" stop-color="' + c.iris[2] + '"/></radialGradient>' +
  '<radialGradient id="' + k + 'hiR"><stop offset="0" stop-color="' + c.hi + '" stop-opacity="1"/><stop offset=".45" stop-color="' + c.hi + '" stop-opacity=".62"/><stop offset="1" stop-color="' + c.hi + '" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="' + k + 'shR"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset=".45" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="' + k + 'mzR"><stop offset="0" stop-color="' + c.muzzle + '" stop-opacity="1"/><stop offset=".62" stop-color="' + c.muzzle + '" stop-opacity=".95"/><stop offset="1" stop-color="' + c.muzzle + '" stop-opacity="0"/></radialGradient>' +
  '<clipPath id="' + k + 'headClip"><path d="' + HEAD_D + '"/></clipPath>' +
  '<clipPath id="' + k + 'bodyClip"><path id="' + k + 'bodyClipP"/></clipPath>' +
  '<clipPath id="' + k + 'eyeClip"><path d="M-10.5 1 C-6 -7.5 5 -8.5 10.5 -2 C6 6.5 -5 7.5 -10.5 1 Z"/></clipPath>' +
'</defs>' +
'<g id="' + k + 'farEar"><path id="' + k + 'farEarP" d="M-12 5 C-16 -26 -7 -58 2 -74 C12 -58 16 -26 12 5 Z" fill="' + c.earFar + '"/></g>' +
'<path id="' + k + 'body" fill="url(#' + k + 'coatN)"/>' +
'<g clip-path="url(#' + k + 'bodyClip)">' +
  '<ellipse id="' + k + 'neckHi" fill="url(#' + k + 'hiR)" opacity=".6"/>' +
  '<ellipse cx="676" cy="566" rx="150" ry="205" fill="url(#' + k + 'hiR)" opacity=".34" transform="rotate(18 676 566)"/>' +
  '<ellipse cx="830" cy="424" rx="230" ry="30" fill="url(#' + k + 'hiR)" opacity=".5"/>' +
  '<g id="' + k + 'marks"></g>' +
  '<g id="' + k + 'dapples"></g>' +
  '<ellipse id="' + k + 'neckLo" fill="url(#' + k + 'shR)" opacity="' + (.5 * sh).toFixed(2) + '"/>' +
  '<ellipse cx="548" cy="540" rx="52" ry="150" fill="url(#' + k + 'shR)" opacity="' + (.42 * sh).toFixed(2) + '" transform="rotate(31 548 540)"/>' +
  '<ellipse cx="900" cy="720" rx="300" ry="130" fill="url(#' + k + 'shR)" opacity="' + (.4 * sh).toFixed(2) + '"/>' +
  '<g id="' + k + 'brand"></g>' +
'</g>' +
'<g id="' + k + 'mane"></g>' +
'<path id="' + k + 'nrope" fill="none" stroke-linecap="round"/>' +
'<path id="' + k + 'nrope2" fill="none" stroke-linecap="round"/>' +
'<path id="' + k + 'lead" fill="none" stroke-linecap="round"/>' +
'<path id="' + k + 'lead2" fill="none" stroke-linecap="round"/>' +
'<g id="' + k + 'head">' +
  '<path d="' + HEAD_D + '" fill="url(#' + k + 'coat)"/>' +
  '<g clip-path="url(#' + k + 'headClip)">' +
    '<ellipse cx="170" cy="80" rx="52" ry="50" fill="url(#' + k + 'hiR)" opacity=".72"/>' +
    '<ellipse cx="92" cy="49" rx="76" ry="15" fill="url(#' + k + 'hiR)" opacity=".62" transform="rotate(-15 92 49)"/>' +
    '<ellipse cx="118" cy="136" rx="80" ry="26" fill="url(#' + k + 'shR)" opacity="' + (.75 * (.4 + .6 * sh)).toFixed(2) + '" transform="rotate(11 118 136)"/>' +
    '<ellipse cx="16" cy="88" rx="40" ry="42" fill="url(#' + k + 'mzR)"/>' +
    blaze + headMarks +
    '<path d="M136 66 C112 74 90 79 66 82" fill="none" stroke="' + c.detail + '" stroke-width="2.6" opacity=".5" stroke-linecap="round"/>' +
    '<path d="M150 116 C174 120 196 108 202 84" fill="none" stroke="' + c.detail + '" stroke-width="2.4" opacity=".4" stroke-linecap="round"/>' +
    '<path d="M202 44 C210 64 208 90 196 110" fill="none" stroke="#000" stroke-width="7" opacity=".16"/>' +
  '</g>' +
  '<path d="M-1 97 C12 103 30 103 44 98 C32 108 12 108 -1 97 Z" fill="#0a0809"/>' +
  '<ellipse id="' + k + 'tongue" cx="6" cy="103" rx="8" ry="3.8" fill="#e79a98" opacity="0"/>' +
  '<g id="' + k + 'lip">' +
    '<path d="M0 98 C4 114 24 124 38 116 C46 112 52 106 62 104 L46 97 C32 103 14 103 0 98 Z" fill="' + c.lipDark + '"/>' +
    '<path d="M1 100 C6 112 20 120 34 117 C40 110 38 104 34 101 C22 104 12 103 1 100 Z" fill="' + c.lipLight + '"/>' +
    '<path d="M1 100 C5 109 12 115 22 118 C25 111 23 106 19 103 C12 103 6 102 1 100 Z" fill="' + c.lipPink + '"/>' +
  '</g>' +
  '<path id="' + k + 'mouthLine" d="M-2 96 C12 102 30 102 45 96" fill="none" stroke="#050406" stroke-width="2" stroke-linecap="round"/>' +
  // the upper lip, a separate piece so it can reach out and wiggle when she is scratched
  '<g id="' + k + 'ulip"><path d="M-3 95 C-9 84 -7 68 3 60 C13 62 20 76 17 92 C12 99 2 100 -3 95 Z" fill="' + c.muzzle + '"/></g>' +
  '<g id="' + k + 'nostril"><path d="M6 72 C9 59 27 60 26 74 C25 85 10 85 6 72 Z" fill="#050406"/><path d="M9 63 C15 56 27 58 30 69" fill="none" stroke="' + c.detail + '" stroke-width="1.8" stroke-linecap="round" opacity=".85"/></g>' +
  halter +
  '<g transform="translate(152 47) scale(' + (look.eyeScale || 1.3) + ')">' +
    '<path d="M-14 -4 C-7 -14 6 -15 15 -6" fill="none" stroke="' + c.hi + '" stroke-width="2.6" stroke-linecap="round" opacity="' + ((look.brow || 0) * .7) + '"/>' +
    '<ellipse cx="0" cy="0" rx="22" ry="17" fill="url(#' + k + 'shR)" opacity=".7"/>' +
    '<path id="' + k + 'worry" d="M-12 -7 C-6 -16 4 -17 13 -9" fill="none" stroke="' + c.detail + '" stroke-width="2" stroke-linecap="round" opacity="0"/>' +
    '<g id="' + k + 'eyeOpen">' +
      '<g clip-path="url(#' + k + 'eyeClip)">' +
        '<rect x="-12" y="-10" width="24" height="20" fill="#f3efe8"/>' +
        '<g id="' + k + 'irisG"><circle cx="0" cy="-.5" r="9.2" fill="url(#' + k + 'iris)"/><ellipse cx="-.5" cy="0" rx="6" ry="3.6" fill="#050305"/><circle cx="-3" cy="-3.2" r="1.9" fill="#fff" opacity=".9"/><circle cx="2.5" cy="2.5" r="1" fill="#fff" opacity=".35"/></g>' +
      '</g>' +
      '<path d="M-10.5 1 C-6 -7.5 5 -8.5 10.5 -2" fill="none" stroke="#050406" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M-10.5 1 C-5 7.5 6 6.5 10.5 -2" fill="none" stroke="#050406" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>' +
    '</g>' +
  '</g>' +
  '<g id="' + k + 'hat" opacity="0"></g>' +
  '<g id="' + k + 'nearEar">' +
    '<path id="' + k + 'nearEarP" d="M-13 6 C-18 -26 -8 -60 2 -78 C13 -60 18 -26 13 6 Z" fill="' + c.earNear + '"/>' +
    '<path id="' + k + 'earIn" d="M-8 0 C-12 -24 -6 -50 1 -66 C5 -48 3 -22 -1 0 Z" fill="' + c.earIn + '"/>' +
    '<path d="M-13 6 C-18 -26 -8 -60 2 -78" fill="none" stroke="' + c.detail + '" stroke-width="1.5" opacity=".7"/>' +
  '</g>' +
  '<g id="' + k + 'forelock">' +
    '<path d="M208 16 C196 2 176 0 160 8 C150 13 142 22 138 34 C148 26 160 21 172 20 C186 19 200 22 208 16 Z" fill="' + c.forelock[0] + '"/>' +
    '<path d="M202 9 C188 0 168 0 154 9 C146 14 140 22 136 30 C150 20 166 15 184 14 Z" fill="' + c.forelock[1] + '"/>' +
    '<path d="M196 15 C182 13 166 18 156 30 C168 24 182 21 196 21 Z" fill="' + c.forelock[2] + '"/>' +
    (look.longForelock ? '<path d="M176 10 C158 14 142 28 132 50 C128 60 130 66 134 60 C142 44 156 30 174 22 Z" fill="' + c.forelock[0] + '"/><path d="M186 12 C170 18 156 32 150 48 C158 38 172 28 188 22 Z" fill="' + c.forelock[1] + '"/>' : '') +
  '</g>' +
'</g>';
  }

  OHP.makeHorse = function (layer, look, place) {
    var k = look.id + '-', c = look.colors;
    var HS = look.headScale || 1.2, BX = 520, BY = 480, L = look.neckLen || 330, POLLX = 207, POLLY = 30;
    var root = document.createElementNS(NS, 'g');
    root.setAttribute('transform', 'translate(' + place.x + ' ' + place.y + ') scale(' + place.s + ')');
    root.innerHTML = template(k, c, look);
    layer.appendChild(root);
    function $(n) { return root.querySelector('#' + k + n); }

    var head = $('head'), body = $('body'), bodyClip = $('bodyClipP'), mane = $('mane'), nearEar = $('nearEar'), farEar = $('farEar'),
        eyeOpen = $('eyeOpen'), irisG = $('irisG'), worry = $('worry'), nostril = $('nostril'), lip = $('lip'), ulip = $('ulip'), tongue = $('tongue'),
        mouthLine = $('mouthLine'), earIn = $('earIn'), neckHi = $('neckHi'), neckLo = $('neckLo'), brand = $('brand'),
        lead = $('lead'), lead2 = $('lead2'), hat = $('hat'), nearEarP = $('nearEarP'), farEarP = $('farEarP'),
        marksG = $('marks'), dapplesG = $('dapples'), nrope = $('nrope'), nrope2 = $('nrope2'), halterG = look.halter ? $('halter') : null, crownG = look.halter ? $('crown') : null;
    var ARCH = look.neckArch === undefined ? 1 : look.neckArch, THICK = look.neckThick || 0;

    // ---- markings on the body. bodyMarks are fixed shapes (shoulder, back, barrel). neckMarks are
    // drawn in the neck's own coordinates so they ride with the neck as it moves: u runs from the
    // poll (0) to the withers (1) and on over the shoulder (to about 1.3); v from the crest (0) to
    // the underline (1).
    function mkIn(parent, attrs) { var e = document.createElementNS(NS, attrs.tag || 'path'); for (var a in attrs) if (a !== 'tag') e.setAttribute(a, attrs[a]); parent.appendChild(e); return e; }
    (look.bodyMarks || []).forEach(function (m) { mkIn(marksG, { d: m.d, fill: m.fill, opacity: m.opacity || 1 }); });
    var neckMarks = (look.neckMarks || []).map(function (m) { return { pts: m.pts, el: mkIn(marksG, { fill: m.fill, opacity: m.opacity || 1 }) }; });
    // dapples: soft lighter spots, scattered by a fixed seed so they are the same every time
    var dapN = [], D = look.dapples;
    if (D) {
      var seed = D.seed || 7, rnd = function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      var r0 = (D.r || [5, 9])[0], r1 = (D.r || [5, 9])[1], keep = D.density === undefined ? .7 : D.density;
      for (var gu = .16; gu < 1.0; gu += .11) for (var gv = .2; gv < .9; gv += .17) {
        if (rnd() > keep) continue;
        dapN.push({ u: gu + (rnd() - .5) * .08, v: gv + (rnd() - .5) * .12, el: mkIn(dapplesG, { tag: 'circle', r: (r0 + rnd() * (r1 - r0)).toFixed(1), fill: D.fill, opacity: D.opacity || .2 }) });
      }
      for (var gx = 612; gx < 1060; gx += 44) for (var gy = 436; gy < 700; gy += 38) {
        if (rnd() > keep) continue;
        mkIn(dapplesG, { tag: 'circle', cx: (gx + (rnd() - .5) * 30).toFixed(0), cy: (gy + (rnd() - .5) * 26).toFixed(0), r: (r0 + rnd() * (r1 - r0)).toFixed(1), fill: D.fill, opacity: D.opacity || .2 });
      }
    }

    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches);

    // ---- mane, built along the crest each frame
    var M = look.mane;
    function mk(fill, stroke, sw, op) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('fill', fill || 'none');
      if (stroke) { p.setAttribute('stroke', stroke); p.setAttribute('stroke-width', sw); p.setAttribute('stroke-linecap', 'round'); }
      if (op) p.setAttribute('opacity', op);
      mane.appendChild(p); return p;
    }
    var massW = M.light ? mk(M.light) : null, massB = mk(M.dark), massG = M.light ? mk(M.gray) : null, massO = M.over ? mk(M.over) : null;
    var N = 40, SPLIT = M.split, st = [];
    for (var i = 0; i < N; i++) {
      var u = .02 + .95 * i / (N - 1), dark = u < SPLIT;
      st.push({ u: u, dark: dark,
        len: (M.len[0] + M.len[1] * Math.sin(Math.PI * Math.min(1, u * 1.05)) + M.len[2] * (Math.sin(i * .9) + .55 * Math.sin(i * 2.3 + 1))),
        ph: i * 1.3,
        el: mk(null, dark ? M.strandDark : M.strandLight, dark ? 1.5 : 2, (i % 2 === 0) ? (dark ? .7 : .75) : 0) });
    }
    function massPath(pts, i0, i1, nx, ny) {
      var d = 'M' + f(pts[i0].b[0] + nx * 5) + ' ' + f(pts[i0].b[1] + ny * 5), s = M.scallop || 1;
      for (var i = i0 + 1; i <= i1; i++) d += ' L' + f(pts[i].b[0] + nx * 5) + ' ' + f(pts[i].b[1] + ny * 5);
      for (var j = i1; j >= i0; j--) {
        var T = pts[j].t; d += ' Q' + f(T[0] + 9 * s) + ' ' + f(T[1] - 26 * s) + ' ' + P(T);
        if (j > i0) { var T2 = pts[j - 1].t, vx = (T[0] + T2[0]) / 2 + 1, vy = Math.min(T[1], T2[1]) - 20 * s; d += ' Q' + f(T[0] - 5 * s) + ' ' + f(T[1] - 14 * s) + ' ' + f(vx) + ' ' + f(vy); }
      }
      var b0 = pts[i0].b, t0 = pts[i0].t;
      d += ' Q' + f(t0[0] - 12 * s) + ' ' + f((b0[1] + t0[1]) / 2) + ' ' + f(b0[0] + nx * 5) + ' ' + f(b0[1] + ny * 5) + ' Z';
      return d;
    }

    // ---- a mustang's freeze mark: a row of white angle symbols on the near side of the neck
    if (look.brand) {
      var glyphs = ['M0 0 L0 9 L7 9', 'M0 9 L4 0 L8 9', 'M0 0 L7 0 L7 9', 'M0 9 L0 0 L7 0 M0 9 L7 9', 'M0 0 L7 4.5 L0 9', 'M7 0 L0 0 L0 9', 'M0 0 L0 9 M0 4.5 L7 4.5', 'M0 9 L7 9 L7 0'];
      var bh = '';
      for (var gI = 0; gI < glyphs.length; gI++) bh += '<path d="' + glyphs[gI] + '" transform="translate(' + (gI * 12.5) + ' 0)"/>';
      brand.innerHTML = '<g fill="none" stroke="#efece4" stroke-width="2.6" stroke-linejoin="miter" stroke-linecap="square" opacity=".92">' + bh + '</g>';
    }

    // ---- costume: the elf hat, drawn in the head's frame so it rides on the poll
    if (look.hat) {
      hat.innerHTML =
        '<path d="M172 6 C188 -36 240 -54 282 -32 C308 -16 316 10 303 34 C300 16 288 2 270 4 C250 8 236 26 228 48 Z" fill="#2f7d3b"/>' +
        '<path d="M270 4 C288 2 300 16 303 34 C314 12 308 -14 284 -30 C282 -16 278 -4 270 4 Z" fill="#256a30"/>' +
        '<path d="M196 -14 C214 -32 244 -40 270 -30" fill="none" stroke="#58ad63" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M170 8 C188 6 214 22 230 48" fill="none" stroke="#8f241b" stroke-width="17" stroke-linecap="round"/>' +
        '<path d="M170 8 C188 6 214 22 230 48" fill="none" stroke="#c23a2e" stroke-width="13.5" stroke-linecap="round"/>' +
        '<path d="M170 8 C188 6 214 22 230 48" fill="none" stroke="#f4ead2" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="1 9"/>' +
        '<g id="' + k + 'bell"><circle cx="0" cy="9" r="9" fill="#e2b23c" stroke="#9a7417" stroke-width="1.6"/><path d="M-6 11 L6 11" stroke="#7a5a10" stroke-width="2" stroke-linecap="round"/><circle cx="-3" cy="5" r="2.2" fill="#fff3c4" opacity=".9"/></g>';
    }
    var bell = look.hat ? $('bell') : null;

    // ---- pose
    var horse = {
      el: root, look: look, reduce: reduce,
      // inputs, set by whoever drives the horse
      // halter: 0 none, 1 lead rope over the neck, 2 noseband on, 3 on and fastened
      inp: { tension: .1, pinned: false, hand: null, attention: 0, reach: 0, enjoy: 0, away: 0, chewing: false, hat: false, halter: look.halter && look.halterOn !== false ? 3 : 0, look: null },
      cur: null, time: 0, chewT: -1, blowT: -1, sniffing: 0
    };

    function target() {
      var I = horse.inp, t = clamp(I.tension);
      var e = seg(t, [[0, 96], [.3, 48], [.7, 30], [1, 16]]);
      var o = {
        neck: lerp(38, 62, t), head: lerp(-58, -38, t),
        earN: I.pinned ? 150 : e, earF: I.pinned ? 144 : (t < .3 ? e - 24 : e - 9),
        eye: I.pinned ? .8 : lerp(.55, 1.14, t), scl: clamp((t - .68) / .32), nos: lerp(.85, 1.26, t),
        lip: lerp(3.2, 0, clamp(t / .4)), wor: clamp((t - .5) / .4), ulip: 0, irisX: 0, irisY: 0
      };
      // being scratched somewhere good: neck out, nose forward, eye half shut, upper lip reaching
      var en = clamp(I.enjoy);
      if (en > 0) {
        o.neck = lerp(o.neck, 43, en * .8); o.head = lerp(o.head, -33, en * .85);
        o.eye = lerp(o.eye, .34, en * .8); o.ulip = en; o.lip = lerp(o.lip, 4.5, en);
        o.earN = lerp(o.earN, 104, en * .7); o.earF = lerp(o.earF, 84, en * .7);
      }
      // in the hat, his ears stand up so the elf ears show
      if (I.hat) { o.earN = Math.min(o.earN, 34); o.earF = Math.min(o.earF, 16); }
      // head lifted and tipped away from a hand she is not ready for
      var aw = clamp(I.away);
      if (aw > 0) { o.neck += 9 * aw; o.head += 15 * aw; o.eye = Math.max(o.eye, lerp(o.eye, 1.05, aw)); }
      // attention: the near ear and the eye go to the hand
      if (I.hand && !I.pinned) {
        var ph = I.hand, at = clamp(I.attention);
        var base = horse.toScene(horse._earBase || [300, 300]);
        var a = (horse.cur ? horse.cur.head : o.head) * Math.PI / 180;
        var dx = ph[0] - base[0], dy = ph[1] - base[1];
        // into the head's own frame, where "up" is straight out of the top of the skull
        var lx = dx * Math.cos(-a) - dy * Math.sin(-a), ly = dx * Math.sin(-a) + dy * Math.cos(-a);
        var th = Math.atan2(lx, -ly) * 180 / Math.PI;          // 0 = straight up, +90 = back along the neck
        if (th < -150) th += 360;
        th = clamp(th, -22, 118);
        o.earN = lerp(o.earN, th, at * .85);
        o.earF = lerp(o.earF, th - 10, at * .35);
        var dl = Math.sqrt(lx * lx + ly * ly) || 1;
        o.irisX = clamp(lx / dl, -1, 1) * 2.2 * at; o.irisY = clamp(ly / dl, -1, 1) * 1.2 * at;
        // reaching the nose toward a hand held out to sniff
        var rc = clamp(I.reach);
        if (rc > 0) {
          var poll = horse._poll || [0, 0], pS = horse.toScene(poll);
          var want = Math.atan2(ph[1] - pS[1], ph[0] - pS[0]) * 180 / Math.PI - 163.8;
          while (want < -180) want += 360; while (want > 180) want -= 360;
          o.head = lerp(o.head, clamp(want, -78, -18), rc * .55);
          o.ulip = Math.max(o.ulip, rc * .45); o.nos = Math.max(o.nos, 1.12);
        }
      }
      return o;
    }

    horse.toScene = function (p) { return [place.x + p[0] * place.s, place.y + p[1] * place.s]; };
    horse.place = place;
    horse.setPlace = function (x, y, sc) {
      place.x = x; if (y !== undefined) place.y = y; if (sc !== undefined) place.s = sc;
      put(root, 'transform', 'translate(' + f(place.x) + ' ' + f(place.y) + ') scale(' + place.s + ')');
    };

    // Write an attribute only when it has changed. Most frames most things have not, and leaving
    // the page alone is what lets the browser skip redrawing the horse.
    function put(e, name, val) {
      var cch = e._c || (e._c = {});
      val = String(val);
      if (cch[name] === val) return;
      cch[name] = val; e.setAttribute(name, val);
    }
    function q(n, step) { return Math.round(n / step) * step; }

    // an ellipse lying along the line a-b: a cheap stand-in for a blurred stroke
    function layEllipse(e, a, b, ry, pad) {
      var cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ex = b[0] - a[0], ey = b[1] - a[1];
      put(e, 'cx', f(cx)); put(e, 'cy', f(cy)); put(e, 'rx', f(Math.sqrt(ex * ex + ey * ey) / 2 + pad)); put(e, 'ry', ry);
      put(e, 'transform', 'rotate(' + f(Math.atan2(ey, ex) * 180 / Math.PI) + ' ' + f(cx) + ' ' + f(cy) + ')');
    }

    function draw(time) {
      var cur = horse.cur, I = horse.inp;
      var phi = q(cur.neck, .05) * Math.PI / 180, bob = reduce || horse.walking ? 0 : q(Math.sin(time * 1.1) * 1.4, .5), hd = q(cur.head, .05);
      var wb = horse.walking && !reduce ? q(Math.sin(time * 9) * 5 * horse.walking, .5) : 0;
      put(root, 'transform', 'translate(' + f(place.x) + ' ' + f(place.y + wb) + ') scale(' + place.s + ')');
      var Px = BX - L * Math.cos(phi), Py = BY - L * Math.sin(phi) + bob;
      var a = hd * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      function hw(x, y) { var dx = (x - POLLX) * HS, dy = (y - POLLY) * HS; return [Px + dx * ca - dy * sa, Py + dx * sa + dy * ca]; }
      horse._hw = hw; horse._poll = [Px, Py]; horse._earBase = hw(196, 14);
      put(head, 'transform', 'translate(' + f(Px) + ' ' + f(Py) + ') rotate(' + hd.toFixed(2) + ') scale(' + HS + ') translate(' + (-POLLX) + ' ' + (-POLLY) + ')');

      var cs = hw(212, 22), th = hw(190, 126), W = [626, 398], U = [420 + (Px - 299) * .55 - 26 * THICK, 575 + 16 * THICK];
      var dx = W[0] - cs[0], dy = W[1] - cs[1], dl = Math.sqrt(dx * dx + dy * dy), nx = dy / dl, ny = -dx / dl;
      var c1 = [cs[0] + dx * .3 + nx * 34 * ARCH, cs[1] + dy * .3 + ny * 34 * ARCH], c2 = [cs[0] + dx * .7 + nx * 30 * ARCH, cs[1] + dy * .7 + ny * 30 * ARCH];
      var vx = th[0] - U[0], vy = th[1] - U[1], vl = Math.sqrt(vx * vx + vy * vy), px = vy / vl, py = -vx / vl;
      var u1 = [U[0] + vx * .35 + px * 10, U[1] + vy * .35 + py * 10], u2 = [U[0] + vx * .8 - px * 26, U[1] + vy * .8 - py * 26];
      // crest, withers, the back running off to the right, then the chest and the underline of the neck
      var d = 'M' + P(cs) + ' C' + P(c1) + ' ' + P(c2) + ' ' + P(W) +
        ' C664 408 716 430 790 430 C880 430 960 412 1060 404 L1060 800 L' + f(U[0] + 30) + ' 800' +
        ' C' + f(U[0] + 22) + ' 720 ' + f(U[0] - 8) + ' 630 ' + P(U) + ' C' + P(u1) + ' ' + P(u2) + ' ' + P(th) + ' Z';
      put(body, 'd', d); put(bodyClip, 'd', d);
      var m1 = [lerp(cs[0], th[0], .36), lerp(cs[1], th[1], .36)], m2 = [lerp(W[0], U[0], .34), lerp(W[1], U[1], .34)];
      layEllipse(neckHi, m1, m2, 46, 30);
      var l1 = [lerp(cs[0], th[0], .97), lerp(cs[1], th[1], .97)], l2 = [lerp(W[0], U[0], .96), lerp(W[1], U[1], .96)];
      layEllipse(neckLo, [l1[0] + 12, l1[1]], l2, 34, 4);

      // a point given in neck coordinates (see neckMarks above)
      function Nk(u, v) {
        var uu = Math.min(u, 1), cP = bez(cs, c1, c2, W, uu), uP = bez(th, u2, u1, U, uu);
        var x = lerp(cP[0], uP[0], v), y = lerp(cP[1], uP[1], v);
        if (u > 1) { x += (u - 1) * 300; y += (u - 1) * (110 + 90 * v); }
        return [x, y];
      }
      horse._Nk = Nk;
      for (var mi = 0; mi < neckMarks.length; mi++) {
        var mp = neckMarks[mi].pts, n = mp.length, sp = [], dM = '';
        for (var mj = 0; mj < n; mj++) sp.push(Nk(mp[mj][0], mp[mj][1]));
        for (mj = 0; mj < n; mj++) {
          var pa = sp[mj], pb = sp[(mj + 1) % n], mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2;
          dM += (mj ? ' Q' + P(pa) + ' ' : 'M') + (mj ? '' : '') + (mj ? f(mx) + ' ' + f(my) : f(mx) + ' ' + f(my));
        }
        dM += ' Q' + P(sp[0]) + ' ' + f((sp[0][0] + sp[1][0]) / 2) + ' ' + f((sp[0][1] + sp[1][1]) / 2) + ' Z';
        put(neckMarks[mi].el, 'd', dM);
      }
      for (var dk = 0; dk < dapN.length; dk++) { var dp = Nk(dapN[dk].u, dapN[dk].v); put(dapN[dk].el, 'cx', f(dp[0])); put(dapN[dk].el, 'cy', f(dp[1])); }

      // mane
      var pts = [], split = 0, tx = dx / dl, ty = dy / dl;
      if (M.side === 'far') {
        // lying on the far side: what shows is a soft, uneven ridge of hair standing off the crest
        var dF = '';
        for (var i = 0; i < N; i++) {
          var s = st[i], b = bez(cs, c1, c2, W, s.u), sw = reduce ? 0 : q(Math.sin(time * 1.25 + s.ph) * .8, .4);
          var t = [b[0] + nx * s.len + tx * (s.len * .7 + sw), b[1] + ny * s.len + ty * (s.len * .7 + sw)];
          pts.push({ b: b, t: t });
          dF += (i ? ' L' : 'M') + f(b[0] - nx * 4) + ' ' + f(b[1] - ny * 4);
          if (i % 2 === 0) put(s.el, 'd', 'M' + f(b[0]) + ' ' + f(b[1]) + ' L' + f(lerp(b[0], t[0], .8)) + ' ' + f(lerp(b[1], t[1], .8)));
        }
        dF += ' L' + P(pts[N - 1].t);
        for (var j = N - 1; j > 0; j--) dF += ' Q' + P(pts[j].t) + ' ' + f((pts[j].t[0] + pts[j - 1].t[0]) / 2) + ' ' + f((pts[j].t[1] + pts[j - 1].t[1]) / 2);
        dF += ' L' + P(pts[0].t) + ' Z';
        put(massB, 'd', dF);
      } else {
        for (var i2 = 0; i2 < N; i2++) {
          var s2 = st[i2], b2 = bez(cs, c1, c2, W, s2.u), sw2 = reduce ? 0 : q(Math.sin(time * 1.25 + s2.ph) * 2.4, .6);
          var t2 = [b2[0] - 10 * (M.lean === undefined ? 1 : M.lean) + sw2 * 1.5 + (6 + (M.wave || 0)) * Math.sin(i2 * .9 + .6), b2[1] + s2.len];
          pts.push({ b: b2, t: t2 }); if (s2.dark) split = i2;
          put(s2.el, 'd', 'M' + f(b2[0]) + ' ' + f(b2[1] + 2) + ' C' + f(b2[0] - 12 + sw2 + (M.wave || 0) * Math.sin(i2 * 1.7)) + ' ' + f(b2[1] + s2.len * .4) + ' ' + f(t2[0] + 2 - (M.wave || 0) * Math.sin(i2 * 1.7)) + ' ' + f(t2[1] - s2.len * .3) + ' ' + f(t2[0] + 2) + ' ' + f(t2[1] - 8));
        }
        if (massW) {
          put(massW, 'd', massPath(pts, split, N - 1, nx, ny));
          put(massG, 'd', massPath(pts, split, Math.min(N - 1, split + 2), nx, ny));
          put(massB, 'd', massPath(pts, 0, split, nx, ny));
        } else put(massB, 'd', massPath(pts, 0, N - 1, nx, ny));
        if (massO) {
          var po = [];
          for (var i3 = 0; i3 < N; i3++) { var pb = pts[i3].b, ptt = pts[i3].t, kk = .5 + .16 * Math.sin(i3 * 1.9 + 2); po.push({ b: pb, t: [lerp(pb[0], ptt[0], kk) + 7 * Math.sin(i3 * 1.3), lerp(pb[1], ptt[1], kk)] }); }
          put(massO, 'd', massPath(po, 0, N - 1, nx, ny));
        }
      }

      // freeze mark: sits under the crest about a third of the way down the neck, following its line
      if (look.brand) {
        var b0 = bez(cs, c1, c2, W, .30), b1 = bez(cs, c1, c2, W, .36);
        var ang = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) * 180 / Math.PI;
        put(brand, 'transform', 'translate(' + f(b0[0] - nx * 46) + ' ' + f(b0[1] - ny * 46) + ') rotate(' + f(ang) + ')');
      }

      // anchors, in the horse's own coordinates, for whoever needs to know where things are
      // the near ear turns, so anything said to be "at his ears" has to turn with it: t is how far up the ear from its root
      var eth = cur.earN * Math.PI / 180, esn = Math.sin(eth), ecs = Math.cos(eth);
      function ear(t) { return hw(196 + t * esn, 14 - t * ecs); }
      var fth = cur.earF * Math.PI / 180, fsn = Math.sin(fth), fcs = Math.cos(fth);
      function earFar(t) { return hw(180 + t * fsn, 9 - t * fcs); }
      horse.A = {
        nose: hw(2, 82), sniff: hw(-20, 90), muzzle: hw(22, 84), faceA: hw(62, 68), faceB: hw(166, 58), eye: hw(152, 47),
        forehead: hw(150, 18), poll: [Px, Py], ears: ear(42), earA: ear(24), earB: ear(70), earFA: earFar(26), earFB: earFar(66), chin: hw(64, 110), hatSpot: ear(20),
        neckA: [lerp(cs[0], th[0], .5), lerp(cs[1], th[1], .5)], neckB: [lerp(W[0], U[0], .42), lerp(W[1], U[1], .42)],
        maneBase: (function () { var q = bez(cs, c1, c2, W, .86); return [q[0] - nx * 30, q[1] - ny * 30]; })(),
        withers: W, shoulder: [668, 556], chest: [U[0] + 40, 690], neckTop: Nk(.22, .38), throat: th
      };

      // ears
      var flick = 0;
      if (!reduce && !I.pinned && I.tension < .7) { var cc = (time + (look.phase || 0)) % 7.3; if (cc > 5.2 && cc < 6.1) flick = Math.sin((cc - 5.2) / .9 * Math.PI) * 26 * (1 - clamp(I.attention)); }
      put(nearEar, 'transform', 'translate(196 14) rotate(' + f(q(cur.earN + flick, .25)) + ')');
      var fe = hw(180, 9);
      put(farEar, 'transform', 'translate(' + P(fe) + ') rotate(' + f(hd + q(cur.earF, .25)) + ') scale(' + HS + ')');
      put(earIn, 'opacity', f(clamp(1.25 - cur.earN / 90)));

      // eye: blinks come less often the more worried she is
      var blink = 1;
      if (!reduce) { var period = lerp(3.6, 9.5, clamp(I.tension * 1.4)); var bl = (time + 1.3) % period; if (bl < .16) blink = Math.abs(bl - .08) / .08; }
      if (horse.blinkT >= 0) { var bt = time - horse.blinkT; if (bt < .22) blink = Math.min(blink, Math.abs(bt - .11) / .11); else horse.blinkT = -1; }
      put(eyeOpen, 'transform', 'scale(1 ' + (cur.eye * blink).toFixed(3) + ')');
      put(irisG, 'transform', 'translate(' + f(-3.2 * cur.scl + cur.irisX) + ' ' + f(cur.irisY) + ') scale(' + (1 - .12 * cur.scl).toFixed(3) + ')');
      put(worry, 'opacity', f(cur.wor * .9));

      // nostril: breathing, quicker when worried, fluttering when she sniffs or blows
      var br = reduce ? 0 : q(Math.sin(time * (1.6 + cur.wor * 2.4)) * .05 * (1 + cur.wor), .01);
      if (horse.sniffing > 0 && !reduce) br += Math.abs(Math.sin(time * 13)) * .16 * horse.sniffing;
      if (horse.blowT >= 0) { var wt = time - horse.blowT; if (wt > 1.3) horse.blowT = -1; else br += Math.sin(wt / 1.3 * Math.PI) * .22 + (reduce ? 0 : Math.sin(wt * 38) * .04); }
      put(nostril, 'transform', 'translate(16 72) scale(' + (cur.nos + br).toFixed(3) + ') translate(-16 -72)');

      // mouth: idle chewing, lick and chew, the reaching upper lip
      var ch = 0, tg = 0;
      if (horse.chewT >= 0) {
        var ct = time - horse.chewT;
        if (ct < 0) { /* not yet */ } else if (ct > 2.4) horse.chewT = -1;
        else { ch = Math.max(0, Math.sin(ct * 9)) * 3.2 * (1 - ct / 2.6); tg = (ct > .25 && ct < 1.5) ? Math.max(0, Math.sin((ct - .25) * 7.5)) : 0; }
      } else if (I.chewing && !reduce) {
        ch = Math.max(0, Math.sin(time * 6.2)) * 1.7 * (.6 + .4 * Math.sin(time * .7));
      }
      put(lip, 'transform', 'rotate(' + f(-(cur.lip * .9 + ch * 1.6)) + ' 62 104)');
      put(mouthLine, 'opacity', ch > 0.4 ? 0 : 1);
      put(tongue, 'opacity', f(tg)); put(tongue, 'cx', f(8 - tg * 8));
      var wig = reduce ? 0 : Math.sin(time * 11) * 7 * cur.ulip;
      put(ulip, 'transform', 'translate(' + f(-7 * cur.ulip) + ' ' + f(3 * cur.ulip) + ') rotate(' + f(wig - 8 * cur.ulip) + ' 14 80)');

      // halter and lead rope, by stage
      if (look.halter) {
        var hs = I.halter | 0, sway = reduce ? 0 : q(Math.sin(time * .9) * 5, 1), H = look.halter;
        put(halterG, 'display', hs >= 2 ? 'inline' : 'none'); put(crownG, 'display', hs >= 3 ? 'inline' : 'none');
        if (hs >= 3) {
          var ck = hw(64, 112);
          var dd;
          if (I.leadTo) {
            var lx = (I.leadTo[0] - place.x) / place.s, ly = (I.leadTo[1] - place.y) / place.s, slack = Math.max(20, 110 - Math.abs(lx - ck[0]) * .25);
            dd = 'M' + P(ck) + ' Q' + f((ck[0] + lx) / 2) + ' ' + f(Math.max(ck[1], ly) + slack) + ' ' + f(lx) + ' ' + f(ly);
          } else dd = 'M' + P(ck) + ' C' + f(ck[0] + 4 + sway) + ' ' + f(ck[1] + 60) + ' ' + f(ck[0] - 14 + sway) + ' ' + f(ck[1] + 150) + ' ' + f(ck[0] - 6) + ' 820';
          put(lead, 'd', dd); put(lead2, 'd', dd);
        } else { put(lead, 'd', ''); put(lead2, 'd', ''); }
        put(lead, 'stroke', H.leadDark); put(lead, 'stroke-width', 7.5); put(lead2, 'stroke', H.lead); put(lead2, 'stroke-width', 5);
        if (hs === 1 || hs === 2) {
          // the lead rope laid over the neck first, a hand's width behind the ears, both ends hanging
          var ra = Nk(.2, -.03), rb = Nk(.22, .5), rc = Nk(.2, 1.03);
          var dr = 'M' + P(ra) + ' Q' + f(rb[0] - 16) + ' ' + f(rb[1]) + ' ' + P(rc) + ' C' + f(rc[0] - 6 + sway) + ' ' + f(rc[1] + 60) + ' ' + f(rc[0] + 8 + sway) + ' ' + f(rc[1] + 130) + ' ' + f(rc[0] - 4) + ' ' + f(rc[1] + 190);
          put(nrope, 'd', dr); put(nrope2, 'd', dr);
        } else { put(nrope, 'd', ''); put(nrope2, 'd', ''); }
        put(nrope, 'stroke', H.leadDark); put(nrope, 'stroke-width', 7.5); put(nrope2, 'stroke', H.lead); put(nrope2, 'stroke-width', 5);
      }

      // hat
      if (look.hat) {
        var on = I.hat ? 1 : 0;
        put(hat, 'opacity', on);
        if (bell) { var swB = reduce ? 0 : q(Math.sin(time * 2.2) * 10, 1) + (horse.jingle || 0) * Math.sin(time * 24) * 16; put(bell, 'transform', 'translate(303 34) rotate(' + f(swB) + ')'); }
        put(nearEarP, 'fill', on ? '#2f7d3b' : c.earNear); put(farEarP, 'fill', on ? '#256a30' : c.earFar);
        put(earIn, 'fill', on ? '#c23a2e' : c.earIn);
      }
    }

    horse.update = function (dt) {
      horse.time += dt;
      var tg = target(), k = 1 - Math.exp(-dt * 5.5), ke = 1 - Math.exp(-dt * 9);
      if (!horse.cur || reduce) horse.cur = tg;
      else for (var key in tg) horse.cur[key] = lerp(horse.cur[key], tg[key], (key === 'earN' || key === 'earF') ? ke : k);
      if (horse.jingle) horse.jingle = Math.max(0, horse.jingle - dt * 1.5);
      draw(horse.time);
    };
    horse.snap = function () { horse.cur = null; horse.update(0); horse.cur = target(); draw(horse.time); };
    horse.lickChew = function (delay) { horse.chewT = horse.time + (delay || 0); };
    horse.blow = function () { horse.blowT = horse.time; };
    horse.blink = function () { horse.blinkT = horse.time; };
    horse.blinkT = -1;

    // Where the parts of the horse are right now, in scene coordinates, as simple shapes.
    // Each zone is a circle or a capsule; the encounter measures the hand against them.
    horse.zones = function () {
      var A = horse.A, s = place.s, S = horse.toScene;
      return [
        { name: 'ears', kind: 'ears', a: S(A.earA), b: S(A.earB), r: 27 * s },
        { name: 'earFar', kind: 'ears', a: S(A.earFA), b: S(A.earFB), r: 23 * s },
        { name: 'muzzle', kind: 'muzzle', a: S(A.muzzle), r: 46 * s },
        { name: 'face', kind: 'face', a: S(A.faceA), b: S(A.faceB), r: 53 * s },
        { name: 'mane', kind: 'mane', a: S(A.maneBase), r: 52 * s },
        { name: 'neck', kind: 'neck', a: S(A.neckA), b: S(A.neckB), r: 74 * s },
        { name: 'shoulder', kind: 'shoulder', a: S(A.shoulder), r: 118 * s },
        { name: 'chest', kind: 'shoulder', a: S(A.chest), r: 70 * s }
      ];
    };
    horse.point = function (name) { return horse.toScene(horse.A[name]); };

    horse.snap();
    return horse;
  };
})();
