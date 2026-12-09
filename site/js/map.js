// The map of the place: where each horse is, and the small things worth a second look.
// Place names are the association's own. The layout is a picture, not a survey.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};

  var ART =
'<defs>' +
  '<linearGradient id="mp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3d3e6"/><stop offset="1" stop-color="#e4efe6"/></linearGradient>' +
  '<linearGradient id="mp-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc56a"/><stop offset="1" stop-color="#6f9f49"/></linearGradient>' +
'</defs>' +
'<rect width="1200" height="675" fill="url(#mp-sky)"/>' +
// the ridge behind, Tilden side
'<path d="M0 128 C150 96 300 120 460 90 C640 58 800 96 960 60 C1060 40 1140 56 1200 44 L1200 240 L0 240 Z" fill="#8fb48a"/>' +
'<path d="M0 176 C200 140 420 168 640 132 C840 100 1020 120 1200 96 L1200 675 L0 675 Z" fill="url(#mp-land)"/>' +
// the Plateau: a pale, wind-combed top
'<path d="M860 150 C930 110 1080 100 1180 124 C1200 160 1180 214 1100 232 C1000 250 890 226 860 150 Z" fill="#b9d58a"/>' +
'<path d="M890 160 C960 130 1070 124 1150 140" fill="none" stroke="#d8e9b0" stroke-width="4" opacity=".8"/>' +
// pastures, as lighter and darker fields
'<path d="M700 250 C800 226 960 250 1010 300 C1000 370 860 400 760 380 C690 350 670 290 700 250 Z" fill="#a6cc72" opacity=".85"/>' +
'<path d="M620 470 C720 440 880 460 930 520 C900 600 740 630 640 600 C580 560 580 500 620 470 Z" fill="#84b558" opacity=".9"/>' +
'<path d="M470 280 C560 256 690 280 720 340 C700 400 580 420 500 396 C450 360 440 310 470 280 Z" fill="#93c264" opacity=".8"/>' +
// the pond
'<path d="M540 330 C590 310 680 316 700 344 C680 372 590 378 548 362 C528 350 528 338 540 330 Z" fill="#8fbdd3"/>' +
'<path d="M556 340 C600 328 660 330 684 344" fill="none" stroke="#e2f0f5" stroke-width="2.5" opacity=".8"/>' +
'<g stroke="#557d37" stroke-width="2.5" stroke-linecap="round"><path d="M536 348l-4-20M544 352l1-22M700 352l5-20M692 356l-1-18"/></g>' +
// oaks
'<g fill="#4f7c47"><circle cx="120" cy="236" r="26"/><circle cx="152" cy="226" r="30"/><circle cx="186" cy="238" r="22"/><circle cx="250" cy="214" r="20"/><circle cx="276" cy="206" r="24"/>' +
'<circle cx="590" cy="196" r="22"/><circle cx="616" cy="186" r="27"/><circle cx="644" cy="198" r="20"/><circle cx="1040" cy="560" r="24"/><circle cx="1070" cy="548" r="30"/><circle cx="1102" cy="562" r="22"/>' +
'<circle cx="60" cy="380" r="22"/><circle cx="86" cy="368" r="27"/><circle cx="700" cy="640" r="24"/><circle cx="730" cy="630" r="28"/><circle cx="430" cy="610" r="18"/></g>' +
// El Toyonal and the tracks between places
'<path d="M0 652 C140 640 260 664 420 640 C520 626 600 650 700 675" fill="none" stroke="#b9b39f" stroke-width="16" stroke-linecap="round"/>' +
'<path d="M0 652 C140 640 260 664 420 640 C520 626 600 650 700 675" fill="none" stroke="#e6e1d0" stroke-width="2" stroke-dasharray="14 12"/>' +
'<g fill="none" stroke="#d9c79a" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 12" opacity=".95">' +
  '<path d="M210 560 C290 520 350 490 420 455"/><path d="M420 455 C480 410 540 380 600 345"/><path d="M420 455 C540 480 660 510 760 545"/>' +
  '<path d="M600 345 C700 320 800 318 880 330"/><path d="M880 330 C940 280 990 220 1030 165"/><path d="M760 545 C820 470 860 400 880 330"/></g>' +
