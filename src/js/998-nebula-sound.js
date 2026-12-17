/* ===== Nebula sounds (request FM): the Stars voice. Twinkling chimes, airy shimmer, soft whooshes, a deep pulse for the big ones.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Everyone hears every effect. Nothing lingers. ===== */
(function () {
  var R = SNDREG,
    SC = [880, 1047, 1319, 1568, 1760, 2093];
  function chime(B, at, f, g, dur) {
    sndPlay("nbchime", B + at, function () {
      sndTone({ at: B + at, dur: dur || 900, type: "sine", f0: f, f1: f * 0.995, gain: g, atk: 0.004, wet: 0.5 });
      sndTone({ at: B + at, dur: (dur || 900) * 0.5, type: "sine", f0: f * 2.01, f1: f * 2, gain: g * 0.35, atk: 0.003, wet: 0.5 });
    });
  }
  function arp(B, at, n, g, step) {
    sndPlay("nbarp", B + at, function () {
      for (var i = 0; i < n; i++) sndTone({ at: B + at + i * (step || 110), dur: 700, type: "sine", f0: SC[i % SC.length], f1: SC[i % SC.length], gain: g, atk: 0.004, wet: 0.5 });
    });
  }
  function shimmer(B, at, dur, g) {
    sndPlay("nbshimmer", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "highpass", f0: 5200, f1: 8200, q: 0.7, gain: g, atk: dur / 1000 / 3, wet: 0.4 });
    });
  }
  function whoosh(B, at, dur, g, up) {
    sndPlay("nbwhoosh", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: up ? 900 : 3200, f1: up ? 3200 : 700, q: 1.2, gain: g, atk: dur / 1000 / 3, wet: 0.2 });
    });
  }
  function pulse(B, at, dur, g) {
    sndPlay("nbpulse", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 58, f1: 44, gain: g, atk: dur / 1000 / 3, wet: 0.4 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 87, f1: 66, gain: g * 0.4, atk: dur / 1000 / 3, wet: 0.4 });
    });
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  /* the six star cards: one chime in the star's own voice */
  var NBF = { red: 440, white: 1760, brown: 330, neutron: 2093, nebula: 660, hole: 110 };
  NBKINDS.forEach(function (kd) {
    def(NBCARD[kd], function (t, n, B) {
      if (kd === "hole") {
        pulse(B, 0, sndSz(t, 700, 900, 1100), 0.12);
        whoosh(B, 100, 700, 0.06, false);
      } else if (kd === "nebula") {
        shimmer(B, 0, 900, 0.05);
        arp(B, 100, sndSz(t, 3, 4, 5), 0.07, 120);
      } else if (kd === "neutron") {
        chime(B, 0, NBF[kd], 0.09, 700);
        chime(B, 260, NBF[kd] * 1.5, 0.07, 700);
      } else {
        chime(B, 0, NBF[kd], 0.1, sndSz(t, 800, 1000, 1300));
        if (kd === "red") pulse(B, 80, 600, 0.07);
      }
      if (t >= 2) shimmer(B, 200, 900, 0.04);
    });
  });
  def("stars-star-chart", function (t, n, B) {
    arp(B, 0, 4, 0.06, 110);
    chime(B, 500, 1568, 0.09, 900);
  });
  def("stars-echo-star", function (t, n, B) {
    chime(B, 0, 1319, 0.08, 800);
    chime(B, 260, 1319, 0.06, 800);
    shimmer(B, 100, 600, 0.04);
  });
  def("stars-stellar-drift", function (t, n, B) {
    whoosh(B, 0, 800, 0.08, true);
    chime(B, 650, 1760, 0.08, 800);
  });
  def("stars-twin-stars", function (t, n, B) {
    chime(B, 0, 1568, 0.09, 800);
    chime(B, 220, 2093, 0.08, 800);
    shimmer(B, 300, 500, 0.03);
  });
  def("stars-starfall-sky", function (t, n, B) {
    for (var i = 0; i < 3; i++) {
      whoosh(B, i * 200, 500, 0.07, false);
      chime(B, 480 + i * 200, SC[(i + 2) % SC.length], 0.08, 800);
    }
    shimmer(B, 400, 1800, 0.05);
    chime(B, 1500, 1568, 0.06, 1400);
    chime(B, 1900, 2093, 0.05, 1400);
  });
  def("stars-constellation-lore", function (t, n, B) {
    arp(B, 0, 6, 0.08, 150);
    shimmer(B, 200, 1400, 0.05);
    pulse(B, 700, 1100, 0.14);
  });
  def("stars-grand-design", function (t, n, B) {
    arp(B, 0, 6, 0.08, 130);
    whoosh(B, 300, 1000, 0.09, true);
    shimmer(B, 400, 1400, 0.06);
    pulse(B, 900, 1200, 0.16);
  });
  def("stars-frozen-sky", function (t, n, B) {
    shimmer(B, 0, 1200, 0.07);
    chime(B, 100, 2093, 0.08, 1200);
    chime(B, 340, 2637, 0.06, 1100);
    whoosh(B, 200, 800, 0.05, false);
  });
  def("stars-nb-supernova", function (t, n, B) {
    whoosh(B, 0, 500, 0.1, true);
    pulse(B, 450, 1000, 0.17);
    shimmer(B, 450, 1200, 0.07);
    chime(B, 520, 1047, 0.09, 1200);
  });
  def("stars-stellar-gift", function (t, n, B) {
    chime(B, 0, 1568, 0.09, 900);
    chime(B, 240, 2093, 0.08, 900);
    arp(B, 300, 3, 0.05, 120);
  });
  window.RealmNebulaSound = { ids: Object.keys(R).filter(function (i) { return /^stars-/.test(i); }) };
})();
