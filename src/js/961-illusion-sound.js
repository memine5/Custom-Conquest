/* ===== Illusion sounds (request BX): playful and theatrical. Magic-trick sparkles, card flicks and shuffles, a curtain swish,
   small puff-of-smoke pops, a muted fanfare sting for the big ones. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces,
   B = ms offset. Sizes change length and fullness, not loudness. Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG,
    SC = [1047, 1319, 1568, 1976, 2349];
  function flick(B, at, g) {
    sndPlay("flick", B + at, function () {
      sndNoise({ at: B + at, dur: 70, type: "bandpass", f0: 3500, f1: 6000, q: 1.5, gain: g, atk: 0.002 });
    });
  }
  function shuffle(B, at, n, g) {
    sndPlay("shuffle", B + at, function () {
      for (var i = 0; i < Math.min(n, 12); i++) sndNoise({ at: B + at + i * 45, dur: 40, type: "bandpass", f0: 2800 + (i % 3) * 700, f1: 4200, q: 1.4, gain: g, atk: 0.002 });
    });
  }
  function sparkle(B, at, n, g) {
    sndPlay("sparkle", B + at, function () {
      for (var i = 0; i < Math.min(n, 8); i++) sndTone({ at: B + at + i * 90, dur: 420, type: "sine", f0: SC[i % SC.length], f1: SC[i % SC.length] * 0.99, gain: g, atk: 0.003, wet: 0.3 });
    });
  }
  function pop(B, at, g) {
    sndPlay("pop", B + at, function () {
      sndTone({ at: B + at, dur: 160, type: "sine", f0: 220, f1: 90, gain: g, atk: 0.003 });
      sndNoise({ at: B + at, dur: 140, type: "lowpass", f0: 2200, f1: 500, q: 0.8, gain: g * 0.6, atk: 0.003, wet: 0.15 });
    });
  }
  function swish(B, at, dur, g, up) {
    sndPlay("swish", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: up ? 700 : 2600, f1: up ? 2600 : 600, q: 1, gain: g, atk: dur / 1000 / 3, wet: 0.15 });
    });
  }
  function boing(B, at, g) {
    sndPlay("boing", B + at, function () {
      sndTone({ at: B + at, dur: 380, type: "sine", f0: 300, f1: 700, gain: g, atk: 0.004, wet: 0.2 });
    });
  }
  function sting(B, at, g, dur) {
    sndPlay("sting", B + at, function () {
      sndTone({ at: B + at, dur: dur || 600, type: "sawtooth", f0: 392, f1: 392, gain: g * 0.5, atk: 0.03, wet: 0.35, grit: 1.2 });
      sndTone({ at: B + at + 120, dur: (dur || 600) * 0.9, type: "sawtooth", f0: 523, f1: 523, gain: g * 0.5, atk: 0.03, wet: 0.35, grit: 1.2 });
    });
  }
  function whisper(B, at, dur, g) {
    sndPlay("whisper", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1800, f1: 1100, q: 2.5, gain: g, atk: dur / 1000 / 3, wet: 0.25 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("illusion-stunt-double", function (t, n, B) {
    pop(B, 0, 0.12);
    sparkle(B, 150, 3, 0.06);
  });
  def("illusion-doppelgangers", function (t, n, B) {
    pop(B, 0, 0.1);
    pop(B, 300, 0.1);
    sparkle(B, 100, 3, 0.05);
    flick(B, 500, 0.05);
  });
  def("illusion-glamor", function (t, n, B) {
    swish(B, 0, 500, 0.07, true);
    sparkle(B, 250, 5, 0.06);
  });
  def("illusion-parlour-game", function (t, n, B) {
    shuffle(B, 0, 8, 0.05);
    flick(B, 600, 0.07);
    sparkle(B, 700, 2, 0.05);
  });
  def("illusion-pick-a-card", function (t, n, B) {
    shuffle(B, 0, 6, 0.05);
    flick(B, 500, 0.07);
    flick(B, 650, 0.07);
    sparkle(B, 800, 3, 0.05);
  });
  def("illusion-mind-reader", function (t, n, B) {
    whisper(B, 0, 700, 0.05);
    sparkle(B, 500, 3, 0.05);
    flick(B, 1000, 0.06);
  });
  def("illusion-sleight-of-hand", function (t, n, B) {
    flick(B, 0, 0.06);
    pop(B, 250, 0.1);
    sparkle(B, 300, 3, 0.05);
    flick(B, 700, 0.05);
  });
  def("illusion-levitation", function (t, n, B) {
    swish(B, 0, 700, 0.07, true);
    sparkle(B, 300, 5, 0.05);
  });
  def("illusion-banish", function (t, n, B) {
    swish(B, 0, sndSz(t, 500, 700, 900), 0.09, false);
    pop(B, 650, 0.14);
    sparkle(B, 700, 2, 0.04);
  });
  def("illusion-misdirection", function (t, n, B) {
    shuffle(B, 0, 6, 0.05);
    for (var i = 0; i < 3; i++) boing(B, 300 + i * 250, 0.04);
  });
  def("illusion-masquerade", function (t, n, B) {
    sparkle(B, 0, 4, 0.06);
    pop(B, 420, 0.12);
    flick(B, 500, 0.05);
  });
  def("illusion-polymorph", function (t, n, B) {
    sparkle(B, 0, 4, 0.06);
    pop(B, 420, 0.13);
    boing(B, 480, 0.08);
  });
  def("illusion-smoke-and-mirrors", function (t, n, B) {
    swish(B, 0, 1600, 0.1, false);
    for (var i = 0; i < 4; i++) pop(B, 200 + i * 300, 0.1);
    sparkle(B, 400, 6, 0.06);
    sting(B, 1500, 0.1, 900);
  });
  def("illusion-hall-of-mirrors", function (t, n, B) {
    sparkle(B, 0, 6, 0.06);
    pop(B, 600, 0.11);
    swish(B, 300, 800, 0.06, true);
  });
})();
