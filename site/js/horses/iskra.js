// Iskra: friendly as a puppy, and spooky. She will follow your hand nearly anywhere, until there is
// something she has never seen. Then it is approach and retreat with the scary thing: ask for a
// little, stop when her head goes up, let her look until she breathes out, ask for a little more.
// Small frights pile up if they are not allowed to drain away first.
(function () {
  'use strict';
  var OHP = window.OHP, kit = OHP.kit;
  OHP.horses = OHP.horses || {};
  var START_X = 610, GATE_X = 236, GATE_PT = [190, 400];

  OHP.horses.iskra = {
    id: 'iskra', n: 4, name: 'Iskra', trait: 'friendly, and spooky', where: 'Pond Pasture',
    look: OHP.looks.iskra, place: { x: START_X, y: 10, s: .95 }, backdrop: 'pond', showMood: true, halter0: 3,
    cfg: { forgiving: true, noProx: true, trust0: .8, sens: 1, fall: .26, vNear: 190, calmT: .2, sniffTime: 999, leaveAt: 2 },
    intro: {
      title: 'Iskra',
      tag: 'The movie star. Friendly, and spooky.',
      text: 'Iskra is a Warlander: tall, glamorous, a great deal of mane. She looks black in her photograph and is in fact a dapple gray. She is friendly as a puppy and will follow you nearly anywhere. The exception has been hung on the gate.',
      button: 'Go get her'
    },
    setup: function (c) { c.stage.prop('gate', 'tinsel', 150, 520, { where: 'mid', scale: 1.12 }); },
    ready: function (c) {
      var v = c.v; v.conf = 0; v.speed = 0; v.touch = 0;
      c.enc.onPose = function (I, st) {
        var h = c.stage.hand;
        I.leadTo = h.present && !st.hold ? [h.x, h.y] : null;
        // when the gate is on her mind her ears and eye go to it, not to you
        if (v.objP > .12 || st.T > .3 || v.touch > 0) { I.hand = GATE_PT; I.attention = Math.max(.65, st.T * 2); }
        I.reach = v.touch > 0 ? 1 : 0; c.horse.sniffing = v.touch > 0 ? 1 : 0;
        I.chewing = false;
      };
    },
    mood: function (c) { return c.v.touch > 0 ? 'is investigating' : null; },
    tick: function (c, dt) {
      var v = c.v, st = c.st, h = c.stage.hand, horse = c.horse;
      if (st.hold) { c.audio.loopVol('walk', 0); return; }
      var nose = horse.point('nose'), x = horse.place.x, want = 0;
      // she follows a hand held out ahead of her, and steps back for one that draws her away
      if (h.present && Math.abs(h.y - nose[1]) < 300 && st.T < .6) {
        var ahead = nose[0] - h.x;
        if (ahead > 105) want = Math.min(105, (ahead - 105) * 1.5) * (1 - Math.max(0, (st.T - .28) / .32) * .8);
        else if (ahead < -30 && x < START_X) want = -Math.min(90, (-ahead - 30) * 1.5);
      }
      if (Math.abs(want) < 9) want = 0;
      v.speed += (want - v.speed) * Math.min(1, dt * 5);
      if (Math.abs(v.speed) < 5 && want === 0) v.speed = 0;
      if (Math.abs(v.speed) > 2) { x = Math.max(GATE_X - (nose[0] - x) - 6, Math.min(START_X, x - v.speed * dt)); horse.setPlace(x); }
      horse.walking = Math.min(1, Math.abs(v.speed) / 90);
      c.audio.loop('walk', Math.min(.5, Math.abs(v.speed) / 160));

      // the gate: how much it is asking of her, here, at this speed
      var dg = nose[0] - GATE_X, R = 40 + 430 * (1 - .82 * v.conf);
      v.objP = c.flag('leading') ? Math.max(0, Math.min(1, 1 - dg / R)) : 0;
      st.extraPush = v.objP * (.26 * (1 - st.habit) + .74 * Math.max(0, Math.min(1, v.speed / 70)));

      // rabbits: the small frights along the way
      if (c.flag('leading')) {
        if (dg < 330 && !c.flag('turkey')) { c.set('turkey'); c.audio.play('turkey', { vol: .8 }); c.enc.notice(.5);
          c.remark('A turkey went off in the bushes, and Iskra noticed. Small frights pile up if you let them, so let this one drain away before you ask for anything.', 9, 'letdown'); }
        if (dg < 150 && !c.flag('bells')) { c.set('bells'); c.audio.play('bell', { vol: .8 }); c.enc.notice(.55); c.stage.props.gate.glow(true); c.later(1.2, function () { c.stage.props.gate.glow(false); });
          c.remark('The tinsel moved, and the bells with it. So did Iskra. Wait for her.', 9, 'letdown'); }
      }
      // too much: she spins and goes back to where the world made sense
      if (st.T > .88) {
        st.hold = true; c.audio.play('snort', { vol: .8 }); c.audio.play('trot', { vol: .7 }); v.conf = Math.max(0, v.conf - .15); v.speed = 0;
        c.remark('Too much, too soon. She has gone back to where the world made sense. She has kept most of what she learned, so start again from there.', 7);
        c.walk(horse, START_X, 430, function () { st.T = .3; st.floor = 0; st.peak = 0; st.hold = false; });
        return;
      }
      // there: nose on the tinsel, of her own accord
      if (c.flag('leading') && dg < 26 && st.T < .45) { if (v.touch === 0) c.audio.play('sniff', { vol: .7 }); v.touch += dt; } else v.touch = 0;
    },
    on: {
      letdown: function (c) {
        var v = c.v; if (!c.flag('leading')) return;
        v.conf = Math.min(1, v.conf + .3);
        if (!c.flag('ld1')) { c.set('ld1'); c.remark('She looked, she thought about it, she breathed out. The gate got smaller. Ask for a little more.', 6); }
      },
      spook: function (c) { c.remark('Fast hands. That is how you find the spooky half of her. Slow down.', 5); },
      interrupt: function (c) { if (!c.flag('int')) { c.set('int'); c.remark('She was still coming down. Wait for the whole breath before you ask again.', 5); } }
    },
    steps: [
      { id: 'hello',
        say: 'Iskra will come to you. She always does: she is a puppy in a movie star\'s body. Hold your hand out, a little way in front of her, and wait.',
        hint: 'Put the pointer to the left of her nose, level with it, and hold still. She will walk up to it.',
        until: function (s, c) { return c.stage.hand.present && kit.dist(kit.hand(c), c.horse.point('nose')) < 135 && s.T < .4 && c.horse.place.x < START_X - 20; },
        exit: function (c) { c.remark('There she is. She would like you to notice her mane.', 4); } },
      { id: 'lead',
        say: 'The gate has been dressed up for the ride, and Iskra may never have seen tinsel. Friendly as she is, she is also spooky. Walk your hand toward the gate and she will follow it. When her head goes up, stop, and let her look until she breathes out.',
        hint: 'Keep the pointer a little ahead of her nose and move it left, slowly. Whenever her head comes up, stop and wait for the lick and chew.',
        hintAfter: 60,
        mark: 'gate',
        enter: function (c) { c.set('leading'); },
        until: function (s, c) { return c.v.touch > 1.5; } },
      { id: 'done', quiet: true,
        say: 'She has put her nose on it. It is now her favorite thing in the whole pasture.',
        enter: function (c) { c.audio.play('bell', { vol: .9 }); c.audio.loopVol('walk', 0); c.horse.jingle = 1; c.st.hold = true; c.later(4.6, function () { c.finish(); }); } }
    ],
    teardown: function (c) { c.audio.loopVol('walk', 0); },
    card: {
      photo: 'img/herd/iskra.jpg', name: 'Iskra', kind: 'Warlander mare',
      line: 'The movie star of the herd.',
      facts: ['Looks black in this photo. She is a stunning dapple gray.', 'Tall, glamorous, and has a great deal of mane.', 'Friendly as a puppy, and has learned more manners growing up here.', 'A little sensitive and spooky, with a decent head on her shoulders all the same.']
    }
  };
})();
