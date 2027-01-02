/* ===== Sound cues (request CA): every card sound is re-timed to its picture =====
   The clips page is measured by scripts/clip-audit.js (when the picture starts, when its busiest moment is, when it ends, and the
   same for the recipe's voices). scripts/make-sound-cues.js turns that into SNDCUE["card id|size"] = [[recipe ms, picture ms], ...]:
   anchors that map the recipe's own timeline onto the picture's. The recipes themselves stay as they are (voices, sizes, de-stacking);
   this wrapper only moves their start offsets and lengths while the recipe runs, between the anchors (outside them it keeps the speed 1). */
var SNDCUE = {};
/* Spark is timed by hand: its hits are all at 550 ms in the recipes (946), here is where the old pictures hit. Only the run-up is stretched or squeezed, never what follows the hit */
(function (L) {
  Object.keys(L).forEach(function (id) {
    [1, 2, 3].forEach(function (t) {
      SNDCUE["spark-" + id + "|" + t] = [[550, L[id]]];
    });
  });
})({ ignite: 120, "hurl-torch": 850, wildfire: 150, "scorched-earth": 300, "wall-of-fire": 250, fireball: 800, firestorm: 400, "ember-trap": 120, "rising-heat": 400, kindle: 400, "volcanic-fumes": 500, "smouldering-ruins": 300, backflash: 600, napalm: 800 });
function sndWarp(an, t) {
  if (!an || !an.length) return t;
  var p0 = [0, 0],
    i = 0;
  for (; i < an.length; i++) {
    if (t <= an[i][0]) {
      var a = an[i - 1] || p0,
        b = an[i];
      return b[0] === a[0] ? b[1] : a[1] + ((t - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
    }
  }
  var l = an[an.length - 1];
  return l[1] + (t - l[0]);
}
(function () {
  var c0 = sndCardPlay;
  sndCardPlay = function (cid, t, o) {
    var an = SNDCUE[cid + "|" + (t || 2)];
    if (!an || (typeof window !== "undefined" && window.__NOCUE)) return c0.apply(this, arguments);
    var B = (o && o.at) || 0,
      tone0 = sndTone,
      noise0 = sndNoise,
      wrap = function (fn) {
        return function (q) {
          var a = (q.at || 0) - B,
            s = sndWarp(an, a),
            e = sndWarp(an, a + (q.dur || 0)),
            r = {};
          for (var k in q) r[k] = q[k];
          r.at = B + s;
          if (q.dur) r.dur = Math.max(20, e - s);
          return fn.call(this, r);
        };
      };
    sndTone = wrap(tone0);
    sndNoise = wrap(noise0);
    try {
      return c0.apply(this, arguments);
    } finally {
      sndTone = tone0;
      sndNoise = noise0;
    }
  };
})();
if (window.RealmSound) window.RealmSound.play = sndCardPlay;
window.RealmSoundCues = { cue: SNDCUE, warp: sndWarp };
