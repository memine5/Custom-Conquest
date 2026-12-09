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
  /* a small tap: the wand on the hat rim */
  function tap(B, at) {
    sndPlay("tap", B + at, function () {
      sndTone({ at: B + at, dur: 90, type: "triangle", f0: 1500, f1: 1200, gain: 0.06, atk: 0.001 });
    });
  }
  /* poof: the soft puff of smoke that ilPuff draws (a muffled noise breath plus a low thump); k keeps two close poofs from cutting each other off */
  function poof(B, at, g, k, big) {
    sndPlay("poof" + (k || 0), B + at, function () {
      sndNoise({ at: B + at, dur: big ? 520 : 340, type: "lowpass", f0: big ? 2400 : 3000, f1: 400, q: 0.7, gain: g, atk: 0.01, wet: 0.2 });
      sndNoise({ at: B + at, dur: big ? 300 : 200, type: "bandpass", f0: 1400, f1: 700, q: 0.9, gain: g * 0.5, atk: 0.004 });
      sndTone({ at: B + at, dur: big ? 240 : 170, type: "sine", f0: big ? 150 : 190, f1: 55, gain: g * 0.9, atk: 0.004 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  /* timings follow the pictures in illusionSpecial (550): the hat's wand taps at 20 % and 34 % of its length, a puff starts at its delay */
  def("illusion-stunt-double", function (t, n, B) {
    poof(B, 0, 0.12);
    sparkle(B, 200, 3, 0.06);
  });
  def("illusion-doppelgangers", function (t, n, B) {
    /* hat 2400 ms: appears 0-240, taps at 480 and 816, the two ghosts poof in at 916 and 1066 */
    swish(B, 0, 240, 0.05, true);
    boing(B, 40, 0.04);
    tap(B, 480);
    tap(B, 816);
    poof(B, 916, 0.1, 0);
    poof(B, 1066, 0.1, 1);
    sparkle(B, 960, 3, 0.05);
    flick(B, 1500, 0.04);
  });
  def("illusion-glamor", function (t, n, B) {
    swish(B, 0, 500, 0.07, true);
    sparkle(B, 400, 5, 0.06);
  });
  def("illusion-parlour-game", function (t, n, B) {
    /* three rounds of hands at 0, 450 and 900 ms, the lightning bolt at 1400 */
    for (var i = 0; i < 3; i++) {
      flick(B, i * 450, 0.05);
      flick(B, i * 450 + 60, 0.04);
    }
    flick(B, 1400, 0.08);
    sparkle(B, 1420, 3, 0.05);
  });
  def("illusion-pick-a-card", function (t, n, B) {
    shuffle(B, 0, 6, 0.05);
    flick(B, 500, 0.07);
    flick(B, 650, 0.07);
    sparkle(B, 800, 3, 0.05);
  });
  def("illusion-mind-reader", function (t, n, B) {
    /* crystal ball at 0, five question marks at 300 + 180 * i */
    whisper(B, 0, 700, 0.05);
    for (var i = 0; i < 5; i++) tap(B, 300 + i * 180);
    sparkle(B, 1250, 3, 0.05);
  });
  def("illusion-sleight-of-hand", function (t, n, B) {
    flick(B, 0, 0.06);
    poof(B, 250, 0.1);
    sparkle(B, 300, 3, 0.05);
    flick(B, 700, 0.05);
  });
  def("illusion-levitation", function (t, n, B) {
    /* hat 2000 ms: taps at 400 and 680, the ghost rises from 300, twinkles from 400 */
    tap(B, 400);
    tap(B, 680);
    swish(B, 300, 700, 0.07, true);
    sparkle(B, 400, 5, 0.05);
  });
  def("illusion-banish", function (t, n, B) {
    /* hat 2400 ms: taps at 480 and 816, the group is gone in a poof at 896 */
    tap(B, 480);
    tap(B, 816);
    swish(B, 600, sndSz(t, 300, 400, 500), 0.08, false);
    poof(B, 896, 0.14, 0, t > 1);
    sparkle(B, 940, 2, 0.04);
  });
  def("illusion-misdirection", function (t, n, B) {
    shuffle(B, 0, 6, 0.05);
    for (var i = 0; i < 4; i++) boing(B, 200 + i * 200, 0.04);
  });
  def("illusion-masquerade", function (t, n, B) {
    /* wand swings (rotates at 480 ms), puff at 420, mask appears 250 ms later */
    swish(B, 150, 300, 0.04, true);
    poof(B, 420, 0.12);
    sparkle(B, 450, 4, 0.06);
    flick(B, 670, 0.05);
  });
  def("illusion-polymorph", function (t, n, B) {
    swish(B, 150, 300, 0.04, true);
    poof(B, 420, 0.13);
    boing(B, 670, 0.08);
    sparkle(B, 450, 4, 0.06);
  });
  def("illusion-smoke-and-mirrors", function (t, n, B) {
    /* a puff on up to eight spaces every 150 ms with a mirror 200 ms behind it */
    swish(B, 0, 1600, 0.1, false);
    for (var i = 0; i < 6; i++) {
      poof(B, i * 150, 0.1, i % 2, true);
      flick(B, i * 150 + 200, 0.04);
    }
    sparkle(B, 400, 6, 0.06);
    sting(B, 1500, 0.1, 900);
  });
  def("illusion-hall-of-mirrors", function (t, n, B) {
    /* a mirror every 200 ms, a puff 600 ms in on each */
    sparkle(B, 0, 6, 0.06);
    swish(B, 300, 800, 0.06, true);
    for (var i = 0; i < 3; i++) poof(B, 600 + i * 200, 0.1, i % 2);
  });
})();
