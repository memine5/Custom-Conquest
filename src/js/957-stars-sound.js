/* ===== Stars sounds (request BW): bright and glassy. Twinkling chimes, airy shimmer, soft whooshes for shooting stars,
   a deep pulse for Black Hole and Supernova. one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset.
   Sizes change length and fullness, not loudness. Everyone hears every effect. Nothing lingers. */
(function () {
  var R = SNDREG,
    SC = [880, 1047, 1319, 1568, 1760, 2093];
  function chime(B, at, f, g, dur) {
    sndPlay("chime", B + at, function () {
      sndTone({ at: B + at, dur: dur || 900, type: "sine", f0: f, f1: f * 0.995, gain: g, atk: 0.004, wet: 0.5 });
      sndTone({ at: B + at, dur: (dur || 900) * 0.5, type: "sine", f0: f * 2.01, f1: f * 2, gain: g * 0.35, atk: 0.003, wet: 0.5 });
    });
  }
  function arp(B, at, n, g, step) {
    sndPlay("arp", B + at, function () {
      for (var i = 0; i < n; i++) sndTone({ at: B + at + i * (step || 110), dur: 700, type: "sine", f0: SC[i % SC.length], f1: SC[i % SC.length], gain: g, atk: 0.004, wet: 0.5 });
    });
  }
  function shimmer(B, at, dur, g) {
    sndPlay("shimmer", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 5200, f1: 8200, q: 0.7, gain: g, atk: dur / 1000 / 3, wet: 0.4 });
    });
  }
  function whoosh(B, at, dur, g, up) {
    sndPlay("whoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: up ? 900 : 3200, f1: up ? 3200 : 700, q: 1.2, gain: g, atk: dur / 1000 / 3, wet: 0.2 });
    });
  }
  function pulse(B, at, dur, g) {
    sndPlay("pulse", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 58, f1: 44, gain: g, atk: dur / 1000 / 3, wet: 0.4 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 87, f1: 66, gain: g * 0.4, atk: dur / 1000 / 3, wet: 0.4 });
    });
  }
  function tick(B, at, g) {
    sndPlay("tick", B + at, function () {
      sndTone({ at: B + at, dur: 140, type: "sine", f0: 3200, f1: 2800, gain: g, atk: 0.001, wet: 0.3 });
    });
  }
  function cap(n) {
    return Math.min(n, 10);
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("stars-shooting-star", function (t, n, B) {
    whoosh(B, 0, sndSz(t, 500, 700, 900), 0.12, false);
    chime(B, sndSz(t, 420, 600, 800), 1568, 0.1, sndSz(t, 700, 1000, 1400));
    if (t >= 2) shimmer(B, 300, 1000, 0.05);
    if (t === 3) pulse(B, 700, 900, 0.14);
  });
  def("stars-meteor-shower", function (t, n, B) {
    whoosh(B, 0, sndSz(t, 600, 800, 1100), 0.13, false);
    for (var i = 0; i < sndSz(t, 2, 3, 5); i++) chime(B, 400 + i * 160, SC[(i + 2) % SC.length], 0.08, 700);
    if (t >= 2) shimmer(B, 200, 1200, 0.05);
    if (t === 3) pulse(B, 600, 1000, 0.15);
  });
  def("stars-moonlit-path", function (t, n, B) {
    arp(B, 0, 4, 0.08, 130);
    whoosh(B, 300, 700, 0.07, true);
    shimmer(B, 400, 800, 0.04);
  });
  def("stars-silence", function (t, n, B) {
    shimmer(B, 0, 900, 0.05);
    pulse(B, 200, 1200, 0.1);
    chime(B, 1100, 659, 0.07, 900);
  });
  def("stars-aurora-veil", function (t, n, B) {
    shimmer(B, 0, 1800, 0.06);
    arp(B, 200, 5, 0.07, 220);
  });
  def("stars-supernova", function (t, n, B) {
    pulse(B, 0, 1300, 0.2);
    shimmer(B, 300, 1100, 0.07);
    chime(B, 900, 1319, 0.1, 1200);
    whoosh(B, 800, 800, 0.1, false);
  });
  def("stars-stargazing", function (t, n, B) {
    arp(B, 0, 3, 0.07, 200);
    for (var i = 0; i < 4; i++) tick(B, 600 + i * 150, 0.04);
  });
  def("stars-constellation", function (t, n, B) {
    for (var i = 0; i < 3; i++) chime(B, i * 300, SC[i + 1], 0.09, 900);
    shimmer(B, 600, 900, 0.045);
  });
  def("stars-starlight", function (t, n, B) {
    shimmer(B, 0, 1100, 0.06);
    chime(B, 100, 1760, 0.08, 1000);
    tick(B, 700, 0.04);
  });
  def("stars-wishing-star", function (t, n, B) {
    arp(B, 0, 5, 0.08, 140);
    chime(B, 800, 2093, 0.09, 1300);
  });
  def("stars-black-hole", function (t, n, B) {
    pulse(B, 0, sndSz(t, 1500, 2000, 2600), 0.2);
    whoosh(B, 200, 1200, 0.1, false);
    shimmer(B, 500, 900, 0.04);
  });
  def("stars-wormhole", function (t, n, B) {
    whoosh(B, 0, 900, 0.1, true);
    arp(B, 100, 4, 0.07, 120);
    pulse(B, 700, 700, 0.12);
    chime(B, 1100, 1319, 0.08, 800);
  });
  def("stars-starfall", function (t, n, B) {
    for (var i = 0; i < cap(sndSz(t, 3, 5, 8)); i++) chime(B, 150 + i * 130, SC[i % SC.length], 0.07, 600);
    whoosh(B, 0, sndSz(t, 700, 1000, 1500), 0.1, false);
    if (t === 3) pulse(B, 400, 900, 0.12);
  });
  def("stars-starlance", function (t, n, B) {
    whoosh(B, 0, 450, 0.13, true);
    chime(B, 400, 1976, 0.11, 700);
    tick(B, 420, 0.06);
  });
  def("stars-counterspell", function (t, n, B) {
    shimmer(B, 0, 500, 0.05);
    chime(B, 300, 784, 0.1, 500);
    pulse(B, 600, 500, 0.1);
  });
  def("stars-stardust", function (t, n, B) {
    for (var i = 0; i < 6; i++) tick(B, i * 110, 0.045);
    shimmer(B, 0, 1100, 0.05);
    sndPlay("coin", B + 1100, function () {
      sndTone({ at: B + 1100, dur: 300, type: "triangle", f0: 1568, f1: 2093, gain: 0.07, atk: 0.003, wet: 0.2 });
    });
  });
  def("stars-celestial-alignment", function (t, n, B) {
    pulse(B, 0, 1500, 0.14);
    arp(B, 200, 6, 0.08, 170);
    shimmer(B, 400, 1400, 0.06);
  });
})();
