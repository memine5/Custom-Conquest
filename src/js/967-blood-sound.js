/* ===== Blood sounds (request BY): a mix of wet and visceral (squelches, dripping, a slow heartbeat), dark ritual (low drones,
   a tolling bell, knife scrapes) and brutal and heavy (heavy slams, gritty growls, a rising war cry). one(t, n, B): t = size
   (1 Small, 2 Medium, 3 Big), n = spaces, B = ms offset. Sizes change length and fullness, not loudness. Everyone hears every
   effect. Nothing lingers. The size layer follows 966: a ring and drops at 150, a heartbeat at 500 and 700, Big adds a sigil. */
(function () {
  var R = SNDREG;
  function squelch(B, at, g, dur) {
    sndPlay("squelch", B + at, function () {
      sndNoise({ at: B + at, dur: dur || 260, type: "bandpass", f0: 900, f1: 260, q: 4, gain: g, atk: 0.01, wet: 0.1 });
      sndTone({ at: B + at, dur: dur || 260, type: "sine", f0: 240, f1: 90, gain: g * 0.6, atk: 0.006 });
    });
  }
  function drip(B, at, n, g) {
    sndPlay("drip", B + at, function () {
      for (var i = 0; i < Math.min(n, 8); i++) sndTone({ at: B + at + i * 110, dur: 120, type: "sine", f0: 700 - i * 40, f1: 300, gain: g, atk: 0.003, wet: 0.25 });
    });
  }
  function beat(B, at, g) {
    sndPlay("beat", B + at, function () {
      sndTone({ at: B + at, dur: 150, type: "sine", f0: 80, f1: 45, gain: g, atk: 0.006 });
      sndTone({ at: B + at + 200, dur: 130, type: "sine", f0: 70, f1: 40, gain: g * 0.8, atk: 0.006 });
    });
  }
  function toll(B, at, f, g, dur) {
    sndPlay("toll", B + at, function () {
      sndTone({ at: B + at, dur: dur || 1600, type: "sine", f0: f, f1: f * 0.997, gain: g, atk: 0.004, wet: 0.5 });
      sndTone({ at: B + at, dur: (dur || 1600) * 0.5, type: "sine", f0: f * 2.7, f1: f * 2.7, gain: g * 0.25, atk: 0.003, wet: 0.5 });
    });
  }
  function chant(B, at, dur, g) {
    sndPlay("chant", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 98, f1: 104, gain: g, atk: dur / 1000 / 2.5, wet: 0.4 });
      sndTone({ at: B + at, dur: dur, type: "sine", f0: 147, f1: 155, gain: g * 0.6, atk: dur / 1000 / 2.5, wet: 0.4 });
    });
  }
  function scrape(B, at, dur, g) {
    sndPlay("scrape", B + at, function () {
      sndNoise({ at: B + at, dur: dur, type: "bandpass", f0: 2400, f1: 5200, q: 3, gain: g, atk: 0.01 });
    });
  }
  function slam(B, at, g) {
    sndPlay("slam", B + at, function () {
      sndTone({ at: B + at, dur: 300, type: "sine", f0: 110, f1: 38, gain: g, atk: 0.004 });
      sndNoise({ at: B + at, dur: 200, type: "lowpass", f0: 1200, f1: 200, q: 0.8, gain: g * 0.6, atk: 0.003 });
    });
  }
  function growl(B, at, dur, g) {
    sndPlay("growl", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 90, f1: 62, gain: g, atk: dur / 1000 / 3, grit: 1.5, wet: 0.1 });
      sndNoise({ at: B + at, dur: dur, type: "lowpass", f0: 700, f1: 250, q: 1, gain: g * 0.5, atk: dur / 1000 / 3 });
    });
  }
  function cry(B, at, dur, g) {
    sndPlay("cry", B + at, function () {
      sndTone({ at: B + at, dur: dur, type: "sawtooth", f0: 140, f1: 340, gain: g, atk: dur / 1000 / 1.5, grit: 1.4, wet: 0.2 });
    });
  }
  /* the shared body: a thump and squelch as the ring opens, the pool bubbles, a heartbeat, drips; Medium and Big add layers */
  function base(t, B, at) {
    squelch(B, at, 0.08);
    beat(B, at + 500, 0.1);
    drip(B, at + 300, 2 + t * 2, 0.04);
    if (t >= 2) {
      slam(B, at + 150, 0.07);
      beat(B, at + 800, 0.07);
    }
    if (t === 3) {
      chant(B, at, 1800, 0.07);
      toll(B, at + 700, 98, 0.09, 2000);
      scrape(B, at + 100, 500, 0.03);
    }
  }
  function def(id, fn) {
    R[id] = { one: fn };
  }
  def("blood-offering", function (t, n, B) {
    slam(B, 0, 0.1);
    squelch(B, 60, 0.07);
    base(t, B, 300);
  });
  def("blood-blood-money", function (t, n, B) {
    slam(B, 0, 0.09);
    squelch(B, 60, 0.06);
    sndPlay("coin", B + 400, function () {
      sndTone({ at: B + 400, dur: 300, type: "triangle", f0: 1568, f1: 2093, gain: 0.05, atk: 0.003, wet: 0.2 });
    });
    base(t, B, 450);
  });
  def("blood-blood-gate", function (t, n, B) {
    slam(B, 0, 0.09);
    chant(B, 0, 1500, 0.06);
    sndPlay("gate", B + 1400, function () {
      sndNoise({ at: B + 1400, dur: 500, type: "bandpass", f0: 400, f1: 2200, q: 1, gain: 0.07, atk: 0.1, wet: 0.2 });
    });
    squelch(B, 1500, 0.08);
    base(t, B, 600);
  });
  def("blood-sacrificial-pact", function (t, n, B) {
    scrape(B, 0, 300, 0.05);
    toll(B, 200, 98, 0.08, 1500);
    base(t, B, 300);
  });
  def("blood-boiling-blood", function (t, n, B) {
    squelch(B, 0, 0.07, 500);
    cry(B, 200, 900, 0.05);
    base(t, B, 300);
  });
  def("blood-blinding-blood", function (t, n, B) {
    squelch(B, 0, 0.09);
    sndPlay("hiss", B + 100, function () {
      sndNoise({ at: B + 100, dur: 600, type: "highpass", f0: 3500, f1: 1800, q: 0.7, gain: 0.05, atk: 0.05 });
    });
    base(t, B, 300);
  });
  def("blood-dissolve", function (t, n, B) {
    squelch(B, 0, 0.08, 600);
    drip(B, 200, 6, 0.05);
    base(t, B, 400);
  });
  def("blood-transmutation", function (t, n, B) {
    chant(B, 0, 1500, 0.06);
    growl(B, 300, 900, 0.06);
    base(t, B, 400);
  });
  def("blood-fresh-meat", function (t, n, B) {
    squelch(B, 0, 0.09, 400);
    drip(B, 200, 5, 0.05);
    beat(B, 500, 0.1);
    base(t, B, 600);
  });
  def("blood-arcane-awakening", function (t, n, B) {
    chant(B, 0, 1500, 0.06);
    sndPlay("ping", B + 800, function () {
      sndTone({ at: B + 800, dur: 600, type: "sine", f0: 1175, f1: 1170, gain: 0.05, atk: 0.003, wet: 0.4 });
    });
    base(t, B, 400);
  });
  def("blood-martial-training", function (t, n, B) {
    slam(B, 0, 0.08);
    scrape(B, 100, 350, 0.05);
    cry(B, 300, 800, 0.04);
    base(t, B, 400);
  });
  def("blood-monstrous-transmutation", function (t, n, B) {
    growl(B, 0, 1100, 0.08);
    slam(B, 700, 0.09);
    base(t, B, 400);
  });
  def("blood-vaporous-transmutation", function (t, n, B) {
    sndPlay("vap", B, function () {
      sndNoise({ at: B, dur: 1100, type: "bandpass", f0: 600, f1: 2200, q: 1, gain: 0.06, atk: 0.4, wet: 0.35 });
    });
    squelch(B, 800, 0.06, 500);
    base(t, B, 400);
  });
  def("blood-draconic-transmutation", function (t, n, B) {
    cry(B, 0, 1000, 0.07);
    growl(B, 700, 900, 0.08);
    slam(B, 1200, 0.09);
    base(t, B, 400);
  });
  /* the pentagram is traced first (530: the effect starts BPDL later), so every Blood recipe starts after it; a low hum and a knife scrape follow the tracing */
  Object.keys(R).forEach(function (id) {
    if (id.indexOf("blood-") !== 0 || !R[id].one) return;
    var one0 = R[id].one;
    R[id] = {
      one: function (t, n, B) {
        B = B || 0;
        sndPlay("trace", B, function () {
          sndTone({ at: B, dur: 780, type: "sine", f0: 70, f1: 96, gain: 0.05, atk: 0.3, wet: 0.3 });
          sndNoise({ at: B + 40, dur: 600, type: "bandpass", f0: 2600, f1: 4200, q: 3, gain: 0.02, atk: 0.05 });
        });
        one0(t, n, B + 780);
      },
    };
  });
})();
