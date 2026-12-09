// Sound. Browsers only allow audio after a click or tap, so nothing loads or
// plays until OHP.audio.unlock() is called from one.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  var ctx = null, master = null, buffers = {}, loops = {}, wanted = {}, muted = false;
  var FILES = {
    nicker: 'audio/nicker.mp3', blow1: 'audio/blow1.mp3', blow2: 'audio/blow2.mp3', sniff: 'audio/sniff.mp3',
    snort: 'audio/snort.mp3', bell: 'audio/bell.mp3', munch: 'audio/munch.mp3', amb_day: 'audio/amb_day.mp3',
    whinny: 'audio/whinny.mp3', whinny_far: 'audio/whinny_far.mp3', crunch: 'audio/crunch.mp3', walk: 'audio/walk.mp3', trot: 'audio/trot.mp3',
    stomp: 'audio/stomp.mp3', turkey: 'audio/turkey.mp3', bells_loop: 'audio/bells_loop.mp3', owls: 'audio/owls.mp3', hawk: 'audio/hawk.mp3',
    raven: 'audio/raven.mp3', coyote: 'audio/coyote.mp3'
  };
  try { muted = localStorage.getItem('ohp.mute') === '1'; } catch (e) {}

  function load(name) {
    if (buffers[name] || !ctx) return Promise.resolve(buffers[name]);
    if (wanted[name]) return wanted[name];
    wanted[name] = fetch(FILES[name]).then(function (r) { return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); }); })
      .then(function (buf) { buffers[name] = buf; return buf; })
      .catch(function () { return null; });
    return wanted[name];
  }

  var A = OHP.audio = {
    get muted() { return muted; },
    unlock: function () {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      ['nicker', 'blow1', 'blow2', 'sniff', 'snort', 'munch', 'walk'].forEach(load);
    },
    setMuted: function (m) {
      muted = !!m;
      try { localStorage.setItem('ohp.mute', muted ? '1' : '0'); } catch (e) {}
      if (master) master.gain.value = muted ? 0 : 1;
    },
    // one-shot. opts: vol (0..1), rate (1 = as recorded), delay (seconds)
    play: function (name, opts) {
      if (!ctx) return;
      opts = opts || {};
      load(name).then(function (buf) {
        if (!buf) return;
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf; src.playbackRate.value = opts.rate || 1; g.gain.value = opts.vol === undefined ? 1 : opts.vol;
        src.connect(g); g.connect(master); src.start(ctx.currentTime + (opts.delay || 0));
      });
    },
    // looping bed; calling again just changes its volume
    loop: function (name, vol) {
      if (!ctx) return;
      if (loops[name]) { loops[name].g.gain.setTargetAtTime(vol, ctx.currentTime, .4); return; }
      loops[name] = { g: ctx.createGain(), pending: true };
      loops[name].g.gain.value = 0; loops[name].g.connect(master);
      load(name).then(function (buf) {
        if (!buf || !loops[name]) return;
        var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(loops[name].g); src.start();
        loops[name].src = src; loops[name].g.gain.setTargetAtTime(vol, ctx.currentTime, .6);
      });
    },
    loopVol: function (name, vol) { if (ctx && loops[name]) loops[name].g.gain.setTargetAtTime(vol, ctx.currentTime, .25); }
  };
})();
