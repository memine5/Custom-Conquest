/* ===== Pact sounds (request HW): fae glass chimes, whispers, tinkling coins and a few wicked low stings. Eldritch Blast and Unseelie Muster grow with their size.
   one(t, n, B): t = size (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness. Everyone hears every effect
   (Wicked Reflection is only heard when it is revealed). Nothing lingers. ===== */
(function () {
  var R = SNDREG,
    N = { a: 220, c: 262, d: 294, e: 311, g: 392, a5: 440, c5: 523, d5: 587, e5: 622, g5: 784, a6: 1760, c6: 1047 };
  /* a glass note: two slightly detuned sines with a high shimmer */
  function glass(B, at, f, g, key) {
    sndPlay(key || "pglass", B + at, function () {
      sndTone({ at: B + at, dur: 900, type: "sine", f0: f, f1: f, gain: g, atk: 0.003, wet: 0.6 });
      sndTone({ at: B + at, dur: 700, type: "sine", f0: f * 1.007, f1: f * 1.007, gain: g * 0.7, atk: 0.003, wet: 0.6 });
      sndTone({ at: B + at, dur: 350, type: "sine", f0: f * 3.01, f1: f * 2.99, gain: g * 0.25, atk: 0.002, wet: 0.6 });
    });
  }
  /* a breathy whisper that rises and fades */
  function whisper(B, at, dur, g, key) {
    sndPlay(key || "pwhisper", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2600, f1: 4200, q: 3, gain: g, atk: dur / 2200, wet: 0.7 });
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 1500, f1: 2400, q: 2, gain: g * 0.6, atk: dur / 2000, wet: 0.7 });
    });
  }
  /* a wicked low sting: two notes a tritone apart */
  function sting(B, at, f, g, key) {
    sndPlay(key || "psting", B + at, function () {
      sndTone({ at: B + at, dur: 800, type: "sawtooth", f0: f, f1: f * 0.97, gain: g, atk: 0.02, wet: 0.5 });
      sndTone({ at: B + at, dur: 800, type: "triangle", f0: f * 1.414, f1: f * 1.38, gain: g * 0.7, atk: 0.02, wet: 0.5 });
    });
  }
  function coin(B, at, g, f, key) {
    sndPlay(key || "pcoin", B + at, function () {
      sndTone({ at: B + at, dur: 260, type: "sine", f0: f, f1: f * 1.01, gain: g, atk: 0.001, wet: 0.4 });
      sndTone({ at: B + at + 55, dur: 380, type: "sine", f0: f * 1.5, f1: f * 1.5, gain: g * 0.8, atk: 0.001, wet: 0.4 });
    });
  }
  function crack(B, at, g, key) {
    sndPlay(key || "pcrack", B + at, function () {
      sndNoise({ at: B + at, dur: 140, type: "highpass", f0: 3200, f1: 1400, q: 0.8, gain: g, atk: 0.001, wet: 0.25 });
      sndNoise({ at: B + at, dur: 300, type: "bandpass", f0: 1600, f1: 240, q: 1.2, gain: g * 0.8, atk: 0.001, wet: 0.35 });
    });
  }
  function zap(B, at, g, f, key) {
    sndPlay(key || "pzap", B + at, function () {
      sndTone({ at: B + at, dur: 240, type: "sawtooth", f0: f, f1: f * 0.2, gain: g, atk: 0.002, wet: 0.3 });
      sndTone({ at: B + at, dur: 180, type: "square", f0: f * 1.5, f1: f * 0.3, gain: g * 0.5, atk: 0.002, wet: 0.2 });
    });
  }
  function thump(B, at, g, key, big) {
    sndPlay(key || "pthump", B + at, function () {
      sndTone({ at: B + at, dur: big ? 800 : 440, type: "sine", f0: big ? 120 : 140, f1: big ? 30 : 40, gain: g, atk: 0.003, wet: 0.35 });
      sndNoise({ at: B + at, dur: big ? 600 : 320, type: "lowpass", f0: 2200, f1: 120, q: 0.7, gain: g * 0.8, atk: 0.002, wet: 0.35 });
    });
  }
  function def(name, fn) {
    R["pact-" + name] = { one: fn };
  }
  /* wax pressed down, then a deep sting and a bright glass note */
  def("seal-the-bargain", function (t, n, B) {
    thump(B, 500, 0.13);
    sting(B, 520, N.a / 2, 0.05);
    glass(B, 700, N.c5, 0.06);
    glass(B, 900, N.g5, 0.05, "pglass2");
    if (t >= 3) glass(B, 1150, N.c6, 0.04, "pglass3");
  });
  /* bolts: one crack, a volley, a storm (size = how many hits) */
  def("eldritch-blast", function (t, n, B) {
    var k = sndSz(t, 1, 4, 8),
      i;
    if (t >= 3) sting(B, 0, N.a / 2, 0.05, "pblow");
    for (i = 0; i < k; i++) {
      var at = i * (t === 1 ? 0 : t === 2 ? 130 : 90);
      zap(B, at, 0.06 + t * 0.015, 1500 + (i % 3) * 200, "pzap" + (i % 3));
      crack(B, at + 60, 0.08 + t * 0.02, "pcrack" + (i % 3));
    }
    thump(B, 70 + (k - 1) * (t === 2 ? 130 : 90), 0.1 + t * 0.04, "pthump", t >= 3);
  });
  def("hex", function (t, n, B) {
    sting(B, 0, N.a, 0.045);
    whisper(B, 100, 900, 0.03);
    glass(B, 600, N.e5 * 0.9, 0.03);
  });
  def("honeyed-terms", function (t, n, B) {
    glass(B, 0, N.c5, 0.045);
    glass(B, 140, N.e5, 0.04, "pglass2");
    coin(B, 380, 0.04, 1568);
  });
  def("wicked-reflection", function (t, n, B) {
    glass(B, 0, N.a6, 0.05);
    crack(B, 60, 0.12);
    sting(B, 100, N.a / 2, 0.05);
    for (var i = 0; i < 5; i++) glass(B, 250 + i * 70, N.g5 * (1 + i * 0.12), 0.025, "pglass" + (i % 3));
  });
  def("gift-unbidden", function (t, n, B) {
    glass(B, 0, N.c5, 0.045);
    glass(B, 180, N.e5, 0.04, "pglass2");
    thump(B, 420, 0.08);
    sting(B, 450, N.a, 0.04);
  });
  def("three-wishes", function (t, n, B) {
    [N.c5, N.e5, N.g5].forEach(function (f, i) {
      glass(B, i * 420, f, 0.05, "pglass" + i);
      whisper(B, i * 420, 300, 0.02, "pwhisper" + i);
    });
    glass(B, 1300, N.c6, 0.04, "pglass3");
  });
  def("fairy-toll", function (t, n, B) {
    for (var i = 0; i < 3; i++) coin(B, 200 + i * 220, 0.045, 1400 + i * 120, "pcoin" + i);
    glass(B, 800, N.a / 2 * 4, 0.04);
  });
  /* the muster: drums for the briars, then marching: size = how many are called */
  def("unseelie-muster", function (t, n, B) {
    var k = sndSz(t, 3, 6, 10),
      i;
    thump(B, 0, 0.1, "pthump", t >= 3);
    sting(B, 60, N.a / 2, 0.045);
    for (i = 0; i < k; i++) thump(B, 350 + i * (t === 3 ? 90 : 130), 0.05 + (i % 2) * 0.02, "pstep" + (i % 2));
    if (t >= 2) whisper(B, 300, 900, 0.03);
    if (t >= 3) glass(B, 1200, N.a5 / 2, 0.05);
  });
  def("bottled-moonlight", function (t, n, B) {
    sndPlay("pcork", B, function () {
      sndTone({ at: B, dur: 90, type: "sine", f0: 240, f1: 520, gain: 0.06, atk: 0.002, wet: 0.2 });
    });
    glass(B, 200, N.g5, 0.05);
    glass(B, 450, N.c6, 0.04, "pglass2");
    whisper(B, 300, 800, 0.02);
  });
  def("fey-surge", function (t, n, B) {
    sndPlay("psurge", B, function () {
      sndTone({ at: B, dur: 500, type: "sawtooth", f0: 200, f1: 900, gain: 0.04, atk: 0.1, wet: 0.4 });
    });
    zap(B, 380, 0.07, 1700);
    glass(B, 450, N.g5, 0.04);
  });
  def("second-dance", function (t, n, B) {
    for (var i = 0; i < 6; i++) glass(B, i * 200, [N.c5, N.e5, N.g5][i % 3] * (i > 2 ? 1.25 : 1), 0.03, "pglass" + (i % 3));
  });
  def("echoing-bolt", function (t, n, B) {
    zap(B, 0, 0.08, 1500);
    crack(B, 60, 0.1);
    thump(B, 70, 0.1);
    zap(B, 350, 0.05, 1500, "pzap2");
    crack(B, 410, 0.05, "pcrack2");
    zap(B, 700, 0.03, 1500, "pzap3");
  });
  def("unweave", function (t, n, B) {
    for (var i = 0; i < 6; i++) glass(B, i * 90, N.a6 * Math.pow(0.88, i), 0.03, "pglass" + (i % 3));
    whisper(B, 100, 900, 0.035);
    crack(B, 450, 0.07);
  });
  def("fae-gold", function (t, n, B) {
    for (var i = 0; i < 5; i++) coin(B, i * 140 + (i % 2) * 30, 0.04, 1300 + i * 90, "pcoin" + (i % 3));
    glass(B, 700, N.c6, 0.03);
  });
  def("whispering-glass", function (t, n, B) {
    glass(B, 0, N.g5, 0.04);
    whisper(B, 150, 1200, 0.04);
    glass(B, 900, N.e5, 0.03, "pglass2");
  });
  /* a fae laugh: short voiced blips with a breath. "up" = playful giggle (rising), "down" = wicked laugh (longer, falling) */
  function laugh(B, at, mode, key) {
    var dn = mode === "down",
      n = dn ? 5 : 4,
      gap = dn ? 150 : 115,
      base = dn ? 330 : 520;
    sndPlay(key || "plaugh", B + at, function () {
      for (var i = 0; i < n; i++) {
        var t = B + at + i * gap,
          f = dn ? base * Math.pow(0.88, i) : base * (1 + i * 0.07);
        sndTone({ at: t, dur: dn ? 130 : 90, type: "sawtooth", f0: f, f1: f * (dn ? 0.9 : 1.06), gain: dn ? 0.035 : 0.028, atk: 0.008, wet: 0.35 });
        sndTone({ at: t, dur: dn ? 130 : 90, type: "triangle", f0: f * 2, f1: f * 2, gain: 0.012, atk: 0.008, wet: 0.35 });
        sndNoise({ at: t, dur: dn ? 120 : 80, type: "bandpass", f0: 1100, f1: 900, q: 4, gain: 0.02, atk: 0.006, wet: 0.3 });
      }
    });
  }
  /* the Patron judges a Demand: bright glass climbing when met, a low sting then a wicked laugh when failed */
  function result(met) {
    if (!sndOk("deck")) return;
    if (met) {
      [N.c5, N.e5, N.g5, N.c6].forEach(function (f, i) {
        glass(0, i * 90, f, 0.035, "pmet" + i);
      });
    } else {
      sting(0, 0, N.a / 2, 0.05, "pfsting");
      crack(0, 120, 0.06, "pfcrack");
      laugh(0, 300, "down", "pflaugh");
    }
  }
  /* lobby pick: a glass chord with a low sting underneath */
  SNDLOCK.pact = function () {
    sndLk(function () {
      [N.c5, N.e5, N.g5].forEach(function (f, i) {
        sndTone({ at: i * 80, dur: 900, type: "sine", f0: f, f1: f, gain: 0.05, atk: 0.003, wet: 0.6 });
        sndTone({ at: i * 80, dur: 600, type: "sine", f0: f * 1.007, f1: f * 1.007, gain: 0.03, atk: 0.003, wet: 0.6 });
      });
      sndTone({ at: 100, dur: 800, type: "sawtooth", f0: 110, f1: 106, gain: 0.03, atk: 0.04, wet: 0.5 });
    });
  };
  /* draw: a whisper, a low sting, then the grin lands as bright glass; discard: a quill scratch, then a rush of flame and falling sparks */
  SNDDECK.pact = {
    draw: function (B, D) {
      whisper(B, 0, D * 0.4, 0.03, "pdwhisper");
      sting(B, D * 0.2, N.a / 2, 0.04, "pdsting");
      glass(B, D * 0.42, N.g5, 0.045, "pdglass");
      glass(B, D * 0.5, N.c6, 0.03, "pdglass2");
      laugh(B, D * 0.5, "up", "pdlaugh");
    },
    disc: function (B, D) {
      sndPlay("pdquill", B, function () {
        sndNoise({ at: B, dur: 950, type: "bandpass", f0: 5200, f1: 3400, q: 3, gain: 0.04, atk: 0.04, wet: 0.2 });
      });
      crack(B, 1100, 0.1, "pdcrack");
      sndPlay("pdflame", B + 1100, function () {
        sndNoise({ at: B + 1100, dur: 1100, type: "bandpass", f0: 700, f1: 2400, q: 1.1, gain: 0.07, atk: 0.1, wet: 0.4 });
      });
      laugh(B, 1250, "up", "pdlaugh");
      for (var i = 0; i < 4; i++) glass(B, 1400 + i * 150, N.a6 * (1 - i * 0.1), 0.02, "pdglass" + (i % 2 ? "2" : ""));
    },
  };
  window.RealmPactSound = { reg: R, laugh: laugh, result: result };
})();
