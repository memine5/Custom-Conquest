/* ===== Oath sounds (request HO): a soft choir, struck bells and high chimes. Smite and the Divine Intervention strike are hits of power instead: cracks, zaps, thumps and rumbles.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness.
   Everyone hears every effect. Nothing lingers. ===== */
(function () {
  var R = SNDREG,
    N = { c: 262, d: 294, e: 330, f: 349, g: 392, a: 440, b: 494, c5: 523, d5: 587, e5: 659, g5: 784, c6: 1047 };
  /* choir: three slow voices a chord apart, with a breathy edge and a lot of room */
  function choir(B, at, f, dur, g, key) {
    var k = key || "ochoir";
    [1, 1.25, 1.5].forEach(function (m, i) {
      sndPlay(k + i, B + at, function () {
        sndTone({ at: B + at, dur: dur, type: i === 1 ? "triangle" : "sine", f0: f * m, f1: f * m * 1.003, gain: g * (i === 1 ? 0.7 : 1), atk: Math.min(0.4, dur / 2500), wet: 0.65 });
      });
    });
    sndPlay(k + "b", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: f * 3, f1: f * 3.2, q: 2, gain: g * 0.25, atk: Math.min(0.4, dur / 2500), wet: 0.6 });
    });
  }
  function bell(B, at, f, g, key) {
    sndPlay(key || "obell", B + at, function () {
      sndTone({ at: B + at, dur: 1200, type: "sine", f0: f, f1: f, gain: g, atk: 0.002, wet: 0.5 });
      sndTone({ at: B + at, dur: 700, type: "sine", f0: f * 2.76, f1: f * 2.7, gain: g * 0.35, atk: 0.002, wet: 0.5 });
      sndTone({ at: B + at, dur: 400, type: "sine", f0: f * 5.4, f1: f * 5.3, gain: g * 0.12, atk: 0.002, wet: 0.5 });
    });
  }
  function chime(B, at, f, g, key) {
    sndPlay(key || "ochime", B + at, function () {
      sndTone({ at: B + at, dur: 700, type: "sine", f0: f, f1: f, gain: g, atk: 0.002, wet: 0.6 });
      sndTone({ at: B + at, dur: 400, type: "sine", f0: f * 1.5, f1: f * 1.5, gain: g * 0.4, atk: 0.002, wet: 0.6 });
    });
  }
  function boom(B, at, g, key) {
    sndPlay(key || "oboom", B + at, function () {
      sndTone({ at: B + at, dur: 600, type: "sine", f0: 100, f1: 42, gain: g, atk: 0.004, wet: 0.4 });
    });
  }
  /* hits of power, not bells: a sharp crack, a falling zap, a deep thump and a rolling rumble */
  function crack(B, at, g, key, low) {
    sndPlay(key || "ocrack", B + at, function () {
      sndNoise({ at: B + at, dur: 140, type: "highpass", f0: low ? 1800 : 3200, f1: low ? 700 : 1400, q: 0.8, gain: g, atk: 0.001, wet: 0.2 });
      sndNoise({ at: B + at, dur: 320, type: "bandpass", f0: low ? 900 : 1600, f1: 220, q: 1.2, gain: g * 0.8, atk: 0.001, wet: 0.35 });
    });
  }
  function zap(B, at, g, f, key) {
    sndPlay(key || "ozap", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sawtooth", f0: f, f1: f * 0.2, gain: g, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + at, dur: 200, type: "square", f0: f * 1.5, f1: f * 0.3, gain: g * 0.5, atk: 0.002, wet: 0.2 });
    });
  }
  function thump(B, at, g, key, big) {
    sndPlay(key || "othump", B + at, function () {
      sndTone({ at: B + at, dur: big ? 900 : 480, type: "sine", f0: big ? 120 : 140, f1: big ? 28 : 38, gain: g, atk: 0.003, wet: 0.35 });
      sndNoise({ at: B + at, dur: big ? 700 : 350, type: "lowpass", f0: 2400, f1: 120, q: 0.7, gain: g * 0.9, atk: 0.002, wet: 0.35 });
    });
  }
  function rumble(B, at, dur, g, key) {
    sndPlay(key || "orumble", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 420, f1: 70, q: 1.4, gain: g, atk: 0.05, wet: 0.5 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 55, f1: 34, gain: g * 0.8, atk: 0.05, wet: 0.4 });
    });
  }
  function swell(B, at, dur, g, key) {
    sndPlay(key || "oswell", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 200, f1: 2600, q: 2.2, gain: g, atk: dur / 1000 - 0.05, wet: 0.45 });
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 60, f1: 180, gain: g * 0.6, atk: dur / 1000 - 0.05, wet: 0.35 });
    });
  }
  function def(name, fn) {
    R["oath-" + name] = { one: fn };
  }
  def("sworn-oath", function (t, n, B) {
    choir(B, 0, N.c, sndSz(t, 1200, 1500, 1900), 0.05);
    bell(B, 500, N.c5, 0.06);
    bell(B, 800, N.g5, 0.05, "obell2");
    if (t >= 3) chime(B, 1100, N.c6, 0.04);
  });
  def("lay-on-hands", function (t, n, B) {
    choir(B, 0, N.f, sndSz(t, 900, 1100, 1400), 0.045);
    chime(B, 400, N.c6, 0.035);
  });
  def("smite", function (t, n, B) {
    if (t === 1) {
      zap(B, 0, 0.07, 1400);
      crack(B, 0, 0.1);
      thump(B, 30, 0.12);
    } else if (t === 2) {
      for (var i = 0; i < 3; i++) {
        zap(B, i * 260, 0.07, 1500 - i * 250, "ozap" + (i % 2 ? "2" : ""));
        crack(B, i * 260, 0.11, "ocrack" + (i % 2 ? "2" : ""), i > 0);
        thump(B, i * 260 + 30, 0.13 + i * 0.02, "othump" + (i % 2 ? "2" : ""));
      }
      rumble(B, 700, 900, 0.1);
    } else {
      swell(B, 0, 700, 0.1);
      zap(B, 700, 0.1, 1800);
      crack(B, 700, 0.18);
      thump(B, 710, 0.24, "othump", true);
      crack(B, 880, 0.1, "ocrack2", true);
      rumble(B, 760, 1700, 0.14);
      for (var j = 0; j < 7; j++) crack(B, 900 + j * 110 + (j % 3) * 30, 0.04 + (j % 2) * 0.02, "ospark" + j, j % 2);
    }
  });
  def("booming-blade", function (t, n, B) {
    if (t === 1) {
      bell(B, 0, N.d5, 0.06);
      boom(B, 200, 0.06);
    } else if (t === 2) {
      bell(B, 0, N.d5, 0.06);
      bell(B, 150, N.g5, 0.06, "obell2");
      boom(B, 520, 0.09);
      chime(B, 650, N.g5, 0.035);
    } else {
      bell(B, 500, N.d5 / 2, 0.1);
      boom(B, 560, 0.14);
      boom(B, 790, 0.09, "oboom2");
      boom(B, 1020, 0.06, "oboom3");
      choir(B, 400, N.d, 1500, 0.05);
      chime(B, 900, N.g5, 0.04);
    }
  });
  def("blade-ward", function (t, n, B) {
    for (var i = 0; i < sndSz(t, 2, 3, 4); i++) chime(B, i * 110, N.e5 * (1 + i * 0.25), 0.04, "ochime" + (i % 2 ? "2" : ""));
  });
  def("shield-of-faith", function (t, n, B) {
    choir(B, 0, N.e, 700, 0.04);
    for (var i = 0; i < sndSz(t, 2, 3, 4); i++) chime(B, 200 + i * 120, N.g5 * (1 + i * 0.12), 0.035, "ochime" + (i % 2 ? "2" : ""));
  });
  def("consecrate", function (t, n, B) {
    choir(B, 0, N.c, sndSz(t, 1000, 1300, 1700), 0.05);
    bell(B, 500, N.c5, 0.05);
    bell(B, 750, N.e5, 0.045, "obell2");
    bell(B, 1000, N.g5, 0.04);
  });
  def("blessing-of-might", function (t, n, B) {
    choir(B, 0, N.d, 600, 0.04);
    choir(B, 450, N.g, sndSz(t, 700, 900, 1200), 0.05, "ochoirb");
    bell(B, 700, N.d5, 0.05);
  });
  def("sanctuary", function (t, n, B) {
    choir(B, 0, N.e, 1100, 0.035);
    bell(B, 600, N.e5, 0.05);
  });
  def("martyr-s-stand", function (t, n, B) {
    choir(B, 0, N.a / 2, 1000, 0.05);
    bell(B, 300, N.a / 2, 0.08);
    bell(B, 900, N.a / 2, 0.06, "obell2");
  });
  def("revivify", function (t, n, B) {
    [N.c5, N.e5, N.g5, N.c6].forEach(function (f, i) {
      chime(B, i * 130, f, 0.04, "ochime" + (i % 2 ? "2" : ""));
    });
    choir(B, 300, N.c, 1100, 0.045);
  });
  def("divine-intervention", function (t, n, B) {
    /* the sky opens (a low drone that rises), the column hits like a mountain falling, twenty bolts crack down after it */
    swell(B, 0, 1250, 0.13);
    rumble(B, 0, 1250, 0.07, "orumble2");
    zap(B, 1250, 0.13, 2000);
    crack(B, 1250, 0.24);
    thump(B, 1250, 0.3, "othump", true);
    crack(B, 1420, 0.14, "ocrack2", true);
    thump(B, 1500, 0.2, "othump2", true);
    rumble(B, 1300, 2600, 0.16);
    for (var i = 0; i < 20; i++) {
      var at = 1500 + i * 85 + (i % 3) * 20,
        f = i % 2 ? 2600 : 1500;
      sndPlay("obolt" + (i % 8), B + at, function () {
        sndNoise({ at: B + at, dur: 150, type: "bandpass", f0: f, f1: f / 4, q: 1.1, gain: 0.05 + ((i * 7) % 5) * 0.012, atk: 0.001, wet: 0.3 });
      });
      if (i % 4 === 0) thump(B, at + 10, 0.07, "obt" + (i % 8));
    }
  });
  R["oath-divine-intervention#bless"] = {
    one: function (t, n, B) {
      choir(B, 0, N.f, 2400, 0.055);
      choir(B, 600, N.c5, 2200, 0.045, "ochoirb");
      for (var i = 0; i < 9; i++) chime(B, 1100 + i * 150, N.e5 * (1 + (i % 4) * 0.25), 0.04, "ochime" + (i % 2 ? "2" : ""));
      bell(B, 1800, N.c5, 0.06);
      chime(B, 2500, N.c6, 0.05);
    },
  };
  R["oath-divine-intervention#rev"] = {
    one: function (t, n, B) {
      choir(B, 0, N.f, 2600, 0.055);
      choir(B, 600, N.c5, 2300, 0.045, "ochoirb");
      [N.c5, N.e5, N.g5, N.c6].forEach(function (f, i) {
        chime(B, 1300 + i * 280, f, 0.045, "ochime" + (i % 2 ? "2" : ""));
      });
      bell(B, 2300, N.c5, 0.05);
    },
  };
  def("pilgrimage", function (t, n, B) {
    for (var i = 0; i < 4; i++) bell(B, i * 260, i % 2 ? N.e5 : N.c5, 0.04, "obell" + (i % 2 ? "2" : ""));
  });
  def("radiant-aura", function (t, n, B) {
    for (var i = 0; i < sndSz(t, 4, 5, 6); i++) chime(B, i * 150, N.g5 * (i % 2 ? 1.25 : 1), 0.03, "ochime" + (i % 2 ? "2" : ""));
    choir(B, 100, N.g, 900, 0.03);
  });
  def("penance", function (t, n, B) {
    bell(B, 0, N.a / 2, 0.07);
    choir(B, 200, N.a / 2, 900, 0.035);
  });
  def("remove-curse", function (t, n, B) {
    for (var i = 0; i < 6; i++) chime(B, i * 90, N.c6 * Math.pow(0.89, i), 0.035, "ochime" + (i % 2 ? "2" : ""));
    choir(B, 500, N.c, 800, 0.035);
  });
  /* lobby pick: a low choir chord and two bells */
  SNDLOCK.oath = function () {
    sndLk(function () {
      [262, 330, 392].forEach(function (f, i) {
        sndTone({ at: i * 60, dur: 900, type: "sine", f0: f, f1: f, gain: 0.05, atk: 0.12, wet: 0.6 });
      });
      [523, 784].forEach(function (f, i) {
        sndTone({ at: 300 + i * 160, dur: 900, type: "sine", f0: f, f1: f, gain: 0.06, atk: 0.002, wet: 0.5 });
        sndTone({ at: 300 + i * 160, dur: 500, type: "sine", f0: f * 2.76, f1: f * 2.7, gain: 0.02, atk: 0.002, wet: 0.5 });
      });
    });
  };
  /* draw: a choir swell rising with the beam, a bell as the card lands; discard: a rising choir note, chimes streaming up, a bright chime when the ribbon reaches the bar */
  SNDDECK.oath = {
    draw: function (B, D) {
      choir(B, 0, N.c, D * 0.8, 0.04, "odchoir");
      sndPlay("odrise", B, function () {
        sndTone({ at: B, dur: D * 0.7, type: "sine", f0: 392, f1: 523, gain: 0.02, atk: 0.3, wet: 0.6 });
      });
      for (var i = 0; i < 3; i++) chime(B, D * (0.1 + i * 0.12), N.e5 * (1 + i * 0.25), 0.02, "ochime" + (i % 2 ? "2" : ""));
    },
    disc: function (B, D) {
      choir(B, 0, N.f, 900, 0.035, "odchoir");
      for (var i = 0; i < 5; i++) chime(B, 150 + i * 150, N.g5 * (1 + i * 0.1), 0.025, "ochime" + (i % 2 ? "2" : ""));
      chime(B, 1280, N.c6, 0.04);
    },
  };
  window.RealmOathSound = { reg: R };
})();
