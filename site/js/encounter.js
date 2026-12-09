// The hand and the horse.
//
// The pointer is the player's hand. The horse reads two things about it: how
// close it is and how fast it is moving. That raises or lowers one number, her
// tension, which poses the drawing. When the hand stops or eases away and she
// comes back down, she "lets down" (blink, lick and chew, a breath out) and her
// trust goes up, which shrinks the space she wants around her.
//
// Nothing here is on a clock that the player can lose to. If the hand does not
// move, the horse only ever gets calmer.
//
// Distances are in scene units (the scene is 1200 wide). Speeds are scene
// units per second.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var clamp = OHP.util.clamp, lerp = OHP.util.lerp;

  // What a horse is like. Each horse overrides some of these.
  var DEFAULTS = {
    trust0: .15,          // trust at the start, 0..1
    trustGain: .2,        // added by each let-down
    // how far out she starts to care about a hand near each part of her, when she does not know you
    bubble: { muzzle: 250, face: 240, ears: 230, neck: 160, mane: 130, shoulder: 120 },
    bubbleMin: .1,        // fraction of the bubble left at full trust
    sens: 1,              // how much a hand inside the bubble worries her
    presence: .32,        // share of that worry a perfectly still hand causes
    vCalm: 230,           // hand speed at which movement inside the bubble counts in full
    vNear: 180,           // fastest hand she tolerates right beside her
    vFar: 1500,           // fastest hand she tolerates from across the scene
    farDist: 720,
    rise: 5,              // how quickly tension climbs toward what the hand is causing
    fall: .22,            // tension lost per second when the hand allows it
    habit: .35,           // how quickly she gets used to a hand that stays still
    calmT: .2,            // she must come down to this before she lets down
    vQuiet: 70,           // a hand slower than this counts as still
    touchMax: .6,         // she will not be touched above this tension
    rubMax: 400,          // faster than this is scrubbing, not scratching
    like: { mane: 1, neck: .45, shoulder: .3, face: .3, ears: .2, muzzle: .1 },
    joyNeed: 900,         // scene units of good scratching to fill her up
    sniffR: 100, sniffTime: 1.25,
    itemWary: .3,         // extra bubble while a thing she has not sniffed is in the hand
    forgiving: false,     // true: she never leaves, whatever you do
    leaveAt: .96,         // tension at which she has had enough and goes
    noProx: false,        // true: a hand close by does not bother her at all (it is speed, or something else, that does)
    letdownTime: 2.9,     // how long a let-down takes from blink to breath
    trustEase: 0          // how much less a hand bothers her once she trusts it (0 none, .5 half as much at full trust)
  };

  function sdist(z, p) {
    var ax = z.a[0], ay = z.a[1], d;
    if (z.b) {
      var bx = z.b[0], by = z.b[1], vx = bx - ax, vy = by - ay, wx = p[0] - ax, wy = p[1] - ay;
      var t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1));
      var cx = ax + vx * t - p[0], cy = ay + vy * t - p[1]; d = Math.sqrt(cx * cx + cy * cy);
    } else { var dx = ax - p[0], dy = ay - p[1]; d = Math.sqrt(dx * dx + dy * dy); }
    return d - z.r;
  }

  OHP.sdist = sdist;

  OHP.makeEncounter = function (stage, horse, cfgIn, emit) {
    var cfg = {}; for (var k in DEFAULTS) cfg[k] = DEFAULTS[k];
    for (k in cfgIn) cfg[k] = cfgIn[k];
    var A = OHP.audio;

    var st = {
      T: .08, trust: cfg.trust0, speed: 0, dmin: 9999, closing: 0, prox: 0, over: 0,
      zone: null, contact: false, concerned: false, peak: 0, habit: 0,
      letdown: null, letdowns: 0, signShown: false,
      open: { shoulder: true, neck: true, mane: true, face: false, ears: false, muzzle: true },
      rub: { shoulder: 0, neck: 0, mane: 0, face: 0, ears: 0, muzzle: 0 }, joy: 0, enjoy: 0, rubRate: 0,
      sniffT: 0, sniffCool: 0, sniffed: false, item: null, itemSniffed: false, itemTrust: 0,
      away: 0, refuseCool: 0, overT: 0, forgiveCool: 0, bellCool: 0, spookCool: 0, time: 0, munch: 0,
      lastD: 9999, floor: 0, sniffs: {}, ease: 1, extraPush: 0, hold: false, wiggle: 0, lastDir: 0, turns: [],
      offT: 9, scrubT: 0, scrubCool: 0, tenseT: 0, tenseCool: 0
    };
    var enc = { st: st, cfg: cfg, horse: horse, running: false };

    enc.pickUp = function (name, art) { st.item = name; st.itemSniffed = false; st.itemTrust = 0; stage.setHandItem(name, art); };
    enc.drop = function () { st.item = null; stage.setHandItem(null); };
    // she has seen the hand: she stays this alert until it goes quiet
    enc.notice = function (level) { st.floor = Math.max(st.floor, level); st.T = Math.max(st.T, level); };

    function bubbleScale() {
      var s = cfg.bubbleMin + (1 - cfg.bubbleMin) * (1 - st.trust);
      if (st.item) s += cfg.itemWary * (1 - st.itemTrust);
      return s;
    }

    function letdownStep(dt, h) {
      var L = st.letdown;
      if (!L) {
        // she was bothered, the hand has gone quiet, and she has come back down
        if (st.concerned && st.T <= cfg.calmT && (st.speed < cfg.vQuiet || (st.closing < 0 && st.speed < cfg.vQuiet * 3))) st.letdown = { t: 0, s: 0 };
        return;
      }
      // moving in on her while she is still coming down undoes it
      if (st.speed > cfg.vQuiet * 2.4 && st.closing > 0 && st.prox > .05) {
        st.letdown = null; st.T = Math.min(1, st.T + .1); emit('interrupt'); return;
      }
      L.t += dt;
      if (L.s === 0 && L.t > .5) { L.s = 1; horse.blink(); }
      if (L.s === 1 && L.t > .9) { L.s = 2; horse.lickChew(); emit('chew'); }
      if (L.s === 2 && L.t > 2.1) { L.s = 3; horse.blow(); A.play(Math.random() < .5 ? 'blow1' : 'blow2', { vol: .8 }); }
      if (L.t > cfg.letdownTime) {
        // a quiet approach should out-earn pushing her up and letting her recover
        var earned = cfg.trustGain * clamp(1.25 - st.peak, .5, 1);
        st.letdown = null; st.concerned = false; st.peak = 0; st.letdowns++;
        st.trust = Math.min(1, st.trust + earned);
        emit('letdown');
      }
    }

    // dt is the step the horse is moved by (kept small so nothing jumps); real is the time that
    // actually passed, which is what the hand's speed has to be measured against on a slow machine
    enc.update = function (dt, real) {
      var h = stage.hand;
      st.time += dt;
      if (st.hold) { h.moved = 0; h.dx = 0; h.dy = 0; h.clicks.length = 0; st.speed = 0; if (enc.onPose) enc.onPose(horse.inp, st, dt); horse.update(dt); stage.drawHand(0); return; }
      // ---- the hand
      var raw = h.present ? h.moved / Math.max(real || dt, .004) : 0; h.moved = 0;
      st.speed = lerp(st.speed, raw, 1 - Math.exp(-dt * 11));
      // shaking the hand to and fro: count how often it has reversed direction lately
      var hdx = h.dx || 0; h.dx = 0; h.dy = 0;
      if (Math.abs(hdx) > 1.5) { var dir = hdx > 0 ? 1 : -1; if (st.lastDir && dir !== st.lastDir) st.turns.push(st.time); st.lastDir = dir; }
      while (st.turns.length && st.time - st.turns[0] > .7) st.turns.shift();
      st.wiggle = lerp(st.wiggle, clamp(st.turns.length / 5), 1 - Math.exp(-dt * 10));
      var p = [h.x, h.y];

      // ---- where the hand is against the horse
      var zones = horse.zones(), sc = bubbleScale(), dmin = 9999, prox = 0, hit = null;
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i], d = sdist(z, p);
        if (d < dmin) dmin = d;
        // where the nose and the face overlap, it is her face once she allows her face
        if (d <= 0 && (!hit || (hit.kind === 'muzzle' && z.kind === 'face' && st.open.face))) hit = z;
        var R = (cfg.bubble[z.kind] || 120) * sc;
        var pz = cfg.noProx ? 0 : clamp(1 - Math.max(d, 0) / R);
        if (pz > prox) prox = pz;
      }
      if (!h.present) { dmin = 9999; prox = 0; hit = null; }
      st.closing = (st.lastD - dmin) / Math.max(real || dt, .004); st.lastD = dmin;
      st.dmin = dmin; st.prox = prox; st.zone = hit ? hit.kind : null;

      // ---- how fast is too fast, here?
      var far = clamp(dmin / cfg.farDist), vOk = lerp(cfg.vNear, cfg.vFar, far * far);
      var over = clamp((st.speed - vOk) / vOk), near = clamp(1.1 - dmin / 760);
      if (st.closing < -10) over *= .3;                               // a hand hurrying away is not a hand hurrying at her
      if (st.contact) over *= .35;                                    // a hand already on her is rubbing, not rushing: too fast a rub is dealt with below
      st.over = over;

      // a hand that appears from nowhere inside her space
      if (h.jumped) { h.jumped = false; st.speed = 0; if (prox > .25) st.T = Math.max(st.T, .3 + .35 * prox * cfg.sens); }

      // ---- what all that asks of her
      // she gets used to a hand that stays put: fully if it is still, less the more it drifts, and
      // what she got used to was the hand where it was, so coming closer wears it off again
      if (st.speed < cfg.vQuiet) st.habit = Math.min(1, st.habit + cfg.habit * dt * (1 - st.speed / cfg.vQuiet));
      else st.habit = Math.max(0, st.habit - dt * (.6 + st.speed / 400));
      if (st.closing > 8 && prox > 0 && !st.contact) st.habit = Math.max(0, st.habit - dt * st.closing / 110);
      var moving = clamp(st.speed / cfg.vCalm) * (st.closing >= -20 ? 1 : .35);
      var push = prox * (cfg.presence * (1 - st.habit) + (1 - cfg.presence) * moving) * cfg.sens;
      push = Math.max(push, over * near * cfg.sens * 1.1);
      if (st.contact) push *= st.enjoy > .2 ? .4 : .7;               // a hand she has let rest on her is less to worry about, and a good scratch is not pressure
      push *= (1 - cfg.trustEase * st.trust) * st.ease;       // ease: an encounter can make a moment gentler (taking the hand away when asked to)
      push += st.extraPush;
      if (st.floor > 0) { push = Math.max(push, st.floor); if (st.speed < cfg.vQuiet) st.floor = Math.max(0, st.floor - dt * .9); }
      push = clamp(push);

      if (push > st.T) st.T += (push - st.T) * (1 - Math.exp(-dt * cfg.rise));
      else st.T = Math.max(push, st.T - cfg.fall * dt * (st.letdown ? 1.6 : 1));

      // a real rush: she startles
      st.spookCool -= dt;
      if (over >= 1 && near > .3 && st.spookCool <= 0) {
        st.T = Math.max(st.T, .55 + .4 * near); st.spookCool = 1.5; st.letdown = null;
        A.play('snort', { vol: .5 + .4 * near }); emit('spook');
      }
      if (st.T > st.peak) st.peak = st.T;
      if (st.T >= .25 && !st.concerned) { st.concerned = true; emit('sign'); }

      // ---- touching
      st.refuseCool -= dt; st.away = Math.max(0, st.away - dt * .9);
      var wasContact = st.contact; st.contact = false;
      if (hit) {
        if (!st.open[hit.kind]) {
          if (st.refuseCool <= 0) { st.refuseCool = 1.6; st.away = 1; st.T = Math.max(st.T, .46); st.concerned = true; emit('refuse', hit.kind); }
        } else if (st.T < cfg.touchMax + (wasContact ? .12 : 0)) {  // once a hand is on her she puts up with a little more before she moves off it
          st.contact = true;
          if (!wasContact && st.offT > .6 && st.speed > cfg.vNear * 1.3) { st.T = Math.min(1, st.T + .25); emit('slap'); }
        }
      }
      st.offT = st.contact ? 0 : st.offT + dt;
      // rubbing a place she allows while she is too wound up to feel it: say so, because nothing else shows it
      st.tenseCool -= dt;
      if (hit && st.open[hit.kind] && !st.contact && st.speed > 25) { st.tenseT += dt; if (st.tenseT > .9 && st.tenseCool <= 0) { st.tenseT = 0; st.tenseCool = 7; emit('tense'); } }
      else st.tenseT = Math.max(0, st.tenseT - dt * .5);
      // scratching: slow, steady movement while touching
      var rate = 0;
      if (st.contact && st.speed > 12) {
        if (st.speed <= cfg.rubMax) {
          var moved = st.speed * dt, like = cfg.like[hit.kind] || .2;
          st.rub[hit.kind] += moved; rate = like * clamp(st.speed / 90);
          if (st.joy < 1) { st.joy = Math.min(1, st.joy + moved * like / cfg.joyNeed); if (st.joy >= 1) emit('joy'); }
        } else { st.T = Math.min(1, st.T + .7 * dt); rate = 0; st.scrubT += dt; if (st.scrubT > .5 && st.scrubCool <= 0) { st.scrubT = 0; st.scrubCool = 7; emit('scrub'); } }
      }
      st.scrubCool -= dt; if (!st.contact || st.speed <= cfg.rubMax) st.scrubT = Math.max(0, st.scrubT - dt * .5);
      st.rubRate = lerp(st.rubRate, rate, 1 - Math.exp(-dt * (rate > st.rubRate ? 5 : 1.6)));
      var wasEnjoy = st.enjoy; st.enjoy = st.rubRate;
      if (st.enjoy > .62 && wasEnjoy <= .62) emit('sweet', hit ? hit.kind : '');

      // ---- sniffing: a hand held still just below and in front of her nose
      st.sniffCool -= dt;
      var sp = horse.point('sniff'), ds = Math.sqrt((p[0] - sp[0]) * (p[0] - sp[0]) + (p[1] - sp[1]) * (p[1] - sp[1]));
      var reach = 0, sniffing = 0;
      if (h.present && st.T < .55 && !(st.contact && st.zone !== 'muzzle')) {
        reach = clamp((cfg.sniffR * 2 - ds) / cfg.sniffR);
        if (ds < cfg.sniffR && st.speed < 95 && st.sniffCool <= 0) {
          if (st.sniffT === 0) A.play('sniff', { vol: .7 });
          st.sniffT += dt; sniffing = 1;
          if (st.sniffT >= cfg.sniffTime) {
            st.sniffT = 0; st.sniffCool = 2.2;
            if (st.item) { st.itemSniffed = true; st.itemTrust = 1; } else st.sniffed = true;
            // an introduction counts once for the hand and once for each new thing, not every time
            var what = st.item || 'hand';
            if (!st.sniffs[what]) { st.sniffs[what] = 1; st.trust = Math.min(1, st.trust + .08); }
            emit('sniff', what);
          }
        } else if (st.sniffT > 0) st.sniffT = Math.max(0, st.sniffT - dt * 2);
      } else st.sniffT = 0;

      // ---- a bell in the hand rings when the hand hurries
      st.bellCool -= dt;
      if (st.item === 'hat' && st.speed > 240 && st.bellCool <= 0) {
        st.bellCool = .5; A.play('bell', { vol: clamp(st.speed / 900, .15, .8), rate: .95 + Math.random() * .1 });
        if (!st.itemSniffed && near > .5) st.T = Math.min(1, st.T + .1 * near);
      }

      // ---- too much
      if (st.T >= cfg.leaveAt) st.overT += dt; else st.overT = Math.max(0, st.overT - dt);
      st.forgiveCool -= dt;
      if (st.overT > .35) {
        st.overT = 0;
        if (cfg.forgiving) { if (st.forgiveCool <= 0) { st.forgiveCool = 7; emit('forgiven'); } }
        else emit('left');
      }

      letdownStep(dt, h);

      // ---- clicks: picking up and putting on
      while (h.clicks.length) {
        var c = h.clicks.shift();
        emit('click', c);
      }

      // ---- pose the horse
      var I = horse.inp, relaxing = st.letdown ? clamp(st.letdown.t / 2.5) : 0;
      I.tension = clamp(st.T * (1 - .45 * relaxing));
      I.hand = h.present ? p : null;
      I.attention = h.present ? clamp(Math.max(st.T * 2.4, prox * 1.6, st.contact ? .55 : 0)) * (1 - .5 * relaxing) : 0;
      I.reach = reach * (sniffing ? 1 : .6);
      I.enjoy = st.enjoy;
      I.away = st.away;
      I.chewing = st.T < .22 && !st.letdown && st.enjoy < .2 && !sniffing && I.attention < .35;
      horse.sniffing = lerp(horse.sniffing, sniffing, 1 - Math.exp(-dt * 8));
      st.reach = reach; st.sniffing = sniffing;
      if (enc.onPose) enc.onPose(I, st, dt);
      horse.update(dt);

      // quiet hay-munching while she is at ease and not busy with you
      st.munch = lerp(st.munch, I.chewing ? 1 : 0, 1 - Math.exp(-dt * 3));
      A.loopVol('munch', st.munch * .22);

      // the hand tips a little with its own motion
      stage.drawHand(clamp((st.speed - 60) / 900, 0, 1) * 6);
    };

    // one word for how she looks, for horses whose reading is spelled out
    enc.mood = function () {
      if (st.enjoy > .5) return 'is loving it';
      if (st.letdown && st.letdown.s >= 2) return 'is letting down';
      if (st.away > .4) return 'would rather you did not';
      if (st.T < .22) return 'is relaxed';
      if (st.T < .47) return 'is paying attention';
      if (st.T < .76) return 'is worried';
      return 'has had too much';
    };
    return enc;
  };
})();
