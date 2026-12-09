// Play log. Each event is one small request to /api/log; the web server answers
// 204 and writes the request to its access log, which is the whole record.
// What is sent: a random id kept in this browser (no name, no account), the
// event name, how long the page has been open, and on the first event of a
// visit the coarse shape of the device (screen size, time zone, language,
// touch or not). Nothing is sent to any third party.
(function () {
  'use strict';
  var ID_KEY = 'ohp.id', TESTER_KEY = 'ohp.tester';
  var t0 = Date.now(), seq = 0, described = false;

  function rand() {
    var a = new Uint8Array(8), s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
    return s;
  }
  function store(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }

  // ?tester marks this browser as the owner's test browser; ?tester=off clears it.
  var q = new URLSearchParams(location.search);
  if (q.has('tester')) {
    store(function () {
      if (q.get('tester') === 'off') localStorage.removeItem(TESTER_KEY);
      else localStorage.setItem(TESTER_KEY, '1');
    });
  }
  var id = store(function () {
    var v = localStorage.getItem(ID_KEY);
    if (!v) { v = rand(); localStorage.setItem(ID_KEY, v); }
    return v;
  }, 'x' + rand());           // 'x…' = storage unavailable, so a new id each visit
  var tester = store(function () { return localStorage.getItem(TESTER_KEY) === '1'; }, false);
  var visit = rand().slice(0, 8);

  function build(ev, data) {
    var p = new URLSearchParams();
    p.set('e', ev);
    p.set('id', id);
    p.set('v', visit);
    p.set('n', String(++seq));
    p.set('s', String(Math.round((Date.now() - t0) / 1000)));
    if (tester) p.set('tester', '1');
    if (!described) {
      described = true;
      p.set('scr', screen.width + 'x' + screen.height);
      p.set('win', window.innerWidth + 'x' + window.innerHeight);
      p.set('dpr', String(window.devicePixelRatio || 1));
      p.set('touch', String(navigator.maxTouchPoints || 0));
      p.set('lang', navigator.language || '');
      p.set('tz', store(function () { return Intl.DateTimeFormat().resolvedOptions().timeZone; }, '') || '');
    }
    if (data) {
      for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) p.set('d_' + k, String(data[k]).slice(0, 80));
    }
    return '/api/log?' + p.toString();
  }

  var OHP = window.OHP = window.OHP || {};
  OHP.tester = tester;
  OHP.log = function (ev, data) {
    var url = build(ev, data);
    try {
      fetch(url, { method: 'GET', keepalive: true, cache: 'no-store', credentials: 'omit' }).catch(function () {});
    } catch (e) { /* logging must never break the game */ }
  };
  // Sent as the page is closed or hidden, so the log shows how long a visit lasted.
  OHP.logLeave = function (data) {
    var url = build('leave', data);
    try { if (navigator.sendBeacon && navigator.sendBeacon(url)) return; } catch (e) {}
    OHP.log('leave', data);
  };
})();
