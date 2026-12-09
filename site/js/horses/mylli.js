// Mylli: a mustang. Dark, sun-faded black coat, no white on his face, a long dark
// forelock, a mane that lies mostly on the far side, and a freeze mark on his neck.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  OHP.looks = OHP.looks || {};
  OHP.looks.mylli = {
    id: 'mylli',
    headScale: 1.3, neckLen: 330, eyeScale: 1.45, brow: .7,
    brand: true, hat: true, longForelock: true,
    colors: {
      coatTop: '#5b5c64', coatMid: '#3d3e45', coatLow: '#25252a',
      hi: '#8b8d98', detail: '#7c7e89', muzzle: '#2c2c31',
      earNear: '#34353b', earFar: '#232328', earIn: '#4b4347',
      forelock: ['#1b1a1e', '#2c2a2d', '#111013'],
      lipDark: '#1b1a1e', lipLight: '#3a3839', lipPink: '#4a4244',
      iris: ['#5a3a22', '#2a180e', '#140b06']
    },
    mane: { side: 'far', split: 2, dark: '#1c1b1f', strandDark: '#3a373f', strandLight: '#3a373f', len: [8, 8, 3.2] },
    halter: { rope: '#a8744a', dark: '#5f3d24', light: '#d9b48c', lead: '#c8372f', leadDark: '#7d1f1a' }
  };
})();

