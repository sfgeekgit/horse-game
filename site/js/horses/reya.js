// Reya: the last and the hardest. A hot tamale: sensitive, quick, and aware of everything.
// Her space is big, her patience with being asked is short, and there is no caption for her
// mood: the player has to read her. The lesson she adds is the one her own training runs on:
// break it into small pieces, and end each piece on a good note by walking away.
(function () {
  'use strict';
  var OHP = window.OHP, kit = OHP.kit;
  OHP.horses = OHP.horses || {};
  var GATE = [250, 610];                                   // open ground, below and clear of her head

  // a "that is enough for now" step: the right move is to take the hand all the way back to the gate
  function quit(id, say, after, onEnter) {
    return { id: id, say: say,
      hint: 'Take the pointer well away from her: down and to the left, where the ring is, not across her face. Leaving is the reward.',
      hintAfter: 24,
      mark: function () { return GATE; }, markNow: true,
      enter: function (c) { c.v.sat = 0; c.v.quitT = 0; c.st.ease = .45; if (onEnter) c.later(.5, function () { onEnter(c); }); },
      // asking for more after she has given enough is how you lose her
      tick: function (c, dt) {
        var st = c.st;
        c.v.quitT = (c.v.quitT || 0) + dt;
        if (c.v.quitT > 3 && st.speed > 18 && st.closing > -15 && (st.contact || st.prox > .45)) { c.v.sat += dt * .07; if (c.v.sat > .18 && !c.flag('more_' + id)) { c.set('more_' + id); c.remark('She gave you that. Asking for more now turns a good moment into a long one. Walk away.', 6); } }
        st.extraPush = c.v.sat;
      },
      until: function (s, c) { return c.stage.hand.present && (s.dmin > 290 || c.stage.hand.x < 190); },
      exit: function (c) {
        c.st.extraPush = 0; c.v.sat = 0; c.st.ease = 1;
        c.beats([{ say: after + ' (Click.)', run: function (c) { var st = c.st; st.trust = Math.min(1, st.trust + .2); st.T = .05; st.habit = 0; st.concerned = false; st.peak = 0; st.letdown = null; c.horse.lickChew(.3); c.audio.play('blow1', { vol: .6, delay: 1.2 }); } }]);
      } };
  }

  var H = kit.haltering({
    pick: 'Her halter is on the post. Reya has feelings about halters, so fetch it and bring it back no faster than you would carry a full cup of coffee.',
    sniff: 'Let her sniff it. Hold it still below her nose, and let her be the one to close the distance.',
    sniffed: 'She sniffed it. Nothing happened. Good.',
    rope: 'Now lay the lead rope over her neck, a hand behind her ears. Go up from her shoulder, not across her face. Hold it there and click.',
    nose: 'Noseband. Come up from below her chin, not down over her face. Slowly, and click.',
    crown: 'Last, the crown piece, over her poll behind her ears. Ears come last with every horse, and Reya\'s are the last of the last. Click when you are there and she is soft.',
    wait: 'Not yet. Something in her face is tight. Wait until it is not.'
  }, { calm: .42 });

  // the second time the rope goes over her neck, after she has had time to think about the first
  var H2 = kit.haltering({ rope: 'Rope over her neck again, a hand behind her ears. She has done this part once. Up from her shoulder, and click.', wait: 'Not yet. Something in her face is tight. Wait until it is not.' }, { calm: .42 });
  H2[2].id = 'rope2';

  var steps = [
    { id: 'approach',
      say: 'Reya. A hot tamale: sensitive, quick, and aware of every horse on this hill. There is no caption for her mood. Read her. Come in toward her shoulder in small pieces, and stop the moment anything about her changes.',
      hint: 'Move a little, stop, and wait for her to lick and chew. Then a little more. Aim for her shoulder, not her face, and arrive at a crawl.',
      hintAfter: 55,
      mark: 'shoulder',
      until: function (s) { return s.contact && (s.rub.shoulder + s.rub.neck + s.rub.mane) > 110; } },
    quit('quit1', 'You touched her, and she stayed. That is plenty for one go. The best thing you can do for Reya now is leave. Take your hand right away from her, down and back the way you came.',
      'Ten minutes later. She watched you go, and that counted for more than the scratch did.'),
    H[0], H[1],
    { id: 'rubwith',
      say: 'Now make the halter boring. Rub her shoulder with it, slowly, as if it were your hand.',
      hint: 'Carry the halter to her shoulder at a crawl and make small slow rubs there.',
      mark: 'shoulder',
      tick: function (c, dt) { var st = c.st; if (st.contact && st.item && st.speed > 12 && st.speed < 300 && (st.zone === 'shoulder' || st.zone === 'neck' || st.zone === 'mane')) c.v.rubItem = (c.v.rubItem || 0) + st.speed * dt; },
      until: function (s, c) { return (c.v.rubItem || 0) > 170; } },
    H[2],
    quit('quit2', 'The rope has been over her neck and nothing bad happened. Stop there. Slide it off, quietly, and take it right away from her.',
      'Ten more minutes. She has noticed that the rope did not eat her.', function (c) { c.horse.inp.halter = 0; }),
    H2[2], H[3], H[4],
    { id: 'treat', quiet: true,
      say: 'The halter is on.',
      until: function () { return false; },            // it moves on from inside the choice
      enter: function (c) {
        function done() { c.go('done'); }
        c.later(1.2, function () {
          c.choice('The halter is on, and her eye is still soft. She has earned something from your pocket.', [
            { label: 'A Mrs. Pastures cookie', fn: function () {
              c.audio.play('crunch', { vol: .8 }); c.v.chew = 2.4;
              c.beats([{ say: 'Molasses and oats: the top-tier treat. A small piece, and it ends on a good note. (Click.)' }], done);
            } },
            { label: 'The banana', fn: function () {
              c.beats([
                { say: 'She took it. If a horse could make a face, this would be a very confused one. (Click.)', run: function (c) { c.horse.inp.away = .7; c.st.away = .7; c.horse.lickChew(0); } },
                { say: 'She rolled it around her mouth, stuck her tongue out over and over, and swallowed it.', run: function (c) { c.horse.lickChew(0); c.horse.blink(); } },
                { say: 'She has declined a second piece. Ivy can have the rest.', run: function (c) { c.horse.inp.away = 0; c.st.away = 0; } }
              ], done);
            } }
          ]);
        });
      } },
    { id: 'done', quiet: true,
      say: 'Reya is ready. Nobody rushed her, which is why.',
      enter: function (c) { c.st.hold = true; c.later(5, function () { c.finish(); }); } }
  ];

  OHP.horses.reya = {
    id: 'reya', n: 6, name: 'Reya', trait: 'the smallest steps', where: 'The Plateau',
    look: OHP.looks.reya, place: { x: 400, y: 24, s: .93 }, backdrop: 'plateau2', showMood: false,
    cfg: {
      trust0: .05, trustGain: .13, trustEase: .5, sens: 1.2, presence: .42, habit: .2, fall: .1, vNear: 125, vFar: 1200,
      bubble: { muzzle: 300, face: 290, ears: 280, neck: 190, mane: 160, shoulder: 150 },
      calmT: .2, touchMax: .47, leaveAt: .9, letdownTime: 3.4, itemWary: .5, joyNeed: 99999,
      like: { mane: 1, neck: .5, shoulder: .6, face: .3, ears: .15, muzzle: .1 }
    },
    intro: {
      title: 'Reya',
      tag: 'Black and white paint mare. The smallest steps.',
      text: 'Reya is last because she is hardest. She is spirited and sensitive, and the other horses treat her as a leader. Being asked for things by people, riding most of all, has worried her. She is learning, patiently, that it does not have to. Take the smallest steps.',
      button: 'Go quietly'
    },
    ready: function (c) {
      c.enc.onPose = function (I) { I.chewing = (c.v.chew || 0) > 0; };
    },
    tick: function (c, dt) { if (c.v.chew > 0) c.v.chew -= dt; },
    on: {
      sign: function (c) { if (!c.flag('sign')) { c.set('sign'); c.remark('There. Her ear, and a fraction of an inch of head. With Reya that is all the warning there is. Stop.', 60, 'letdown'); } },
      letdown: function (c) { if (!c.flag('ld')) { c.set('ld'); c.remark('She let down. Now she can take a little more: a little.', 5); } },
      interrupt: function (c) { if (!c.flag('int')) { c.set('int'); c.remark('She had not finished coming down. With Reya the wait is the work.', 5); } },
      spook: function (c) { c.remark('Much too fast. Stand still and give her all the time she wants.', 6); },
      slap: function (c) { c.remark('You arrived on her like a fly. Slower still.', 5); },
      refuse: function (c, kind) { c.remark(kind === 'ears' ? 'Nowhere near her ears yet.' : 'Not her face. Her shoulder is the front door.', 5); },
      left: function (c) {
        c.leave('Too much. She has taken herself off to think about it. She will come back, and you will start smaller.', function () { c.st.trust = Math.max(.05, c.st.trust - .08); c.v.sat = 0; c.st.extraPush = 0; });
      }
    },
    steps: steps,
    card: {
      photo: 'img/herd/reya.jpg', name: 'Reya', kind: 'Black and white tobiano mare',
      line: 'A hot tamale.',
      facts: ['Spirited, sensitive, and aware of everything. The other horses respect her and treat her as a leader.', 'Hawkeye is her boyfriend. Misty and Fancy Ivy are her close friends.', 'Has done a great deal of patient groundwork, learning that she can work with people in a relaxed way.', 'Small pieces, ending on a good note, never more than she can take: that is how she is taught.', 'Not into bananas.']
    }
  };
})();
