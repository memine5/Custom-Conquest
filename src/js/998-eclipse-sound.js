/* ===== Eclipse sounds (request FH): warm brass and bells for Day, low cold pads for Night, a slow swell for the sky turning.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect. Nothing lingers. ===== */
(function () {
  var R = SNDREG;
  function bell(B, at, f, g, key) {
    sndPlay(key || "ebell", B + at, function () {
      sndTone({ at: B + at, dur: 1000, type: "sine", f0: f, f1: f, gain: g, atk: 0.002, wet: 0.5 });
      sndTone({ at: B + at, dur: 600, type: "sine", f0: f * 2.7, f1: f * 2.65, gain: g * 0.35, atk: 0.002, wet: 0.5 });
    });
  }
  function brass(B, at, f, dur, g, key) {
    sndPlay(key || "ebrass", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: f, f1: f * 1.005, gain: g, atk: 0.09, wet: 0.35, grit: 1 });
      sndTone({ at: B + at, dur: dur, type: "triangle", f0: f * 2, f1: f * 2, gain: g * 0.4, atk: 0.1, wet: 0.35 });
    });
  }
  function pad(B, at, f, dur, g, key) {
    sndPlay(key || "epad", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f, f1: f * 0.99, gain: g, atk: 0.3, wet: 0.6 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: f * 1.5, f1: f * 1.49, gain: g * 0.5, atk: 0.35, wet: 0.6 });
    });
  }
  function coin(B, at, g) {
    sndPlay("ecoin", B + at, function () {
      for (var j = 0; j < 3; j++) sndTone({ at: B + at + j * 110, dur: 140, type: "sine", f0: 2300 + j * 190, f1: 2100 + j * 190, gain: g, atk: 0.002, wet: 0.2 });
    });
  }
  function swell(B, at, dur, g, f0, f1) {
    sndPlay("eswell", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: f0, f1: f1, q: 1.2, gain: g, atk: dur / 1000 * 0.7, wet: 0.3 });
    });
  }
  function thud(B, at, g) {
    sndPlay("ethud", B + at, function () {
      sndTone({ at: B + at, dur: 420, type: "sine", f0: 90, f1: 40, gain: g, atk: 0.004, wet: 0.3 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("eclipse-twilight-pact", function (t, n, B) {
    brass(B, 0, 220, 700, 0.06);
    pad(B, 100, 147, 1100, 0.06);
    swell(B, 300, 900, 0.03, 600, 1800);
    bell(B, 900, 659, 0.06);
    bell(B, 1000, 880, 0.04, "ebell2");
    thud(B, 1000, 0.1);
  });
  def("eclipse-turning-sky", function (t, n, B) {
    swell(B, 0, 700, 0.04, 400, 2400);
    bell(B, 600, 784, 0.06);
    pad(B, 600, 196, 800, 0.05);
  });
  def("eclipse-watchfire", function (t, n, B) {
    sndPlay("ecrack", B, function () {
      sndNoise({ at: B, dur: 500, type: "bandpass", f0: 1800, f1: 600, q: 0.8, gain: 0.04, atk: 0.01, wet: 0.2 });
    });
    brass(B, 120, 262, 420, 0.06);
    coin(B, 500, 0.04);
  });
  def("eclipse-harvest-moon", function (t, n, B) {
    pad(B, 0, 262, 900, 0.06);
    bell(B, 200, 988, 0.05);
    bell(B, 520, 1319, 0.04, "ebell2");
  });
  def("eclipse-rally-at-dusk", function (t, n, B) {
    brass(B, 0, 196, 380, 0.07);
    brass(B, 420, 262, 600, 0.08, "ebrass2");
    thud(B, 440, 0.08);
  });
  def("eclipse-tithe-of-light", function (t, n, B) {
    bell(B, 0, 1047, 0.05);
    coin(B, 120, 0.05);
    coin(B, 460, 0.04);
  });
  def("eclipse-tide-of-time", function (t, n, B) {
    bell(B, 0, 523, 0.06);
    bell(B, 260, 392, 0.05, "ebell2");
    swell(B, 100, 700, 0.025, 800, 300);
  });
  def("eclipse-fickle-fate", function (t, n, B) {
    coin(B, 0, 0.05);
    bell(B, 380, 1175, 0.05);
  });
  def("eclipse-solar-flare", function (t, n, B) {
    swell(B, 0, 380, 0.05, 500, 3000);
    sndPlay("eflare", B + 330, function () {
      sndNoise({ at: B + 330, dur: sndSz(t, 500, 750, 1100), type: "bandpass", f0: 3000, f1: 500, q: 0.7, gain: 0.08, atk: 0.004, wet: 0.3 });
      sndTone({ at: B + 330, dur: 500, type: "sawtooth", f0: 160, f1: 60, gain: 0.08, atk: 0.004, wet: 0.3, grit: 2 });
    });
    bell(B, 380, 1319, 0.04);
  });
  def("eclipse-stand-at-first-light", function (t, n, B) {
    brass(B, 0, 262, 500, 0.06);
    bell(B, 300, 1047, 0.05);
    bell(B, 520, 1568, 0.035, "ebell2");
  });
  def("eclipse-long-shadow", function (t, n, B) {
    pad(B, 0, 110, 1100, 0.07);
    swell(B, 0, 900, 0.025, 300, 1200);
    thud(B, 500, 0.07);
  });
  /* Night variants (request FW): played instead of the Day sound when the card was played at Night. Low pads, soft bells, muted coins. */
  function defN(id, fn) {
    R[id + "#n"] = { one: fn };
  }
  defN("eclipse-turning-sky", function (t, n, B) {
    pad(B, 0, 196, 800, 0.05);
    swell(B, 200, 800, 0.035, 2400, 500);
    brass(B, 800, 262, 500, 0.05);
    bell(B, 1000, 1047, 0.05);
  });
  defN("eclipse-watchfire", function (t, n, B) {
    sndPlay("ecrack", B, function () {
      sndNoise({ at: B, dur: 400, type: "bandpass", f0: 900, f1: 200, q: 0.8, gain: 0.03, atk: 0.01, wet: 0.3 });
    });
    thud(B, 380, 0.06);
    coin(B, 600, 0.03);
    coin(B, 900, 0.03);
    pad(B, 1000, 165, 700, 0.04);
  });
  defN("eclipse-harvest-moon", function (t, n, B) {
    pad(B, 0, 175, 1000, 0.06);
    swell(B, 150, 900, 0.025, 300, 900);
    bell(B, 800, 784, 0.045);
  });
  defN("eclipse-rally-at-dusk", function (t, n, B) {
    for (var i = 0; i < 4; i++) thud(B, i * 160, 0.05 + i * 0.01);
    pad(B, 100, 131, 1000, 0.05);
    brass(B, 700, 175, 600, 0.05, "ebrass2");
  });
  defN("eclipse-tithe-of-light", function (t, n, B) {
    bell(B, 0, 523, 0.04);
    coin(B, 300, 0.03);
    coin(B, 560, 0.03);
    coin(B, 820, 0.025);
  });
  defN("eclipse-fickle-fate", function (t, n, B) {
    coin(B, 0, 0.04);
    coin(B, 500, 0.035);
    coin(B, 1000, 0.03);
    pad(B, 200, 147, 1500, 0.04);
  });
  defN("eclipse-solar-flare", function (t, n, B) {
    swell(B, 0, 380, 0.04, 400, 2500);
    sndPlay("eflare", B + 330, function () {
      sndNoise({ at: B + 330, dur: sndSz(t, 500, 750, 1100), type: "bandpass", f0: 2400, f1: 400, q: 0.7, gain: 0.07, atk: 0.004, wet: 0.4 });
      sndTone({ at: B + 330, dur: 500, type: "sawtooth", f0: 140, f1: 50, gain: 0.07, atk: 0.004, wet: 0.4, grit: 2 });
    });
    bell(B, 520, 1760, 0.03);
    bell(B, 640, 2093, 0.025, "ebell2");
    bell(B, 760, 1568, 0.025);
  });
  defN("eclipse-stand-at-first-light", function (t, n, B) {
    pad(B, 0, 147, 900, 0.06);
    thud(B, 350, 0.07);
    bell(B, 450, 659, 0.04);
  });
  defN("eclipse-long-shadow", function (t, n, B) {
    swell(B, 0, 900, 0.03, 1200, 250);
    pad(B, 0, 98, 1100, 0.06);
    thud(B, 800, 0.05);
  });
  /* lock-in sound when Eclipse is picked in the lobby: a warm two-note rise, then a cold low answer */
  SNDLOCK.eclipse = function () {
    sndLk(function () {
      [392, 523].forEach(function (f, i) {
        sndTone({ at: i * 180, dur: 700, type: "triangle", f0: f, f1: f, gain: 0.07, atk: 0.01, wet: 0.4 });
      });
      sndTone({ at: 480, dur: 1000, type: "sine", f0: 98, f1: 98, gain: 0.08, atk: 0.05, wet: 0.5 });
      sndTone({ at: 480, dur: 1000, type: "sine", f0: 147, f1: 147, gain: 0.05, atk: 0.05, wet: 0.5 });
      sndTone({ at: 520, dur: 800, type: "sine", f0: 1568, f1: 1568, gain: 0.02, atk: 0.005, wet: 0.5 });
    });
  };
  /* draw: a swell, a dark thud as the disc covers the sun, a bright chime as the ring shows; discard: warm crackle and a falling gold chime */
  SNDDECK.eclipse = {
    draw: function (B, D) {
      swell(B, 0, D * 0.5, 0.035, 500, 1800);
      thud(B, D * 0.42, 0.09);
      pad(B, D * 0.4, 130, 900, 0.05);
      bell(B, D * 0.62, 988, 0.05);
      bell(B, D * 0.7, 1319, 0.03, "ebell2");
    },
    disc: function (B, D) {
      sndPlay("ecrack", B, function () {
        sndNoise({ at: B, dur: 600, type: "highpass", f0: 2500, f1: 1500, q: 0.7, gain: 0.03, atk: 0.05, wet: 0.2 });
      });
      for (var i = 0; i < 4; i++) bell(B, 200 + i * 160, [1319, 1047, 880, 659][i], 0.04 - i * 0.006, "ebell" + (i % 2 ? "2" : ""));
    },
  };
})();