// Mylli's encounter: the one where the game teaches itself. He forgives
// everything, so nothing the player does can lose him.
(function () {
  'use strict';
  var OHP = window.OHP;
  OHP.horses = OHP.horses || {};
  OHP.horses.mylli = {
    id: 'mylli', n: 1, name: 'Mylli', trait: 'forgives everything', where: 'The saddling area',
    look: OHP.looks.mylli, place: { x: 390, y: 30, s: .92 }, backdrop: 'saddling', showMood: true,
    cfg: {
      forgiving: true, trust0: .3, trustGain: .3, sens: .8, fall: .5, vNear: 240, itemWary: .2, joyNeed: 520, touchMax: .75, rubMax: 520,
      like: { mane: 1, neck: .45, shoulder: .3, face: .35, ears: .3, muzzle: .1 }
    },
    intro: {
      title: 'Mylli',
      tag: 'Mustang. Rock star. Forgives everything.',
      text: 'Mylli needs his elf hat. Most horses would not put up with a costume. Mylli takes to things like a duck to water, and he forgives everything. He is the horse to practice on.',
      button: 'Walk up to him'
    },
    setup: function (c) { c.stage.prop('hat', 'hat', 116, 420, { rot: -6, r: 85 }); },
    ready: function (c) { c.audio.play('nicker', { vol: .9, delay: .4 }); },
    // remarks that can come at any point
    on: {
      sign: function (c) {
        if (c.flag('sign')) return;
        c.set('sign'); c.set('waiting');
        c.remark('See that? His ear turned to your hand and his head came up a touch. That is the first sign he is wondering about you. Stop, and wait.', 60, 'letdown');
      },
      letdown: function (c) {
        if (c.flag('waiting')) { c.unset('waiting'); c.remark('There: he licked and chewed, and blew out. He was wondering about you, and now he is not. Carry on.', 6); }
      },
      interrupt: function (c) { if (c.flag('int')) return; c.set('int'); c.remark('You moved while he was still coming down. Give him the whole breath.', 5); },
      spook: function (c) { c.remark('Too fast. Most horses would be in the next pasture by now. Mylli forgives everything, so he is still here. Hold still and let him settle.', 7); },
      forgiven: function (c) { c.remark('That would have been goodbye from any other horse on the place. Mylli is prepared to overlook it.', 6); },
      slap: function (c) { c.remark('That landed like a pat. Horses would rather be scratched. Arrive slowly.', 5); },
      tense: function (c) { c.remark('His head is up, so that rub is not counting. Stop your hand, let him settle, then start again more slowly.', 6); },
      scrub: function (c) { c.remark('Too brisk: that is scrubbing. Slow it right down. Scratch an itch, do not polish a car.', 6); },
      refuse: function (c, kind) {
        c.remark(kind === 'ears' ? 'Not his ears yet. Neck first, then his face. Ears come last.' : 'Not his face yet. Start at his neck and shoulder.', 5);
      }
    },
    steps: [
      { id: 'approach',
        say: 'Your pointer is your hand. Bring it toward Mylli, slowly. He is watching how fast it moves. He forgives mistakes, so this is the place to make them.',
        hint: 'Move the pointer toward him at a crawl. If his head comes up, stop and wait for him to settle.',
        mark: 'neckA',
        // however gently the hand comes, there is a moment he notices it: that is the first sign, and the lesson
        tick: function (c) { if (!c.flag('sign') && c.st.dmin < 250) c.enc.notice(.36); },
        // the lesson is the wait: he has to have let down once before the game moves on
        until: function (s) { return s.letdowns > 0 && s.dmin < 150 && s.T < .4 && !s.letdown; } },
      { id: 'sniff',
        say: 'Now hold your hand out just below his nose, and keep it still. Let him sniff before you touch him.',
        hint: 'Hold the pointer still just in front of his nostrils, where the ring is.',
        mark: 'sniff',
        until: function (s) { return s.sniffed; },
        exit: function (c) { c.remark('That is a horse handshake. You have been introduced.', 4); } },
      { id: 'scratch',
        say: 'Now his neck and shoulder. Scratch, do not pat: small, slow rubs. Find the spot he loves.',
        hint: 'Try the base of his mane, just in front of his withers. Small slow circles.',
        mark: 'maneBase', hintAfter: 18,
        on: { sweet: function (c) { if (!c.flag('sweet')) { c.set('sweet'); c.remark('There it is. Look at that lip.', 5); } } },
        until: function (s) { return s.joy >= 1; } },
      { id: 'ears',
        say: 'Work your way up. Rub his face first, where the ring is. Ears come last with every horse.',
        hint: 'Rub his cheek or his forehead, slowly, until he lets you know his ears are allowed.',
        mark: 'faceB', markNow: true, hintAfter: 18,
        enter: function (c) { c.st.open.face = true; c.st.rub.face = 0; c.st.rub.ears = 0; },
        tick: function (c) {
          if (!c.st.open.ears && c.st.rub.face > 200) {
            c.st.open.ears = true; c.mark('ears'); c.say('Now his ears: rub them, slowly, where the ring is.');
            c.remark('Now his ears. He does not mind. Not every horse is so forgiving.', 4);
          }
        },
        until: function (s) { return s.rub.ears > 160; } },
      { id: 'pick',
        say: 'His elf hat is on the fence post. Click it to pick it up.',
        hint: 'The hat is on the post at the far left. Click it.',
        mark: 'hat', markNow: true,
        enter: function (c) { c.stage.props.hat.glow(true); },
        on: { click: function (c, p) {
          var pr = c.stage.props.hat;
          if (pr && pr.hit(p)) { pr.remove(); c.enc.pickUp('hat'); c.audio.play('bell', { vol: .5 }); }
        } },
        until: function (s) { return s.item === 'hat'; } },
      { id: 'hatsniff',
        say: 'It has a bell on it, so move it slowly. Let him sniff it before it goes anywhere near his ears.',
        hint: 'Hold the hat still just in front of his nose until he has sniffed it.',
        mark: 'sniff',
        on: { click: function (c) { if (c.st.dmin < 120) c.remark('Nose first, ears second. Let him sniff it.', 4); } },
        until: function (s) { return s.itemSniffed; },
        exit: function (c) { c.remark('He has inspected the hat. He has no notes.', 4); } },
      { id: 'place',
        say: 'Now bring it up over his ears, and click to put it on.',
        hint: 'Hold the hat over his ears, where the ring is, and click.',
        mark: 'hatSpot', markNow: true,
        on: { click: function (c) {
          if (!OHP.kit.near(c, 'hatSpot', 95)) return;
          if (c.st.T > .5) { c.remark('Not while his head is up. Wait for him to settle, then try.', 4); return; }
          c.enc.drop(); c.horse.inp.hat = true; c.horse.jingle = 1; c.audio.play('bell', { vol: .9 }); c.set('placed');
        } },
        until: function (s, c) { return c.flag('placed'); } },
      { id: 'done', quiet: true,
        say: 'Mylli is an elf. He has decided this is fine.',
        enter: function (c) { c.st.open.ears = true; c.later(4.5, function () { c.finish(); }); } }
    ],
    card: {
      photo: 'img/herd/mylli.jpg', name: 'Mylli', kind: 'Mustang',
      line: 'A total rock star.',
      facts: ['He does not look fancy. He can do nearly anything.', 'Wears a costume for the Jingle Bell ride, which most horses would not put up with.', 'The white marks on his neck are a freeze mark, the kind every mustang gets when he comes off the range.']
    }
  };
})();
