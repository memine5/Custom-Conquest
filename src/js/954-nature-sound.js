/* ===== Nature sounds (request BU): soft and leafy. Rustling leaves, creaking vines, soft earthy thumps, gentle wind and water,
   and short subtle creature noises (a quick buzz, a low growl, a twig snap) that are never louder than the other sounds.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect (hidden trap placements are owner-only, see 945). Nothing lingers. */
(function () {
  var R = SNDREG;
  function rustle(B, at, n, g) {
    sndPlay("leaves", B + at, function () {
      for (var i = 0; i < Math.min(n, 8); i++) sndNoise({ at: B + at + i * 65, dur: 110, type: "bandpass", f0: 3000 + i * 150, f1: 1800, q: 1.1, gain: g * (0.6 + Math.random() * 0.5), atk: 0.012 });
    });
  }
  function creak(B, at, dur, g) {
    sndPlay("creak", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 180, f1: 120, gain: g, atk: dur / 1000 / 3, grit: 1, wet: 0.15 });
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 900, f1: 500, q: 3, gain: g * 0.4, atk: dur / 1000 / 3 });
    });
  }
  function thump(B, at, dur, g) {
    sndPlay("thump", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 110, f1: 50, gain: g, atk: 0.01, wet: 0.1 });
      sndNoise({ at: B + at, dur: dur * 0.5, type: "lowpass", f0: 600, f1: 140, q: 0.7, gain: g * 0.45, atk: 0.005 });
    });
  }
  function breeze(B, at, dur, g) {
    sndPlay("breeze", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 500, f1: 1800, q: 0.8, gain: g, atk: dur / 1000 / 2, wet: 0.2 });
    });
  }
  function water(B, at, n, g) {
    sndPlay("water", B + at, function () {
      for (var i = 0; i < Math.min(n, 8); i++) sndTone({ at: B + at + i * 85, dur: 140, type: "sine", f0: 700 + Math.random() * 500, f1: 320, gain: g, atk: 0.004, wet: 0.2 });
    });
  }
  function snap(B, at, g) {
    sndPlay("snap", B + at, function () {
      sndNoise({ at: B + at, dur: 60, type: "bandpass", f0: 3800, f1: 1400, q: 2.5, gain: g, atk: 0.002 });
      sndTone({ at: B + at, dur: 90, type: "triangle", f0: 900, f1: 400, gain: g * 0.4, atk: 0.002 });
    });
  }
  function buzz(B, at, dur, g) {
    sndPlay("buzz", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 140, f1: 175, gain: g, atk: dur / 1000 / 3, grit: 1 });
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2800, f1: 3400, q: 4, gain: g * 0.5, atk: dur / 1000 / 3 });
    });
  }
  function growl(B, at, dur, g) {
    sndPlay("growl", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 70, f1: 55, gain: g, atk: dur / 1000 / 3, grit: 1, wet: 0.1 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 420, f1: 250, q: 1.4, gain: g * 0.5, atk: dur / 1000 / 3 });
    });
  }
  function rain(B, at, dur, g) {
    sndPlay("rain", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 3500, f1: 5000, q: 0.5, gain: g, atk: dur / 1000 / 4 });
    });
  }
  function thunder(B, at, dur, g) {
    sndPlay("thunder", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 380, f1: 90, q: 0.7, gain: g, atk: 0.05, wet: 0.2 });
    });
  }
  /* the sharp crack of a lightning strike: a bright noise burst with a short low boom under it */
  function crack(B, at, g) {
    sndPlay("crack", B + at, function () {
      sndNoise({ at: B + at, dur: 140, type: "bandpass", f0: 5000, f1: 900, q: 0.9, gain: g, atk: 0.001, wet: 0.6 });
      sndTone({ at: B + at, dur: 260, type: "sine", f0: 140, f1: 45, gain: g * 0.8, atk: 0.003, wet: 0.5 });
    });
  }
  function chime(B, at, n, g) {
    sndPlay("chime", B + at, function () {
      for (var i = 0; i < Math.min(n, 6); i++) sndTone({ at: B + at + i * 90, dur: 220, type: "sine", f0: 1800 + i * 160, f1: 1750 + i * 160, gain: g, atk: 0.003, wet: 0.2 });
    });
  }
  function cap(n) {
    return Math.min(n, 12);
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("nature-forage", function (t, n, B) {
    rustle(B, 0, sndSz(t, 4, 6, 8), 0.08);
    thump(B, 350, 160, 0.1);
  });
  def("nature-scavenge", function (t, n, B) {
    rustle(B, 0, 5, 0.08);
    thump(B, 300, 140, 0.1);
    chime(B, 600, 2, 0.04);
  });
  def("nature-summon-storm", function (t, n, B) {
    breeze(B, 0, 900, 0.1);
    rain(B, 250, sndSz(t, 1100, 1500, 2000), 0.05);
    crack(B, 800, 0.2);
    thunder(B, 900, sndSz(t, 900, 1300, 1800), 0.16);
  });
  def("nature-root-bridge", function (t, n, B) {
    creak(B, 0, sndSz(t, 900, 1200, 1600), 0.1);
    rustle(B, 200, 5, 0.06);
    thump(B, 900, 160, 0.1);
  });
  def("nature-sinkhole", function (t, n, B) {
    thump(B, 100, sndSz(t, 300, 420, 600), 0.2);
    sndPlay("rumble", B + 100, function () {
      sndNoise({ at: B + 100, dur: sndSz(t, 700, 900, 1200), type: "lowpass", f0: 300, f1: 80, q: 0.8, gain: 0.15, atk: 0.04 });
    });
    rustle(B, 500, 4, 0.05);
  });
  def("nature-brambles", function (t, n, B) {
    snap(B, 0, 0.12);
    snap(B, 110, 0.1);
    creak(B, 120, 800, 0.08);
    rustle(B, 300, 5, 0.06);
  });
  def("nature-ambush", function (t, n, B) {
    snap(B, 0, 0.14);
    rustle(B, 80, sndSz(t, 6, 7, 8), 0.1);
    growl(B, 150, 600, 0.07);
    thump(B, 300, 160, 0.12);
  });
  def("nature-bountiful-harvest", function (t, n, B) {
    rustle(B, 0, 4, 0.06);
    chime(B, 150, sndSz(t, 3, 4, 6), 0.05);
  });
  def("nature-locust-swarm", function (t, n, B) {
    buzz(B, 0, sndSz(t, 1000, 1400, 1900) + cap(n) * 40, 0.06);
    rustle(B, 300, 5, 0.05);
  });
  def("nature-whirlpool", function (t, n, B) {
    water(B, 0, sndSz(t, 5, 7, 8), 0.06);
    breeze(B, 100, sndSz(t, 900, 1200, 1600), 0.1);
  });
  def("nature-verdant-growth", function (t, n, B) {
    breeze(B, 0, 1800, 0.12);
    creak(B, 200, 1600, 0.1);
    rustle(B, 400, 8, 0.1);
    thump(B, 1000, 500, 0.16);
    chime(B, 1300, 6, 0.05);
  });
  def("nature-hunted", function (t, n, B) {
    snap(B, 0, 0.1);
    growl(B, 350, 800, 0.08);
    thump(B, 1100, 200, 0.14);
  });
  def("nature-strangling-vines", function (t, n, B) {
    creak(B, 0, sndSz(t, 700, 1000, 1400) + cap(n) * 30, 0.1);
    rustle(B, 100, 6, 0.07);
    snap(B, 650, 0.1);
  });
})();
