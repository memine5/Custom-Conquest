/* ===== Arcana sounds (request FJ): airy chimes, whooshes, a quill scratch and wet ink.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Everyone hears every effect. Nothing lingers. ===== */
(function () {
  var R = SNDREG;
  function chime(B, at, f, g, key) {
    sndPlay(key || "archime", B + at, function () {
      sndTone({ at: B + at, dur: 900, type: "sine", f0: f, f1: f, gain: g, atk: 0.003, wet: 0.55 });
      sndTone({ at: B + at, dur: 500, type: "sine", f0: f * 3, f1: f * 2.98, gain: g * 0.3, atk: 0.003, wet: 0.55 });
    });
  }
  function whoosh(B, at, dur, g, f0, f1, key) {
    sndPlay(key || "arwhoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: f0, f1: f1, q: 1.1, gain: g, atk: (dur / 1000) * 0.4, wet: 0.3 });
    });
  }
  function hum(B, at, f, dur, g, key) {
    sndPlay(key || "arhum", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f, f1: f * 0.99, gain: g, atk: 0.2, wet: 0.6 });
      sndTone({ at: B + at, dur: dur, type: "triangle", f0: f * 2, f1: f * 2, gain: g * 0.3, atk: 0.25, wet: 0.6 });
    });
  }
  function zap(B, at, g, key) {
    sndPlay(key || "arzap", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sawtooth", f0: 1800, f1: 300, gain: g, atk: 0.003, wet: 0.3, grit: 1 });
    });
  }
  function boom(B, at, g) {
    sndPlay("arboom", B + at, function () {
      sndTone({ at: B + at, dur: 500, type: "sine", f0: 110, f1: 40, gain: g, atk: 0.004, wet: 0.4 });
    });
  }
  function scratch(B, at, dur, g) {
    sndPlay("arscratch", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 3500, f1: 2200, q: 0.6, gain: g, atk: 0.01, wet: 0.1 });
    });
  }
  function coin(B, at, g) {
    sndPlay("arcoin", B + at, function () {
      for (var j = 0; j < 3; j++) sndTone({ at: B + at + j * 100, dur: 140, type: "sine", f0: 2300 + j * 190, f1: 2100 + j * 190, gain: g, atk: 0.002, wet: 0.2 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  var P = "arcana-";
  def(P + "arcane-pact", function (t, n, B) {
    scratch(B, 0, 500, 0.03);
    hum(B, 200, 196, 1200, 0.06);
    chime(B, 700, 659, 0.06);
    chime(B, 850, 988, 0.05, "archime2");
    boom(B, 1000, 0.08);
  });
  def(P + "silence", function (t, n, B) {
    whoosh(B, 0, 500, 0.04, 2400, 300);
    boom(B, 450, 0.06);
  });
  def(P + "time-stop", function (t, n, B) {
    for (var i = 0; i < 4; i++) chime(B, i * 180, 1568 - i * 110, 0.04, "archime" + (i % 2 ? "2" : ""));
    whoosh(B, 700, 700, 0.04, 1200, 150);
    boom(B, 1000, 0.09);
  });
  def(P + "wall-of-fire", function (t, n, B) {
    whoosh(B, 0, 700, 0.045, 400, 1600);
    hum(B, 200, 130, 800, 0.04);
  });
  def(P + "arcane-gate", function (t, n, B) {
    hum(B, 0, 220, 900, 0.05);
    zap(B, 500, 0.04);
    chime(B, 600, 784, 0.05);
  });
  def(P + "misty-step", function (t, n, B) {
    whoosh(B, 0, 400, 0.035, 900, 2200);
    chime(B, 350, 1175, 0.04);
  });
  def(P + "blessing", function (t, n, B) {
    chime(B, 0, 784, 0.05);
    chime(B, 140, 1047, 0.04, "archime2");
    chime(B, 300, 1319, 0.03);
  });
  def(P + "ray-of-sickness", function (t, n, B) {
    zap(B, 0, 0.04);
    hum(B, 150, 98, 800, 0.05);
  });
  def(P + "magic-missile", function (t, n, B) {
    for (var i = 0; i < 3; i++) {
      whoosh(B, i * 160, 250, 0.035, 2600, 900, "arwhoosh" + i);
      chime(B, 320 + i * 160, 1047 + i * 180, 0.04, "archime" + (i % 2 ? "2" : ""));
    }
  });
  def(P + "siphon-mana", function (t, n, B) {
    whoosh(B, 0, 900, 0.04, 300, 2000);
    chime(B, 800, 880, 0.05);
  });
  def(P + "soul-harvest", function (t, n, B) {
    hum(B, 0, 147, 1100, 0.05);
    whoosh(B, 200, 900, 0.03, 500, 1500);
    chime(B, 900, 523, 0.04);
  });
  def(P + "shield", function (t, n, B) {
    chime(B, 0, 880, 0.06);
    hum(B, 50, 330, 700, 0.04);
  });
  def(P + "conjure-army", function (t, n, B) {
    boom(B, 0, 0.07);
    for (var i = 0; i < 4; i++) chime(B, 200 + i * 130, 392 + i * 98, 0.035, "archime" + (i % 2 ? "2" : ""));
  });
  def(P + "alchemy", function (t, n, B) {
    chime(B, 0, 440, 0.04);
    coin(B, 450, 0.05);
  });
  def(P + "conjure-treasure", function (t, n, B) {
    boom(B, 0, 0.05);
    chime(B, 250, 988, 0.05);
    coin(B, 500, 0.05);
    coin(B, 900, 0.04);
  });
  def(P + "dispel", function (t, n, B) {
    whoosh(B, 0, 600, 0.04, 300, 2600);
    chime(B, 500, 1319, 0.05);
  });
  def(P + "disintegrate", function (t, n, B) {
    zap(B, 0, 0.06);
    whoosh(B, 250, 800, 0.04, 3000, 400);
  });
  def(P + "meteor-shower", function (t, n, B) {
    for (var i = 0; i < 4; i++) {
      whoosh(B, i * 150, 350, 0.035, 2400, 500, "arwhoosh" + (i % 3));
      boom(B, 400 + i * 150, 0.05);
    }
  });
  def(P + "counterspell", function (t, n, B) {
    zap(B, 0, 0.05);
    chime(B, 100, 1568, 0.05);
    boom(B, 250, 0.06);
  });
  def(P + "gravity-well", function (t, n, B) {
    hum(B, 0, 110, 1300, 0.06);
    whoosh(B, 100, 1000, 0.04, 1800, 150);
    boom(B, 1000, 0.07);
  });
  def(P + "truesight", function (t, n, B) {
    chime(B, 0, 1175, 0.04);
    whoosh(B, 100, 500, 0.025, 1200, 3000);
    chime(B, 450, 1760, 0.03, "archime2");
  });
  SNDLOCK.arcana = function () {
    sndLk(function () {
      sndNoise({ at: 0, dur: 300, type: "highpass", f0: 3500, f1: 2200, q: 0.6, gain: 0.03, atk: 0.01, wet: 0.1 });
      [523, 659, 784].forEach(function (f, i) {
        sndTone({ at: 250 + i * 140, dur: 800, type: "sine", f0: f, f1: f, gain: 0.06, atk: 0.005, wet: 0.5 });
      });
      sndTone({ at: 650, dur: 1000, type: "sine", f0: 98, f1: 98, gain: 0.06, atk: 0.05, wet: 0.5 });
    });
  };
  /* draw: a quill scratching line after line and a chime as the card appears; discard: a wet splash and a low drip */
  SNDDECK.arcana = {
    draw: function (B, D) {
      for (var i = 0; i < 5; i++) scratch(B, D * 0.08 + i * D * 0.11, D * 0.09, 0.03);
      chime(B, D * 0.72, 1319, 0.04);
    },
    disc: function (B, D) {
      sndPlay("arsplash", B, function () {
        sndNoise({ at: B, dur: 500, type: "lowpass", f0: 1800, f1: 300, q: 0.7, gain: 0.05, atk: 0.01, wet: 0.2 });
      });
      [0, 1, 2].forEach(function (i) {
        var at = B + 300 + i * 160;
        sndPlay("ardrip", at, function () {
          sndTone({ at: at, dur: 160, type: "sine", f0: 500, f1: 180, gain: 0.04, atk: 0.003, wet: 0.3 });
        });
      });
    },
  };
})();
