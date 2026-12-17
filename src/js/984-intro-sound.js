/* ===== Sound for the game start / overview screen: a low drum and rising chord when it opens, then one soft chime for each
   kingdom card as it appears (same timing as the card animation). Gated by the Settings kind "ui". ===== */
SNDUIM.intro = function (n) {
  sndPlay("uim-intro", 0, function () {
    sndTone({ at: 0, dur: 520, type: "sine", f0: 90, f1: 55, gain: 0.07, atk: 0.01 });
    sndNoise({ at: 0, dur: 260, type: "lowpass", f0: 700, f1: 200, q: 0.7, gain: 0.035, atk: 0.01 });
    [261.6, 329.6, 392].forEach(function (f, i) {
      sndTone({ at: 120 + i * 90, dur: 900, type: "triangle", f0: f, f1: f, gain: 0.035, atk: 0.04, wet: 0.3 });
    });
    var step = reduceMo() ? 0 : 500,
      t0 = reduceMo() ? 0 : 450;
    for (var i = 0; i < n; i++)
      sndTone({ at: 600 + t0 + i * step, dur: 420, type: "sine", f0: 660 + i * 60, f1: 660 + i * 60, gain: 0.03, atk: 0.01, wet: 0.25 });
  });
};
(function () {
  var s0 = showIntro;
  showIntro = function () {
    var r = s0.apply(this, arguments);
    try {
      if (sndOk("ui")) SNDUIM.intro(actSeats().length);
    } catch (e) {}
    return r;
  };
})();
/* stepping out of the overview into the realm: a rising horn over a drum, ending on a bright chord */
SNDUIM.enter = function () {
  sndPlay("uim-enter", 0, function () {
    sndTone({ at: 0, dur: 420, type: "sine", f0: 80, f1: 50, gain: 0.08, atk: 0.01 });
    sndNoise({ at: 0, dur: 200, type: "lowpass", f0: 900, f1: 250, q: 0.7, gain: 0.035, atk: 0.01 });
    sndTone({ at: 60, dur: 700, type: "sawtooth", f0: 196, f1: 294, gain: 0.03, atk: 0.12, wet: 0.35 });
    [392, 494, 587, 784].forEach(function (f, i) {
      sndTone({ at: 380 + i * 70, dur: 950, type: "triangle", f0: f, f1: f, gain: 0.032, atk: 0.03, wet: 0.35 });
    });
  });
};
