// Runs the game: the cards, the map, one encounter at a time, the words on screen, the ending.
(function () {
  'use strict';
  var OHP = window.OHP, A = OHP.audio;
  function $(id) { return document.getElementById(id); }
  var svg = $('scene'), stageEl = $('stage'), capEl = $('caption'), whoEl = $('who'), whoName = $('whoName'), whoTrait = $('whoTrait'), moodEl = $('mood'),
      cardEl = $('card'), helpEl = $('help'), progText = $('progText'), progFill = $('progFill'), muteBtn = $('mute'), mapEl = $('map'), herdEl = $('herd'), herdBtn = $('herdBtn'), backEl = $('back');
  var NS = 'http://www.w3.org/2000/svg';
  var ORDER = ['mylli', 'fancy_ivy', 'bachelors', 'iskra', 'hawkeye', 'reya'], TOTAL = 7;

  var stage = OHP.makeStage(svg);
  var ring = document.createElementNS(NS, 'circle');
  ring.setAttribute('class', 'st-ring'); ring.setAttribute('r', 30); ring.setAttribute('visibility', 'hidden'); ring.setAttribute('pointer-events', 'none');
  svg.appendChild(ring);

  // ---- what has been done, kept in this browser so a reload does not lose it
  var save = { done: {}, clues: 0, seen: {} };
  try { var raw = JSON.parse(localStorage.getItem('ohp.save') || 'null'); if (raw && raw.done) save = raw; if (!save.seen) save.seen = {}; } catch (e) {}
  function store() { try { localStorage.setItem('ohp.save', JSON.stringify(save)); } catch (e) {} }
  function readyCount() { var n = 0; ORDER.forEach(function (id) { if (save.done[id]) n += OHP.horses[id].counts || 1; }); return n; }
  function setProgress() { var n = readyCount(); progText.textContent = 'Horses ready: ' + n + ' of ' + TOTAL; progFill.style.width = (100 * n / TOTAL) + '%'; }
  setProgress();

  function setMuteLabel() { muteBtn.textContent = A.muted ? 'Sound is off' : 'Sound is on'; muteBtn.setAttribute('aria-pressed', A.muted ? 'true' : 'false'); }
  muteBtn.addEventListener('click', function () { A.unlock(); A.setMuted(!A.muted); setMuteLabel(); });
  setMuteLabel();

  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function card(html, btn, cb, cls, btn2, cb2) {
    stage.hand.present = false; stage.drawHand(0);
    cardEl.className = 'card show ' + (cls || '');
    cardEl.innerHTML = '<div class="card-in">' + html + '<div class="card-btns"><button type="button" class="go" id="cardGo">' + btn + '</button>' +
      (btn2 ? '<button type="button" class="go second" id="cardGo2">' + btn2 + '</button>' : '') + '</div></div>';
    function close(fn) { A.unlock(); cardEl.className = 'card'; cardEl.innerHTML = ''; fn(); }
    $('cardGo').addEventListener('click', function () { close(cb); });
    if (btn2) $('cardGo2').addEventListener('click', function () { close(cb2); });
    $('cardGo').focus();
  }

  // ---- words on screen
  var stepText = '', remarkUntil = 0, remarkClear = null, now = 0;
  function showCaption(t, cls) { capEl.textContent = t; capEl.className = 'caption show' + (cls ? ' ' + cls : ''); }
  function hideCaption() { capEl.className = 'caption'; capEl.textContent = ''; }
  var sceneOn = false;                                     // a run of click-through lines, or a choice, is on screen
  function say(t) { stepText = t; if (now >= remarkUntil && !sceneOn) showCaption(t); }
  function mode(m) { stageEl.className = 'stage ' + m; }

  // ------------------------------------------------------------------ one encounter
  // said when a rub is not counting and the encounter has no line of its own for it
  var SAY = {
    tense: 'Too wound up to be touched just now, so that is not counting. Stop your hand and wait for the head to come back down.',
    scrub: 'That is scrubbing. Slower and smaller: scratch an itch, do not polish a car.'
  };
  var current = null, raf = 0, last = 0, lastMood = '', ringAt = '';
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  function runEncounter(def, done) {
    mode('play'); mapEl.className = 'map'; stopLoop(); sceneOn = false; stage.hand.hidden = false; helpEl.className = 'help';
    stage.clearHorses(); stage.clearProps(); stage.setHandItem(null);
    stage.setBackdrop(def.backdrop);
    var place = { x: def.place.x, y: def.place.y, s: def.place.s };
    var flags = {}, timers = [], stepI = -1, step = null, stepT = 0, hinted = false, helped = false, finished = false, markName = null;
    def.steps.forEach(function (s) { delete s._say; });      // a hint left showing from an earlier try
    helpEl.onclick = function () { helpEl.className = 'help'; OHP.log('skip', { h: def.id, s: step ? step.id : '' }); finished = true; };
    // leave it for now: nothing is kept, and the horse will be as he was when you come back
    function endRun() { stopLoop(); helpEl.className = 'help'; backEl.className = 'back'; A.loopVol('munch', 0); ring.setAttribute('visibility', 'hidden'); ringAt = ''; if (def.teardown) def.teardown(ctx); }
    backEl.className = 'back show';
    backEl.onclick = function () {
      OHP.log('quit', { h: def.id, s: step ? step.id : '' });
      endRun(); sceneOn = false; remarkUntil = 0; remarkClear = null; stage.hand.hidden = false; showMap();
    };
    var beat = null, walks = [], choiceOn = false;
    var ctx = {
      stage: stage, audio: A, def: def, v: {},            // v: the encounter's own scratch variables
      flag: function (k) { return !!flags[k]; }, set: function (k) { flags[k] = true; }, unset: function (k) { flags[k] = false; },
      remark: function (t, secs, clearOn) { if ((step && step.quiet) || beat) return; remarkUntil = now + (secs || 5); remarkClear = clearOn || null; showCaption(t, 'remark'); },
      say: function (t) { if (step) step._say = t; say(t); },
      mark: function (name) { markName = name; },
      later: function (secs, fn) { timers.push({ at: now + secs, fn: fn }); },
      finish: function () { finished = true; },
      go: function (id) { for (var i = 0; i < def.steps.length; i++) if (def.steps[i].id === id) { goStep(i); return; } },
      log: function (ev, d) { OHP.log(ev, d); },
      // a few lines the player clicks through; the hand is put away while they play
      beats: function (list, after) { beat = { list: list, i: -1, after: after, t: 0 }; ctx.st.hold = true; sceneOn = true; stage.hand.hidden = true; nextBeat(); },
      // two or three buttons in the caption box
      choice: function (text, options) {
        choiceOn = true; sceneOn = true; ctx.st.hold = true; stage.hand.present = false; mode('play choosing');
        capEl.className = 'caption show choice'; capEl.textContent = text;
        var row = document.createElement('span'); row.className = 'choices';
        options.forEach(function (o) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'go small'; b.textContent = o.label;
          b.addEventListener('click', function () { choiceOn = false; sceneOn = false; ctx.st.hold = false; mode('play'); remarkUntil = 0; showCaption(stepText); o.fn(); });
          row.appendChild(b);
        });
        capEl.appendChild(row);
      },
      // move a horse sideways across the scene at a walk
      walk: function (h, toX, speed, cb) { walks.push({ h: h, to: toX, v: speed || 150, cb: cb }); },
      // she has had enough: off she goes, and a little later back she comes
      leave: function (text, back) {
        var st = ctx.st, h = ctx.horse, home = h.place.x;
        st.hold = true; remarkUntil = now + 6; showCaption(text, 'remark'); A.play('trot', { vol: .7 });
        ctx.walk(h, 1300, 420, function () {
          ctx.later(1.6, function () {
            A.play('walk', { vol: .5 });
            ctx.walk(h, home, 190, function () { st.T = .12; st.peak = 0; st.concerned = false; st.letdown = null; st.overT = 0; st.hold = false; remarkUntil = 0; showCaption(stepText); if (back) back(); });
          });
        });
      }
    };
    function nextBeat() {
      beat.i++; beat.t = 0;
      if (beat.i >= beat.list.length) { var af = beat.after; beat = null; sceneOn = false; stage.hand.hidden = false; ctx.st.hold = false; remarkUntil = 0; showCaption(stepText); if (af) af(); return; }
      var b = beat.list[beat.i];
      if (b.run) b.run(ctx);
      showCaption(b.say, 'beat');
    }

    if (def.setup) def.setup(ctx, place);                    // things behind the horse, a second horse, and so on
    var horse = OHP.makeHorse(stage.horseLayer, def.look, place);
    if (def.halter0 !== undefined) horse.inp.halter = def.halter0;
    ctx.horse = horse;
    whoName.textContent = def.name; whoTrait.textContent = def.trait; whoEl.className = 'who show';
    moodEl.className = def.showMood ? 'mood show' : 'mood'; lastMood = '';

    function emit(name, data) {
      if (remarkClear && name === remarkClear) { remarkUntil = now + .01; remarkClear = null; }
      if (name === 'click' && beat) { if (beat.t > .7) nextBeat(); return; }
      var heard = false;
      if (def.on && def.on[name]) { def.on[name](ctx, data); heard = true; }
      if (step && step.on && step.on[name]) { step.on[name](ctx, data); heard = true; }
      if (!heard && SAY[name] && now >= remarkUntil) ctx.remark(SAY[name], 5);
    }
    var enc = OHP.makeEncounter(stage, horse, def.cfg, emit);
    ctx.enc = enc; ctx.st = enc.st;
    current = { def: def, enc: enc, horse: horse, ctx: ctx, stepId: function () { return step ? step.id : ''; } };

    function goStep(i) {
      if (step && step.exit) step.exit(ctx);
      stepI = i; step = def.steps[i]; stepT = 0; hinted = false; helped = false; helpEl.className = 'help'; markName = null;
      ring.setAttribute('visibility', 'hidden'); ringAt = '';
      if (step.quiet) { remarkUntil = 0; remarkClear = null; }
      if (step.enter) step.enter(ctx);
      if (step.markNow) markName = step.mark;
      say(step._say || step.say);
      OHP.log('step', { h: def.id, s: step.id });
    }
    if (def.ready) def.ready(ctx);                           // after the horse exists, before the first step
    goStep(0);
    A.loop('munch', 0);

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var real = Math.min(.5, (ts - last) / 1000 || 0), dt = Math.min(.1, real); last = ts; now += dt; stepT += dt;
      // clicks during a run of beats are taken here, because the hand is on hold
      if (beat) { beat.t += dt; if (stage.hand.clicks.length) { stage.hand.clicks.length = 0; if (beat.t > .7) nextBeat(); } }
      for (var w = walks.length - 1; w >= 0; w--) {
        var wk = walks[w], hx = wk.h.place.x, d = wk.to - hx, stepX = wk.v * dt;
        if (Math.abs(d) <= stepX) { wk.h.setPlace(wk.to); wk.h.walking = 0; walks.splice(w, 1); if (wk.cb) wk.cb(); }
        else { wk.h.setPlace(hx + (d > 0 ? stepX : -stepX)); wk.h.walking = Math.min(1, wk.v / 160); }
      }
      if (def.tick) def.tick(ctx, dt, real);
      if (step.tick && !ctx.st.hold) step.tick(ctx, dt);
      enc.update(dt, real); OHP.dev.frames++;
      if (def.after) def.after(ctx, dt);
      if (!beat && !choiceOn && now >= remarkUntil && capEl.textContent !== stepText) showCaption(stepText);
      if (def.showMood) { var md = def.mood ? def.mood(ctx) || enc.mood() : enc.mood(); if (md !== lastMood) { lastMood = md; moodEl.textContent = md; } }
      for (var i = timers.length - 1; i >= 0; i--) if (now >= timers[i].at) { var fn = timers[i].fn; timers.splice(i, 1); fn(); }
      // stuck? say more, and show where
      if (!hinted && step.hint && stepT > (step.hintAfter || 30) && !beat) {
        hinted = true; step._say = step.hint; say(step.hint); markName = step.mark || markName; OHP.log('hint', { h: def.id, s: step.id });
      }
      if (hinted && !helped && stepT > (step.hintAfter || 30) + 75 && !beat && !choiceOn) { helped = true; helpEl.className = 'help show'; }
      if (markName && !beat) {
        var pt = typeof markName === 'function' ? markName(ctx) : stage.props[markName] ? [stage.props[markName].x, stage.props[markName].y] : horse.A[markName] ? horse.point(markName) : null;
        var at = pt ? Math.round(pt[0]) + ',' + Math.round(pt[1]) : '';
        if (at !== ringAt) { ringAt = at; if (pt) { ring.setAttribute('cx', Math.round(pt[0])); ring.setAttribute('cy', Math.round(pt[1])); } ring.setAttribute('visibility', pt ? 'visible' : 'hidden'); }
      } else if (ringAt !== '') { ringAt = ''; ring.setAttribute('visibility', 'hidden'); }
      if (finished) { endRun(); done(); return; }
      if (!beat && !ctx.st.hold && step.until && step.until(enc.st, ctx) && stepI < def.steps.length - 1) goStep(stepI + 1);
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------------ cards around an encounter
  function meet(id) {
    var def = OHP.horses[id], i = def.intro;
    mode('play'); mapEl.className = 'map'; stopLoop(); hideCaption(); whoEl.className = 'who'; backEl.className = 'back';
    stage.clearHorses(); stage.clearProps(); stage.setBackdrop(def.backdrop);
    if (def.preview) def.preview(stage); else { var h = OHP.makeHorse(stage.horseLayer, def.look, { x: def.place.x, y: def.place.y, s: def.place.s }); if (def.halter0 !== undefined) h.inp.halter = def.halter0; h.inp.chewing = true; h.update(0); }
    A.play('walk', { vol: .45 });
    card('<p class="kicker">' + esc(def.where) + '</p><h2>' + esc(i.title) + '</h2><p class="tag">' + esc(i.tag) + '</p><p>' + esc(i.text) + '</p>', esc(i.button), function () {
      OHP.log('meet', { h: id });
      runEncounter(def, function () { finishHorse(def); });
    }, 'intro', 'Back to the map', showMap);
  }
  function herdCardHtml(c) {
    var facts = c.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    return '<div class="herdcard"><img src="' + c.photo + '" alt="' + esc(c.name) + '"><div><h2>' + esc(c.name) + '</h2><p class="tag">' + esc(c.kind) + '. ' + esc(c.line) + '</p><ul>' + facts + '</ul></div></div>';
  }
  function finishHorse(def) {
    save.done[def.id] = true; store(); setProgress();
    OHP.log('horse' + def.n, { h: def.id, secs: Math.round(now) });
    whoEl.className = 'who';
    var cards = def.cards || [def.card];
    card('<p class="kicker">Ready for the ride</p>' + cards.map(herdCardHtml).join(''), 'Back to the map', showMap, 'done' + (cards.length > 1 ? ' two' : ''));
  }

  // ------------------------------------------------------------------ the map
  function showMap() {
    mode('mapmode'); stopLoop(); stage.clearHorses(); stage.clearProps(); stage.setHandItem(null);
    stage.hand.present = false; stage.drawHand(0); whoEl.className = 'who'; backEl.className = 'back'; helpEl.className = 'help'; ring.setAttribute('visibility', 'hidden');
    OHP.map.show(stage, mapEl, save, {
      say: function (t) { showCaption(t, 'maptext'); },
      meet: meet, store: store, ending: ending, herd: showHerd, log: OHP.log, audio: A, count: readyCount
    });
  }

  // ------------------------------------------------------------------ the herd gallery
  function showHerd() {
    A.unlock(); OHP.log('herd');
    var groups = [], by = {};
    OHP.herd.forEach(function (h) { if (!by[h.group]) { by[h.group] = []; groups.push(h.group); } by[h.group].push(h); });
    var html = '<div class="herd-in"><button type="button" class="go small herd-x" id="herdX">Back to the game</button><h1>Meet the herd</h1>' +
      '<p class="lede">The horses of the Orinda Horse Association, as the herd list has them: who is who, and how to tell them apart.</p>';
    groups.forEach(function (gname) {
      html += '<h2>' + esc(gname) + '</h2><div class="herd-grid">';
      by[gname].forEach(function (h) {
        html += '<figure class="herd-item"><img loading="lazy" src="img/herd/' + h.id + '.jpg" alt="' + esc(h.name) + '"><figcaption><b>' + esc(h.name) + '</b><span>' + esc(h.desc) + '</span>' + (h.line ? '<em>' + esc(h.line) + '</em>' : '') + '</figcaption></figure>';
      });
      html += '</div>';
    });
    herdEl.innerHTML = html + '</div>'; herdEl.className = 'herd show'; herdEl.scrollTop = 0;
    $('herdX').addEventListener('click', function () { herdEl.className = 'herd'; herdEl.innerHTML = ''; });
    $('herdX').focus();
  }
  herdBtn.addEventListener('click', showHerd);

  // ------------------------------------------------------------------ the ride
  function ending() {
    mode('play ending'); stopLoop(); mapEl.className = 'map'; stage.clearHorses(); stage.clearProps(); whoEl.className = 'who'; backEl.className = 'back'; helpEl.className = 'help';
    stage.setBackdrop('dusk'); OHP.map.riders(stage);
    A.loopVol('amb_day', 0); A.loop('owls', .5); A.loop('bells_loop', .28);
    OHP.log('finish');
    var lines = [
      'Seven horses ready. The rest of the herd watched from the fence line, because that is what a herd does.',
      'The Jingle Bell ride went out, with a mustang elf among them.',
      'Up on the Plateau you can see Briones Reservoir, San Pablo Reservoir, a corner of the bay, and Mount Diablo. Nobody said much.',
      'Walking back down the road in the gloaming, you could hear the owls start up.'
    ], i = 0;
    function next() {
      if (i < lines.length) { showCaption(lines[i++], 'beat'); return; }
      svg.removeEventListener('pointerdown', next); hideCaption();
      card('<p class="kicker">The end</p><h1>Orinda Horseplay</h1><p>Everybody got there, and nobody was rushed. Thank you for getting the herd ready.</p>' +
        '<p class="small">Horse sounds are real recordings. "Horse Nicker 2" by GoodListener and "horse snort 7.wav" by ERH, both from Freesound.org, CC BY 4.0, edited. The other recordings are public domain, from Freesound contributors and the US National Park Service. The horses are real, and so are the stories.</p>',
        'Meet the herd', function () { showHerd(); endCard(); }, 'title', 'Play it again', again);
    }
    function endCard() { card('<p class="kicker">The end</p><h1>Orinda Horseplay</h1><p>Everybody got there, and nobody was rushed.</p>', 'Meet the herd', function () { showHerd(); endCard(); }, 'title', 'Play it again', again); }
    svg.addEventListener('pointerdown', next);
    next();
  }
  function again() {
    save = { done: {}, clues: 0, seen: {} }; store(); setProgress(); now = 0; remarkUntil = 0;
    A.loopVol('owls', 0); A.loopVol('bells_loop', 0); A.loop('amb_day', .16);
    OHP.log('again'); showMap();
  }

  // ------------------------------------------------------------------ start
  function title() {
    mode('play'); stage.setBackdrop('saddling');
    var h = OHP.makeHorse(stage.horseLayer, OHP.horses.mylli.look, { x: 390, y: 30, s: .92 }); h.inp.chewing = true; h.update(0);
    var some = readyCount() > 0;
    card('<p class="kicker">Orinda Horse Association</p><h1>Orinda Horseplay</h1>' +
      '<p>It is the morning of the Jingle Bell ride, and the herd is not ready. Somebody has to catch seven horses, and at the last meeting that somebody turned out to be you.</p>' +
      '<p class="small">Played with the mouse. It has sound. About fifteen minutes.</p>',
      some ? 'Carry on' : 'Start', function () {
        OHP.log('start', { resumed: some ? 1 : 0 }); A.loop('amb_day', .16);
        if (some) showMap(); else intro();
      }, 'title', some ? 'Start over' : null, function () { OHP.log('start', { over: 1 }); A.loop('amb_day', .16); save = { done: {}, clues: 0, seen: {} }; store(); setProgress(); intro(); });
  }
  function intro() {
    card('<p class="kicker">How this works</p><h2>Your hand, their rules</h2>' +
      '<p>Your pointer is your hand. A horse reads two things about it: how close it is, and how fast it is moving.</p>' +
      '<p>You cannot make a horse do anything. You can only make it easy for her to say yes.</p>',
      'Go find Mylli', showMap, 'title');
  }

  window.addEventListener('pagehide', function () { OHP.logLeave({ at: current && raf ? current.def.id + ':' + current.stepId() : 'map', n: readyCount() }); });
  OHP.log('open');
  OHP.dev = { stage: stage, cur: function () { return current; }, frames: 0, save: function () { return save; }, map: showMap, meet: meet, ending: ending,
    fresh: function () { save = { done: {}, clues: 0, seen: {} }; store(); setProgress(); },
    setDone: function (ids) { ids.forEach(function (id) { save.done[id] = true; }); store(); setProgress(); } };
  title();
})();
