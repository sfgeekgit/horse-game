// Pieces the encounters share: measuring, and the steps of putting a halter on.
(function () {
  'use strict';
  var OHP = window.OHP = window.OHP || {};
  function dist(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1]; return Math.sqrt(dx * dx + dy * dy); }
  var kit = OHP.kit = {
    dist: dist,
    hand: function (c) { return [c.stage.hand.x, c.stage.hand.y]; },
    // is the hand within r of a named point on the horse?
    near: function (c, name, r, horse) { return dist(kit.hand(c), (horse || c.horse).point(name)) < r; },

    // Haltering, in the order a horse person does it: fetch it, let her sniff it, lead rope over the
    // neck first, then the noseband, then the crown piece over the poll, fastened on her near side.
    // t: the words for each step. o.calm: the most tension she may show for a piece to go on.
    haltering: function (t, o) {
      o = o || {};
      var calm = o.calm || .5, post = o.post || [116, 432];
      function tooTense(c) { if (o.block) { var m = o.block(c); if (m) { c.remark(m, 4); return true; } } if (c.st.T > calm) { c.remark(t.wait || 'Not while the head is up. Wait for the horse to settle.', 4); return true; } return false; }
      return [
        { id: 'pick', say: t.pick, hint: t.pickHint || 'The halter is hanging on the post at the far left. Click it.', mark: 'halter', markNow: true,
          enter: function (c) { var p = c.stage.prop('halter', OHP.halterArt(c.horse.look.halter), post[0], post[1], { r: 80 }); p.glow(true); },
          on: { click: function (c, p) { var pr = c.stage.props.halter; if (pr && pr.hit(p)) { pr.remove(); c.enc.pickUp('halter', OHP.halterArt(c.horse.look.halter)); } } },
          until: function (s) { return s.item === 'halter'; } },
        { id: 'hsniff', say: t.sniff, hint: t.sniffHint || 'Hold the halter still just in front of the horse\'s nose until it has been sniffed.', mark: 'sniff',
          on: { click: function (c) { if (c.st.dmin < 130) c.remark(t.sniffFirst || 'Let the horse sniff it first. New things go past the nose before they go on.', 4); } },
          until: function (s) { return s.itemSniffed; },
          exit: function (c) { if (t.sniffed) c.remark(t.sniffed, 4); } },
        { id: 'rope', say: t.rope, hint: t.ropeHint || 'Come in at the shoulder and go up the neck to just behind the ears, where the ring is. Do not cross the face. Click there.', mark: 'neckTop', markNow: true,
          on: { click: function (c) { if (!kit.near(c, 'neckTop', 100)) return; if (tooTense(c)) return; c.horse.inp.halter = 1; c.audio.play('sniff', { vol: .3 }); if (o.onStage) o.onStage(c, 1); } },
          until: function (s, c) { return c.horse.inp.halter >= 1; } },
        { id: 'nose', say: t.nose, hint: t.noseHint || 'Bring the halter up to the nose from below, slowly, and click.', mark: 'muzzle', markNow: true,
          enter: function (c) { c.st.open.face = true; },
          on: { click: function (c) { if (!kit.near(c, 'muzzle', 95)) return; if (tooTense(c)) return; c.horse.inp.halter = 2; if (o.onStage) o.onStage(c, 2); } },
          until: function (s, c) { return c.horse.inp.halter >= 2; } },
        { id: 'crown', say: t.crown, hint: t.crownHint || 'Hold your hand at the poll, just behind the ears, and click to fasten the halter.', mark: 'hatSpot', markNow: true,
          enter: function (c) { c.st.open.ears = true; },
          on: { click: function (c) { if (!kit.near(c, 'hatSpot', 100)) return; if (tooTense(c)) return; c.horse.inp.halter = 3; c.enc.drop(); if (o.onStage) o.onStage(c, 3); } },
          until: function (s, c) { return c.horse.inp.halter >= 3; } }
      ];
    }
  };
})();