// buildings: red barn, white shed, the Pavilion, the ring
'<g><path d="M250 590 L250 562 L285 544 L320 562 L320 590 Z" fill="#a83a2e"/><path d="M244 564 L285 540 L326 564 L318 568 L285 549 L252 568 Z" fill="#7d2a21"/><rect x="276" y="570" width="18" height="20" fill="#f1e8d8"/></g>' +
'<g><rect x="100" y="452" width="40" height="28" fill="#f4f1e8"/><path d="M96 454 L120 438 L144 454 Z" fill="#c9c3b4"/><rect x="114" y="462" width="10" height="18" fill="#8a7a66"/></g>' +
'<g><path d="M372 428 L372 412 L470 404 L470 420 Z" fill="#8c8f93"/><g stroke="#7b7e83" stroke-width="3"><path d="M378 428 L378 446"/><path d="M420 424 L420 442"/><path d="M464 420 L464 438"/></g><path d="M372 446 L470 438" stroke="#9a9da2" stroke-width="3"/></g>' +
'<ellipse cx="330" cy="344" rx="62" ry="30" fill="#c9b58c" stroke="#8a6a4a" stroke-width="4"/>' +
// fences: the new electric rope up top
'<g fill="none" stroke="#f1ecdd" stroke-width="2" opacity=".9"><path d="M700 250 C800 226 960 250 1010 300"/><path d="M860 150 C880 210 960 240 1100 232"/></g>' +
// the gate and its sign
'<g><path d="M40 600 L40 640" stroke="#7a6248" stroke-width="6"/><path d="M96 596 L96 636" stroke="#7a6248" stroke-width="6"/><rect x="34" y="582" width="68" height="20" rx="3" fill="#f4f1e8" stroke="#7a6248" stroke-width="2"/></g>';

  // a horse-shaped dot for the herd out grazing
  function grazers() {
    var s = '<g>', pts = [[800, 450, '#5a3a22'], [830, 438, '#22201c'], [856, 456, '#b0763a'], [818, 470, '#cfcac0'], [872, 440, '#7a4a2a'], [846, 478, '#3a3a40'], [884, 468, '#c9a66a']];
    pts.forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="11" ry="6" fill="' + p[2] + '"/><path d="M' + (p[0] - 9) + ' ' + (p[1] - 2) + ' l-7 -8 l5 0 l5 6 Z" fill="' + p[2] + '"/>'; });
    return s + '</g>';
  }

  var DETAILS = [
    { id: 'sign', x: 68, y: 566, t: "The sign says Orinda Horse Association. It used to say Orinda Horsemen's Association. The web address still does." },
    { id: 'shed', x: 120, y: 428, t: 'The white shed, home of the work hours book. Catching seven horses before breakfast is not in it. You have checked.' },
    { id: 'barn', x: 340, y: 578, t: 'The red barn. Check the hay as you go: moldy flakes and anything with foxtail seeds get set aside and reported. Feeders know.' },
    { id: 'ring', x: 330, y: 344, t: 'The arena. Usable in the dry season. It is December.' },
    { id: 'girls', x: 170, y: 300, t: "In 1968 about twenty horses and their teenage riders, mostly girls, rode single file across Orinda to a new pasture. One mother followed in a station wagon. This is that pasture." },
    { id: 'pig', x: 505, y: 562, t: "In 1996 a black pig moved in, adopted the Pavilion horses, and played chase with them. Then he left. For years afterwards there were rumored sightings." },
    { id: 'turkeys', x: 560, y: 600, t: 'Turkeys. A lot of turkeys.', snd: 'turkey' },
    { id: 'hill', x: 480, y: 240, t: "The horses used to charge down this hill at feeding time, full speed, and churn the bottom of it to mud. So feeding moved, and the early hay got scattered from trucks." },
    { id: 'heron', x: 668, y: 306, t: 'A great blue heron, standing around. The pond also has California pond turtles, who are not coming on the ride.' },
    { id: 'coyote', x: 760, y: 150, t: 'A coyote, keeping its distance. The horses know coyotes are a bit of a threat. The coyotes know the horses could kick the crap out of them. It works out.', snd: 'coyote' },
    { id: 'hawk', x: 740, y: 70, t: "A hawk. Also up there today: ravens. At dusk, owls.", snd: 'hawk' },
    { id: 'efence', x: 975, y: 262, t: "The Middle Meadow and Plateau fences are getting electric rope. It had its own item on the agenda." },
    { id: 'broom', x: 1070, y: 500, t: 'Coyote brush and Scotch broom. There will be a work party. There is always a work party.' },
    { id: 'herd', x: 842, y: 430, t: 'The rest of the herd, out grazing: about thirty horses in all. Click again to meet them.', herd: true }
  ];
  var PLACES = [
    { id: 'saddling', name: 'Saddling area', x: 200, y: 520, horse: 'mylli', todo: 'Needs his elf hat' },
    { id: 'pavilion', name: 'Pavilion paddock', x: 420, y: 470, horse: 'fancy_ivy', todo: 'Needs her boots' },
    { id: 'beercan', name: 'Beer Can', x: 760, y: 545, horse: 'bachelors', todo: 'Need catching, both of them' },
    { id: 'pond', name: 'Pond Pasture', x: 600, y: 372, horse: 'iskra', todo: 'Will not go past the gate' },
    { id: 'middle', name: 'Middle Meadow', x: 880, y: 330 },
    { id: 'plateau', name: 'The Plateau', x: 1030, y: 172 }
  ];
  var CLUES = [
    null,
    { x: 946, y: 268, t: 'Hoofprints on the far side of the fence. Deep ones. Somebody large has jumped it.' },
    { x: 1000, y: 214, t: 'The mares in the next field are all looking uphill, toward the Plateau. So that is where Reya is.' }
  ];
  var NAMES = { mylli: 'Mylli', fancy_ivy: 'Fancy Ivy', bachelors: 'Buckeye and Smoken Charlie', iskra: 'Iskra', hawkeye: 'Hawkeye', reya: 'Reya' };

  OHP.map = {
    show: function (stage, el, save, api) {
      stage.back.innerHTML = ART + grazers();
      var done = save.done, firstFour = done.mylli && done.fancy_ivy && done.bachelors && done.iskra;
      var html = '';
      function pct(x, y) { return 'data-x="' + x + '" data-y="' + y + '"'; }
      DETAILS.forEach(function (d) { html += '<button type="button" class="spot detail' + (save.seen[d.id] ? ' seen' : '') + '" data-detail="' + d.id + '" ' + pct(d.x, d.y) + ' aria-label="Look closer"></button>'; });
      PLACES.forEach(function (p) {
        html += '<span class="place" ' + pct(p.x, p.y + 44) + '>' + p.name + '</span>';
        if (p.horse) {
          var ok = done[p.horse];
          html += '<button type="button" class="spot horse' + (ok ? ' ready' : '') + '" data-horse="' + p.horse + '" ' + pct(p.x, p.y) + '><b>' + NAMES[p.horse] + '</b><span>' + (ok ? 'Ready' : p.todo) + '</span></button>';
        }
      });
      // Hawkeye: grazing in Middle Meadow until the others are done, then missing, then found on the Plateau
      if (!done.hawkeye) {
        if (!firstFour) html += '<button type="button" class="spot horse later" data-later="hawkeye" ' + pct(880, 330) + '><b>Hawkeye</b><span>Grazing. Leave him for now</span></button>';
        else if (save.clues < 3) {
          html += '<button type="button" class="spot horse missing" data-clue="0" ' + pct(880, 330) + '><b>Hawkeye</b><span>Not where he was</span></button>';
          for (var c = 1; c <= 2; c++) if (save.clues >= c) html += '<button type="button" class="spot clue' + (save.clues > c ? ' seen' : '') + '" data-clue="' + c + '" ' + pct(CLUES[c].x, CLUES[c].y) + ' aria-label="A clue"></button>';
        } else html += '<button type="button" class="spot horse" data-horse="hawkeye" ' + pct(1030, 172) + '><b>Hawkeye</b><span>Found. Already too close</span></button>';
      } else {
        html += '<button type="button" class="spot horse ready" data-horse="hawkeye" ' + pct(950, 152) + '><b>Hawkeye</b><span>Ready</span></button>';
        html += '<button type="button" class="spot horse' + (done.reya ? ' ready' : '') + '" data-horse="reya" ' + pct(1108, 152) + '><b>Reya</b><span>' + (done.reya ? 'Ready' : 'Saved for last') + '</span></button>';
      }
      if (done.reya) html += '<button type="button" class="go ride" id="rideGo">Start the ride</button>';
      el.innerHTML = html; el.className = 'map show';
      Array.prototype.forEach.call(el.querySelectorAll('[data-x]'), function (n) { n.style.left = (n.getAttribute('data-x') / 12) + '%'; n.style.top = (n.getAttribute('data-y') / 6.75) + '%'; });

      var n = api.count();
      api.say(done.reya ? 'Everybody is ready. Start the ride whenever you like.'
        : !done.mylli ? 'This is the place. Start with Mylli, at the saddling area: click him. The small dots are things worth a closer look.'
        : firstFour && !done.hawkeye && save.clues < 3 ? 'Four down. Hawkeye next, in Middle Meadow.'
        : 'Click a horse to go catch it. ' + n + ' of 7 ready.');

      var herdArmed = false;
      el.onclick = function (ev) {
        var b = ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
        api.audio.unlock();
        if (b.id === 'rideGo') { api.ending(); return; }
        var dId = b.getAttribute('data-detail'), hId = b.getAttribute('data-horse'), cl = b.getAttribute('data-clue');
        if (dId) {
          var d = DETAILS.filter(function (x) { return x.id === dId; })[0];
          if (d.herd && herdArmed) { api.herd(); return; }
          herdArmed = !!d.herd;
          api.say(d.t); if (d.snd) api.audio.play(d.snd, { vol: .6 });
          if (!save.seen[d.id]) { save.seen[d.id] = 1; api.store(); b.className += ' seen'; api.log('look', { d: d.id }); }
          return;
        }
        herdArmed = false;
        if (b.getAttribute('data-later')) { api.say(done.mylli ? 'Hawkeye is grazing with his mares and is no trouble to anyone. Do the others first.' : 'Start with Mylli, at the saddling area. He is the horse you can make mistakes on.'); return; }
        if (cl !== null) {
          cl = +cl;
          if (cl === 0) api.say('Hawkeye should be here with his mares. He is not. There is chestnut hair on the top rope of the fence.');
          else api.say(CLUES[cl].t);
          if (save.clues <= cl) {
            save.clues = cl + 1; api.store(); api.log('clue', { n: cl });
            if (save.clues >= 3) { api.say(CLUES[2].t + ' Of course. Hawkeye loves Reya, probably more than any other horse on the place, and he has jumped fences for her before.'); }
            var keep = el.querySelector('.caption-keep');
            setTimeout(function () { var t = document.getElementById('caption').textContent; OHP.map.show(stage, el, save, api); api.say(t); }, 30);
          }
          return;
        }
        if (hId) {
          if (hId !== 'mylli' && !done.mylli) { api.say('Start with Mylli, at the saddling area. He is the horse you can make mistakes on.'); return; }
          if (hId === 'reya' && !done.hawkeye) return;
          api.meet(hId);
        }
      };
    },

    // the ride, seen small against the evening: seven horses and riders in a line along the Plateau
    riders: function (stage) {
      var s = '', cols = ['#1d2236', '#20263b', '#1b2032', '#222840', '#1e2337', '#1a1f30', '#21273c'];
      for (var i = 0; i < 7; i++) {
        var x = 300 + i * 118, y = 470 + (i % 2) * 6 + i * 3, k = .62 + i * .03, c = cols[i];
        s += '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + c + '" stroke="' + c + '">' +
          '<ellipse cx="2" cy="2" rx="50" ry="22" stroke="none"/>' +
          // neck, head and ears
          '<path d="M-24 -14 C-40 -30 -54 -50 -62 -70 L-84 -62 C-80 -44 -68 -18 -46 14 Z" stroke="none"/>' +
          '<path d="M-58 -74 C-74 -76 -94 -62 -110 -44 C-114 -37 -108 -30 -99 -33 C-86 -38 -72 -46 -60 -52 Z" stroke="none"/>' +
          '<path d="M-66 -72 L-64 -90 L-55 -74 Z" stroke="none"/><path d="M-74 -70 L-75 -86 L-66 -72 Z" stroke="none"/>' +
          // legs: near pair straight, far pair a step ahead
          '<g stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-32 16 L-36 44 L-34 70"/><path d="M-18 18 L-10 44 L-14 70"/><path d="M30 14 L38 40 L30 70"/><path d="M42 10 L52 38 L48 70"/></g>' +
          '<path d="M50 -8 C68 0 70 30 60 52" fill="none" stroke-width="9" stroke-linecap="round"/>' +
          // rider
          '<path d="M-12 -16 C-16 -44 -10 -66 2 -68 C14 -66 16 -44 12 -16 Z" stroke="none"/><circle cx="2" cy="-80" r="11" stroke="none"/>' +
          '<path d="M-2 -22 L-16 24" fill="none" stroke-width="9" stroke-linecap="round"/>' +
          (i === 0 ? '<path d="M-78 -78 C-74 -104 -58 -110 -48 -94 L-56 -72 Z" fill="#2f7d3b" stroke="none"/><circle cx="-46" cy="-94" r="5" fill="#e2b23c" stroke="none"/>' : '') +
          '</g>';
      }
      stage.mid.innerHTML = s;
    }
  };
})();
