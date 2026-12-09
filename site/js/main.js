// Runs the game: the cards, one encounter at a time, the words on screen.
(function () {
  'use strict';
  var OHP = window.OHP, A = OHP.audio;
  function $(id) { return document.getElementById(id); }
  var svg = $('scene'), capEl = $('caption'), whoEl = $('who'), whoName = $('whoName'), whoTrait = $('whoTrait'), moodEl = $('mood'),
      cardEl = $('card'), progText = $('progText'), progFill = $('progFill'), muteBtn = $('mute');
  var TOTAL = 6, ready = 0;

  var stage = OHP.makeStage(svg);
  var NS = 'http://www.w3.org/2000/svg';
  var ring = document.createElementNS(NS, 'circle');
  ring.setAttribute('class', 'st-ring'); ring.setAttribute('r', 30); ring.setAttribute('visibility', 'hidden');
  ring.setAttribute('pointer-events', 'none');
  stage.front.insertBefore(ring, stage.front.firstChild);

  function setProgress() { progText.textContent = 'Horses ready: ' + ready + ' of ' + TOTAL; progFill.style.width = (100 * ready / TOTAL) + '%'; }
  setProgress();

  function setMuteLabel() { muteBtn.textContent = A.muted ? 'Sound is off' : 'Sound is on'; muteBtn.setAttribute('aria-pressed', A.muted ? 'true' : 'false'); }
  muteBtn.addEventListener('click', function () { A.unlock(); A.setMuted(!A.muted); setMuteLabel(); });
  setMuteLabel();

  function card(html, btn, cb, cls) {
    stage.hand.present = false; stage.drawHand(0);
    cardEl.className = 'card show ' + (cls || '');
    cardEl.innerHTML = '<div class="card-in">' + html + '<button type="button" class="go" id="cardGo">' + btn + '</button></div>';
    $('cardGo').addEventListener('click', function () { A.unlock(); cardEl.className = 'card'; cardEl.innerHTML = ''; cb(); });
    $('cardGo').focus();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  // ---- words on screen
  var stepText = '', remarkUntil = 0, remarkClear = null, now = 0;
  function showCaption(t, isRemark) { capEl.textContent = t; capEl.className = 'caption show' + (isRemark ? ' remark' : ''); }
  function say(t) { stepText = t; if (now >= remarkUntil) showCaption(t, false); }

  // ---- one encounter
  var current = null, raf = 0, last = 0, lastMood = '', ringAt = '';
  function runEncounter(def, done) {
    while (stage.horseLayer.firstChild) stage.horseLayer.removeChild(stage.horseLayer.firstChild);
    var horse = OHP.makeHorse(stage.horseLayer, def.look, def.place);
    var flags = {}, timers = [], stepI = -1, step = null, stepT = 0, hinted = false, finished = false;
    stage.showHatProp(true); stage.setHatGlow(false); stage.setHandItem(null);
    whoName.textContent = def.name; whoTrait.textContent = def.trait; whoEl.className = 'who show';
    moodEl.className = def.showMood ? 'mood show' : 'mood';

    var ctx = {
      stage: stage, horse: horse, audio: A, enc: null, st: null,
      flag: function (k) { return !!flags[k]; }, set: function (k) { flags[k] = true; }, unset: function (k) { flags[k] = false; },
      remark: function (t, secs, clearOn) { if (step && step.quiet) return; remarkUntil = now + (secs || 5); remarkClear = clearOn || null; showCaption(t, true); },
      mark: function (name) { markName = name; },
      later: function (secs, fn) { timers.push({ at: now + secs, fn: fn }); },
      finish: function () { finished = true; }
    };
    var markName = null;
    function emit(name, data) {
      if (remarkClear && name === remarkClear) { remarkUntil = now + .01; remarkClear = null; }
      if (def.on && def.on[name]) def.on[name](ctx, data);
      if (step && step.on && step.on[name]) step.on[name](ctx, data);
    }
    var enc = OHP.makeEncounter(stage, horse, def.cfg, emit);
    ctx.enc = enc; ctx.st = enc.st;
    current = { def: def, enc: enc, horse: horse, stepId: function () { return step ? step.id : ''; } };

    function goStep(i) {
      if (step && step.exit) step.exit(ctx);
      stepI = i; step = def.steps[i]; stepT = 0; hinted = false; markName = null;
      ring.setAttribute('visibility', 'hidden'); ringAt = '';
      if (step.quiet) { remarkUntil = 0; remarkClear = null; }
      if (step.enter) step.enter(ctx);
      if (step.markNow) markName = step.mark || step.markAt;
      say(step.say);
      OHP.log('step', { h: def.id, s: step.id });
    }
    goStep(0);
    A.play('nicker', { vol: .9, delay: .4 });
    A.loop('munch', 0);

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var real = Math.min(.5, (ts - last) / 1000 || 0), dt = Math.min(.1, real); last = ts; now += dt; stepT += dt;
      enc.update(dt, real); OHP.dev.frames++;
      if (now >= remarkUntil && capEl.textContent !== stepText) showCaption(stepText, false);
      if (def.showMood) { var md = enc.mood(); if (md !== lastMood) { lastMood = md; moodEl.textContent = md; } }
      for (var i = timers.length - 1; i >= 0; i--) if (now >= timers[i].at) { var fn = timers[i].fn; timers.splice(i, 1); fn(); }
      if (step.tick) step.tick(ctx);
      // stuck? say more, and show where
      if (!hinted && step.hint && stepT > (step.hintAfter || 28)) {
        hinted = true; say(step.hint); markName = step.mark || step.markAt || null; OHP.log('hint', { h: def.id, s: step.id });
      }
      if (markName) {
        var pt = markName === 'hatHome' ? [stage.hatHome[0], stage.hatHome[1] - 20] : horse.point(markName);
        var at = Math.round(pt[0]) + ',' + Math.round(pt[1]);
        if (at !== ringAt) { ringAt = at; ring.setAttribute('cx', Math.round(pt[0])); ring.setAttribute('cy', Math.round(pt[1])); ring.setAttribute('visibility', 'visible'); }
      } else if (ringAt !== '') { ringAt = ''; ring.setAttribute('visibility', 'hidden'); }
      if (finished) { cancelAnimationFrame(raf); A.loopVol('munch', 0); ring.setAttribute('visibility', 'hidden'); done(); return; }
      if (step.until(enc.st, ctx) && stepI < def.steps.length - 1) goStep(stepI + 1);
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // ---- the run of play (first playable piece: Mylli only)
  function title() {
    card('<p class="kicker">Orinda Horse Association</p><h1>Orinda Horseplay</h1>' +
      '<p>The Jingle Bell ride leaves this morning, and the herd is not ready. You have been volunteered.</p>' +
      '<p class="small">This is a first playable piece: one horse of six. It has sound.</p>', 'Start', function () {
        OHP.log('start'); A.loop('amb_day', .16); meet(OHP.horses.mylli);
      }, 'title');
  }
  function meet(def) {
    var horse = OHP.makeHorse(stage.horseLayer, def.look, def.place);   // let him be seen behind the card
    horse.inp.chewing = true; horse.update(0);
    var i = def.intro;
    card('<p class="kicker">Horse ' + def.n + ' of ' + TOTAL + '</p><h2>' + esc(i.title) + '</h2><p class="tag">' + esc(i.tag) + '</p><p>' + esc(i.text) + '</p>', esc(i.button), function () {
      runEncounter(def, function () { finishHorse(def); });
    }, 'intro');
  }
  function finishHorse(def) {
    ready++; setProgress(); OHP.log('horse' + def.n, { h: def.id, secs: Math.round(now) });
    var c = def.card, facts = c.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    card('<div class="herdcard"><img src="' + c.photo + '" alt="' + esc(c.name) + '" width="200" height="276"><div><p class="kicker">Ready for the ride</p><h2>' + esc(c.name) + '</h2><p class="tag">' + esc(c.kind) + '. ' + esc(c.line) + '</p><ul>' + facts + '</ul></div></div>' +
      '<p class="small">That is the first horse. Five more, a map of the place and the ride itself are still to come.</p>', 'Do Mylli again', function () {
        ready = 0; setProgress(); now = 0; remarkUntil = 0; meet(def);
      }, 'done');
  }

  window.addEventListener('pagehide', function () { OHP.logLeave({ at: current ? current.def.id + ':' + current.stepId() : 'title' }); });
  OHP.log('open');
  OHP.dev = { stage: stage, cur: function () { return current; }, frames: 0 };
  title();
})();
