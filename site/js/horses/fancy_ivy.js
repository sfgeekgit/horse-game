// Fancy Ivy: sweet as apple pie, and in your pocket. With her the skill is not getting
// close. It is standing still until she stops asking, and only then paying her. Then her
// boots, which means asking for a foot properly. Then the banana, which is her own idea.
(function () {
  'use strict';
  var OHP = window.OHP, kit = OHP.kit;
  OHP.horses = OHP.horses || {};
  var HOME_X = 430;

  // one foot: slide the hand down the leg, wait for the weight shift, boot on, foot down gently
  function bootTick(c, dt) {
    var v = c.v, st = c.st, L = v.legs, i = v.foot;
    if (v.phase === 'done' || i > 1) return;
    var leg = L.legs[i], h = kit.hand(c), line = L.line(i), present = c.stage.hand.present;
    // how far down the leg the hand is (0 top, 1 fetlock), and how far off the leg
    var top = line[0][1], fet = line[2][1], along = (h[1] - top) / (fet - top), off = Math.abs(h[0] - leg.x);
    var onLeg = present && off < 62 && along > -.15 && along < 1.25;
    if (v.phase === 'slide') {
      if (onLeg && st.speed > 460) { if (v.p > .1) c.remark('Slower. A hand rushing down her leg is how you get stepped on.', 4); v.p = 0; }
      else if (onLeg) {
        if (along > v.p + .3 && v.p < .7) {                          // arrived low on the leg without sliding there
          if (!v.coldCool || v.coldCool < 0) { v.coldCool = 2.5; c.audio.play('stomp', { vol: .7 }); leg.lean = -5; c.remark('Do not grab the foot cold. Start up at her shoulder and slide your hand down, so she knows where you are.', 6); }
          v.p = 0;
        } else if (along > v.p) v.p = Math.min(1, along);
      }
      if (v.coldCool > 0) v.coldCool -= dt;
      leg.lean += (0 - leg.lean) * Math.min(1, dt * 4);
      if (v.p > .9) { v.phase = 'ask'; v.t = 0; c.say('Hold there, with a light squeeze. Wait for her to shift her weight off that foot.'); c.mark(function () { return L.line(v.foot)[2]; }); }
    } else if (v.phase === 'ask') {
      if (!onLeg || along < .6) { v.phase = 'slide'; v.p = Math.max(0, Math.min(v.p, along)); c.say(v.foot ? 'Other foot. Same again: from the top, slide down.' : 'Run your hand down her leg, from the top. Slowly.'); c.mark(function () { return L.line(v.foot)[0]; }); return; }
      if (st.speed < 60) v.t += dt; else v.t = Math.max(0, v.t - dt);
      if (v.t > .8 && !v.shifted) { v.shifted = true; c.remark(v.foot ? 'There is the shift again.' : 'She shifted her weight off it. That is the try. Now she can give you the foot.', 5); }
      var other = L.legs[1 - i];
      if (v.shifted) { other.lean += (7 - other.lean) * Math.min(1, dt * 5); leg.lean += (4 - leg.lean) * Math.min(1, dt * 5); }
      if (v.t > 1.6) { v.phase = 'lifting'; }
    } else if (v.phase === 'lifting') {
      leg.lift = Math.min(1, leg.lift + dt * 1.6);
      if (leg.lift >= 1) {
        v.phase = 'boot'; c.say('Foot is up. Click a boot to pick it up, then hold it to her hoof and click.');
        var pr = c.stage.props['boot' + i]; pr.glow(true); c.mark('boot' + i);
      }
    } else if (v.phase === 'boot') {
      if (st.item === 'boot') c.mark(function () { return L.hoof(v.foot); });
    } else if (v.phase === 'down') {
      // the foot goes where the hand carries it, down along the arc the leg unfolds through
      if (present) {
        var best = leg.lift, bd = 1e9;
        for (var k = 0; k <= 20; k++) { var lf = k / 20, d = kit.dist(h, L.hoof(i, lf)); if (d < bd) { bd = d; best = lf; } }
        if (bd < 130 && best < leg.lift) { if (st.speed > 330 && !v.dropped) { v.dropped = true; c.remark('That was a drop. Her feet are sensitive, and she noticed.', 4); } leg.lift = Math.max(best, leg.lift - dt * 2.6); }
      }
      if (leg.lift < .04) {
        leg.lift = 0; L.legs[0].lean = 0; L.legs[1].lean = 0; c.audio.play('stomp', { vol: v.dropped ? .6 : .25 });
        v.booted++; v.foot++; v.p = 0; v.t = 0; v.shifted = false; v.dropped = false;
        if (v.booted < 2) { v.phase = 'slide'; c.say('One boot on. Other foot. Same again: from the top, slide down.'); c.mark(function () { return L.line(v.foot)[0]; }); }
        else { v.phase = 'done'; v.foot = 1; c.mark(null); }
      }
    }
    L.draw();
  }

  OHP.horses.fancy_ivy = {
    id: 'fancy_ivy', n: 2, name: 'Fancy Ivy', trait: 'goes for your pocket', where: 'The Pavilion paddock',
    look: OHP.looks.fancy_ivy, place: { x: HOME_X, y: 87, s: .84 }, backdrop: 'paddock', showMood: true, halter0: 3,
    cfg: { forgiving: true, noProx: true, trust0: .9, sens: .8, fall: .5, vNear: 230, sniffTime: 999 },
    intro: {
      title: 'Fancy Ivy',
      tag: 'Sweet as apple pie. Goes for your pocket.',
      text: 'Ivy is steady, kind, and right on the line between pony and horse: a fancy pony. She needs her boots on, because her feet are sensitive. She has also noticed that you are carrying carrots.',
      button: 'Go in'
    },
    setup: function (c, place) {
      place.x = 1150;                                          // she is across the paddock; she will be right over
      c.stage.prop('table', 'table', 150, 560);
      c.stage.prop('banana', 'banana', 150, 540, { rot: -6, scale: .9 });
    },
    ready: function (c) {
      c.v.nosy = 1; c.v.still = 0; c.v.good = 0; c.v.mugged = 0; c.v.chew = 0;
      c.enc.onPose = function (I, st) {
        var v = c.v;
        if (v.scene === 'head') {
          I.reach = v.nosy; I.attention = Math.max(v.nosy, .15); I.chewing = v.chew > 0;
          if (v.nosy < .12) { I.hand = null; I.attention = 0; }
        }
        if (v.banana === 'mouth') { I.chewing = true; I.hand = null; }
      };
    },
    mood: function (c) {
      var v = c.v;
      if (v.scene !== 'head') return ' ';
      if (v.banana === 'mouth') return 'has a banana';
      if (v.banana === 'ground') return 'regrets nothing';
      if (v.chew > 0) return 'is eating a carrot';
      if (v.nosy < .12) return 'is standing like a lady';
      if (v.nosy > .6) return 'is in your pocket';
      return null;
    },
    tick: function (c, dt) { if (c.v.chew > 0) c.v.chew -= dt; },
    after: function (c) {
      if (c.v.banana === 'mouth') { var n = c.horse.point('nose'); c.stage.props.banana.set(n[0] + 2, n[1] + 20, 12, 1.05); }
    },
    on: {
      spook: function (c) { c.remark('Easy. Even Ivy has a limit, and that was the far side of it.', 5); },
      forgiven: function (c) { c.remark('She is still here, because she is Ivy and you have carrots.', 5); }
    },
    steps: [
      { id: 'arrive', quiet: true,
        say: 'Ivy heard you coming and trotted straight over. She knows which pocket the carrots are in.',
        enter: function (c) {
          c.v.scene = 'head'; c.st.hold = true; c.audio.play('trot', { vol: .6 }); c.audio.play('nicker', { vol: .9, delay: .9 });
          c.walk(c.horse, HOME_X, 340, function () { c.st.hold = false; c.later(1.6, function () { c.set('arrived'); }); });
        },
        until: function (s, c) { return c.flag('arrived'); } },
      { id: 'manners',
        say: 'With Ivy you do not need to get closer. You need to get her out of your pocket. Hold the carrot perfectly still until she takes her nose away. Then click, and she gets it.',
        hint: 'Keep the pointer completely still. When she turns her head away and stands, click.',
        enter: function (c) { c.stage.setHandItem('carrot'); c.v.nosy = 1; c.v.still = 0; },
        tick: function (c, dt) {
          var v = c.v, st = c.st;
          if (!c.stage.hand.present) { v.still = 0; return; }
          if (st.speed > 45 || v.chew > 0) { v.still = 0; if (v.chew <= 0) v.nosy = Math.min(1, v.nosy + dt * 2.4); }
          else { v.still += dt; if (v.still > 1.2) v.nosy = Math.max(0, v.nosy - dt * 1.1); }
        },
        on: { click: function (c) {
          var v = c.v;
          if (v.chew > 0) return;
          c.audio.play('crunch', { vol: .8 }); v.chew = 2.2; v.still = 0;
          if (v.nosy < .12) {
            v.good++; v.nosy = 1;
            c.remark(v.good === 1 ? 'She was not asking, so she gets it. That is the whole trick.' : v.good === 2 ? 'Twice. She is working it out.' : 'Three carrots, each one earned by standing still. She will be insufferable about it.', 5);
          } else {
            v.mugged++; v.nosy = 1;
            c.remark(v.mugged === 1 ? 'You paid her while she was asking with her nose. She will remember that it works. Wait until her nose is out of your hand.' : 'Paid for nosing again. Ivy thinks this is an excellent system.', 6);
          }
        } },
        until: function (s, c) { return c.v.good >= 3 && c.v.chew <= 0; } },
      { id: 'boots',
        say: 'Now her boots. Run your hand down her leg, from the top. Slowly.',
        hint: 'Put the pointer on the top of her near leg, where the ring is, and slide it slowly down to her fetlock.',
        hintAfter: 40,
        enter: function (c) {
          var v = c.v, lk = c.horse.look.colors;
          v.scene = 'legs'; c.stage.setHandItem(null);
          c.horse.setPlace(3000); c.stage.props.table.show(false); c.stage.props.banana.show(false);
          document.getElementById('who').className = 'who';
          v.legs = OHP.makeLegs(c.stage, { upper: lk.coatMid, upperFar: lk.coatLow, lower: '#efe9dc', lowerFar: '#d6cfbf', hoof: '#cdbf9f', hoofFar: '#b3a585', line: '#4a2a18', belly: lk.coatLow });
          c.stage.prop('boot0', 'boot', 300, 600, { r: 70 }); c.stage.prop('boot1', 'boot', 410, 612, { r: 70, rot: 8 });
          v.foot = 0; v.booted = 0; v.phase = 'slide'; v.p = 0; v.t = 0;
          c.mark(function () { return v.legs.line(v.foot)[0]; });
        },
        tick: bootTick,
        on: { click: function (c, p) {
          var v = c.v, i = v.foot;
          if (v.phase !== 'boot') return;
          if (c.st.item !== 'boot') {
            for (var b = 0; b < 2; b++) { var pr = c.stage.props['boot' + b]; if (pr && pr.hit(p)) { pr.remove(); c.enc.pickUp('boot'); return; } }
          } else if (kit.dist(p, v.legs.hoof(i)) < 110) {
            c.enc.drop(); v.legs.legs[i].booted = true; v.phase = 'down';
            c.say('Boot is on. Now set her foot down gently: keep your hand on it and lower it slowly. Do not drop it.');
            c.mark(function () { return v.legs.hoof(v.foot); });
          }
        } },
        until: function (s, c) { return c.v.phase === 'done'; },
        exit: function (c) { c.v.legs.remove(); c.stage.props.boot0 && c.stage.props.boot0.remove(); c.stage.props.boot1 && c.stage.props.boot1.remove(); } },
      { id: 'banana', quiet: true,
        say: 'Two boots on. Ivy is ready.',
        enter: function (c) {
          var v = c.v;
          v.scene = 'head'; c.horse.setPlace(HOME_X); c.stage.props.table.show(true); c.stage.props.banana.show(true);
          document.getElementById('who').className = 'who show'; v.nosy = 0;
          c.beats([
            { say: 'Two boots on. While you were down by her feet, Ivy found the banana on the table. (Click.)', run: function () { v.banana = 'mouth'; } },
            { say: 'The whole banana. Peel and all. She did not ask.' },
            { say: 'Banana peel is bitter. She has spat it out, and she regrets nothing.', run: function (c) {
              v.banana = 'ground'; var n = c.horse.point('nose'); c.stage.props.banana.set(n[0] - 40, 610, 150, .8);
              c.audio.play('snort', { vol: .35 }); c.horse.inp.away = 1; c.st.away = 1;
            } }
          ], function () { c.finish(); });
        } }
    ],
    card: {
      photo: 'img/herd/fancy_ivy.jpg', name: 'Fancy Ivy', kind: 'Bay tobiano paint mare',
      line: 'Sweet as apple pie.',
      facts: ['Right on the line between pony and horse: a fancy pony.', 'Sensitive feet, so she wears boots. Not a fan of rocks or hard road.', 'Likes nearly every treat there is, bananas included. Peeled.', 'Once needed eye drops, and still came trotting up, because the eye drops came with carrots.']
    }
  };
})();
