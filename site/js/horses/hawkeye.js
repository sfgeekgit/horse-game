// Hawkeye: big, anxious, and in your space. He reverses the rule every other horse taught.
// Backing away from him is what taught him to crowd, so you hold your ground, ask him back
// with the lightest signal that works (a small quick wiggle of the hand), and go completely
// quiet the instant he moves. The quiet is the reward.
(function () {
  'use strict';
  var OHP = window.OHP, kit = OHP.kit;
  OHP.horses = OHP.horses || {};
  var START_X = 560;

  var steps = [
    { id: 'crowd',
      say: 'Hawkeye has found Reya, he is very pleased with himself, and he is coming over to tell you about it from extremely close up. With every other horse you back off. With Hawkeye, backing off is the mistake. Hold your hand out and keep it where it is.',
      hint: 'Put the pointer in front of him and leave it there. Let him walk into it.',
      until: function (s, c) { return c.v.crowdT > 1.2; } },
    { id: 'ask',
      say: 'He is in your space. Do not retreat. Ask him to move instead: give your hand a small, quick wiggle, right in front of his nose. The moment he steps back, stop dead.',
      hint: 'Shake the pointer left and right in small quick movements in front of his nose. As soon as he steps back, hold it completely still.',
      hintAfter: 35,
      mark: 'sniff', markNow: true,
      until: function (s, c) { return c.v.respect >= 3 && !c.v.stepping; } }
  ].concat(kit.haltering({ pick: 'He is standing at arm\'s length with a soft eye. For Hawkeye, that is a diploma. His halter is on the post: click it.' }, {}).slice(0, 1)).concat([
    { id: 'on',
      say: 'He has worn one of these for years. Let him sniff it, then hold it up under his nose and click: nose in, strap over, done.',
      hint: 'Hold the halter still in front of his nose until he sniffs it. Then click with it at his nose.',
      mark: 'sniff',
      on: { click: function (c) {
        if (!kit.near(c, 'muzzle', 110)) return;
        if (!c.st.itemSniffed) { c.remark('Let him sniff it first. Big does not mean he likes surprises.', 4); return; }
        c.horse.inp.halter = 3; c.enc.drop(); c.audio.play('blow1', { vol: .6 });
      } },
      until: function (s, c) { return c.horse.inp.halter >= 3; } },
    { id: 'lead',
      say: 'Now lead him off to the gate: move your hand away to the left. Reya is twenty yards behind him, pretending she has not noticed any of this.',
      hint: 'Move the pointer over to the far left of the picture.',
      enter: function (c) { c.v.leading = true; },
      until: function (s, c) { return c.stage.hand.present && c.stage.hand.x < 190; } },
    { id: 'done', quiet: true,
      say: 'Hawkeye is ready, and walking at a polite distance. He is still looking over his shoulder for Reya.',
      enter: function (c) { c.st.hold = true; c.audio.play('walk', { vol: .7 }); c.walk(c.horse, -200, 150, function () { c.later(1.5, function () { c.finish(); }); }); } }
  ]);

  OHP.horses.hawkeye = {
    id: 'hawkeye', n: 5, name: 'Hawkeye', trait: 'crowds you', where: 'The Plateau',
    look: OHP.looks.hawkeye, place: { x: START_X, y: -25, s: 1 }, backdrop: 'plateau', showMood: true,
    cfg: { forgiving: true, noProx: true, trust0: .7, sens: .8, fall: .3, vNear: 900, vFar: 2600, sniffTime: 1.0, itemWary: 0 },
    intro: {
      title: 'Hawkeye',
      tag: 'Tall chestnut gelding. Crowds you.',
      text: 'There he is. Hawkeye loves Reya more than any other horse on the place, and he jumped the fence to come and stand near her. He is big, athletic, a little anxious about where everybody is, and goofy with people. He also believes your personal space is his.',
      button: 'Walk up'
    },
    ready: function (c) {
      var v = c.v; v.respect = 0; v.ask = 0; v.crowdT = 0; v.hx = c.stage.hand.x; v.hv = 0; v.glance = 0; v.clock = 0;
      c.enc.onPose = function (I, st) {
        var h = c.stage.hand;
        I.leadTo = v.leading && h.present ? [h.x, h.y] : null;
        if (v.crowding && !v.stepping) { I.reach = 1; I.attention = 1; }
        if (v.tried) { I.away = Math.max(I.away, .45); }
        if (v.glance > 0) { I.hand = [1500, 300]; I.attention = .9; }             // an ear back toward Reya
      };
    },
    mood: function (c) { var v = c.v; return v.stepping ? 'is stepping back' : v.crowding ? 'is in your space' : v.respect >= 3 ? 'is standing off, politely' : null; },
    tick: function (c, dt) {
      var v = c.v, st = c.st, h = c.stage.hand, horse = c.horse;
      if (st.hold) return;
      v.clock += dt;
      if (v.glance > 0) v.glance -= dt; else if (v.clock > 7 && !v.crowding && !v.stepping) { v.clock = 0; v.glance = 1.1; }
      var hvNow = h.present ? (h.x - v.hx) / Math.max(dt, .004) : 0; v.hx = h.x; v.hv += (hvNow - v.hv) * Math.min(1, dt * 6);
      var nose = horse.point('nose'), gap = nose[0] - h.x, level = Math.abs(h.y - nose[1]) < 240, x = horse.place.x;
      var parked = v.respect >= 3, S = 26 + 48 * v.respect;

      // stepping back
      if (v.stepping) {
        v.stepT += dt; x = Math.min(START_X + 40, x + 135 * dt); horse.setPlace(x); horse.walking = .8;
        if (v.stepT > .72) { v.stepping = false; horse.walking = 0; v.after = 0; v.judge = true; }
        return;
      }
      horse.walking = 0;
      // after the step: did the hand go quiet at once?
      if (v.judge) {
        v.after += dt;
        if (st.wiggle < .3) {
          v.judge = false; v.ask = 0; v.tried = false;
          if (v.after < 1.15) {
            v.respect++; horse.blink(); horse.lickChew(.5); c.audio.play('blow2', { vol: .7, delay: 1.7 }); st.T = Math.max(0, st.T - .2);
            c.remark(v.respect === 1 ? 'You went quiet the moment he moved, and he licked and chewed. That is the entire conversation: ask, he tries, you stop.'
              : v.respect === 2 ? 'Again, and it took less asking. He is beginning to think that space is yours.'
              : 'Three for three. He is standing off at arm\'s length, and nobody had to get big about it.', 6);
          } else { st.T = Math.min(1, st.T + .3); c.remark('He gave you the step and you kept shaking. Now he does not know what the answer was. Go quiet the moment he moves.', 6); }
        } else if (v.after > 1.15) { st.extraPush = .7; }
        return;
      }
      st.extraPush = 0;
      if (!h.present) { v.crowding = false; return; }

      // he walks into your hand, and faster if the hand backs away
      v.crowding = false;
      if (!parked && level && gap > S + 12 && gap < 760) {
        var away = Math.max(0, Math.min(1, -v.hv / 180)), sp = 38 + 150 * away;
        horse.setPlace(Math.max(-60, x - sp * dt)); horse.walking = .35 + .5 * away;
        if (away > .6 && !c.flag('backed')) { v.backT = (v.backT || 0) + dt; if (v.backT > .5) { c.set('backed'); c.remark('You backed up, so he came with you. That is exactly how he learned to do it. Hold your ground.', 6); } }
      } else if (!parked && level && gap <= S + 12 && gap > -120) { v.crowding = true; v.crowdT += dt; }

      // the ask: a small quick wiggle in front of him
      if (st.wiggle > .5 && gap < 330 && gap > -140 && level && !parked && c.flag('asking')) v.ask += dt; else v.ask = Math.max(0, v.ask - dt * 2);
      if (v.ask > .5 && !v.tried) { v.tried = true; }                                // the try: his head comes up and back, weight shifts
      if (v.ask > 1.05) { v.stepping = true; v.stepT = 0; v.crowding = false; c.audio.play('stomp', { vol: .35 }); if (!c.flag('stepped')) { c.set('stepped'); c.remark('He stepped back. Now go quiet. Instantly.', 4); } }
    },
    on: {
      spook: function (c) { c.remark('That was a lot of arm. He is anxious, not hard of hearing. Smaller.', 5); },
      sniff: function (c, what) { if (what === 'halter') c.remark('Sniffed. Hold it up under his nose and click.', 4); }
    },
    steps: steps,
    card: {
      photo: 'img/herd/hawkeye.jpg', name: 'Hawkeye', kind: 'Tall chestnut gelding',
      line: 'Reya\'s boyfriend.',
      facts: ['Loves Reya, probably more than any other horse here. Has been known to jump a fence to go and see her, which is not always the best thing.', 'Very strong, muscular and athletic. Possibly a Tennessee Walker.', 'Thinks of himself as a boss horse, and likes his mares around him.', 'Goofy up close with people, and needs reminding how much space a big horse takes up.']
    }
  };
  // the ask only counts once the game has told the player about it
  steps[1].enter = function (c) { c.set('asking'); };
})();
