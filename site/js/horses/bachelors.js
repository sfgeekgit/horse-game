// Buckeye and Smoken Charlie: the bachelors. You only need to halter Buckeye, but you cannot
// do one of these two without the other. Charlie hangs his head over Buckeye's back and makes
// his feelings known until somebody scratches him too.
(function () {
  'use strict';
  var OHP = window.OHP, kit = OHP.kit;
  OHP.horses = OHP.horses || {};
  var B_PLACE = { x: 300, y: 52, s: .9 }, C_PLACE = { x: 690, y: -44, s: .76 };

  function charlieHit(c) {
    var ch = c.v.charlie, h = kit.hand(c);
    if (!c.stage.hand.present || h[1] > B_PLACE.y + 395 * B_PLACE.s) return false;      // below Buckeye's back he is behind Buckeye
    var z = ch.zones();
    for (var i = 2; i < 5; i++) if (OHP.sdist(z[i], h) <= 6) return true;                  // face, mane, neck (the game asks for his neck)
    return false;
  }

  var steps = [
    { id: 'meet',
      say: 'Buckeye is the near one: a senior horse, probably off a working ranch, who likes a slow day. You only need a halter on him. Walk up the way Mylli taught you, let him sniff your hand, and scratch his neck.',
      hint: 'Slowly up to his nose and hold still for the sniff. Then rub his neck or shoulder.',
      mark: 'sniff',
      until: function (s) { return s.sniffed && (s.rub.neck + s.rub.shoulder + s.rub.mane) > 240; } },
    { id: 'charlie',
      say: 'You cannot do one of these two without the other. Charlie has his head over Buckeye\'s back: give him a scratch on the neck, slowly.',
      hint: 'Charlie is the pale horse behind, with his head over Buckeye\'s back. Rub his neck, slowly.',
      mark: function (c) { return c.v.charlie.point('neckA'); }, markNow: true,
      enter: function (c) { c.v.fret = 1; },
      until: function (s, c) { return c.flag('metCharlie') && !c.v.needs; } }
  ].concat(kit.haltering({
    pick: 'Buckeye\'s halter is on the post. Click it to pick it up.',
    sniff: 'Let him sniff it. He has seen a thousand halters, and he would still like to be asked.',
    sniffed: 'Sniffed. He has no objection.',
    rope: 'Lead rope over his neck first, a hand behind his ears. That way, if he wanders off, he takes you with him. Hold it there and click.',
    nose: 'Now the noseband. Bring it up under his nose from below, slowly, and click.',
    crown: 'Last, the crown piece over his poll, behind his ears, fastened on his near side. Click.',
    wait: 'Not while his head is up. Give him a moment.'
  }, {
    calm: .5,
    block: function (c) { return c.v.needs ? 'Buckeye is looking at Charlie, not at you. See to Charlie first.' : null; },
    onStage: function (c, n) { c.v.fret = Math.min(1, c.v.fret + .45); if (n === 3) c.audio.play('blow2', { vol: .6 }); }
  })).concat([
    { id: 'lead',
      say: 'Halter is on. Take the lead rope and walk him to the gate: move your hand away to the left.',
      hint: 'Move the pointer over to the far left of the picture.',
      enter: function (c) { c.v.leading = true; c.v.fret = 0; c.v.needs = false; },
      until: function (s, c) { return c.stage.hand.present && c.stage.hand.x < 190; } },
    { id: 'done', quiet: true,
      say: 'You haltered one horse and got two. Charlie has no halter on, and does not need one.',
      enter: function (c) {
        c.st.hold = true; c.audio.play('walk', { vol: .7 });
        c.walk(c.horse, -260, 150);
        c.later(.9, function () { c.audio.play('whinny', { vol: .6 }); c.walk(c.v.charlie, 150, 170, function () { c.later(3.2, function () { c.finish(); }); }); });
      } }
  ]);

  OHP.horses.bachelors = {
    id: 'bachelors', n: 3, counts: 2, name: 'Buckeye', trait: 'comes as a pair', where: 'Beer Can pasture',
    look: OHP.looks.buckeye, place: B_PLACE, backdrop: 'pasture', showMood: true,
    cfg: { trust0: .4, trustGain: .25, sens: .9, fall: .32, vNear: 200, itemWary: .25, like: { mane: 1, neck: .6, shoulder: .45, face: .35, ears: .25, muzzle: .1 } },
    intro: {
      title: 'Buckeye and Smoken Charlie',
      tag: 'The bachelors. Best buddies, and it shows.',
      text: 'Buckeye is the bay: a senior horse, probably off a working ranch, fond of a trail ride at a relaxed pace. Smoken Charlie is the pale one behind him: a good, solid, friendly guy from a rescue. They are best buddies, and where one goes the other tends to follow.',
      button: 'Walk out to them'
    },
    preview: function (stage) {
      var ch = OHP.makeHorse(stage.horseLayer, OHP.looks.smoken_charlie, { x: C_PLACE.x, y: C_PLACE.y, s: C_PLACE.s }); ch.update(0);
      var b = OHP.makeHorse(stage.horseLayer, OHP.looks.buckeye, { x: B_PLACE.x, y: B_PLACE.y, s: B_PLACE.s }); b.inp.chewing = true; b.update(0);
    },
    setup: function (c) {
      c.v.charlie = OHP.makeHorse(c.stage.horseLayer, OHP.looks.smoken_charlie, { x: C_PLACE.x, y: C_PLACE.y, s: C_PLACE.s });
      c.v.fret = 0; c.v.needs = false; c.v.cRub = 0; c.v.cEnjoy = 0;
    },
    ready: function (c) {
      c.enc.onPose = function (I, st) {
        if (c.v.needs) { I.hand = c.v.charlie.point('nose'); I.attention = .9; }       // Buckeye's ear goes back to his buddy
        I.leadTo = c.v.leading && c.stage.hand.present ? kit.hand(c) : null;
      };
    },
    mood: function (c) { return c.v.needs ? 'is looking at Charlie' : null; },
    tick: function (c, dt) {
      var v = c.v, st = c.st, ch = v.charlie, hit = charlieHit(c);
      // Charlie frets while Buckeye gets all the attention; it does not build while your hand is idle
      if (!v.needs && !hit && !v.leading && (st.contact || st.prox > .35 || st.item) && st.speed > 15) v.fret = Math.min(1, v.fret + dt * .085);
      if (v.fret >= 1 && !v.needs && !v.leading) {
        v.needs = true; v.cRub = 0; c.audio.play('whinny', { vol: .8 }); c.enc.notice(.42);
        if (!c.flag('heard')) { c.set('heard'); c.remark('That is Smoken Charlie, Buckeye\'s best buddy, pointing out that he is also a horse.', 6); }
        else c.remark('Charlie again. Best buddies like to be included.', 5);
        c.mark(function () { return ch.point('neckA'); });
      }
      if (v.needs) st.floor = Math.max(st.floor, .32);
      var rubbing = hit && st.speed > 12 && st.speed < 340;
      if (rubbing) { v.cRub += st.speed * dt; st.contact = false; }
      v.cEnjoy += ((rubbing ? 1 : 0) - v.cEnjoy) * Math.min(1, dt * (rubbing ? 5 : 1.6));
      if (v.needs && v.cRub > 280) {
        v.needs = false; v.fret = 0; c.set('metCharlie'); c.mark(null);
        c.remark(c.flag('seenTo') ? 'Charlie is content. Carry on.' : 'Charlie has been seen to. Back to Buckeye.', 4); c.set('seenTo');
      }
      var I = ch.inp, h = c.stage.hand;
      I.tension = .08 + .4 * v.fret + (v.needs ? .12 : 0);
      I.hand = h.present ? [h.x, h.y] : null; I.attention = h.present ? (hit ? .7 : .25 + .5 * v.fret) : 0;
      I.enjoy = v.cEnjoy; I.chewing = v.fret < .3 && v.cEnjoy < .2;
      ch.update(dt);
    },
    on: {
      sign: function (c) { if (!c.flag('sign')) { c.set('sign'); c.remark('His head came up. Stop, and let him think about it.', 5); } },
      interrupt: function (c) { if (!c.flag('int')) { c.set('int'); c.remark('He was still coming down. Wait for the breath out.', 4); } },
      spook: function (c) { c.remark('Too fast. He is an old hand, not a statue.', 5); },
      refuse: function (c, kind) { c.remark(kind === 'ears' ? 'Not his ears yet.' : 'Not his face yet. Neck first.', 4); },
      left: function (c) {
        var ch = c.v.charlie;
        c.leave('That was too much, even for Buckeye. He has ambled off, and Charlie has gone with him, because of course he has.', function () { c.st.trust = Math.max(.3, c.st.trust - .1); });
        c.walk(ch, 1500, 420, function () { c.later(1.6, function () { c.walk(ch, C_PLACE.x, 190); }); });
      }
    },
    steps: steps,
    cards: [
      { photo: 'img/herd/buckeye.jpg', name: 'Buckeye', kind: 'Bay Quarter Horse gelding', line: 'A senior horse who likes a slow day.',
        facts: ['Probably off a working cowboy outfit.', 'Enjoys a trail ride at a relaxed pace.', 'Best buddy: Smoken Charlie.'] },
      { photo: 'img/herd/smoken_charlie.jpg', name: 'Smoken Charlie', kind: 'Red dun paint', line: 'A good, solid, friendly guy.',
        facts: ['Came from a rescue. Nobody knows what he did before.', 'One of the bachelor group.', 'Best buddy: Buckeye.'] }
    ]
  };
})();
