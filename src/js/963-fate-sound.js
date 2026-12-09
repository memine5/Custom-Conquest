/* ===== Fate sounds (request BX): mystic and glitchy. Soft threads snapping and a clock tick, digital glitch stutters,
   low bell tolls for Rewind, a rising hum for Omen. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), B = ms offset.
   Sizes change length and fullness, not loudness. Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG;
  function snap(B, at, g) {
    sndPlay("snap", B + at, function () {
      sndTone({ at: B + at, dur: 160, type: "triangle", f0: 2600, f1: 1800, gain: g, atk: 0.001, wet: 0.2 });
    });
  }
  function tick(B, at, g, low) {
    sndPlay("tick", B + at, function () {
      sndTone({ at: B + at, dur: 90, type: "square", f0: low ? 700 : 1100, f1: low ? 600 : 1000, gain: g, atk: 0.001 });
    });
  }
  function glitch(B, at, n, g) {
    sndPlay("glitch", B + at, function () {
      for (var i = 0; i < Math.min(n, 6); i++) sndNoise({ at: B + at + i * 55, dur: 45, type: "bandpass", f0: 600 + Math.random() * 4500, f1: 1500, q: 4, gain: g, atk: 0.001 });
    });
  }
  function bell(B, at, f, g, dur) {
    sndPlay("bell", B + at, function () {
      sndTone({ at: B + at, dur: dur || 1500, type: "sine", f0: f, f1: f * 0.998, gain: g, atk: 0.004, wet: 0.55 });
      sndTone({ at: B + at, dur: (dur || 1500) * 0.5, type: "sine", f0: f * 2.4, f1: f * 2.4, gain: g * 0.3, atk: 0.003, wet: 0.55 });
    });
  }
  function hum(B, at, dur, g) {
    sndPlay("hum", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 110, f1: 220, gain: g, atk: dur / 1000 / 2, wet: 0.4 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 165, f1: 330, gain: g * 0.6, atk: dur / 1000 / 2, wet: 0.4 });
    });
  }
  function back(B, at, dur, g) {
    sndPlay("back", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 300, f1: 3200, q: 1.1, gain: g, atk: dur / 1000 / 1.5, wet: 0.2 });
    });
  }
  /* static: a hiss of white noise with a few crackle pops on top, under the glitchy recipes */
  function stat(B, at, dur, g) {
    sndPlay("static", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 5500, f1: 3500, q: 0.5, gain: g, atk: 0.03 });
      for (var i = 0; i < Math.min(14, Math.floor(dur / 90)); i++) sndNoise({ at: B + at + 20 + i * 90 + (i % 3) * 17, dur: 22, type: "bandpass", f0: 2500 + (i % 5) * 1100, f1: 5000, q: 3, gain: g * 1.3, atk: 0.001 });
    });
  }
  /* static plays only while a glitch picture is on screen (windows [start, length] in ms, from the pictures: glitchMap 750, glitchBurst 900, token/cell glitch 1700) */
  var STW = {
    "fate-favoured": [[0, 1700]],
    "fate-unlucky": [[0, 1700]],
    "fate-dimension-hop": [[0, 1700]],
    "fate-future-sight": [[0, 1600]],
    "fate-fated-ground": [[0, 900]],
    "fate-counterspell": [[150, 700]],
    "fate-recall": [[0, 750]],
    "fate-unravel": [[0, 750]],
    "fate-rewrite": [[0, 750]],
    "fate-reversal-of-fortune": [[400, 750]],
    "fate-rewind": [[0, 750], [1050, 220], [1500, 220], [1950, 220], [2400, 220], [2850, 220], [3300, 220]],
    "fate-reroll": [[1350, 800]],
  };
  function def(id, fn) {
    R[id] = {
      one: function (t, n, B) {
        fn(t, n, B);
        (STW[id] || []).forEach(function (w, i) {
          stat(B, w[0], w[1], 0.025);
        });
        if (t >= 2 && id !== "fate-rewind" && id !== "fate-reroll") stat(B, 200, 900, 0.02);
      },
    };
  }
  def("fate-omen", function (t, n, B) {
    hum(B, 0, 1500, 0.08);
    bell(B, 1300, 880, 0.07, 1100);
  });
  def("fate-reroll", function (t, n, B) {
    /* rerollFx: the dice cards fan out for 1090 ms (70 ms apart), hold stepped to 1350, rewind to the capital to 2130, glitch flicker every 90 ms from 1350, digits flip at 1400 + 120 * k */
    back(B, 0, 1090, 0.04);
    for (var i = 0; i < 5; i++) tick(B, 100 + i * 70, 0.03);
    for (var j = 0; j < 4; j++) tick(B, 1100 + j * 65, 0.04, j % 2);
    sndPlay("rewind", B + 1350, function () {
      sndNoise({ at: B + 1350, dur: 780, type: "bandpass", f0: 3200, f1: 300, q: 1.1, gain: 0.08, atk: 0.05, wet: 0.2 });
      sndTone({ at: B + 1350, dur: 780, type: "sawtooth", f0: 900, f1: 120, gain: 0.03, atk: 0.04, grit: 1.4 });
    });
    for (var f = 0; f < 6; f++) glitch(B, 1350 + f * 160, 2, 0.045);
    for (var k = 0; k < 4; k++) tick(B, 1400 + k * 120, 0.05, k % 2);
    snap(B, 2150, 0.05);
  });
  def("fate-scry", function (t, n, B) {
    hum(B, 0, 900, 0.06);
    bell(B, 800, 1175, 0.06, 900);
  });
  def("fate-favoured", function (t, n, B) {
    snap(B, 0, 0.05);
    glitch(B, 100, 3, 0.04);
    bell(B, 300, 1319, 0.05, 700);
  });
  def("fate-unlucky", function (t, n, B) {
    snap(B, 0, 0.07);
    glitch(B, 100, 4, 0.05);
    bell(B, 300, 440, 0.06, 700);
  });
  def("fate-dimension-hop", function (t, n, B) {
    glitch(B, 0, 5, 0.06);
    back(B, 100, 500, 0.05);
    tick(B, 600, 0.05);
  });
  def("fate-reversal-of-fortune", function (t, n, B) {
    back(B, 0, 700, 0.07);
    glitch(B, 500, 4, 0.05);
    bell(B, 800, 784, 0.06, 900);
  });
  def("fate-future-sight", function (t, n, B) {
    hum(B, 0, 1000, 0.06);
    glitch(B, 700, 4, 0.05);
    tick(B, 1200, 0.04);
  });
  def("fate-fated-ground", function (t, n, B) {
    glitch(B, 0, 4, 0.05);
    for (var i = 0; i < 5; i++) tick(B, 150 + i * 90, 0.035, i % 2);
    bell(B, 700, 523, 0.07, 1000);
  });
  def("fate-recall", function (t, n, B) {
    back(B, 0, 800, 0.07);
    snap(B, 700, 0.05);
  });
  def("fate-rewind", function (t, n, B) {
    back(B, 0, 1400, 0.1);
    for (var i = 0; i < 6; i++) tick(B, 200 + i * 200, 0.04, i % 2);
    bell(B, 1500, 196, 0.12, 2200);
    bell(B, 1900, 147, 0.1, 2400);
    glitch(B, 700, 6, 0.06);
  });
  def("fate-expedite-profit", function (t, n, B) {
    for (var i = 0; i < 5; i++) tick(B, i * 100, 0.045);
    sndPlay("coin", B + 600, function () {
      sndTone({ at: B + 600, dur: 300, type: "triangle", f0: 1568, f1: 2093, gain: 0.07, atk: 0.003, wet: 0.2 });
    });
  });
  def("fate-rewrite", function (t, n, B) {
    snap(B, 0, 0.05);
    glitch(B, 80, 4, 0.05);
    tick(B, 400, 0.04);
  });
  def("fate-unravel", function (t, n, B) {
    snap(B, 0, 0.06);
    snap(B, 180, 0.05);
    snap(B, 340, 0.05);
    glitch(B, 400, 5, 0.06);
    back(B, 500, 600, 0.05);
  });
  def("fate-counterspell", function (t, n, B) {
    glitch(B, 0, 4, 0.06);
    bell(B, 350, 698, 0.08, 500);
    snap(B, 500, 0.05);
  });
})();
